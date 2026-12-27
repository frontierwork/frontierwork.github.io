# FrontierWork Website Roadmap

This roadmap tracks website capabilities that are intentionally deferred until upstream benchmark assets, data freezes, or institutional approvals are ready. Everything listed here has clean hook points already prepared in the codebase so we can turn each item on without re-architecting the site.

---

## 1. Real Workspace Recordings & Software Showcase Gallery

- **Status:** Blocked on real task captures
- **Reference inspiration:** ALE (live GUI software strip), OSWorld (visual desktop playback), Terminal-Bench
- **Why deferred:** We do not publish synthetic mockups or fabricated agent trajectories. Until real container captures are recorded from reference runs or desktop sessions, the site renders verified schematic animations derived from each task's metadata and constraints.
- **Prerequisites:**
  - Record real 10–20 s muted H.264 loops (16:8.4, `< 4 MB`, plus static PNG/WebP posters) for flagship desktop and terminal tasks (e.g., SUMO-GUI, IfcOpenShell/FreeCAD, KiCad, EnergyPlus, OpenFOAM, vLLM/FSDP workspaces).
- **Implementation touchpoints:**
  - Drop media assets into `assets/media/<task-id>.mp4` and `assets/media/<task-id>.webp`.
  - Register `video`, `poster`, and/or `image` in `assets/data/media.js` — `FW_SCENES.render()` in `assets/scenes.js` will automatically swap out the SVG schematic with real playback on both `/` (`#scenes`) and `/tasks/<task-id>/`.
  - Once 6+ diverse tools have real screenshots/clips, optionally add a slow-scrolling desktop/CLI software gallery strip to the Home page.

---

## 2. v1.0 Interactive Leaderboard & Row-Click Inspector Drawer

- **Status:** Blocked on v0.1 data freeze (`2027-02-28`) and standardized evaluation runs
- **Reference inspiration:** Terminal-Bench 2.0 (`Table | Chart | Breakdown` + row detail panel), SWE-bench, ARC Prize (Score vs. Cost Pareto frontier), Epoch AI
- **Why deferred:** By policy, no provisional or model trial numbers appear anywhere on the public website prior to the v1.0 benchmark freeze and full standardized Harbor evaluations.
- **Prerequisites:**
  - Data freeze on `2027-02-28`.
  - Standardized multi-model evaluation results (pass@1, 95% CI, average cost / tokens, agent scaffold, Harbor version, evaluation date) exported to a structured JSON artifact (e.g., `assets/data/leaderboard-v1.json`).
- **Implementation touchpoints:**
  - Replace the pre-freeze callout in `leaderboard/index.html` with a tabbed view (`Table` | `Pareto: Pass Rate vs. Cost` | `Domain Breakdown`) plus filter chips (`All` | `Desktop` | `Shell` | `Flagship` | `Lite`).
  - Add a slide-out or inline row-click inspector showing per-domain pass rates, failure breakdown (`G` / `P` / `V` constraint group failure distribution), scaffold config, and run date.
  - Keep a clean "Submit evaluation" link to the standardized Harbor verification guide.

---

## 3. Institutional Partners, Sponsors & Advisory Committee Strip

- **Status:** Blocked on partner & advisor confirmations
- **Reference inspiration:** ALE, PLE, ARC Prize, Humanity's Last Exam
- **Why deferred:** Institutional logos and advisor affiliations require explicit sign-off from participating labs, universities, and industry partners before publication.
- **Prerequisites:**
  - Confirmed list of collaborating institutions / advisory board members and light/dark monochrome SVG logo clearances.
- **Implementation touchpoints:**
  - Add a quiet monochrome partner logo strip near the bottom of `index.html` (above the Contribute band) and expand the `People` section in `contribute/index.html` with an `Advisory Committee` group once confirmed.

---

## 4. Interactive Workspace File-Tree & Public Trajectory Replay Viewer

- **Status:** Post-freeze / v1.0+
- **Reference inspiration:** OSWorld / Harbor Hub trajectory viewers, ARC Prize interactive puzzle explorer
- **Why deferred:** Showing real file trees, diffs, and step-by-step tool/terminal/GUI trajectories requires sanitized public example traces (typically from `examples/` or `lite/` tasks, keeping flagship `tasks/` test assets uncontaminated).
- **Prerequisites:**
  - Curated, canary-checked public trace bundles for 2–3 showcase tasks (`examples/` or designated public demos) containing workspace manifest (`tree`), step timeline, and constraint check outputs.
- **Implementation touchpoints:**
  - Add an interactive `"Inspect workspace & sample run"` tab on `scripts/task_template.html` (`/tasks/<task-id>/`) for tasks that provide a trace bundle, while keeping flagship private test artifacts protected from training-corpus scraping.

---

## 5. Custom Apex Domain & Automated CI Data Sync

- **Status:** Deferred (infrastructure / DevOps)
- **Why deferred:** Currently deployed cleanly on GitHub Pages at `https://frontierwork.github.io/` and synced manually via `python3 scripts/build_data.py`.
- **Prerequisites:**
  - Domain purchase + DNS CNAME/A records pointing to GitHub Pages (e.g., `frontierwork.ai` or `frontierwork.org`).
  - Fine-grained GitHub token or GitHub App permission for cross-repo dispatch from `frontierwork/frontierwork`.
- **Implementation touchpoints:**
  - Add `CNAME` file to the repo root (all internal paths use relative directory-index Clean URLs and `404.html` resolves at `/`, so switching from `frontierwork.github.io` to `frontierwork.ai` requires zero HTML changes).
  - Add `.github/workflows/sync-data.yml` triggered on a daily cron schedule and via `repository_dispatch` from `frontierwork/frontierwork` `/land` merges to run `python3 scripts/build_data.py`, verify `node --check`, and commit updates automatically when `site-data.js`, `tasks/*/index.html`, or `blog/*/index.html` change.
  - Add static OpenGraph / Twitter social preview cards (`og:image`, `twitter:card`) per page once the custom domain and final hero visual are locked.
