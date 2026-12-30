#!/usr/bin/env python3
"""Prepare a bounded WINDOW derivative batch using current Ooglex R2 originals.

This tool has no R2 write path. Published sidecar is an input, never overwritten.
Output is a candidate sidecar, verified local upload plan and report; publication
requires an independently approved upload/verification step after the V3 pilot.
"""
from __future__ import annotations
import argparse
import json
import math
import os
import re
import tempfile
import urllib.request
from pathlib import Path
from build_weak_video_pilot import encode_clip, sha, faststart

MiB = 1024 * 1024
MAX_CLIPS = 15
MAX_BATCH_BYTES = 256 * MiB
MAX_LIBRARY_BYTES = 2 * 1024 * MiB
MAX_CLIP_BYTES = 40 * MiB
MAX_ORIGINAL_BYTES = 80 * MiB
MAX_SIDECAR_BYTES = 512 * 1024
MAX_RECORDS = 200  # includes retained rotated-out records (never silently delete)
ID = re.compile(r"r2-(?:seed-)?[a-z0-9]{8,32}", re.I)
BASE_KEY = re.compile(r"media/[a-z0-9][a-z0-9._-]{2,160}\.(?:webm|mp4)", re.I)
SHA = re.compile(r"[a-f0-9]{64}")
CC = {"CC BY 2.0","CC BY 3.0","CC BY 4.0","CC BY-SA 2.0","CC BY-SA 3.0","CC BY-SA 4.0"}
PD = {"Public domain", "CC0"}
CDN = "https://windows-cdn.ooglex.com/"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as f:
        json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
        f.write("\n")
        temp = Path(f.name)
    temp.replace(path)


def identity(row):
    return (row["id"], row["r2_key"], row["bytes"])


def entry_identity(e):
    return (e["id"], e["base_key"], e["base_bytes"])


def valid_int(value, lo, hi):
    return type(value) is int and lo <= value <= hi


def eligible(row, allow_cc=False):
    if not isinstance(row,dict):
        return False
    if not ID.fullmatch(str(row.get("id",""))) or not BASE_KEY.fullmatch(str(row.get("r2_key",""))):
        return False
    if not valid_int(row.get("bytes"),1,MAX_ORIGINAL_BYTES):
        return False
    if not valid_int(row.get("width"),1280,8192) or not valid_int(row.get("height"),720,4320) or row["width"] <= row["height"]:
        return False
    duration = row.get("duration_seconds")
    if type(duration) not in (int,float) or not math.isfinite(duration) or not 30 <= duration <= 300:
        return False
    if not str(row.get("source_url","")).startswith("https://commons.wikimedia.org/") or not str(row.get("author","")).strip():
        return False
    if row.get("license") in PD:
        return True
    # Opt in only after verifying the licensed source, including its audio.
    return allow_cc and row.get("license") in CC and str(row.get("license_url","")).startswith("https://creativecommons.org/licenses/")


def entry_objects(entry):
    """Strict content-addressed, complete 2-video + poster sidecar validation."""
    if not isinstance(entry,dict) or not ID.fullmatch(str(entry.get("id",""))) or not BASE_KEY.fullmatch(str(entry.get("base_key",""))):
        raise ValueError("invalid source identity")
    if not valid_int(entry.get("base_bytes"),1,MAX_ORIGINAL_BYTES) or not SHA.fullmatch(str(entry.get("source_sha256",""))):
        raise ValueError("invalid original byte count or SHA")
    prefix = "media/v3-" + entry["source_sha256"][:24]
    vs = entry.get("variants")
    if not isinstance(vs,list) or len(vs)!=2 or {v.get("height") for v in vs if isinstance(v,dict)}!={360,480}:
        raise ValueError("incomplete or duplicate video tiers")
    out=[]
    for v in vs:
        digest=v.get("sha256")
        if not isinstance(digest,str) or not SHA.fullmatch(digest) or v.get("r2_key") != f"{prefix}-{digest[:16]}-{v['height']}p.mp4":
            raise ValueError("invalid derivative hash/key")
        if v.get("mime")!="video/mp4" or not valid_int(v.get("bytes"),1,entry["base_bytes"]-1) or not valid_int(v.get("width"),v["height"]+1,8192):
            raise ValueError("invalid derivative dimensions/bytes")
        out.append((v,"video/mp4"))
    p=entry.get("poster")
    if not isinstance(p,dict):
        raise ValueError("poster missing")
    digest=p.get("sha256")
    if not isinstance(digest,str) or not SHA.fullmatch(digest) or p.get("r2_key") != f"{prefix}-{digest[:16]}-poster.jpg" or not valid_int(p.get("bytes"),1,100000):
        raise ValueError("invalid poster")
    out.append((p,"image/jpeg"))
    if sum(v["bytes"] for v,_ in out)>MAX_CLIP_BYTES:
        raise ValueError("per-clip budget exceeded")
    return out


def catalog_sidecar(value):
    if not isinstance(value,dict) or value.get("schemaVersion")!=1 or not isinstance(value.get("items"),list) or len(value["items"])>MAX_RECORDS:
        raise ValueError("invalid sidecar schema or record cap")
    identities=set()
    objects={}
    for entry in value["items"]:
        for obj,_ in entry_objects(entry):
            key=obj["r2_key"]
            fingerprints=(obj["sha256"],obj["bytes"])
            if key in objects and objects[key]!=fingerprints:
                raise ValueError("conflicting object hash/size")
            objects[key]=fingerprints
        ident=entry_identity(entry)
        if ident in identities:
            raise ValueError("duplicate sidecar identity")
        identities.add(ident)
    size=sum(size for _,size in objects.values())
    if size>MAX_LIBRARY_BYTES:
        raise ValueError("library storage budget exceeded")
    if len(json.dumps(value,ensure_ascii=False,indent=2).encode())+1>MAX_SIDECAR_BYTES:
        raise ValueError("sidecar exceeds byte cap")
    return identities,size


def plan_for(rows, existing, limit, allow_cc, ids=None):
    if not isinstance(rows,list) or not 1<=len(rows)<=500:
        raise ValueError("invalid live catalog")
    seen=set()
    for r in rows:
        if not isinstance(r,dict) or not isinstance(r.get("id"),str) or r["id"] in seen:
            raise ValueError("duplicate/missing live catalog id")
        seen.add(r["id"])
    published,_=catalog_sidecar(existing)
    approved=[r for r in rows if eligible(r,allow_cc) and identity(r) not in published]
    if ids:
        # Keep caller's requested order, fail on unapproved/missing IDs, not silently substitute.
        by_id={r["id"]:r for r in approved}
        if len(ids)>limit or len(set(ids))!=len(ids) or any(i not in by_id for i in ids):
            raise ValueError("requested clip is absent, already published or not eligible")
        return [by_id[i] for i in ids]
    return sorted(approved,key=lambda r:(r["license"] not in PD,r["bytes"],r["id"]))[:limit]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        raise ValueError("unexpected media redirect")


def get_source(row, directory, offline):
    name=Path(row["r2_key"]).name
    path=directory/name
    if path.exists() and path.stat().st_size==row["bytes"]:
        return path, True
    if offline:
        raise ValueError("offline source missing or byte count mismatch")
    directory.mkdir(parents=True, exist_ok=True)
    part=path.with_suffix(path.suffix+".part")
    opener=urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(urllib.request.Request(CDN+row["r2_key"],headers={"User-Agent":"Ooglex Window Batch QA","Range":f"bytes=0-{row['bytes']-1}"}),timeout=30) as res, part.open("wb") as f:
            expected_range=f"bytes 0-{row['bytes']-1}/{row['bytes']}"
            if res.status not in (200,206) or (res.status==206 and res.headers.get("Content-Range")!=expected_range):
                raise ValueError("unexpected or incomplete original response")
            length=res.headers.get("Content-Length")
            if length is not None and length!=str(row["bytes"]):
                raise ValueError("original advertised byte count mismatch")
            received=0
            while chunk:=res.read(256*1024):
                received+=len(chunk)
                if received>row["bytes"]:
                    raise ValueError("original response exceeds catalog byte count")
                f.write(chunk)
        if received!=row["bytes"]:
            raise ValueError("original byte count mismatch")
        part.replace(path)
    finally:
        part.unlink(missing_ok=True)
    return path,False


def cached_assets(row, directory, source):
    """Resume only when all files, stored source SHA and identity agree."""
    p=directory/"variants-v1.json"
    if not p.exists():
        return None
    try:
        val=read_json(p)
        catalog_sidecar(val)
        if len(val["items"])!=1:
            return None
        e=val["items"][0]
        if entry_identity(e)!=identity(row) or sha(source)!=e["source_sha256"]:
            return None
        plan=[]
        for obj,mime in entry_objects(e):
            dest=directory/Path(obj["r2_key"]).name
            if not dest.is_file() or dest.stat().st_size!=obj["bytes"] or sha(dest)!=obj["sha256"]:
                return None
            if mime=="video/mp4" and not faststart(dest):
                return None
            plan.append({"local":str(dest.resolve()),"key":obj["r2_key"],"mime":mime,"bytes":obj["bytes"],"sha256":obj["sha256"]})
        return e,plan
    except (OSError,ValueError,KeyError,TypeError):
        return None


def prepare_one(row, cache, source_dir, offline):
    source,source_reused=get_source(row,source_dir,offline)
    directory=cache/row["id"]
    cached=cached_assets(row,directory,source)
    if cached:
        e,plan=cached
        return e,plan,True,source_reused
    # Atomic metadata checkpoint is written last; corrupt/incomplete cache is never reused.
    directory.mkdir(parents=True,exist_ok=True)
    e,plan=encode_clip(row,source,directory,MAX_CLIP_BYTES,full_decode=True)
    entry_objects(e)
    for item in plan:
        item["local"]=str(Path(item["local"]).resolve())
    atomic_json(directory/"variants-v1.json",{"schemaVersion":1,"items":[e]})
    return e,plan,False,source_reused


def batch(manifest, published, cache, source_dir, out, limit=MAX_CLIPS,
          budget=MAX_BATCH_BYTES, allow_cc=False, ids=None, offline=False, dry_run=False,
          prepare=prepare_one):
    if not valid_int(limit,1,MAX_CLIPS) or not valid_int(budget,1,MAX_BATCH_BYTES):
        raise ValueError("batch limit/budget exceeds hard cap")
    rows=read_json(manifest)
    targets={ (out/name).resolve() for name in ("candidate-sidecar.json","upload-plan.json","batch-report.json") }
    if manifest.resolve() in targets or (published and published.resolve() in targets):
        raise ValueError("output must not overwrite existing input manifests")
    if published and published.stat().st_size>MAX_SIDECAR_BYTES:
        raise ValueError("input sidecar exceeds byte cap")
    before=read_json(published) if published else {"schemaVersion":1,"items":[]}
    old_id,old_size=catalog_sidecar(before)
    candidates=plan_for(rows,before,limit,allow_cc,ids)
    out.mkdir(parents=True,exist_ok=True)
    # Never leave an older upload plan in an output directory after a failed rerun.
    for name in ("candidate-sidecar.json","upload-plan.json","batch-report.json"):
        (out/name).unlink(missing_ok=True)
    report={"mode":"dry_run" if dry_run else "prepared_not_published",
            "current_catalog_count":len(rows),"published_records":len(old_id),
            "published_bytes":old_size,"rotated_records":len(old_id-{identity(r) for r in rows if all(k in r for k in ("id","r2_key","bytes"))}),
            "requested":len(candidates),"planned_ids":[r["id"] for r in candidates],
            "estimated_bytes":round(sum(r["duration_seconds"]*1096000/8+100000 for r in candidates)),
            "batch_byte_cap":budget,"library_byte_cap":MAX_LIBRARY_BYTES,"allow_cc":allow_cc,"results":[]}
    if dry_run:
        atomic_json(out/"batch-report.json",report)
        return report
    entries=list(before["items"])
    uploaded_keys={o["r2_key"] for e in entries for o,_ in entry_objects(e)}
    upload_plan=[]
    for row in candidates:
        try:
            e,plan,reused,source_reused=prepare(row,cache,source_dir,offline)
            if entry_identity(e)!=identity(row):
                raise ValueError("prepared source mismatch")
            expected={o["r2_key"]:(o,mime) for o,mime in entry_objects(e)}
            if len(plan)!=3 or {x["key"] for x in plan}!=set(expected):
                raise ValueError("upload plan does not cover all validated objects")
            for item in plan:
                obj,mime=expected[item["key"]]
                path=Path(item["local"])
                if item["mime"]!=mime or item["bytes"]!=obj["bytes"] or item["sha256"]!=obj["sha256"] or not path.is_file() or path.stat().st_size!=obj["bytes"] or sha(path)!=obj["sha256"]:
                    raise ValueError("local upload object verification failed")
            new=[x for x in plan if x["key"] not in uploaded_keys]
            nbytes=sum(x["bytes"] for x in new)
            if sum(x["bytes"] for x in upload_plan)+nbytes>budget:
                raise ValueError("batch byte cap exceeded; cached for next run")
            candidate={"schemaVersion":1,"items":entries+[e]}
            catalog_sidecar(candidate)
            entries.append(e)
            # Store relative paths so the staged cache and result can move together.
            upload_plan.extend({**item,"local":os.path.relpath(Path(item["local"]).resolve(),out.resolve())} for item in new)
            uploaded_keys.update(x["key"] for x in new)
            report["results"].append({"id":row["id"],"name":row.get("name"),"status":"prepared","original_bytes":row["bytes"],"derivative_bytes":sum(x["bytes"] for x in plan),"reused":reused,"source_reused":source_reused})
        except Exception as exc:
            report["results"].append({"id":row["id"],"status":"failed_original_retained","reason":str(exc)})
    sidecar={"schemaVersion":1,"items":entries}
    _,total=catalog_sidecar(sidecar)
    report["prepared"]=sum(r["status"]=="prepared" for r in report["results"])
    report["failed"]=len(report["results"])-report["prepared"]
    report["publish_ready"]=report["failed"]==0 and report["prepared"]>0
    report["new_bytes"]=sum(x["bytes"] for x in upload_plan)
    report["candidate_library_bytes"]=total
    report["source_manifest_sha256"]=sha(manifest)
    report["prior_sidecar_sha256"]=sha(published) if published else None
    # This is explicitly a candidate, not a published manifest. No network writes.
    atomic_json(out/"candidate-sidecar.json",sidecar)
    atomic_json(out/"upload-plan.json",upload_plan)
    atomic_json(out/"batch-report.json",report)
    return report

def verify_candidate(current_manifest, published, out):
    """Read-only release preflight: stale catalog, failed batch or tampered file is fatal."""
    report=read_json(out/"batch-report.json")
    if report.get("mode")!="prepared_not_published" or report.get("publish_ready") is not True or report.get("failed")!=0:
        raise ValueError("batch is dry-run, incomplete or failed")
    if sha(current_manifest)!=report.get("source_manifest_sha256"):
        raise ValueError("current catalog changed; regenerate candidate before publication")
    if (sha(published) if published else None)!=report.get("prior_sidecar_sha256"):
        raise ValueError("published sidecar changed; regenerate candidate")
    before=read_json(published) if published else {"schemaVersion":1,"items":[]}
    old_ids,_=catalog_sidecar(before)
    after=read_json(out/"candidate-sidecar.json")
    new_ids,total=catalog_sidecar(after)
    before_ids={entry_identity(e):e for e in before["items"]}
    after_ids={entry_identity(e):e for e in after["items"]}
    if not old_ids<=new_ids or any(after_ids.get(k)!=v for k,v in before_ids.items()):
        raise ValueError("candidate modifies or removes existing published assets")
    new_entries=[e for k,e in after_ids.items() if k not in old_ids]
    live={identity(r):r for r in read_json(current_manifest) if eligible(r,report.get("allow_cc") is True)}
    if len(new_entries)!=report.get("prepared") or len(new_entries)>MAX_CLIPS or any(entry_identity(e) not in live for e in new_entries):
        raise ValueError("candidate includes stale, unapproved or excessive records")
    old_keys={o["r2_key"] for e in before["items"] for o,_ in entry_objects(e)}
    expected={o["r2_key"]:(o,mime) for e in new_entries for o,mime in entry_objects(e) if o["r2_key"] not in old_keys}
    plan=read_json(out/"upload-plan.json")
    if not isinstance(plan,list) or len(plan)!=len(expected) or {x["key"] for x in plan}!=set(expected):
        raise ValueError("candidate upload plan mismatch")
    total_new=0
    for item in plan:
        obj,mime=expected[item["key"]]
        local=Path(item["local"])
        if local.is_absolute() or local.name!=Path(item["key"]).name:
            raise ValueError("candidate filepath is not portable or does not match key")
        p=(out/local).resolve()
        if item["mime"]!=mime or item["sha256"]!=obj["sha256"] or item["bytes"]!=obj["bytes"] or not p.is_file() or p.stat().st_size!=obj["bytes"] or sha(p)!=obj["sha256"]:
            raise ValueError("candidate file bytes or SHA mismatch")
        total_new+=obj["bytes"]
    if not valid_int(report.get("batch_byte_cap"),1,MAX_BATCH_BYTES) or total_new>report["batch_byte_cap"] or total_new!=report.get("new_bytes") or total!=report.get("candidate_library_bytes"):
        raise ValueError("candidate storage budget mismatch")
    return {"verified":True,"new_clips":len(new_entries),"new_objects":len(plan),"new_bytes":total_new,"library_bytes":total,"production_written":False}


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--manifest",type=Path,required=True)
    p.add_argument("--published",type=Path,help="existing verified R2 sidecar; retain all old records")
    p.add_argument("--cache",type=Path,required=True)
    p.add_argument("--source-dir",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--limit",type=int,default=MAX_CLIPS)
    p.add_argument("--budget-mib",type=int,default=256)
    p.add_argument("--allow-cc",action="store_true",help="only after verifying licensed source and audio rights")
    p.add_argument("--ids",nargs="+")
    p.add_argument("--offline",action="store_true")
    p.add_argument("--dry-run",action="store_true")
    p.add_argument("--verify-only",action="store_true",help="verify existing candidate against current source and prior sidecar")
    a=p.parse_args()
    result=verify_candidate(a.manifest,a.published,a.out) if a.verify_only else batch(a.manifest,a.published,a.cache,a.source_dir,a.out,a.limit,a.budget_mib*MiB,a.allow_cc,a.ids,a.offline,a.dry_run)
    print(json.dumps(result,ensure_ascii=False,indent=2))
    if result.get("failed",0):
        raise SystemExit(1)
