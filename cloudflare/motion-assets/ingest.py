#!/usr/bin/env python3
"""Ooglex 私有入库：验证、SHA256、R2 上传、读回校验、D1 登记。默认仅检查。"""
import argparse, hashlib, json, math, re, struct, subprocess, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent
BUCKET="ooglex-motion-assets"
DATABASE="ooglex-motion-catalog"
COLLECTION="chinese-kung-fu"
TYPES={"white_mesh":(".glb","model/gltf-binary"),"skeleton":(".glb","model/gltf-binary"),
       "bvh":(".bvh","text/plain"),"npz":(".npz","application/octet-stream"),
       "report":(".json","application/json"),"thumbnail":(".webp","image/webp")}
def digest(p):
    with p.open("rb") as f: return hashlib.file_digest(f,"sha256").hexdigest()
def inspect_glb(p,kind):
    with p.open("rb") as f:
        magic,version,length=struct.unpack("<4sII",f.read(12))
        n,typ=struct.unpack("<I4s",f.read(8))
        if magic!=b"glTF" or version!=2 or length!=p.stat().st_size or typ!=b"JSON" or n>32*1024**2 or n+20>length:
            raise ValueError("GLB 文件头无效")
        j=json.loads(f.read(n))
    animations=j.get("animations",[])
    if not animations: raise ValueError("GLB 没有动画")
    paths={c["target"]["path"] for a in animations for c in a["channels"]}
    if kind=="white_mesh" and "weights" not in paths: raise ValueError("白模文件没有网格形变动画")
    if kind=="skeleton" and (not j.get("skins") or not paths.intersection({"translation","rotation","scale"})):
        raise ValueError("骨骼 GLB 必须包含蒙皮及骨骼变换动画")
    end=max(float(j["accessors"][s["input"]]["max"][0]) for a in animations for s in a["samplers"])
    ex=j.get("extras",{}).get("ooglexFusionPreview",{})
    fps=ex.get("fps"); frames=ex.get("frames"); observed=ex.get("observedFrames")
    duration=float(frames)/float(fps) if fps and frames else end
    if not math.isfinite(duration) or duration<=0: raise ValueError("动画时长无效")
    return {"duration":duration,"fps":fps,"frames":frames,"observed_frames":observed,"last_keyframe":end}
def inspect_bvh(p):
    # 只读取到 MOTION 帧声明，避免整段载入内存。
    with p.open(encoding="utf-8-sig",errors="strict") as f:
        motion=False; frames=None
        for line in f:
            if line.strip()=="MOTION": motion=True
            if motion:
                m=re.match(r"\s*Frames:\s*(\d+)",line)
                if m: frames=int(m[1])
                m=re.match(r"\s*Frame\s+Time:\s*([\d.eE+-]+)",line)
                if m and frames:
                    dt=float(m[1])
                    if not math.isfinite(dt) or dt<=0: raise ValueError("BVH 帧间隔无效")
                    return {"duration":frames*dt,"fps":1/dt,"frames":frames,"observed_frames":None}
    raise ValueError("BVH 缺少动画帧定义")
def q(v):
    if v is None:return "NULL"
    if isinstance(v,(int,float)) and math.isfinite(v):return str(v)
    return "'"+str(v).replace("'","''")+"'"
def row_sql(table,cols,values):
    return "INSERT OR IGNORE INTO "+table+" ("+",".join(cols)+") VALUES ("+",".join(map(q,values))+");"
def prepare(args):
    specs=[]; info=None
    for raw in args.file:
        kind,sep,name=raw.partition("=")
        if not sep or kind not in TYPES or any(x["kind"]==kind for x in specs):raise ValueError("使用 --file kind=文件路径，每种格式只提供一份")
        p=Path(name).expanduser().resolve()
        suffix,mime=TYPES[kind]
        if not p.is_file() or p.suffix.lower()!=suffix or not p.stat().st_size:raise ValueError("文件不存在或格式不匹配："+str(p))
        meta=inspect_glb(p,kind) if suffix==".glb" else inspect_bvh(p) if kind=="bvh" else None
        if kind=="report":
            with p.open(encoding="utf-8") as f: json.load(f)
        if info is None and meta: info=meta
        specs.append({"kind":kind,"path":p,"bytes":p.stat().st_size,"sha256":digest(p),"mime":mime,"suffix":suffix,"meta":meta})
    if not info:raise ValueError("至少提供一份带动画的 GLB 或 BVH")
    primary=next((x for x in specs if x["kind"] in ("white_mesh","skeleton","bvh")))
    ident=primary["sha256"][:32]
    for x in specs:x["key"]=f'{COLLECTION}/{ident}/{x["kind"]}-{x["sha256"]}{x["suffix"]}'
    statements=[row_sql("motions",["id","collection_id","name","category","duration","fps","frames","observed_frames","status"],[ident,COLLECTION,args.name,args.category,info["duration"],info.get("fps"),info.get("frames"),info.get("observed_frames"),"private"])]
    for x in specs:statements.append(row_sql("motion_files",["motion_id","kind","object_key","size_bytes","sha256","public_allowed"],[ident,x["kind"],x["key"],x["bytes"],x["sha256"],0]))
    return ident, info, specs, "\n".join(statements)+"\n"
def run(*argv,capture=False):
    cmd=["npx","--yes","wrangler",*argv]
    return subprocess.run(cmd,cwd=ROOT,check=True,text=capture,stdout=subprocess.PIPE if capture else None).stdout
def apply(ident,specs,sql):
    if not (ROOT/"wrangler.toml").is_file():raise RuntimeError("请先完成 Cloudflare 资源初始化及 wrangler.toml 配置")
    # 同一内容使用同一不可变 key；任何失败不公开，不改变既有许可。
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp)
        for x in specs:
            print("上传并校验",x["kind"],x["bytes"],flush=True)
            # Wrangler 单对象上限；超大文件使用 S3 multipart，避免半途失败。
            if x["bytes"]>300_000_000:raise RuntimeError("超过本工具单对象上限，请用 R2 S3 multipart 上传")
            run("r2","object","put",BUCKET+"/"+x["key"],"--file",str(x["path"]),"--content-type",x["mime"],"--remote")
            verification=d/"verify"
            run("r2","object","get",BUCKET+"/"+x["key"],"--file",str(verification),"--remote")
            if verification.stat().st_size!=x["bytes"] or digest(verification)!=x["sha256"]:raise RuntimeError("远端读回哈希校验失败")
            verification.unlink()
        p=d/"private.sql";p.write_text(sql,encoding="utf-8")
        run("d1","execute",DATABASE,"--remote","--file",str(p),"--yes")
        r=run("d1","execute",DATABASE,"--remote","--command","SELECT kind,sha256,size_bytes FROM motion_files WHERE motion_id="+q(ident),"--json",capture=True)
        rows=[row for result in json.loads(r) for row in result.get("results",[])]
        expected={(x["kind"],x["sha256"],x["bytes"]) for x in specs}
        if not expected.issubset({(row["kind"],row["sha256"],row["size_bytes"]) for row in rows}):
            raise RuntimeError("D1 登记结果不一致；请核查，不会自动覆盖历史记录")
    print("PASS: 私有动作资产已写入 R2 和 D1；尚未授权公开。")
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--name",required=True);p.add_argument("--category",default="功夫套路")
    p.add_argument("--file",action="append",required=True,help="white_mesh=/path/white_mesh.glb 等")
    p.add_argument("--apply",action="store_true",help="实际使用登录的 Wrangler 上传与登记")
    a=p.parse_args(); ident,info,specs,sql=prepare(a)
    print(json.dumps({"id":ident,"name":a.name,"metadata":info,"files":[{k:(str(v) if isinstance(v,Path) else v) for k,v in x.items()} for x in specs],"visibility":"private"},ensure_ascii=False,indent=2))
    if a.apply:apply(ident,specs,sql)
    else:print("PASS: 本地检查成功；默认不上传、不调用云端。")
if __name__=="__main__":main()
