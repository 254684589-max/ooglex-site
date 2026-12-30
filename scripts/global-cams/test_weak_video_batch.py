"""Offline V4 tests use tiny synthetic files, not production footage."""
import json
import tempfile
import shutil
import unittest
from pathlib import Path
from build_weak_video_batch import *
from build_weak_video_pilot import sha, faststart


def row(i=1, license="Public domain"):
    return {"id":f"r2-{i:08x}","r2_key":f"media/original-{i:08x}.webm","bytes":100000,
            "width":1280,"height":720,"duration_seconds":60,"source_url":"https://commons.wikimedia.org/wiki/File:fixture",
            "author":"Fixture","license":license,"license_url":"https://creativecommons.org/licenses/by/4.0/"}


def fake_prepare(r,cache,source_dir,offline):
    folder=cache/r["id"]
    folder.mkdir(parents=True,exist_ok=True)
    src=f"{int(r['id'][3:],16):064x}"
    prefix="v3-"+src[:24]
    plan=[];variants=[]
    for height in (360,480):
        data=(f"synthetic {r['id']} {height}").encode()
        import hashlib
        digest=hashlib.sha256(data).hexdigest()
        path=folder/f"{prefix}-{digest[:16]}-{height}p.mp4";path.write_bytes(data)
        v={"r2_key":"media/"+path.name,"sha256":digest,"height":height,"width":height*2,"bytes":len(data),"mime":"video/mp4"}
        variants.append(v)
        plan.append({"local":str(path),"key":v["r2_key"],"sha256":digest,"bytes":len(data),"mime":"video/mp4"})
    data=(f"poster {r['id']}").encode();digest=hashlib.sha256(data).hexdigest()
    path=folder/f"{prefix}-{digest[:16]}-poster.jpg";path.write_bytes(data)
    poster={"r2_key":"media/"+path.name,"sha256":digest,"bytes":len(data)}
    plan.append({"local":str(path),"key":poster["r2_key"],"sha256":digest,"bytes":len(data),"mime":"image/jpeg"})
    return {"id":r["id"],"base_key":r["r2_key"],"base_bytes":r["bytes"],"source_sha256":src,"variants":variants,"poster":poster},plan,False,False


class BatchTests(unittest.TestCase):
    def setUp(self):
        self.t=tempfile.TemporaryDirectory()
        self.addCleanup(self.t.cleanup)
        self.root=Path(self.t.name)
        self.manifest=self.root/"manifest.json"
        self.out=self.root/"out";self.cache=self.root/"cache";self.source=self.root/"source"
        atomic_json(self.manifest,[row(i) for i in range(1,21)])

    def go(self,**kw):
        return batch(self.manifest,kw.pop("published",None),self.cache,self.source,self.out,prepare=kw.pop("prepare",fake_prepare),**kw)

    def test_license_and_source_gate(self):
        self.assertTrue(eligible(row()))
        self.assertFalse(eligible(row(2,"CC BY 4.0")))
        self.assertTrue(eligible(row(2,"CC BY 4.0"),True))
        self.assertFalse(eligible({**row(),"r2_key":"https://untrusted.test/video"}))
        self.assertFalse(eligible({**row(),"license":"unknown"},True))
        self.assertFalse(eligible({**row(),"author":""}))

    def test_dry_run_15_no_outputs_or_sources(self):
        r=self.go(dry_run=True)
        self.assertEqual(r["requested"],15)
        self.assertFalse(self.cache.exists())
        self.assertFalse((self.out/"upload-plan.json").exists())
        with self.assertRaisesRegex(ValueError,"hard cap"):
            self.go(limit=16,dry_run=True)

    def test_verified_batch_and_exact_old_sidecar_retention(self):
        first=self.go(limit=2)
        self.assertEqual(first["prepared"],2)
        self.assertTrue(verify_candidate(self.manifest,None,self.out)["verified"])
        prior=self.root/"published.json"
        prior.write_bytes((self.out/"candidate-sidecar.json").read_bytes())
        old=read_json(prior)
        second=self.go(limit=2,published=prior)
        self.assertEqual(second["prepared"],2)
        new=read_json(self.out/"candidate-sidecar.json")
        self.assertEqual(new["items"][:2],old["items"])
        self.assertEqual(len(new["items"]),4)
        self.assertTrue(verify_candidate(self.manifest,prior,self.out)["verified"])
        self.assertEqual(len(read_json(self.out/"upload-plan.json")),6)
        self.assertEqual(read_json(prior),old)

    def test_changed_live_manifest_and_tampered_file_rejected(self):
        self.go(limit=1)
        before=self.manifest.read_bytes()
        self.manifest.write_bytes(before+b" ")
        with self.assertRaisesRegex(ValueError,"catalog changed"):
            verify_candidate(self.manifest,None,self.out)
        self.manifest.write_bytes(before)
        plan=read_json(self.out/"upload-plan.json")
        p=(self.out/plan[0]["local"]).resolve();p.write_bytes(b"x"*p.stat().st_size)
        with self.assertRaisesRegex(ValueError,"bytes or SHA"):
            verify_candidate(self.manifest,None,self.out)

    def test_candidate_portable_after_directory_move(self):
        self.go(limit=1)
        other=self.root/"copied"
        other.mkdir()
        shutil.copytree(self.cache,other/"cache")
        shutil.copytree(self.out,other/"out")
        self.assertTrue(verify_candidate(self.manifest,None,other/"out")["verified"])

    def test_failure_isolated_and_publication_blocked(self):
        def fail_one(r,*args):
            if r["id"]==row(1)["id"]:
                raise ValueError("network fixture")
            return fake_prepare(r,*args)
        result=self.go(limit=2,prepare=fail_one)
        self.assertEqual((result["prepared"],result["failed"]),(1,1))
        self.assertFalse(result["publish_ready"])
        self.assertEqual(result["results"][0]["status"],"failed_original_retained")
        with self.assertRaisesRegex(ValueError,"failed"):
            verify_candidate(self.manifest,None,self.out)

    def test_reject_excessive_bytes_and_duplicates(self):
        result=self.go(limit=1,budget=1)
        self.assertEqual(result["prepared"],0)
        self.assertEqual(result["failed"],1)
        e,_plan,*_=fake_prepare(row(),self.cache,self.source,True)
        with self.assertRaisesRegex(ValueError,"duplicate sidecar"):
            catalog_sidecar({"schemaVersion":1,"items":[e,e]})
        e["poster"]["r2_key"]="media/fake.jpg"
        with self.assertRaisesRegex(ValueError,"poster"):
            catalog_sidecar({"schemaVersion":1,"items":[e]})

    def test_faststart_checks_real_mp4_box_order(self):
        p=self.root/"fixture.mp4"
        def box(k,data=b""):
            return (8+len(data)).to_bytes(4,"big")+k+data
        p.write_bytes(box(b"ftyp")+box(b"moov")+box(b"mdat"))
        self.assertTrue(faststart(p))
        p.write_bytes(box(b"ftyp")+box(b"mdat",b"moov")+box(b"moov"))
        self.assertFalse(faststart(p))

    def test_output_cannot_replace_published_input(self):
        self.go(limit=1)
        path=self.out/"candidate-sidecar.json"
        old=path.read_bytes()
        with self.assertRaisesRegex(ValueError,"overwrite"):
            self.go(limit=1,published=path)
        self.assertEqual(path.read_bytes(),old)


if __name__=="__main__":
    unittest.main()
