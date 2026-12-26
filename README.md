# FrontierWork website

Static multi-page website for [FrontierWork](https://github.com/frontierwork/frontierwork).
Live site (GitHub Pages): https://frontierwork.github.io/

No build step is needed to view it locally; serve the repository root:

```bash
python3 -m http.server 8765
```

## Pages

| Page | URL | Source | Content |
|---|---|---|---|
| Home | `/` | `index.html` | Hero with a grader replay, dynamic task scenes, how grading works, coverage, blog, contribute call |
| Tasks | `/tasks/`, `/tasks/<task-id>/` | `tasks/index.html`, `tasks/<task-id>/index.html` | Catalog with filters; generated per-task page with media slot, constraints, admission matrix, specs |
| Leaderboard | `/leaderboard/` | `leaderboard/index.html` | Empty state until the data freeze. No model results are shown anywhere on the site |
| Blog | `/blog/`, `/blog/<slug>/` | `blog/index.html`, `blog/<slug>/index.html` | Posts rendered from Markdown files in the repo |
| Contribute | `/contribute/` | `contribute/index.html` | Track B/A workflow, annotated task anatomy, credits, **people**, FAQ |

Planned post-freeze and media-dependent upgrades are tracked in [ROADMAP.md](ROADMAP.md).

## Data: never typed by hand

`assets/data/site-data.js` is generated from github.com/frontierwork/frontierwork:

```bash
python3 scripts/build_data.py
```

It reads every `task.toml`, `tests/constraints.toml`, `admission.json`, `contributors.toml`,
`CONTRIBUTORS.md` and open task PRs, and re-renders the blog posts listed in `BLOG_SOURCES`.
Re-run it after each `/land`.

## Media: recordings and screenshots

`assets/data/media.js` is the only hand-edited data file. Until a task has real material, the site plays
its animated schematic with a "recording coming soon" chip. To attach material:

1. Put the file in `assets/media/` (for example `assets/media/ingolstadt-gtfs-peak.mp4`).
2. Fill `video` (plus optional `poster`) or `image` for that task in `media.js`.

`home: true` controls which tasks appear in the Home scene carousel, in order.
Use real captures only (reference run, agent trajectory, or the application itself).
Recommended video: 16:8.4, 10–20 s loop, muted, H.264, under 4 MB.
