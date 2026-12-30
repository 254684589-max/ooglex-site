#!/usr/bin/env python3
"""Embed a small homepage-only snapshot from the already-built PUBLIC artifact.

Never read a private R2/.pro-build bundle or source-tree full protected data.
The existing protected Pages build must perform all cutovers before this step.
"""
from __future__ import annotations

import argparse
import json
import math
import re
from pathlib import Path

SCHEMA = 1
MAX_BYTES = 16 * 1024
ASSET_NAMES = {"标普500", "日经225", "恒生指数", "沪深300", "德国DAX", "COMEX黄金", "NYMEX WTI原油", "ICE布油", "美元指数"}
META = ("source", "asOf", "updatedAt", "frequency", "freq", "status", "demo")
MARKER = re.compile(r'(<script id="home-snapshot" type="application/json">)(.*?)(</script>)', re.S)


def pick(obj, *keys):
    return {k: obj[k] for k in keys if k in obj}


def rows(obj, key):
    v = obj.get(key)
    if not isinstance(v, list):
        raise ValueError(f"{key}: expected a list")
    return v


def load(root, rel):
    p = root / rel
    v = json.loads(p.read_text(encoding="utf-8"))
    if not isinstance(v, dict):
        raise ValueError(f"{rel}: expected JSON object")
    if v.get("demo") is True:
        raise ValueError(f"{rel}: demo data cannot enter the production homepage")
    return v


def preview(obj, name):
    mark = obj.get("ooglexAccess")
    if not isinstance(mark, dict) or mark.get("mode") != "preview":
        raise ValueError(f"{name}: public preview marker missing; refusing full protected data")
    return mark


def compact_snapshot(root: Path) -> dict:
    assets = load(root, "apps/asset-tracker/data.json")
    fear = load(root, "apps/fear-greed/data.json")
    macro = load(root, "apps/macro-radar/data.json")
    hist = load(root, "apps/macro-radar/history.json")
    bil = load(root, "apps/billionaires/data.json")
    mmark = preview(macro, "macro")
    hmark = preview(hist, "history")
    bmark = preview(bil, "billionaires")
    sigs, history, people = rows(macro, "signals"), rows(hist, "regime"), rows(bil, "people")
    if len(sigs) > 8 or mmark.get("ratio", 1) > 0.1:
        raise ValueError("macro: headline preview exceeds public limit")
    if (hmark.get("ratio", 1) > 0.1 or len(history) != hmark.get("visiblePoints")
            or len(history) > math.ceil(hmark.get("fullPoints", 0) * 0.1)):
        raise ValueError("history: public history limit or counts mismatch")
    if (len(people) > 10 or bmark.get("visiblePeople") != len(people)
            or bmark.get("topN") != 10 or bmark.get("fullPeople", -1) < len(people)):
        raise ValueError("billionaires: must be the existing Top 10 public preview")
    dates = rows(hist, "dates")
    if len(dates) != len(history):
        raise ValueError("history: dates and points mismatch")
    selected_assets = []
    for a in rows(assets, "assets"):
        if not isinstance(a, dict) or a.get("name") not in ASSET_NAMES:
            continue
        item = pick(a, "name", "symbol", "price", "stale")
        item["returns"] = pick(a.get("returns") or {}, "d1")
        item["dataMeta"] = pick(a.get("dataMeta") or {}, *META, "mode")
        selected_assets.append(item)
    if len({a["name"] for a in selected_assets}) != len(selected_assets):
        raise ValueError("duplicate homepage asset names")
    return {
        "schemaVersion": SCHEMA,
        "assetData": {**pick(assets, *META), "assets": selected_assets,
                      "bdi": pick(assets.get("bdi") or {}, *META, "price", "changePct", "symbol")},
        "fearData": pick(fear, *META, "score", "rating", "ratingZh"),
        "macroData": {**pick(macro, *META), "ooglexAccess": pick(mmark, "mode", "ratio", "headlineSignalsVisible"),
                      "regime": pick(macro.get("regime") or {}, "score", "labelZh", "labelEn"),
                      "signals": [pick(s, "key", "en", "zh", "score", "status", "statusZh") for s in sigs]},
        "history": {**pick(hist, *META), "ooglexAccess": pick(hmark, "mode", "ratio", "visiblePoints", "fullPoints"),
                    "regime": history[-156:], "dates": dates[-156:]},
        "billionaires": {**pick(bil, *META, "count", "totalWorth"),
                         "ooglexAccess": pick(bmark, "mode", "topN", "visiblePeople", "fullPeople"),
                         "people": [pick(p, "rank", "name", "nameEn", "worth", "change", "changePct", "country", "flag", "source") for p in people]},
    }


def encode(snapshot):
    # JSON in an HTML raw-text script must prevent closing-tag/HTML injection.
    data = json.dumps(snapshot, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    data = data.replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    if len(data.encode("utf-8")) > MAX_BYTES:
        raise ValueError(f"homepage snapshot exceeds {MAX_BYTES} bytes")
    return data


def install(root: Path, verify=False):
    if root.name != ".site":
        raise ValueError("home snapshot must use the built .site artifact")
    p = root / "index.html"
    html = p.read_text(encoding="utf-8")
    matches = list(MARKER.finditer(html))
    if len(matches) != 1:
        raise ValueError("homepage snapshot marker must occur exactly once")
    data = encode(compact_snapshot(root))
    marker = matches[0]
    if verify:
        if marker[2] != data:
            raise ValueError("embedded homepage data differs from compact public source")
    else:
        p.write_text(html[:marker.start(2)] + data + html[marker.end(2):], encoding="utf-8")
    print(f"Homepage public snapshot {'verified' if verify else 'embedded'}: {len(data.encode('utf-8')):,} bytes")
    return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1] / ".site")
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    install(args.root.resolve(), args.verify)
