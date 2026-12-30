#!/usr/bin/env python3
"""Read-only V3 pilot: generate fast-start MP4 derivatives and selected poster.
Inputs are the existing owner-approved public-domain WINDOW R2 clip and catalog.
Never writes to R2. Output sidecar is published only after all uploaded objects pass checks.
"""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

PILOT_ID = "r2-fb467efbc244e050"
PILOT_KEY = "media/cd5da138c300a9dfd17c8474.webm"
TIERS = [(360, 350, 500), (480, 650, 850)]
MAX_OUTPUT_BYTES = 8 * 1024 * 1024

def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def probe(path):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(path)]))

def video_stream(data):
    return next(s for s in data["streams"] if s["codec_type"] == "video")

def run(*args):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-nostdin","-y",*map(str,args)],check=True,timeout=180)

def build(manifest, source, out):
    rows = json.loads(manifest.read_text(encoding="utf-8"))
    row = next((r for r in rows if r.get("id") == PILOT_ID and r.get("r2_key") == PILOT_KEY), None)
    if not row or row.get("license") != "Public domain":
        raise ValueError("Approved public-domain pilot is no longer in the current catalog")
    if source.stat().st_size != row["bytes"]:
        raise ValueError("original byte count mismatch")
    original = probe(source)
    vs = video_stream(original)
    duration = float(original["format"]["duration"])
    if vs["width"] != row["width"] or vs["height"] != row["height"] or abs(duration-row["duration_seconds"]) > 1:
        raise ValueError("source media does not match manifest")
    fingerprint = sha(source)
    prefix = "v3-" + fingerprint[:24]
    out.mkdir(parents=True, exist_ok=True)
    plan, variants = [], []
    has_audio = any(s["codec_type"] == "audio" for s in original["streams"])
    for height, kbps, peak in TIERS:
        dest = out / f"{prefix}-{height}p.mp4"
        run("-i",source,"-map","0:v:0","-map","0:a:0?","-vf",f"scale=-2:{height},fps=24",
            "-c:v","libx264","-preset","fast","-profile:v","main","-pix_fmt","yuv420p","-b:v",f"{kbps}k",
            "-maxrate",f"{peak}k","-bufsize",f"{peak*2}k","-g","48","-c:a","aac","-ac","2","-b:a","48k",
            "-movflags","+faststart",dest)
        result = probe(dest)
        v = video_stream(result)
        seconds = float(result["format"]["duration"])
        size = dest.stat().st_size
        if v["codec_name"] != "h264" or v["height"] != height or abs(seconds-duration)>1 or size >= row["bytes"]:
            raise ValueError("derivative validation failed")
        if has_audio and not any(s["codec_type"]=="audio" for s in result["streams"]):
            raise ValueError("audio was lost")
        # The moov atom must precede mdat for progressive playback.
        raw = dest.read_bytes()
        if raw.find(b"moov") < 0 or raw.find(b"mdat") < 0 or raw.find(b"moov") > raw.find(b"mdat"):
            raise ValueError("MP4 is not fast-start")
        digest = sha(dest)
        hashed = out / f"{prefix}-{digest[:16]}-{height}p.mp4"
        dest.rename(hashed)
        dest = hashed
        key = "media/" + dest.name
        entry = {"height":height,"width":v["width"],"bytes":size,"r2_key":key,"sha256":digest,"mime":"video/mp4"}
        variants.append(entry)
        plan.append({"local":str(dest),"key":key,"mime":"video/mp4","bytes":size,"sha256":entry["sha256"]})
    poster = out / f"{prefix}-poster.jpg"
    run("-ss",2,"-i",source,"-frames:v",1,"-vf","scale=640:-2","-q:v",5,poster)
    if poster.stat().st_size > 100000:
        raise ValueError("poster exceeds 100 KB")
    digest = sha(poster)
    hashed = out / f"{prefix}-{digest[:16]}-poster.jpg"
    poster.rename(hashed)
    poster = hashed
    poster_meta = {"r2_key":"media/"+poster.name,"bytes":poster.stat().st_size,"sha256":digest}
    plan.append({"local":str(poster),"key":poster_meta["r2_key"],"mime":"image/jpeg","bytes":poster_meta["bytes"],"sha256":poster_meta["sha256"]})
    if sum(x["bytes"] for x in plan) > MAX_OUTPUT_BYTES:
        raise ValueError("pilot storage exceeds 8 MiB cap")
    sidecar = {"schemaVersion":1,"items":[{"id":PILOT_ID,"base_key":PILOT_KEY,"base_bytes":row["bytes"],
        "source_sha256":fingerprint,"variants":variants,"poster":poster_meta}]}
    (out/"variants-v1.json").write_text(json.dumps(sidecar,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (out/"upload-plan.json").write_text(json.dumps(plan,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(sidecar,ensure_ascii=False,indent=2))
    return sidecar

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--manifest",type=Path,required=True)
    p.add_argument("--source",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    a=p.parse_args()
    build(a.manifest,a.source,a.out)
