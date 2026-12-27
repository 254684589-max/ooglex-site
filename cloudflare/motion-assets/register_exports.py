#!/usr/bin/env python3
"""CPU 验收衍生骨骼格式；默认只检查，--stage 仅追加私有记录，不发布。"""
import argparse
import hashlib
import json
import math
import re
import struct
import tempfile
from pathlib import Path
from ingest import ROOT, BUCKET, DATABASE, COLLECTION, digest, q, run

TABLE = "motion_authorized_exports_v1"


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def finite_le(value, limit):
    return type(value) in (int, float) and math.isfinite(value) and 0 <= value <= limit


def source_info(path):
    with path.open("rb") as f:
        magic, version, total = struct.unpack("<4sII", f.read(12))
        n, tag = struct.unpack("<I4s", f.read(8))
        require(magic == b"glTF" and version == 2 and total == path.stat().st_size
                and tag == b"JSON" and 0 < n <= 32*1024**2 and n+20 <= total, "骨骼 GLB 文件头错误")
        doc = json.loads(f.read(n))
    ex = doc["extras"]
    frames, fps, joints = ex["frames"], ex["fps"], ex["joint_count"]
    require(type(frames) is int and frames > 0 and fps == 30
            and type(joints) is int and joints > 0, "原始采集帧或骨骼元数据无效")
    require(len(doc["skins"]) == 1 and len(set(doc["skins"][0]["joints"])) == joints, "源骨骼数量不匹配")
    require(bool(doc["animations"]) and any(c["target"]["path"] == "rotation"
            for a in doc["animations"] for c in a["channels"]), "源 GLB 无骨骼旋转")
    return frames, fps, joints


def verify_bvh(path, frames, fps, joints):
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    require(lines and lines[0].strip() == "HIERARCHY", "BVH HIERARCHY 缺失")
    i = next(i for i,line in enumerate(lines) if line.strip()=="MOTION")
    require(sum(bool(re.match(r"\s*(ROOT|JOINT)\s+",line)) for line in lines[:i])==joints, "BVH 骨骼数不符")
    channels = sum(int(m.group(1)) for line in lines[:i] if (m:=re.match(r"\s*CHANNELS\s+(\d+)\b",line)))
    require(channels == 3*joints+3, "BVH 通道数不符")
    m = re.fullmatch(r"\s*Frames:\s*(\d+)\s*",lines[i+1])
    require(m and int(m[1])==frames, "BVH 帧声明不符")
    m = re.fullmatch(r"\s*Frame Time:\s*(\S+)\s*",lines[i+2])
    require(m and abs(float(m[1])-1/fps)<1e-7, "BVH 时间间隔不符")
    data = [line.split() for line in lines[i+3:] if line.strip()]
    require(len(data)==frames and all(len(row)==channels and all(math.isfinite(float(x)) for x in row)
            for row in data), "BVH 动作帧缺失或包含非有限值")
    return channels


def prepare(motion_id, source, report, inputs):
    require(re.fullmatch(r"[a-f0-9]{32}",motion_id), "资产编号无效")
    source_sha = digest(source)
    frames, fps, joints = source_info(source)
    record = json.loads(report.read_text(encoding="utf-8"))
    require(record["source_sha256"]==source_sha and record["source_unchanged"] is True, "QA 与源 GLB 不符")
    qa_sha = digest(report)
    specs = []
    for kind,path in inputs.items():
        require(path.suffix.lower()=="."+kind and 0 < path.stat().st_size <= 300_000_000, "导出文件格式或大小无效")
        qa=record[kind]
        require(qa["status"]=="PASS" and qa["frames"]==frames and qa["fps"]==fps and qa["joints"]==joints
                and qa["checked_joint_frames"]==frames*joints, "逐帧验收未通过或元数据不符")
        sha=digest(path); size=path.stat().st_size
        if kind=="fbx":
            require(qa["source_sha256"]==source_sha and qa["source_unchanged"] is True and
                    qa["fbx_sha256"]==sha and qa["fbx_bytes"]==size and
                    qa["hierarchy_unchanged"] is True and
                    qa["with_white_mesh"] is False and
                    finite_le(qa["max_joint_position_error_m"],.001) and
                    finite_le(qa["root_max_position_error_m"],.001) and
                    finite_le(qa["max_world_rest_relative_rotation_error_deg"],.15),
                    "FBX 的来源、骨骼层级或误差不符合要求")
            with path.open("rb") as f:
                require(f.read(23)==b"Kaydara FBX Binary  \x00\x1a\x00","不是二进制 FBX")
        elif kind=="bvh":
            require(qa["sha256"]==sha and qa["bytes"]==size and
                    finite_le(qa["max_local_rotation_error_rad"],math.radians(.15)) and
                    finite_le(qa["max_root_translation_error_m"],.001), "BVH 哈希或误差不符合要求")
            require(verify_bvh(path,frames,fps,joints)==qa["channels"],"BVH 通道与 QA 不符")
        else:
            raise ValueError("仅支持 bvh/fbx")
        specs.append(dict(kind=kind,path=path,sha256=sha,size_bytes=size,qa_sha256=qa_sha,
                          source_skeleton_sha256=source_sha,
                          object_key=f"{COLLECTION}/{motion_id}/exports/{kind}-{sha}.{kind}"))
    require(bool(specs),"至少提供一种导出格式")
    return {"motion_id":motion_id,"source_sha256":source_sha,"frames":frames,"fps":fps,"joints":joints,"files":specs}


def query(sql):
    result=json.loads(run("d1","execute",DATABASE,"--remote","--command",sql,"--json",capture=True))
    require(isinstance(result,list) and all(x.get("success") is True for x in result), "D1 查询失败")
    return [row for r in result for row in r.get("results",[])]


def stage(plan):
    require((ROOT/"wrangler.toml").is_file(),"先配置现有 Cloudflare 资源，不能使用未经确认的账户")
    ident=plan["motion_id"]; source=plan["source_sha256"]
    require(query(f"SELECT name FROM sqlite_master WHERE type='table' AND name={q(TABLE)}"),"请先应用迁移 0002")
    condition=(f"m.id={q(ident)} AND m.collection_id={q(COLLECTION)} AND m.status='published' "
               f"AND s.kind='skeleton' AND s.public_allowed=1 AND s.sha256={q(source)}")
    sql=("SELECT s.object_key,s.size_bytes,m.frames,m.fps FROM motions m JOIN motion_files s ON m.id=s.motion_id WHERE "+condition)
    rows=query(sql)
    require(len(rows)==1,"没有匹配且已获公开资格的源骨骼 GLB")
    original=rows[0]
    require(original["object_key"].startswith(f"{COLLECTION}/{ident}/"),"源骨骼路径不合法")
    require(original["frames"]==plan["frames"] and original["fps"]==plan["fps"],"D1 源资产帧数或帧率不匹配")
    cols=("kind","object_key","size_bytes","sha256","qa_sha256","source_skeleton_sha256")
    existing=query(f"SELECT {','.join(cols)},public_allowed FROM {TABLE} WHERE motion_id={q(ident)}")
    existing={x["kind"]:x for x in existing}
    for x in plan["files"]:
        if x["kind"] in existing:
            require(all(existing[x["kind"]][k]==x[k] for k in cols),"已有不同衍生导出，禁止覆盖")
    with tempfile.TemporaryDirectory() as tmp:
        local=Path(tmp)/"verify"
        def verify_remote(key,size,sha):
            run("r2","object","get",BUCKET+"/"+key,"--file",str(local),"--remote")
            require(local.stat().st_size==size and digest(local)==sha,"R2 读回哈希校验失败")
            local.unlink()
        verify_remote(original["object_key"],original["size_bytes"],source)
        for x in plan["files"]:
            require(digest(x["path"])==x["sha256"],"导出文件自验收后已改变")
            if x["kind"] not in existing:
                # Content-addressed key; same content on retry. Never alter existing published row.
                run("r2","object","put",BUCKET+"/"+x["object_key"],"--file",str(x["path"]),
                    "--content-type","text/plain" if x["kind"]=="bvh" else "application/octet-stream","--remote")
            verify_remote(x["object_key"],x["size_bytes"],x["sha256"])
        for x in plan["files"]:
            vals=",".join(q(v) for v in (ident,*(x[k] for k in cols)))
            query(f"INSERT OR IGNORE INTO {TABLE} (motion_id,{','.join(cols)},public_allowed) SELECT {vals},0 WHERE EXISTS (SELECT 1 FROM motions m JOIN motion_files s ON m.id=s.motion_id WHERE {condition})")
        after=query(f"SELECT {','.join(cols)},public_allowed FROM {TABLE} WHERE motion_id={q(ident)}")
        for x in plan["files"]:
            require(any(all(row[k]==x[k] for k in cols) and
                        row["public_allowed"]==existing.get(x["kind"],{}).get("public_allowed",0)
                        for row in after),"D1 登记或授权状态不一致，请核查")
    print("PASS: R2 读回和 D1 登记校验成功；本工具未执行公开授权。")


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--motion-id",required=True)
    p.add_argument("--source",required=True,type=Path)
    p.add_argument("--report",required=True,type=Path)
    p.add_argument("--bvh",type=Path)
    p.add_argument("--fbx",type=Path)
    p.add_argument("--stage",action="store_true",help="使用已登录 Wrangler 追加私有导出登记")
    a=p.parse_args()
    plan=prepare(a.motion_id,a.source,a.report,{k:getattr(a,k) for k in ("bvh","fbx") if getattr(a,k)})
    print(json.dumps(plan,default=str,ensure_ascii=False,indent=2))
    if a.stage: stage(plan)
    else: print("PASS: 本地校验通过，未上传、未修改 D1 或授权。")


if __name__=="__main__":
    main()
