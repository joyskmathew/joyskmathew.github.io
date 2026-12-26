#!/usr/bin/env python3
"""Fetch enabled cybersecurity RSS/Atom feeds into _data/cybernews.json."""

from __future__ import annotations

import datetime as dt
import email.utils
import html
import json
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FEEDS_FILE = ROOT / "_data" / "cybernews_feeds.yml"
OUTPUT_FILE = ROOT / "_data" / "cybernews.json"

MAX_ITEMS_PER_FEED = 10
MAX_TOTAL_ITEMS = 160
MAX_SUMMARY_CHARS = 280
REQUEST_TIMEOUT = 12
USER_AGENT = "Mozilla/5.0 (compatible; 0xCyNj4X-CyberNews-Aggregator/1.0)"

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def parse_feeds_yml(path: Path) -> list[dict[str, str | bool]]:
    """Parse _data/cybernews_feeds.yml without external PyYAML dependency."""
    if not path.exists():
        return []

    feeds: list[dict[str, str | bool]] = []
    current: dict[str, str | bool] | None = None

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or line == "feeds:":
            continue

        if line.startswith("- "):
            if current:
                feeds.append(current)
            current = {"enabled": True, "category": "General Security"}
            line = line[2:].strip()
            if not line:
                continue

        if current is None or ":" not in line:
            continue

        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()

        if (val.startswith('"') and val.endswith('"')) or (
            val.startswith("'") and val.endswith("'")
        ):
            val = val[1:-1]

        if key == "enabled":
            current[key] = val.lower() not in ("false", "0", "no", "off")
        else:
            current[key] = val

    if current:
        feeds.append(current)

    return feeds


def is_safe_http_url(url: str) -> bool:
    try:
        parsed = urllib.parse.urlparse(url.strip())
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        return False


def clean_text(raw: str | None, max_len: int = 0) -> str:
    if not raw:
        return ""
    text = html.unescape(raw)
    text = TAG_RE.sub(" ", text)
    text = html.unescape(text)
    text = WS_RE.sub(" ", text).strip()
    if max_len and len(text) > max_len:
        cut = text[: max_len - 1].rsplit(" ", 1)[0]
        text = (cut if len(cut) > max_len // 2 else text[: max_len - 1]) + "…"
    return text


def parse_date(raw: str | None) -> tuple[str, int]:
    if not raw:
        return "", 0
    s = raw.strip()
    parsed: dt.datetime | None = None

    try:
        parsed = email.utils.parsedate_to_datetime(s)
    except Exception:
        parsed = None

    if parsed is None:
        iso_candidate = s[:-1] + "+00:00" if s.endswith("Z") else s
        try:
            parsed = dt.datetime.fromisoformat(iso_candidate)
        except Exception:
            parsed = None

    if parsed is None:
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d", "%a, %d %b %Y %H:%M:%S %Z"):
            try:
                parsed = dt.datetime.strptime(s, fmt)
                break
            except Exception:
                continue

    if parsed is None:
        return "", 0

    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    else:
        parsed = parsed.astimezone(dt.timezone.utc)

    return parsed.strftime("%Y-%m-%dT%H:%M:%SZ"), int(parsed.timestamp())


def first_child_text(elem: ET.Element, names: tuple[str, ...]) -> str:
    children = list(elem)
    for target in names:
        for child in children:
            local = child.tag.split("}", 1)[-1].lower()
            if local == target and child.text:
                text = child.text.strip()
                if text:
                    return text
    return ""


def extract_atom_link(entry: ET.Element) -> str:
    fallback = ""
    for child in entry:
        local = child.tag.split("}", 1)[-1].lower()
        if local == "link":
            href = (child.attrib.get("href") or "").strip()
            rel = (child.attrib.get("rel") or "alternate").strip().lower()
            if href and rel == "alternate":
                return href
            if href and not fallback:
                fallback = href
    return fallback


def fetch_feed(feed: dict[str, str | bool]) -> list[dict[str, object]]:
    url = str(feed.get("url") or "").strip()
    name = str(feed.get("name") or "Unknown Source").strip()
    category = str(feed.get("category") or "General Security").strip()

    if not is_safe_http_url(url):
        print(f"Skipping invalid URL for {name}: {url}", file=sys.stderr)
        return []

    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    root_local = root.tag.split("}", 1)[-1].lower()

    entries: list[ET.Element]
    is_atom = root_local == "feed"
    if is_atom:
        entries = [
            el for el in root.iter() if el.tag.split("}", 1)[-1].lower() == "entry"
        ]
    else:
        entries = [
            el for el in root.iter() if el.tag.split("}", 1)[-1].lower() == "item"
        ]

    parsed_items: list[dict[str, object]] = []
    for entry in entries[:MAX_ITEMS_PER_FEED]:
        title = clean_text(first_child_text(entry, ("title",)))
        if is_atom:
            link = extract_atom_link(entry) or first_child_text(entry, ("id",))
        else:
            link = first_child_text(entry, ("link", "guid"))

        if not title or not is_safe_http_url(link):
            continue

        raw_date = first_child_text(
            entry, ("pubdate", "published", "updated", "date", "dc:date")
        )
        published_at, published_ts = parse_date(raw_date)

        raw_summary = first_child_text(
            entry, ("description", "summary", "content", "encoded")
        )
        summary = clean_text(raw_summary, max_len=MAX_SUMMARY_CHARS)

        parsed_items.append(
            {
                "title": title,
                "url": link,
                "source": name,
                "category": category,
                "published_at": published_at,
                "published_ts": published_ts,
                "summary": summary,
            }
        )

    return parsed_items


def main() -> int:
    feeds = parse_feeds_yml(FEEDS_FILE)
    enabled_feeds = [f for f in feeds if f.get("enabled", True)]

    all_items: list[dict[str, object]] = []
    seen_urls: set[str] = set()
    ok_sources = 0

    for feed in enabled_feeds:
        name = str(feed.get("name") or feed.get("url") or "unknown")
        try:
            items = fetch_feed(feed)
            if items:
                ok_sources += 1
            for item in items:
                item_url = str(item["url"])
                if item_url not in seen_urls:
                    seen_urls.add(item_url)
                    all_items.append(item)
            print(f"OK   ({len(items):2d}): {name}")
        except Exception as exc:
            print(f"WARN (skip): {name} -> {exc}", file=sys.stderr)

    all_items.sort(key=lambda x: int(x.get("published_ts") or 0), reverse=True)
    all_items = all_items[:MAX_TOTAL_ITEMS]

    payload = {
        "updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "sources_configured": len(enabled_feeds),
        "sources_active": ok_sources,
        "items": all_items,
    }

    OUTPUT_FILE.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Wrote {len(all_items)} items from {ok_sources}/{len(enabled_feeds)} feeds to {OUTPUT_FILE}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
