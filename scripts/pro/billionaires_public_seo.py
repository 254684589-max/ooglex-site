"""Generate bilingual, crawlable profiles exclusively from the FREE preview.

Invoked after apply_billionaires_cutover; never reads repository full data or
the private entitlement payload. Generated output stays in the .site artifact.
"""
from __future__ import annotations

import html
import json
import math
import re
import shutil
import unicodedata
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ORIGIN = "https://www.ooglex.com"
BASE = "/apps/billionaires/"
PROFILE_BASE = BASE + "profiles/"
SOURCE_URL = "https://www.forbes.com/real-time-billionaires/"
MAX_PUBLIC = 10
START = "<!-- billionaire-seo-v1:start -->"
END = "<!-- billionaire-seo-v1:end -->"
OWNER = ".ooglex-seo-v1-generated"
COUNTRY_EN = {"美国":"United States", "西班牙":"Spain", "法国":"France", "中国":"China",
              "印度":"India", "墨西哥":"Mexico", "加拿大":"Canada", "德国":"Germany",
              "日本":"Japan", "意大利":"Italy", "中国香港":"Hong Kong", "香港":"Hong Kong",
              "英国":"United Kingdom", "瑞士":"Switzerland"}
INDUSTRY_EN = {"科技":"Technology", "时尚零售":"Fashion & retail", "金融投资":"Finance & investments",
               "电信":"Telecom", "能源":"Energy", "制造":"Manufacturing", "房地产":"Real estate",
               "食品饮料":"Food & beverage"}


def esc(value):
    return html.escape(str(value), quote=True)


def num(value):
    return isinstance(value, (float, int)) and not isinstance(value, bool) and math.isfinite(value)


def slug(name):
    ascii_name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_name).strip("-")


def display(value, fallback="—"):
    return str(value) if isinstance(value, str) and value.strip() else fallback


def url(key, lang="zh"):
    return PROFILE_BASE + key + ("/en/" if lang == "en" else "/")


def patch_region(text, payload, closing):
    """Replace only our own delimited region, preserving other page content."""
    pattern = re.compile(re.escape(START) + r".*?" + re.escape(END), re.S)
    if text.count(START) != text.count(END) or text.count(START) > 1:
        raise ValueError("ambiguous SEO region")
    text = pattern.sub("", text)
    if text.count(closing) != 1:
        raise ValueError(f"expected one {closing}")
    return text.replace(closing, START + "\n" + payload + "\n" + END + "\n" + closing, 1)


def read_preview(site):
    d = json.loads((site / "apps/billionaires/data.json").read_text(encoding="utf-8"))
    rows = d.get("people")
    a = d.get("ooglexAccess") or {}
    if (not isinstance(rows, list) or not 0 < len(rows) <= MAX_PUBLIC
            or a.get("mode") != "preview" or a.get("presentation") != "top-n-paywall"
            or a.get("topN") != MAX_PUBLIC or a.get("visiblePeople") != len(rows)
            or not isinstance(a.get("fullPeople"), int) or a["fullPeople"] < len(rows)):
        raise ValueError("SEO requires the validated Top 10 FREE preview; refusing full or invalid payload")
    if d.get("source") != "Forbes Real-Time Billionaires" or d.get("demo"):
        raise ValueError("unrecognized or demo billionaire source")
    return d, rows


def eligible(rows):
    options = []
    for p in rows:
        if not isinstance(p, dict):
            continue
        en = display(p.get("nameEn"), "")
        key = slug(en)
        rank, worth = p.get("rank"), p.get("worth")
        if (not key or len(key) > 120 or not isinstance(rank, int) or isinstance(rank, bool)
                or rank < 1 or not num(worth) or worth < 1):
            continue
        options.append((key, p))
    # Ambiguous identities are intentionally omitted, not merged or renamed.
    count = {k: sum(k == other for other, _ in options) for k, _ in options}
    return [(k, p) for k, p in options if count[k] == 1]


def freshness(d, now):
    try:
        updated = datetime.fromisoformat(d["updatedAt"].replace("Z", "+00:00"))
        as_of = datetime.strptime(d["asOf"], "%Y-%m-%d").date()
        hours = (now - updated).total_seconds() / 3600
        days = (now.date() - as_of).days
        return d.get("status") == "ok" and d.get("frequency") == "daily" and -1 <= hours <= 72 and 0 <= days <= 3
    except (KeyError, ValueError, TypeError, AttributeError):
        return False


def money(n):
    return f"${n:,.2f}B" if num(n) else "—"


def signed(n):
    return f"{n:+,.2f}%" if num(n) else "—"


def render(p, key, d, others, lang, indexable):
    en = lang == "en"
    name_en = display(p.get("nameEn"))
    name_zh = display(p.get("name"), name_en)
    name = name_en if en else name_zh
    alternative = name_zh if en else name_en
    worth, rank = p["worth"], p["rank"]
    title = (f"{name} Net Worth & World Billionaire Rank | Ooglex" if en else
             f"{name}身价・全球富豪排名 | Ooglex")
    description = (f"{name}: estimated net worth, global rank, wealth source and peer comparisons in the public billionaire snapshot."
                   if en else f"查看{name}的估算身价、全球富豪排名、财富来源及公开榜单同侪对比。")
    canonical = ORIGIN + url(key, lang)
    as_of = display(d.get("asOf"))
    updated = display(d.get("updatedAt"))
    country = display(p.get("country"))
    industry = display(p.get("industry"))
    if en:
        country = COUNTRY_EN.get(country, country)
        industry = INDUSTRY_EN.get(industry, industry)
    wealth_source = display(p.get("source"))
    full_total = d.get("totalWorth")
    share = (f"{worth / full_total * 100:.2f}%" if num(full_total) and full_total >= worth else "—")
    change = p.get("change")
    delta = f"{'+' if change >= 0 else '−'}{money(abs(change))}" if num(change) else "—"
    fields = (
        (("World rank" if en else "全球排名"), f"#{rank}"),
        (("Net worth (USD)" if en else "估算身价（美元）"), money(worth)),
        (("Change vs. reference" if en else "较参考时点变动"), delta),
        (("Change %" if en else "变动比例"), signed(p.get("changePct"))),
        (("Country / citizenship" if en else "国家／国籍"), country),
        (("Industry" if en else "行业"), industry),
        (("Wealth source" if en else "财富来源"), wealth_source),
        (("Share of full list wealth" if en else "占全榜总财富比例"), share),
    )
    pairs = "".join(f"<div><dt>{esc(label)}</dt><dd>{esc(value)}</dd></div>" for label, value in fields)
    peer_rows = []
    for other_key, other in sorted(others, key=lambda item: (abs(item[1]["rank"] - rank), item[1]["rank"], item[0])):
        if other_key == key:
            continue
        n = display(other.get("nameEn") if en else other.get("name"), other.get("nameEn") or "—")
        diff = worth - other["worth"]
        peer_rows.append(f'<tr><th scope="row"><a href="{url(other_key, lang)}">{esc(n)}</a></th>'
                         f'<td>#{other["rank"]}</td><td>{esc(money(other["worth"]))}</td>'
                         f'<td>{esc(("+" if diff >= 0 else "−") + money(abs(diff)))}</td></tr>')
        if len(peer_rows) == 4:
            break
    peers = "".join(peer_rows)
    stale = ("" if indexable else
             '<p class="warning">' + ("Snapshot may be stale or unavailable; check the original source."
                                      if en else "当前快照已过期或状态异常，请核对原始数据源。") + "</p>")
    explanation = ("Net worth is an estimate, not cash available for spending. Changes use a previous reference estimate, which may differ from a calendar day. The share uses the already-public aggregate total; comparisons only cover people in the free preview. No historical series is claimed."
                   if en else "身价是估算值，并非可支配现金；变动按上一参考估值计算，不一定对应自然日。财富占比使用公开榜单总财富，比较仅覆盖免费预览中的人物；本页不提供历史走势。")
    html_lang = "en" if en else "zh-CN"
    structured = json.dumps({"@context": "https://schema.org", "@type": "WebPage",
                             "name": title, "description": description, "url": canonical,
                             "inLanguage": html_lang, "citation": SOURCE_URL,
                             "about": {"@type": "Person", "name": name,
                                       "alternateName": alternative}},
                            ensure_ascii=False).replace("<", "\\u003c").replace("&", "\\u0026")
    return f"""<!doctype html>
<html lang="{html_lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(description)}">
<meta name="robots" content="{'index,follow' if indexable else 'noindex,follow'}">
<link rel="canonical" href="{canonical}">
<link rel="alternate" hreflang="zh-CN" href="{ORIGIN + url(key)}">
<link rel="alternate" hreflang="en" href="{ORIGIN + url(key, 'en')}">
<link rel="alternate" hreflang="x-default" href="{ORIGIN + url(key)}">
<meta property="og:type" content="website"><meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}"><meta property="og:url" content="{canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image" content="{ORIGIN}/assets/og-cover.png">
<script type="application/ld+json">{structured}</script>
<link rel="icon" href="/assets/favicon.svg">
<style>
*{{box-sizing:border-box}}body{{margin:0;font:16px/1.65 system-ui,-apple-system,sans-serif;color:#18212e;background:#f6f7f9}}
main{{max-width:880px;margin:auto;padding:24px 16px 60px;overflow-wrap:anywhere}}
nav{{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;margin-bottom:32px}}
a{{color:#1855a6;text-decoration:underline;text-underline-offset:3px}}a:focus-visible{{outline:2px solid #1957ac;outline-offset:4px}}
h1{{font-size:clamp(1.65rem,5vw,2.6rem);line-height:1.2;margin:0}}h2{{font-size:1.15rem;margin:0 0 14px}}
p{{margin:8px 0 16px}}.secondary{{color:#536174}}.panel{{background:white;border:1px solid #dce2eb;border-radius:14px;padding:20px;margin:18px 0}}
dl{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0}}dl div{{background:#f5f7fa;padding:12px;border-radius:8px}}dt{{font-size:.84rem;color:#536174}}dd{{font-weight:700;margin:4px 0 0;font-variant-numeric:tabular-nums}}
table{{width:100%;border-collapse:collapse;font-size:.88rem;font-variant-numeric:tabular-nums}}th,td{{padding:10px 4px;text-align:left;border-bottom:1px solid #e1e6ec;overflow-wrap:anywhere}}td{{text-align:right}}.warning{{padding:10px;border:1px solid #b68012;color:#704800;background:#fff8e6}}
@media(max-width:420px){{main{{padding:16px 12px 32px}}.panel{{padding:12px}}dl{{gap:8px}}dl div{{padding:9px}}table{{font-size:.78rem}}}}
</style></head>
<body><main><nav><a href="{BASE}">{'← Global billionaire ranking' if en else '← 全球富豪排行榜'}</a><a href="{url(key, 'zh' if en else 'en')}" lang="{'zh-CN' if en else 'en'}">{'中文' if en else 'English'}</a></nav>
<h1>{esc(name)}{' · Net worth' if en else ' · 身价'}</h1>
<p class="secondary">{esc(alternative) if alternative != name else ''} · {'Public daily snapshot' if en else '公开日频快照'} · {esc(as_of)}</p>
{stale}<section class="panel"><h2>{'Wealth overview' if en else '财富概览'}</h2><dl>{pairs}</dl></section>
<section class="panel"><h2>{'Comparison with nearby public ranks' if en else '与公开榜单相近名次对比'}</h2>
<table><thead><tr><th>{'Name' if en else '姓名'}</th><th>{'Rank' if en else '排名'}</th><th>{'USD' if en else '身价（美元）'}</th><th>{'Difference' if en else '本人与其差额'}</th></tr></thead><tbody>{peers}</tbody></table>
<p class="secondary">{'B = billion USD' if en else 'B = 十亿美元'}</p></section>
<section class="panel"><h2>{'Data and methodology' if en else '数据来源与说明'}</h2>
<p>{'Source' if en else '数据来源'}: <a href="{SOURCE_URL}">Forbes Real-Time Billionaires</a><br>
{'Snapshot date' if en else '数据日期'}: {esc(as_of)}<br>{'Updated (UTC)' if en else '更新时间（UTC）'}: {esc(updated)}<br>{'Frequency: daily snapshot, not live' if en else '频率：每日快照，非实时行情'}</p>
<p>{esc(explanation)}</p></section><footer><a href="/">Ooglex</a> · <a href="{BASE}">{'View full public ranking preview' if en else '查看公开榜单预览'}</a></footer>
</main></body></html>
"""


def generate(site: Path, now=None):
    now = now or datetime.now(timezone.utc)
    data, rows = read_preview(site)
    options = eligible(rows)
    fresh = freshness(data, now)
    folder = site / "apps/billionaires/profiles"
    index = site / "apps/billionaires/index.html"
    sitemap = site / "sitemap.xml"
    index_text = index.read_text(encoding="utf-8")
    sitemap_text = sitemap.read_text(encoding="utf-8")
    # Refuse to overwrite an unrelated path or malformed sitemap.
    if folder.exists() and not (folder / OWNER).is_file():
        raise ValueError("profile directory already exists and is not generator-owned")
    ET.fromstring(sitemap_text)
    links = []
    entries = []
    rendered = []
    for key, p in options:
        links.append(f'<li><a href="{url(key)}">{esc(display(p.get("name"), p["nameEn"]))}</a> · <a href="{url(key, "en")}" lang="en">{esc(p["nameEn"])}</a></li>')
        for lang in ("zh", "en"):
            path = folder / key / ("en/index.html" if lang == "en" else "index.html")
            rendered.append((path, render(p, key, data, options, lang, fresh)))
            if fresh:
                entries.append(f'  <url><loc>{ORIGIN + url(key, lang)}</loc><lastmod>{esc(data["asOf"])}</lastmod></url>')
    section = ('<section class="ogx-about" style="max-width:760px;margin:24px auto;padding:18px 16px;overflow-wrap:anywhere">'
               '<h2>公开富豪详情 / Public profiles</h2><p>仅限本期免费预览人物。</p><ul>'
               + "".join(links) + '</ul></section>') if links else ""
    new_index = patch_region(index_text, section, "</body>")
    new_sitemap = patch_region(sitemap_text, "\n".join(entries), "</urlset>")
    root = ET.fromstring(new_sitemap)
    locs = [e.text for e in root.findall("{*}url/{*}loc")]
    if len(locs) != len(set(locs)):
        raise ValueError("duplicate sitemap URL")
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)
    (folder / OWNER).write_text("Generated only from validated FREE preview.\n", encoding="utf-8")
    for path, content in rendered:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    index.write_text(new_index, encoding="utf-8")
    sitemap.write_text(new_sitemap, encoding="utf-8")
    print(f"Billionaire SEO: {len(options)} public identities, {len(rendered)} pages, {len(entries)} sitemap URLs")
    return len(rendered), len(entries)
