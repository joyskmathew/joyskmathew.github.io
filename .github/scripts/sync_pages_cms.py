#!/usr/bin/env python3
"""
Sync Pages CMS taxonomy options (`categories` / `tags`) and organize per-blog
images uploaded to root `assets/img/posts/` into `assets/img/posts/<Blog_Title_With_Underscores>/`.
"""

import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
POSTS_DIR = ROOT / "_posts"
STUDY_DIRS = [ROOT / "_flashcards", ROOT / "_quizzes", ROOT / "_tabs"]
IMG_POSTS_DIR = ROOT / "assets" / "img" / "posts"
PAGES_YML = ROOT / ".pages.yml"

FM_RE = re.compile(r"\A---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n|$)", re.S)
ROOT_IMG_RE = re.compile(r"/assets/img/posts/([^/\s\"')>]+)")


def parse_frontmatter(text: str):
    m = FM_RE.match(text)
    if not m:
        return None, text
    try:
        import yaml  # PyYAML if installed
        data = yaml.safe_load(m.group(1)) or {}
        if not isinstance(data, dict):
            data = {}
    except Exception:
        data = {}
    return data, text


def sanitize_folder_name(title: str) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|#%]+', "", (title or "").strip())
    cleaned = re.sub(r"\s+", "_", cleaned).strip("._")
    return cleaned or "Untitled_Post"


def collect_values_fallback(raw_fm: str, key: str):
    """Minimal fallback YAML list/scalar reader if PyYAML is absent."""
    vals = []
    m = re.search(rf"^{re.escape(key)}:\s*(.*?)(?:\n(?![ \t-])|\Z)", raw_fm, re.M | re.S)
    if not m:
        return vals
    block = m.group(1).strip()
    if block.startswith("[") and block.endswith("]"):
        for item in block[1:-1].split(","):
            s = item.strip().strip("'\"")
            if s:
                vals.append(s)
        return vals
    for line in block.splitlines():
        lm = re.match(r"^\s*-\s+(.+?)\s*$", line)
        if lm:
            s = lm.group(1).strip().strip("'\"")
            if s:
                vals.append(s)
    return vals


def read_doc_meta(path: Path):
    text = path.read_text(encoding="utf-8", errors="ignore")
    m = FM_RE.match(text)
    if not m:
        return {}, text
    fm_body = m.group(1)
    try:
        import yaml
        data = yaml.safe_load(fm_body) or {}
        if isinstance(data, dict):
            return data, text
    except Exception:
        pass
    data = {}
    tm = re.search(r'^title:\s*["\']?(.+?)["\']?\s*$', fm_body, re.M)
    if tm:
        data["title"] = tm.group(1).strip()
    for k in ("categories", "new_categories", "tags", "new_tags"):
        data[k] = collect_values_fallback(fm_body, k)
    return data, text


def organize_post_images():
    if not POSTS_DIR.is_dir() or not IMG_POSTS_DIR.is_dir():
        return False

    changed = False
    for post_file in sorted(POSTS_DIR.glob("*.md")):
        meta, text = read_doc_meta(post_file)
        title = str(meta.get("title") or post_file.stem).strip()
        folder = sanitize_folder_name(title)

        matches = sorted(set(ROOT_IMG_RE.findall(text)))
        if not matches:
            continue

        updated_text = text
        for filename in matches:
            src = IMG_POSTS_DIR / filename
            if not src.is_file():
                continue
            dest_dir = IMG_POSTS_DIR / folder
            dest_dir.mkdir(parents=True, exist_ok=True)
            dest = dest_dir / filename
            if not dest.exists():
                shutil.copy2(src, dest)
                changed = True
            old_url = f"/assets/img/posts/{filename}"
            new_url = f"/assets/img/posts/{folder}/{filename}"
            if old_url in updated_text:
                updated_text = updated_text.replace(old_url, new_url)

        if updated_text != text:
            post_file.write_text(updated_text, encoding="utf-8")
            changed = True

    # Remove root assets/img/posts/<file> only when no markdown or config file references it anymore
    still_referenced = set()
    scan_files = list(POSTS_DIR.glob("*.md"))
    for d in STUDY_DIRS:
        if d.is_dir():
            scan_files.extend(d.glob("*.md"))
    for sf in scan_files:
        txt = sf.read_text(encoding="utf-8", errors="ignore")
        still_referenced.update(ROOT_IMG_RE.findall(txt))

    for item in list(IMG_POSTS_DIR.iterdir()):
        if item.is_file() and item.name not in still_referenced:
            item.unlink()
            changed = True

    return changed


def gather_taxonomy():
    all_cats = {}
    all_tags = {}
    all_docs = list(POSTS_DIR.glob("*.md")) + list((ROOT / "_flashcards").glob("*.md")) + list((ROOT / "_quizzes").glob("*.md"))
    for doc in sorted(all_docs):
        meta, _ = read_doc_meta(doc)
        for key, bucket in (("categories", all_cats), ("new_categories", all_cats), ("tags", all_tags), ("new_tags", all_tags)):
            vals = meta.get(key) or []
            if isinstance(vals, str):
                vals = [vals]
            if not isinstance(vals, list):
                continue
            for v in vals:
                s = str(v).strip()
                if s and s.lower() not in bucket:
                    bucket[s.lower()] = s
    return list(all_cats.values()), list(all_tags.values())


def append_missing_yaml_list_values(yml_text: str, field_name: str, discovered_values):
    """Append missing values inside each `name: <field_name>` select values block cleanly."""
    lines = yml_text.splitlines(keepends=True)
    out = []
    i = 0
    changed = False

    while i < len(lines):
        line = lines[i]
        out.append(line)
        if re.match(rf"^\s*-\s*name:\s*{re.escape(field_name)}\s*$", line):
            # Scan forward within this field until `values:`
            j = i + 1
            while j < len(lines) and not re.match(r"^\s*-\s*name:\s*", lines[j]) and not re.match(r"^\s*-\s*label:\s*", lines[j]):
                out.append(lines[j])
                if re.match(r"^\s*values:\s*$", lines[j]):
                    val_indent_m = re.match(r"^(\s*)values:", lines[j])
                    item_indent = (val_indent_m.group(1) if val_indent_m else "          ") + "  "
                    existing_lc = set()
                    k = j + 1
                    while k < len(lines):
                        m_item = re.match(r"^\s*-\s+(.+?)\s*$", lines[k])
                        if m_item and (lines[k].startswith(item_indent)):
                            existing_lc.add(m_item.group(1).strip().strip("'\"").lower())
                            out.append(lines[k])
                            k += 1
                        else:
                            break
                    for v in sorted(discovered_values, key=lambda s: s.lower()):
                        if v.lower() not in existing_lc:
                            safe_v = v.replace('"', '\\"')
                            formatted = f'"{safe_v}"' if any(c in v for c in ":#[]{}&*!|>'\"%@`") else v
                            out.append(f"{item_indent}- {formatted}\n")
                            existing_lc.add(v.lower())
                            changed = True
                    j = k
                    break
                j += 1
            i = j
            continue
        i += 1

    return "".join(out), changed


def sync_pages_yml():
    if not PAGES_YML.is_file():
        return False
    cats, tags = gather_taxonomy()
    orig = PAGES_YML.read_text(encoding="utf-8")
    updated, c1 = append_missing_yaml_list_values(orig, "categories", cats)
    updated, c2 = append_missing_yaml_list_values(updated, "tags", tags)
    if (c1 or c2) and updated != orig:
        PAGES_YML.write_text(updated, encoding="utf-8")
        return True
    return False


def main():
    img_changed = organize_post_images()
    yml_changed = sync_pages_yml()
    print(f"sync_pages_cms: images_changed={img_changed}, pages_yml_changed={yml_changed}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
