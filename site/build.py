#!/usr/bin/env python3
"""Builds the static blog (served by GitHub Pages) from the Markdown articles.

The Markdown in articles/<slug>/README.md is the single source of truth: GitHub renders it
directly, and this script turns the same file into a styled HTML page.

    python site/build.py --base-url https://mifurm.github.io/blog --out _site
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import math
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlparse

from bs4 import BeautifulSoup, NavigableString
from jinja2 import Environment, FileSystemLoader, select_autoescape
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent.parent
SITE = Path(__file__).resolve().parent
ARTICLES = ROOT / "articles"
WORDS_PER_MINUTE = 215

# The first article predates the `og_image_alt` field in article.json. Every newer article must set it.
LEGACY_OG_IMAGE_ALT = {
    "beyond-data-residency": "Cover: an AI core inside a dashed isolation boundary, disconnected from the cloud.",
}

# The first article keeps its original table markup byte for byte. Newer articles get keyboard-focusable
# table regions, which axe requires for tables that scroll horizontally on narrow screens.
LEGACY_TABLE_MARKUP = {"beyond-data-residency"}

ALERTS = {
    "NOTE": ("Note", "info"),
    "TIP": ("Tip", "lightbulb"),
    "IMPORTANT": ("Important", "megaphone"),
    "WARNING": ("Warning", "alert"),
    "CAUTION": ("Caution", "octagon"),
}


def github_slug(text: str, seen: dict[str, int]) -> str:
    """Heading ids that match GitHub's anchors so the README's contents links work on both."""
    slug = re.sub(r"[^\w\- ]", "", text.strip().lower()).replace(" ", "-")
    n = seen.get(slug, 0)
    seen[slug] = n + 1
    return slug if n == 0 else f"{slug}-{n}"


def strip_blocks(md: str) -> str:
    """Removes the GitHub-only header and contents blocks (the site renders its own)."""
    md = re.sub(r"<!-- header:start -->.*?<!-- header:end -->\s*", "", md, flags=re.S)
    md = re.sub(r"<!-- toc:start -->.*?<!-- toc:end -->\s*", "", md, flags=re.S)
    return md


def svg_size(path: Path) -> tuple[int, int] | None:
    if path.suffix != ".svg" or not path.exists():
        return None
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', path.read_text(encoding="utf8")[:600])
    return (round(float(m.group(1))), round(float(m.group(2)))) if m else None


def inner_html(tag) -> str:
    return "".join(str(c) for c in tag.contents)


def postprocess(body: str, article_dir: Path) -> tuple[str, list[dict], int, list[str]]:
    soup = BeautifulSoup(body, "html.parser")
    problems: list[str] = []

    # --- GitHub-style alerts -> callouts
    for bq in soup.find_all("blockquote"):
        first = bq.find("p")
        if not first:
            continue
        m = re.match(r"\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*", first.get_text())
        if not m:
            continue
        kind = m.group(1)
        label, icon = ALERTS[kind]
        for node in list(first.children):
            if isinstance(node, NavigableString):
                cleaned = re.sub(r"^\s*\[!" + kind + r"\]\s*", "", str(node))
                node.replace_with(cleaned)
            break
        aside = soup.new_tag("aside", attrs={"class": f"callout callout-{kind.lower()}", "role": "note"})
        title = soup.new_tag("div", attrs={"class": "callout-title"})
        title.append(BeautifulSoup(f'<span class="callout-icon" data-icon="{icon}" aria-hidden="true"></span>', "html.parser"))
        title.append(label)
        aside.append(title)
        for child in list(bq.children):
            aside.append(child.extract())
        bq.replace_with(aside)

    # --- the README links each figure to its full-size SVG for github.com; the site uses its own lightbox instead
    for link in soup.find_all("a"):
        if link.find("picture"):
            link.unwrap()

    # --- figures: <p align=center><picture>..</picture><br><sub>caption</sub></p> -> <figure>
    for p in soup.find_all("p", attrs={"align": "center"}):
        pic = p.find("picture")
        if not pic:
            continue
        img = pic.find("img")
        for src in pic.find_all("source"):
            src["data-media"] = src.get("media", "")
        size = svg_size(article_dir / img["src"]) if not img["src"].startswith("http") else None
        if size:
            img["width"], img["height"] = str(size[0]), str(size[1])
        else:
            img.attrs.pop("width", None)
        img["loading"] = "lazy"
        img["decoding"] = "async"
        fig = soup.new_tag("figure", attrs={"class": "fig"})
        fig.append(pic.extract())
        sub = p.find("sub")
        if sub:
            cap = soup.new_tag("figcaption")
            cap.append(BeautifulSoup(inner_html(sub).replace("<b>", "<strong>").replace("</b>", "</strong>"), "html.parser"))
            fig.append(cap)
        p.replace_with(fig)
        if not img.get("alt"):
            problems.append(f"figure image without alt text: {img['src']}")
        if not (article_dir / img["src"]).exists():
            problems.append(f"missing image: {img['src']}")

    # --- tables scroll horizontally on small screens
    for table in soup.find_all("table"):
        attrs = {"class": "table-wrap"}
        if article_dir.name not in LEGACY_TABLE_MARKUP:
            heads = [th.get_text(" ", strip=True) for th in table.find_all("th")]
            attrs.update({"role": "region", "tabindex": "0", "aria-label": "Table: " + ", ".join(heads)})
        wrap = soup.new_tag("div", attrs=attrs)
        table.wrap(wrap)

    # --- headings: GitHub-compatible ids + permalink anchors, collect contents
    seen: dict[str, int] = {}
    toc: list[dict] = []
    for h in soup.find_all(["h2", "h3", "h4"]):
        text = h.get_text()
        hid = github_slug(text, seen)
        h["id"] = hid
        a = soup.new_tag("a", attrs={"class": "anchor", "href": f"#{hid}", "aria-label": f"Link to “{text}”"})
        a.string = "#"
        h.append(a)
        if h.name in ("h2", "h3"):
            toc.append({"level": int(h.name[1]), "id": hid, "text": text})

    # --- external links
    for a in soup.find_all("a", href=True):
        if re.match(r"https?://", a["href"]):
            a["rel"] = "noopener"

    # --- every in-page link must resolve
    ids = {t["id"] for t in toc} | {h["id"] for h in soup.find_all(id=True)}
    for a in soup.find_all("a", href=re.compile(r"^#")):
        if a["href"][1:] not in ids:
            problems.append(f"broken in-page link: {a['href']}")

    # --- reading time from the running text (not captions or the contents list)
    text_only = BeautifulSoup(str(soup), "html.parser")
    for el in text_only.find_all(["figure", "script", "style"]):
        el.decompose()
    words = len(re.findall(r"[\w'’%]+", text_only.get_text(" ")))
    return str(soup), toc, words, problems


def load_article(adir: Path) -> dict:
    meta = json.loads((adir / "article.json").read_text(encoding="utf8"))
    meta["slug"] = adir.name
    meta.setdefault("og_image_alt", LEGACY_OG_IMAGE_ALT.get(adir.name, ""))
    meta["date_obj"] = dt.date.fromisoformat(meta["date"])
    meta["date_display"] = f"{meta['date_obj']:%B} {meta['date_obj'].day}, {meta['date_obj'].year}"
    return meta


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", required=True, help="Public URL of the site root, e.g. https://mifurm.github.io/blog")
    ap.add_argument("--out", default="_site")
    args = ap.parse_args()

    base_url = args.base_url.rstrip("/")
    base_path = urlparse(base_url).path.rstrip("/")  # "" for a root deployment, "/blog" for a project site
    out = (ROOT / args.out).resolve()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)

    site = json.loads((SITE / "site.json").read_text(encoding="utf8"))
    site.update(base_url=base_url, base=base_path)

    env = Environment(loader=FileSystemLoader(SITE / "templates"), autoescape=select_autoescape(["html", "xml"]), trim_blocks=True, lstrip_blocks=True)
    md = MarkdownIt("commonmark", {"html": True, "typographer": False}).enable("table").enable("strikethrough")

    shutil.copytree(SITE / "static", out / "assets")
    (out / ".nojekyll").write_text("")

    articles, all_problems = [], []
    for adir in sorted(p for p in ARTICLES.iterdir() if (p / "article.json").exists()):
        meta = load_article(adir)
        if not meta["og_image_alt"]:
            all_problems.append(f"{adir.name}: article.json needs an og_image_alt describing the social card")
        source = (adir / "README.md").read_text(encoding="utf8")
        body, toc, words, problems = postprocess(md.render(strip_blocks(source)), adir)
        minutes = max(1, round(words / WORDS_PER_MINUTE))
        stated = re.search(r"(\d+) min read", source)
        if stated and int(stated.group(1)) != minutes:
            problems.append(f"README header says {stated.group(1)} min read but the text is {minutes} min ({words} words)")
        all_problems += [f"{adir.name}: {p}" for p in problems]
        meta.update(body=body, toc=[t for t in toc if t["level"] == 2], words=words, minutes=minutes)
        meta["url"] = f"{base_url}/articles/{adir.name}/"
        meta["path"] = f"{base_path}/articles/{adir.name}/"
        meta["image_url"] = f"{base_url}/articles/{adir.name}/{meta['og_image']}"
        articles.append(meta)

        dest = out / "articles" / adir.name
        shutil.copytree(adir / "images", dest / "images")
        (dest / "index.html").write_text(env.get_template("article.html").render(site=site, a=meta, now=dt.date.today()), encoding="utf8")

    articles.sort(key=lambda a: a["date_obj"], reverse=True)
    (out / "index.html").write_text(env.get_template("index.html").render(site=site, articles=articles), encoding="utf8")
    (out / "404.html").write_text(env.get_template("404.html").render(site=site), encoding="utf8")
    (out / "feed.xml").write_text(env.get_template("feed.xml").render(site=site, articles=articles, updated=dt.datetime.now(dt.timezone.utc)), encoding="utf8")
    (out / "sitemap.xml").write_text(env.get_template("sitemap.xml").render(site=site, articles=articles), encoding="utf8")
    (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {base_url}/sitemap.xml\n", encoding="utf8")

    for a in articles:
        print(f"built {a['path']}  ({a['words']} words, {a['minutes']} min read, {len(a['toc'])} sections)")
    if all_problems:
        print("\n".join(f"ERROR {p}" for p in all_problems), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
