"""Synthetic fixture validates registration gates, not DCC animation correctness."""
import json
import struct
import tempfile
import unittest
from pathlib import Path
from register_exports import prepare, digest


class RegisterExportsTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        d=Path(self.tmp.name)
        self.source=d/"source.glb"
        doc={"extras":{"frames":2,"fps":30,"joint_count":1},
             "skins":[{"joints":[0]}],"animations":[{"channels":[{"target":{"path":"rotation"}}]}]}
        j=json.dumps(doc).encode()
        j+=b" "*((-len(j))%4)
        self.source.write_bytes(struct.pack("<4sIII4s",b"glTF",2,20+len(j),len(j),b"JSON")+j)
        self.bvh=d/"motion.bvh"
        self.bvh.write_text("HIERARCHY\nROOT pelvis\n{\nOFFSET 0 0 0\nCHANNELS 6 Xposition Yposition Zposition Zrotation Xrotation Yrotation\nEnd Site\n{\nOFFSET 0 0 0\n}\n}\nMOTION\nFrames: 2\nFrame Time: 0.033333333\n0 0 0 0 0 0\n0 0 0 0 0 0\n")
        self.fbx=d/"motion.fbx"
        self.fbx.write_bytes(b"Kaydara FBX Binary  \x00\x1a\x00fixture")
        sha=digest(self.source)
        common={"status":"PASS","frames":2,"fps":30,"joints":1,"checked_joint_frames":2}
        self.data={"source_sha256":sha,"source_unchanged":True,
            "bvh":dict(common,sha256=digest(self.bvh),bytes=self.bvh.stat().st_size,channels=6,
                       max_local_rotation_error_rad=0,max_root_translation_error_m=0),
            "fbx":dict(common,source_sha256=sha,source_unchanged=True,fbx_sha256=digest(self.fbx),
                       fbx_bytes=self.fbx.stat().st_size,hierarchy_unchanged=True,with_white_mesh=False,
                       max_joint_position_error_m=0,root_max_position_error_m=0,max_world_rest_relative_rotation_error_deg=0)}
        self.report=d/"report.json"

    def plan(self):
        self.report.write_text(json.dumps(self.data))
        return prepare("a"*32,self.source,self.report,{"bvh":self.bvh,"fbx":self.fbx})

    def test_exact_fixture(self):
        self.assertEqual(len(self.plan()["files"]),2)

    def test_tamper(self):
        self.fbx.write_bytes(self.fbx.read_bytes()+b"bad")
        with self.assertRaises(ValueError):self.plan()

    def test_wrong_source(self):
        self.data["source_sha256"]="9"*64
        with self.assertRaises(ValueError):self.plan()

    def test_failed_qa(self):
        self.data["fbx"]["status"]="FAIL"
        with self.assertRaises(ValueError):self.plan()

    def test_invalid_bvh_data_even_with_matching_hash(self):
        self.bvh.write_text(self.bvh.read_text().replace("0 0 0 0 0 0\n","0 0 0 0 0 nan\n"))
        self.data["bvh"].update(sha256=digest(self.bvh),bytes=self.bvh.stat().st_size)
        with self.assertRaises(ValueError):self.plan()


if __name__=="__main__":
    unittest.main()
