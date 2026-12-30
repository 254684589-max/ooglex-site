#!/usr/bin/env python3
"""Read-only public Ooglex delivery probe; no credentials or external dependencies."""
import argparse
import concurrent.futures
import datetime as dt
import json
import re
import statistics
import subprocess
import tempfile
from pathlib import Path

WWW = "https://www.ooglex.com"
CDN = "https://windows-cdn.ooglex.com"
PILOT = "media/cd5da138c300a9dfd17c8474.webm"
KEY = re.compile(r"media/[a-z0-9][a-z0-9._-]{2,160}", re.I)
TARGETS = {
    "home": (WWW + "/", "html", 2_000_000),
    "windows": (WWW + "/apps/global-cams/", "html", 2_000_000),
    "motion": (WWW + "/motion-studio/", "html", 2_000_000),
    "kaykit": (WWW + "/motion-studio/kaykit.html", "html", 2_000_000),
    "kaykit_glb": (WWW + "/motion-studio/assets/kaykit/Rig_Medium_General.glb", "glb", 2_000_000),
    "health": (CDN + "/health", "health", 64_000),
    "full_catalog": (CDN + "/manifest.json", "catalog", 2_000_000),
    "lite_catalog": (CDN + "/manifest-lite.json", "catalog", 2_000_000),
    "video_range": (CDN + "/" + PILOT, "range", 1024),
}
PAGE_TITLES = {"home": "www.ooglex.com", "windows": "环球实景", "motion": "三维动作资产库", "kaykit": "KayKit"}
TIMES = ("time_namelookup", "time_connect", "time_appconnect", "time_starttransfer", "time_total")
HEADERS = ("content-type", "content-range", "content-length", "content-encoding",
           "cache-control", "age", "cf-cache-status", "cf-ray", "server", "via",
           "x-github-edge-region", "x-cache")

def headers_final(raw):
    result = {}
    for line in raw.decode("iso-8859-1").splitlines():
        if line.startswith("HTTP/"):
            result = {}
        elif ":" in line:
            k, v = line.split(":", 1)
            if k.lower() in HEADERS:
                result[k.lower()] = v.strip()[:300]
    return result

def validate(kind, status, headers, body, name=None):
    if status != (206 if kind == "range" else 200):
        raise ValueError("unexpected HTTP status")
    if kind == "range":
        m = re.fullmatch(r"bytes 0-1023/(\d+)", headers.get("content-range", ""))
        if not m or int(m[1]) < 1024 or len(body) != 1024 or not body.startswith(b"\x1a\x45\xdf\xa3"):
            raise ValueError("invalid WebM byte-range response")
        return {}
    if kind == "glb":
        if len(body) < 12 or body[:4] != b"glTF" or int.from_bytes(body[8:12], "little") != len(body):
            raise ValueError("invalid/incomplete GLB")
        return {}
    if kind == "html":
        if "text/html" not in headers.get("content-type", "").lower() or b"<html" not in body[:4096].lower():
            raise ValueError("not an HTML page")
        title = re.search(rb"<title[^>]*>(.*?)</title>", body, re.I | re.S)
        if name in PAGE_TITLES and (not title or PAGE_TITLES[name].encode() not in title[1]):
            raise ValueError("unexpected page title")
        m = re.search(rb'<script id="home-snapshot" type="application/json">(.*?)</script>', body, re.S)
        snapshot = False
        if m:
            try:
                obj = json.loads(m[1])
                snapshot = (isinstance(obj, dict) and obj.get("schemaVersion") == 1
                            and len(m[1]) <= 16384 and all(isinstance(obj.get(k), dict)
                            for k in ("assetData", "fearData", "macroData", "history", "billionaires")))
            except (ValueError, TypeError):
                pass
        return {"home_snapshot": snapshot}
    obj = json.loads(body)
    if kind == "health":
        if not isinstance(obj, dict) or obj.get("ok") is not True or obj.get("manifest") is not True:
            raise ValueError("unhealthy WINDOW service")
        return {}
    if not isinstance(obj, list) or not 100 <= len(obj) <= 500:
        raise ValueError("not a WINDOW catalog")
    ids = set()
    identities = []
    pilot_variants = False
    for row in obj:
        if not isinstance(row, dict):
            raise ValueError("invalid catalog row")
        ident, key = row.get("id"), row.get("r2_key")
        if (not isinstance(ident, str) or not ident or ident in ids or
                not isinstance(key, str) or not KEY.fullmatch(key) or
                type(row.get("lat")) not in (float, int) or not -90 <= row["lat"] <= 90 or
                type(row.get("lng")) not in (float, int) or not -180 <= row["lng"] <= 180):
            raise ValueError("invalid or duplicate catalog identity")
        ids.add(ident)
        identities.append([ident, key])
        if key == PILOT:
            variants = row.get("variants")
            if isinstance(variants, list) and len(variants) == 2 and all(isinstance(v, dict) for v in variants):
                pilot_variants = {v.get("height") for v in variants if isinstance(v.get("height"), int)} == {360, 480}
    return {"row_count": len(obj), "identities": sorted(identities), "pilot_variants": pilot_variants}

def probe(name, target):
    url, kind, cap = target
    with tempfile.TemporaryDirectory() as tmp:
        hp, bp = Path(tmp) / "headers", Path(tmp) / "body"
        command = ["curl", "--disable", "--silent", "--show-error", "--proto", "=https",
                   "--connect-timeout", "5", "--max-time", "15", "--max-filesize", str(cap),
                   "--dump-header", str(hp), "--output", str(bp), "--write-out", "%{json}"]
        if kind == "range":
            command += ["--range", "0-1023", "-H", "Accept-Encoding: identity"]
        else:
            command += ["--compressed"]
        p = subprocess.run(command + [url], capture_output=True, timeout=20, check=False)
        try:
            meta = json.loads(p.stdout)
        except ValueError:
            meta = {}
        hdr = headers_final(hp.read_bytes()) if hp.exists() else {}
        body_length = bp.stat().st_size if bp.exists() else 0
        row = {"target": name, "url": url, "kind": kind, "http_status": meta.get("http_code", 0),
               "curl_exit": p.returncode, "proxy_used": meta.get("proxy_used"),
               "timing_s": {k: meta.get(k) for k in TIMES}, "wire_bytes": meta.get("size_download"),
               "body_bytes": body_length, "headers": hdr, "ok": False}
        if p.returncode:
            row["error"] = f"curl exit {p.returncode}"  # stderr may contain environment details
        elif body_length > cap:
            row["error"] = "decoded body exceeds limit"
        else:
            try:
                row["detail"] = validate(kind, row["http_status"], hdr, bp.read_bytes() if bp.exists() else b"", name)
                row["ok"] = True
            except (ValueError, TypeError, KeyError, UnicodeError) as exc:
                row["error"] = str(exc)[:240]
        return row

def summarize(rows):
    good = [r for r in rows if r["ok"]]
    def median(vals):
        values = [v for v in vals if isinstance(v, (int, float))]
        return round(statistics.median(values), 6) if values else None
    return {"attempted": len(rows), "successful": len(good), "failed": len(rows) - len(good),
            "median_ttfb_s": median(r["timing_s"]["time_starttransfer"] for r in good),
            "median_total_s": median(r["timing_s"]["time_total"] for r in good),
            "median_wire_bytes": median(r["wire_bytes"] for r in good),
            "median_body_bytes": median(r["body_bytes"] for r in good)}

def gates(rows_by_name, stage, require_pilot):
    result = {}
    for name, rows in rows_by_name.items():
        ok = all(r["ok"] for r in rows)
        result[name] = "PASS" if ok else ("PENDING" if name == "lite_catalog" and stage == "baseline" else "FAIL")
    homes = rows_by_name["home"]
    snap = all(r["ok"] and r.get("detail", {}).get("home_snapshot") for r in homes)
    result["home_snapshot"] = "PASS" if snap else ("PENDING" if stage == "baseline" else "FAIL")
    full, lite = rows_by_name["full_catalog"], rows_by_name["lite_catalog"]
    if all(r["ok"] for r in full + lite):
        matched = all(a["detail"]["identities"] == b["detail"]["identities"] for a, b in zip(full, lite))
        result["catalog_parity"] = "PASS" if matched else "FAIL"
    else:
        result["catalog_parity"] = "PENDING" if stage == "baseline" else "FAIL"
    if require_pilot:
        result["pilot_variants_metadata"] = "PASS" if all(r["ok"] and r.get("detail", {}).get("pilot_variants") for r in lite) else "FAIL"
    return result

def comparison(before, after):
    if before.get("schema") != after["schema"] or before.get("network_label") != after["network_label"] or before.get("targets") != after["targets"] or before.get("samples") != after["samples"]:
        return {"comparable": False, "reason": "schema, network label, target or sample count differs"}
    diff = {}
    for name, new in after["summary"].items():
        old = before["summary"][name]
        # Different success coverage can bias ordinary latency comparisons.
        same_coverage = (old["successful"] == old["attempted"] == new["attempted"] == new["successful"])
        diff[name] = {"baseline_success": old["successful"], "current_success": new["successful"],
                      "attempted_each": new["attempted"],
                      "median_total_delta_s": round(new["median_total_s"] - old["median_total_s"], 6)
                      if same_coverage and new["median_total_s"] is not None and old["median_total_s"] is not None else None,
                      "median_wire_bytes_delta": new["median_wire_bytes"] - old["median_wire_bytes"]
                      if same_coverage and new["median_wire_bytes"] is not None and old["median_wire_bytes"] is not None else None}
    return {"comparable": True, "caution": "matching labels are operator-supplied, not proof of identical network routes", "targets": diff}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", choices=("baseline", "post"), default="baseline")
    parser.add_argument("--network-label", required=True, help="Describe actual carrier/location or explicitly non-mainland environment")
    parser.add_argument("--samples", type=int, choices=range(1, 6), default=3)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--compare", type=Path)
    parser.add_argument("--require-pilot", action="store_true", help="Check optional pilot variant metadata after authorized R2 publication")
    parser.add_argument("--strict", action="store_true", help="Exit 1 if required gates fail")
    args = parser.parse_args()
    report = {"schema": 1, "started_utc": dt.datetime.now(dt.timezone.utc).isoformat(),
              "stage": args.stage, "network_label": args.network_label, "samples": args.samples,
              "targets": {k: list(v) for k, v in TARGETS.items()}, "results": {k: [] for k in TARGETS}}
    # Separate curl connections and stagger samples; at most three concurrent GETs.
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for _ in range(args.samples):
            jobs = {pool.submit(probe, k, v): k for k, v in TARGETS.items()}
            for future in concurrent.futures.as_completed(jobs):
                name = jobs[future]
                try:
                    row = future.result()
                except (OSError, subprocess.TimeoutExpired) as exc:
                    row = {"target": name, "url": TARGETS[name][0], "ok": False,
                           "error": type(exc).__name__, "timing_s": {}, "wire_bytes": None, "body_bytes": None}
                report["results"][name].append(row)
    report["summary"] = {k: summarize(v) for k, v in report["results"].items()}
    report["gates"] = gates(report["results"], args.stage, args.require_pilot)
    if args.compare:
        report["comparison"] = comparison(json.loads(args.compare.read_text()), report)
    report["finished_utc"] = dt.datetime.now(dt.timezone.utc).isoformat()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"summary": report["summary"], "gates": report["gates"]}, ensure_ascii=False, indent=2))
    return int(args.strict and "FAIL" in report["gates"].values())

if __name__ == "__main__":
    raise SystemExit(main())
