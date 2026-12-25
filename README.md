# 🛡️ 0xCyNj4X_Write-Ups

[![Live Site](https://img.shields.io/badge/Live-joyskmathew.github.io-22c55e?style=flat-square&logo=githubpages&logoColor=white)](https://joyskmathew.github.io)
[![Built with Jekyll](https://img.shields.io/badge/Built%20with-Jekyll-cc0000?style=flat-square&logo=jekyll&logoColor=white)](https://jekyllrb.com/)
[![Managed via Pages CMS](https://img.shields.io/badge/CMS-Pages%20CMS-0ea5e9?style=flat-square)](https://pagescms.org/)

> Personal cybersecurity write-ups, CTF walkthroughs, and cheat sheets by **Joys K Mathew (`0xCyNj4X`)** — built with a custom cybersec terminal UI on Jekyll and managed via Pages CMS.

---

## ✨ Key Features

- 📝 **Cybersecurity Write-Ups (`_posts/`)**
  - Tactile 3D terminal cards, center-aligned tables, syntax-highlighted codeblocks with copy buttons, and end-of-post confetti / read-status tracking (`cynj4x_read_posts`).
  - Rich authoring shortcodes via `/` slash commands in Pages CMS:
    - **Callouts**: `[tip]`, `[hint]`, `[warning]`, `[info]` (subdued at rest, full brightness on hover)
    - **Spoilers**: Inline `%%hidden text%%` and multi-line `%% ... %%` spoiler blocks
    - **Universal Captions**: `[caption]...[/caption]` for both images and tables
    - **2-Column Table** & interactive **Checklists** (`[ ] `)
- 💻 **Interactive Terminal `whoami` (`/about/`)**
  - Multi-tab terminal portfolio (`overview`, `skills`, `projects`, `experience`, `education`, `credentials`) configured cleanly from `_tabs/about.md`.
- 🔍 **Full-Content Terminal Search**
  - Instant client-side search across titles, summaries, categories, tags, and full post bodies powered by `assets/js/data/search.json`.
- 🐍 **Playable Terminal Snake (`404` & Search Not Found)**
  - Interactive ASCII `404` Snake arena (`assets/js/kp-snake.js`) where the snake eats individual characters (`WASD` / `↑↓←→` on desktop, D-pad or swipe on mobile) with celebratory confetti on completion and a quick `cd ~/write-ups/` escape button.
- 🎨 **Dark & Light Terminal Themes**
  - Cybergrid background, floating/inline Table of Contents (`toc.js`), high-contrast light/dark typography, and persistent theme toggle (`cynj4x_theme`).
- 🔒 **Security Hardening**
  - Content Security Policy (`<meta http-equiv="Content-Security-Policy">`), SHA-384 Subresource Integrity (`integrity`) on CDN assets, scheme-validated CMS links (`_includes/safe-url.html`), raster-only post image uploads (`png`, `jpg`, `jpeg`, `webp`, `gif`), and SHA-pinned GitHub Actions with least-privilege permissions.
- ⚙️ **Pages CMS + Automated Asset Sync**
  - Manage **Blog Posts**, **Sidebar Name & Subtitle** (`_data/profile.yml`), and **About / Whoami** (`_tabs/about.md`) directly from Pages CMS.
  - On push, `.github/scripts/sync_pages_cms.py` automatically moves uploaded post images into per-post subfolders under `assets/img/posts/<Post_Title>/`, cleans up orphaned images, and syncs new categories/tags back into `.pages.yml`.

---

## 📁 Repository Structure

```text
.
├── .github/
│   ├── scripts/
│   │   └── sync_pages_cms.py   # Per-post image organizer & taxonomy sync
│   └── workflows/
│       └── pages-deploy.yml    # Build, htmlproofer & GitHub Pages deploy
├── _data/
│   └── profile.yml             # Sidebar display name & subtitle
├── _includes/                  # Sidebar, topbar, search, site-data, portfolio & safe-url helpers
├── _layouts/                   # Default, home, page, post, archives, categories, tags
├── _plugins/                   # Slug normalization & last-modified hooks
├── _posts/                     # Cybersecurity write-ups & cheat sheets
├── _tabs/                      # Standalone tabs (about, archives, categories, tags)
├── assets/
│   ├── 404.html                # Playable 404 Snake terminal page
│   ├── css/                    # Theme, dashboard, post, search & portfolio styles
│   ├── img/                    # Avatars, favicons, portfolio logos & post images
│   └── js/                     # Dashboard, search, TOC, post enhancements & Snake game
├── _config.yml                 # Jekyll configuration
└── .pages.yml                  # Pages CMS collections & slash snippets
```

---

## 🚀 Local Development

Serve locally with Ruby & Bundler:

```bash
bundle exec jekyll serve --host 127.0.0.1 --port 4000 --livereload
```

Build and validate internal links & images with `htmlproofer`:

```bash
bundle exec jekyll build -d _site
bundle exec htmlproofer _site --disable-external --ignore-urls "/^#/,/^javascript:/"
```

---

## 🌐 Deployment

Every push to `main` triggers [`.github/workflows/pages-deploy.yml`](.github/workflows/pages-deploy.yml), which:
1. Runs `.github/scripts/sync_pages_cms.py` to organize post image folders and sync new categories/tags.
2. Builds the production Jekyll site (`JEKYLL_ENV=production`).
3. Validates all generated HTML, links, and images with `htmlproofer`.
4. Deploys to **GitHub Pages** at [joyskmathew.github.io](https://joyskmathew.github.io).
