import json
import re
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET

from scripts.pro.billionaires_public_seo import generate, PROFILE_BASE, ORIGIN

NOW = datetime(2026, 12, 30, tzinfo=timezone.utc)


def person(name, rank, worth):
    return {"nameEn": name, "name": "演示 " + name, "rank": rank, "worth": worth,
            "country": "美国", "industry": "科技", "source": "Example & <unsafe>",
            "change": None, "changePct": None, "privateSecret": "DO_NOT_RENDER"}


class SeoTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.site = Path(self.temp.name)
        self.app = self.site / "apps/billionaires"
        self.app.mkdir(parents=True)
        self.data = {"source": "Forbes Real-Time Billionaires", "asOf": "2026-12-29",
                     "updatedAt": "2026-12-29T23:26:31Z", "frequency": "daily", "status": "ok",
                     "count": 3330, "totalWorth": 1000,
                     "people": [person("Elon Musk", 1, 100), person("Jeff Bezos", 2, 75)],
                     "ooglexAccess": {"mode": "preview", "presentation": "top-n-paywall", "topN": 10,
                                      "visiblePeople": 2, "fullPeople": 3330}}
        self.index = self.app / "index.html"
        self.index.write_text("<html><body><h1>Existing listing</h1></body></html>")
        self.sitemap = self.site / "sitemap.xml"
        self.sitemap.write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.ooglex.com/</loc></url></urlset>')
        self.write()

    def write(self):
        (self.app / "data.json").write_text(json.dumps(self.data))

    def urls(self):
        return [x.text for x in ET.parse(self.sitemap).findall("{*}url/{*}loc")]

    def test_bilingual_and_escaped_public_pages(self):
        self.assertEqual(generate(self.site, NOW), (4, 4))
        self.assertEqual(len(self.urls()), 5)
        for suffix, language in (("", "zh-CN"), ("en/", "en")):
            path = self.app / "profiles/elon-musk" / suffix / "index.html"
            page = path.read_text()
            self.assertIn(f'lang="{language}"', page)
            self.assertIn(f'rel="canonical" href="{ORIGIN}{PROFILE_BASE}elon-musk/{suffix}"', page)
            self.assertIn('hreflang="zh-CN"', page)
            self.assertIn('hreflang="en"', page)
            self.assertIn("Example &amp; &lt;unsafe&gt;", page)
            self.assertNotIn("DO_NOT_RENDER", page)
            self.assertIn("2026-12-29T23:26:31Z", page)
            self.assertIn("$100.00B", page)
            self.assertIn("10.00%", page)
            self.assertIn("jeff-bezos/", page)
            schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page).group(1))
            self.assertEqual(schema["@type"], "WebPage")
            self.assertEqual(schema["inLanguage"], language)
        self.assertIn("Existing listing", self.index.read_text())
        self.assertIn("elon-musk/", self.index.read_text())
        self.assertIn("https://www.ooglex.com/", self.urls())

    def test_full_payload_rejected_before_writes(self):
        for access in ({}, {"mode":"full"}, {**self.data["ooglexAccess"], "visiblePeople":11}):
            with self.subTest(access=access):
                self.data["ooglexAccess"] = access
                self.write()
                with self.assertRaises(ValueError):
                    generate(self.site, NOW)
                self.assertFalse((self.app / "profiles").exists())
                self.assertEqual(len(self.urls()), 1)

    def test_over_cap_rejected_even_with_preview_label(self):
        self.data["people"] = [person(f"Person {i}", i+1, 1) for i in range(11)]
        self.data["ooglexAccess"]["visiblePeople"] = 11
        self.write()
        with self.assertRaises(ValueError):
            generate(self.site, NOW)

    def test_stale_snapshot_noindex_and_not_in_sitemap(self):
        self.assertEqual(generate(self.site, datetime(2027,1,5,tzinfo=timezone.utc)), (4, 0))
        self.assertEqual(len(self.urls()), 1)
        self.assertIn('noindex,follow', (self.app / "profiles/elon-musk/index.html").read_text())

    def test_ambiguous_slugs_and_invalid_numbers_omitted(self):
        self.data["people"] = [person("A B", 1, 100), person("A-B", 2, 90), person("Valid", 3, 80),
                               person("Bad", 4, float("nan"))]
        self.data["ooglexAccess"]["visiblePeople"] = 4
        self.write()
        self.assertEqual(generate(self.site, NOW), (2, 2))
        self.assertFalse((self.app / "profiles/a-b").exists())
        self.assertFalse((self.app / "profiles/bad").exists())

    def test_rebuild_removes_old_page_and_links(self):
        generate(self.site, NOW)
        self.data["people"] = [self.data["people"][0], person("New Person", 2, 65)]
        self.write()
        self.assertEqual(generate(self.site, NOW), (4, 4))
        self.assertFalse((self.app / "profiles/jeff-bezos").exists())
        self.assertNotIn("jeff-bezos", self.index.read_text())
        self.assertNotIn("jeff-bezos", " ".join(self.urls()))
        self.assertEqual(self.index.read_text().count("billionaire-seo-v1:start"), 1)

    def test_unowned_directory_not_overwritten(self):
        folder = self.app / "profiles"
        folder.mkdir()
        valuable = folder / "existing.html"
        valuable.write_text("existing")
        with self.assertRaises(ValueError):
            generate(self.site, NOW)
        self.assertEqual(valuable.read_text(), "existing")


if __name__ == "__main__":
    unittest.main()
