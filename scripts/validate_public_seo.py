#!/usr/bin/env python3
"""Fail a Pages build if its submitted public URLs lose indexability metadata."""
import argparse
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
SITE = "www.ooglex.com"


class Head(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.in_title = False
        self.title = ""
        self.descriptions = []
        self.canonicals = []
        self.directives = set()
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        if not self.in_head:
            return
        attrs = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "meta":
            name = (attrs.get("name") or "").lower()
            content = attrs.get("content") or ""
            if name == "description":
                self.descriptions.append(content.strip())
            elif name in {"robots", "googlebot"}:
                self.directives.update(re.split(r"[,\s]+", content.lower()))
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonicals.append(attrs.get("href") or "")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        elif tag == "head":
            self.in_head = False

    def handle_data(self, data):
        if self.in_head and self.in_title:
            self.title += data


def validate(root):
    urls = [(el.text or "").strip() for el in ET.parse(root / "sitemap.xml").findall("s:url/s:loc", NS)]
    errors = []
    if not urls or len(urls) != len(set(urls)):
        errors.append("sitemap must contain nonempty, unique URLs")
    for url in urls:
        p = urlsplit(url)
        if (p.scheme != "https" or p.netloc != SITE or p.query or p.fragment
                or not p.path.startswith("/") or ".." in p.path.split("/")):
            errors.append(f"{url}: expected a canonical public HTTPS URL")
            continue
        path = root / p.path.lstrip("/")
        if p.path.endswith("/"):
            path /= "index.html"
        if not path.is_file():
            errors.append(f"{url}: missing HTML file {path}")
            continue
        head = Head(path.read_text(encoding="utf-8"))
        if not head.title.strip() or not any(head.descriptions):
            errors.append(f"{url}: missing title or description")
        if head.canonicals != [url]:
            errors.append(f"{url}: expected one self-canonical, got {head.canonicals}")
        if head.directives & {"noindex", "none"}:
            errors.append(f"{url}: public sitemap page is blocked from indexing")
    account = root / "account/index.html"
    if not account.is_file():
        errors.append("account/index.html is missing")
    elif "noindex" not in Head(account.read_text(encoding="utf-8")).directives:
        errors.append("account/index.html must remain noindex")
    return urls, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="published Pages artifact directory")
    args = parser.parse_args()
    urls, errors = validate(args.root)
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"SEO index policy PASS: {len(urls)} unique indexable sitemap URLs; login page noindex")
