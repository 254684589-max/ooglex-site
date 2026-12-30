"""Offline tests with synthetic fixtures; no production data committed."""
import json
import tempfile
import unittest
from pathlib import Path
from build_home_snapshot import compact_snapshot, encode, install, MAX_BYTES


class HomeSnapshotTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / ".site"
        self.root.mkdir()
        (self.root / "index.html").write_text('<script id="home-snapshot" type="application/json">null</script>')
        self.data = {
            "apps/asset-tracker/data.json": {"source": "fixture", "assets": [{"name": "标普500", "price": 1234, "returns": {"d1": 1, "other": 7}, "secret": "not-rendered"}, {"name": "other", "price": 1}]},
            "apps/fear-greed/data.json": {"score": 52, "source": "fixture"},
            "apps/macro-radar/data.json": {"ooglexAccess": {"mode": "preview", "ratio": .1}, "signals": [{"key": "credit", "score": 42, "detail": "not-rendered"}], "regime": {"score": 47}},
            "apps/macro-radar/history.json": {"ooglexAccess": {"mode": "preview", "ratio": .1, "visiblePoints": 2, "fullPoints": 20}, "regime": [41, 48], "dates": ["2026-01-01", "2026-01-02"]},
            "apps/billionaires/data.json": {"ooglexAccess": {"mode": "preview", "topN": 10, "visiblePeople": 1, "fullPeople": 20}, "people": [{"name": "</script><img>", "worth": 10, "extra": "not-rendered"}]},
        }
        self.write()

    def write(self):
        for rel, v in self.data.items():
            p = self.root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(json.dumps(v), encoding="utf-8")

    def test_projection_and_safe_embedding(self):
        data = compact_snapshot(self.root)
        self.assertEqual(len(data["assetData"]["assets"]), 1)
        self.assertEqual(data["assetData"]["assets"][0]["returns"], {"d1": 1})
        raw = install(self.root)
        self.assertNotIn("not-rendered", raw)
        self.assertNotIn("</script>", raw)
        self.assertLess(len(raw.encode()), MAX_BYTES)
        self.assertEqual(json.loads(raw), data)
        self.assertEqual(install(self.root, True), raw)
        self.assertEqual(install(self.root), raw)

    def test_reject_unmarked_full_payloads(self):
        for rel in ("apps/macro-radar/data.json", "apps/macro-radar/history.json", "apps/billionaires/data.json"):
            with self.subTest(rel=rel):
                access = self.data[rel].pop("ooglexAccess")
                self.write()
                with self.assertRaisesRegex(ValueError, "public preview marker"):
                    compact_snapshot(self.root)
                self.data[rel]["ooglexAccess"] = access

    def test_reject_excess_history(self):
        d = self.data["apps/macro-radar/history.json"]
        d["ooglexAccess"]["fullPoints"] = 10
        self.write()
        with self.assertRaisesRegex(ValueError, "history"):
            compact_snapshot(self.root)

    def test_reject_excess_billionaires(self):
        d = self.data["apps/billionaires/data.json"]
        d["people"] *= 11
        d["ooglexAccess"]["visiblePeople"] = 11
        self.write()
        with self.assertRaisesRegex(ValueError, "Top 10"):
            compact_snapshot(self.root)

    def test_reject_demo_and_invalid_budget(self):
        self.data["apps/fear-greed/data.json"]["demo"] = True
        self.write()
        with self.assertRaisesRegex(ValueError, "demo"):
            compact_snapshot(self.root)
        with self.assertRaisesRegex(ValueError, "exceeds"):
            encode({"value": "x" * MAX_BYTES})

    def test_verify_detects_altered_snapshot(self):
        install(self.root)
        p = self.root / "index.html"
        p.write_text(p.read_text().replace('"score":52', '"score":53'))
        with self.assertRaisesRegex(ValueError, "differs"):
            install(self.root, True)

    def test_reject_root_other_than_public_artifact(self):
        with self.assertRaisesRegex(ValueError, "built .site"):
            install(Path(self.tmp.name))


if __name__ == "__main__":
    unittest.main()
