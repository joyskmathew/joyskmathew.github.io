#!/usr/bin/env python3
"""
Sync Pages CMS taxonomy options (`categories` / `tags`) and organize per-blog
images uploaded to root `assets/img/posts/` into `assets/img/posts/<Blog_Title_With_Underscores>/`.
"""

import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
POSTS_DIR = ROOT / "_posts"
CONTENT_DIRS = [POSTS_DIR]
STUDY_DIRS = [ROOT / "_tabs"]
IMG_POSTS_DIR = ROOT / "assets" / "img" / "posts"
PAGES_YML = ROOT / ".pages.yml"

FM_RE = re.compile(r"\A---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n|$)", re.S)
IMG_EXT_PAT = r"(?:png|jpe?g|webp|gif|svg|avif)"
ROOT_IMG_RE = re.compile(rf"/assets/img/posts/([^/\r\n\"')>]+\.{IMG_EXT_PAT})", re.I)
ANY_POST_IMG_RE = re.compile(rf"(?:/?assets/img/posts/)([^\r\n\"')>]+\.{IMG_EXT_PAT})", re.I)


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
    for k in ("categories", "new_categories", "tags", "new_tags", "new_subcategory"):
        data[k] = collect_values_fallback(fm_body, k)
    for k in ("subcategory", "new_subcategory"):
        sm = re.search(rf'^{k}:\s*["\']?(.+?)["\']?\s*$', fm_body, re.M)
        if sm:
            val = sm.group(1).strip()
            if val and val not in ("''", '""', "null", "~"):
                data[k] = val
    return data, text


def extract_post_image_refs(txt: str):
    """Extract all assets/img/posts/... refs, including folded multi-line YAML frontmatter paths."""
    refs = set()
    for rel in ANY_POST_IMG_RE.findall(txt):
        refs.add(unquote(rel).lstrip("/"))
    m = FM_RE.match(txt)
    if m:
        unfolded_fm = re.sub(r"\r?\n[ \t]+", " ", m.group(1))
        for rel in ANY_POST_IMG_RE.findall(unfolded_fm):
            refs.add(unquote(rel).lstrip("/"))
    return refs


def collect_all_referenced_post_images():
    """Return set of relative paths (under assets/img/posts/) referenced by any remaining site file."""
    refs = set()
    scan_dirs = [POSTS_DIR, ROOT / "_tabs", ROOT / "_layouts", ROOT / "_includes", ROOT / "_data"]
    scan_files = [ROOT / "_config.yml"]
    for d in scan_dirs:
        if d.is_dir():
            scan_files.extend(p for p in d.rglob("*") if p.is_file())
    for sf in scan_files:
        if not sf.is_file():
            continue
        txt = sf.read_text(encoding="utf-8", errors="ignore")
        refs.update(extract_post_image_refs(txt))
    return refs


def get_deleted_doc_images():
    """Inspect HEAD~1..HEAD for deleted _posts files and collect their image refs."""
    deleted_imgs = set()
    try:
        res = subprocess.run(
            ["git", "diff", "--diff-filter=D", "--name-only", "HEAD~1", "HEAD", "--", "_posts"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode != 0:
            return deleted_imgs
        for rel_path in res.stdout.splitlines():
            rel_path = rel_path.strip()
            if not rel_path:
                continue
            show = subprocess.run(
                ["git", "show", f"HEAD~1:{rel_path}"],
                cwd=ROOT,
                capture_output=True,
                text=True,
                check=False,
            )
            if show.returncode == 0 and show.stdout:
                deleted_imgs.update(extract_post_image_refs(show.stdout))
    except Exception:
        pass
    return deleted_imgs


def organize_post_images():
    if not IMG_POSTS_DIR.is_dir():
        return False

    changed = False
    moved_root_files = set()

    for content_dir in CONTENT_DIRS:
        if not content_dir.is_dir():
            continue
        for doc_file in sorted(content_dir.glob("*.md")):
            meta, text = read_doc_meta(doc_file)
            title = str(meta.get("title") or doc_file.stem).strip()
            folder = sanitize_folder_name(title)

            matches = sorted(set(ROOT_IMG_RE.findall(text)))
            if not matches:
                continue

            updated_text = text
            for raw_name in matches:
                filename = unquote(raw_name)
                src = IMG_POSTS_DIR / filename
                if not src.is_file():
                    continue
                dest_dir = IMG_POSTS_DIR / folder
                dest_dir.mkdir(parents=True, exist_ok=True)
                dest = dest_dir / filename
                if not dest.exists():
                    shutil.copy2(src, dest)
                    changed = True
                moved_root_files.add(filename)
                old_url = f"/assets/img/posts/{raw_name}"
                new_url = f"/assets/img/posts/{folder}/{filename}"
                if old_url in updated_text:
                    updated_text = updated_text.replace(old_url, new_url)

            if updated_text != text:
                doc_file.write_text(updated_text, encoding="utf-8")
                changed = True

    still_referenced = collect_all_referenced_post_images()
    deleted_doc_imgs = get_deleted_doc_images()

    # 1. Remove root files that were moved to subfolders or came from deleted posts/flashcards/quizzes
    for item in list(IMG_POSTS_DIR.iterdir()):
        if item.is_file() and item.name != ".gitkeep":
            rel = item.relative_to(IMG_POSTS_DIR).as_posix()
            if rel not in still_referenced and (item.name in moved_root_files or rel in deleted_doc_imgs):
                item.unlink()
                changed = True

    # 2. Remove any files inside per-post subfolders that are no longer referenced by any remaining content
    for subdir in sorted(IMG_POSTS_DIR.iterdir()):
        if not subdir.is_dir():
            continue
        for f in list(subdir.rglob("*")):
            if f.is_file() and f.name != ".gitkeep":
                rel = f.relative_to(IMG_POSTS_DIR).as_posix()
                if rel not in still_referenced:
                    f.unlink()
                    changed = True
        # Remove empty directories bottom-up
        for d in sorted((p for p in subdir.rglob("*") if p.is_dir()), reverse=True):
            try:
                if not any(d.iterdir()):
                    d.rmdir()
                    changed = True
            except OSError:
                pass
        try:
            if not any(subdir.iterdir()):
                subdir.rmdir()
                changed = True
        except OSError:
            pass

    return changed


def gather_taxonomy():
    all_cats = {}
    all_tags = {}
    all_subcats = {}
    all_docs = list(POSTS_DIR.glob("*.md"))
    for doc in sorted(all_docs):
        meta, _ = read_doc_meta(doc)
        for key, bucket in (
            ("categories", all_cats),
            ("new_categories", all_cats),
            ("tags", all_tags),
            ("new_tags", all_tags),
            ("subcategory", all_subcats),
            ("new_subcategory", all_subcats),
        ):
            vals = meta.get(key) or []
            if isinstance(vals, str):
                vals = [vals]
            if not isinstance(vals, list):
                continue
            for v in vals:
                s = str(v).strip()
                if s and s.lower() not in bucket:
                    bucket[s.lower()] = s
    return list(all_cats.values()), list(all_tags.values()), list(all_subcats.values())


def sync_yaml_list_values(yml_text: str, field_name: str, active_values):
    """Sync `values:` inside each `name: <field_name>` select block to match active_values (add new, remove unused)."""
    lines = yml_text.splitlines(keepends=True)
    out = []
    i = 0
    changed = False
    sorted_vals = sorted(active_values, key=lambda s: s.lower())

    while i < len(lines):
        line = lines[i]
        out.append(line)
        if re.match(rf"^\s*-\s*name:\s*{re.escape(field_name)}\s*$", line):
            j = i + 1
            while j < len(lines) and not re.match(r"^\s*-\s*name:\s*", lines[j]) and not re.match(r"^\s*-\s*label:\s*", lines[j]):
                if re.match(r"^\s*values:(?:\s*\[\s*\])?\s*$", lines[j]):
                    val_indent_m = re.match(r"^(\s*)values:", lines[j])
                    val_indent = val_indent_m.group(1) if val_indent_m else "          "
                    item_indent = val_indent + "  "

                    existing_lines = []
                    k = j + 1
                    while k < len(lines):
                        m_item = re.match(r"^\s*-\s+(.+?)\s*$", lines[k])
                        if m_item and lines[k].startswith(item_indent):
                            existing_lines.append(lines[k])
                            k += 1
                        else:
                            break

                    if sorted_vals:
                        new_block = [f"{val_indent}values:\n"]
                        for v in sorted_vals:
                            safe_v = v.replace('"', '\\"')
                            formatted = f'"{safe_v}"' if any(c in v for c in ":#[]{}&*!|>'\"%@`") else v
                            new_block.append(f"{item_indent}- {formatted}\n")
                    else:
                        new_block = [f"{val_indent}values: []\n"]

                    old_block = [lines[j]] + existing_lines
                    if new_block != old_block:
                        changed = True
                    out.extend(new_block)
                    j = k
                    break
                out.append(lines[j])
                j += 1
            i = j
            continue
        i += 1

    return "".join(out), changed


def sync_pages_yml():
    if not PAGES_YML.is_file():
        return False
    cats, tags, subcats = gather_taxonomy()
    orig = PAGES_YML.read_text(encoding="utf-8")
    updated, c1 = sync_yaml_list_values(orig, "categories", cats)
    updated, c2 = sync_yaml_list_values(updated, "tags", tags)
    updated, c3 = sync_yaml_list_values(updated, "subcategory", subcats)
    if (c1 or c2 or c3) and updated != orig:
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
