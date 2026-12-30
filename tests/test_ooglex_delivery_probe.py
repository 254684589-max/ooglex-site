import importlib.util
import json
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("delivery", Path(__file__).parents[1] / "scripts/performance/measure_delivery.py")
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

def catalog():
    return [{"id": f"r2-{i}", "r2_key": f"media/test-{i}.webm", "lat": 1, "lng": 1} for i in range(100)]

def row(ok=True, detail=None):
    return {"ok": ok, "detail": detail or {}, "wire_bytes": 100, "body_bytes": 200,
            "timing_s": {"time_starttransfer": 0.3, "time_total": 0.7}}

class DeliveryTests(unittest.TestCase):
    def test_header_proxy_boundary(self):
        h = d.headers_final(b"HTTP/1.1 200 CONNECTED\r\nServer: proxy\r\n\r\nHTTP/2 206\r\nContent-Range: bytes 0-1023/5000\r\nSet-Cookie: secret\r\n")
        self.assertEqual(h, {"content-range": "bytes 0-1023/5000"})

    def test_range_206(self):
        b = b"\x1a\x45\xdf\xa3" + bytes(1020)
        self.assertEqual(d.validate("range", 206, {"content-range": "bytes 0-1023/5000"}, b), {})
        for status, r, payload in [(200, "bytes 0-1023/5000", b), (206, "bytes 1-1024/5000", b),
                                   (206, "bytes 0-1023/5000", b[:100]), (206, "bytes 0-1023/5000", bytes(1024))]:
            with self.assertRaises(ValueError):
                d.validate("range", status, {"content-range": r}, payload)

    def test_glb(self):
        b = b"glTF" + (2).to_bytes(4, "little") + (12).to_bytes(4, "little")
        self.assertEqual(d.validate("glb", 200, {}, b), {})
        with self.assertRaises(ValueError):
            d.validate("glb", 200, {}, b + b"a")

    def test_catalog_false_200(self):
        for bad in [{"ok": True, "service": "Ooglex WINDOW CDN"}, catalog()[:2], catalog() + catalog()[:1]]:
            with self.assertRaises(ValueError):
                d.validate("catalog", 200, {}, json.dumps(bad).encode())

    def test_catalog_identity_and_pilot(self):
        rows = catalog()
        rows[0]["r2_key"] = d.PILOT
        rows[0]["variants"] = [{"height": 360}, {"height": 480}]
        info = d.validate("catalog", 200, {}, json.dumps(rows).encode())
        self.assertEqual(info["row_count"], 100)
        self.assertTrue(info["pilot_variants"])
        rows[0]["lng"] = 999
        with self.assertRaises(ValueError):
            d.validate("catalog", 200, {}, json.dumps(rows).encode())

    def test_snapshot_and_wrong_title(self):
        h = {"content-type": "text/html; charset=utf-8"}
        obj = {k: {} for k in ("assetData", "fearData", "macroData", "history", "billionaires")}
        obj["schemaVersion"] = 1
        b = b'<html><title>www.ooglex.com</title><script id="home-snapshot" type="application/json">' + json.dumps(obj).encode() + b'</script></html>'
        self.assertTrue(d.validate("html", 200, h, b, "home")["home_snapshot"])
        with self.assertRaises(ValueError):
            d.validate("html", 200, h, b, "kaykit")
        self.assertFalse(d.validate("html", 200, h, b'<html><title>www.ooglex.com</title></html>', "home")["home_snapshot"])

    def test_gates_pre_post(self):
        data = {k: [row()] for k in d.TARGETS}
        data["lite_catalog"] = [row(False)]
        self.assertEqual(d.gates(data, "baseline", False)["lite_catalog"], "PENDING")
        self.assertEqual(d.gates(data, "post", False)["lite_catalog"], "FAIL")
        self.assertEqual(d.gates(data, "baseline", False)["home_snapshot"], "PENDING")
        data["home"] = [row(detail={"home_snapshot": True})]
        detail = {"identities": [["a", "media/a.webm"]]}
        data["full_catalog"] = [row(detail=detail)]
        data["lite_catalog"] = [row(detail=detail)]
        self.assertEqual(d.gates(data, "post", False)["catalog_parity"], "PASS")
        self.assertEqual(d.gates(data, "post", True)["pilot_variants_metadata"], "FAIL")
        data["lite_catalog"] = [row(detail={"identities": []})]
        self.assertEqual(d.gates(data, "post", False)["catalog_parity"], "FAIL")

    def test_success_only_and_comparison(self):
        good = d.summarize([row()])
        bad = d.summarize([row(False)])
        self.assertEqual(bad["median_total_s"], None)
        a = {"schema": 1, "network_label": "A", "targets": {}, "samples": 1, "summary": {"home": good}}
        b = {**a, "summary": {"home": bad}}
        self.assertIsNone(d.comparison(a, b)["targets"]["home"]["median_total_delta_s"])
        self.assertFalse(d.comparison(a, {**b, "network_label": "B"})["comparable"])

if __name__ == "__main__":
    unittest.main()
