# Engineering Guide: Packaging & Submitting a Task (Track A)

This runbook is for **Track A** contributors—and coding agents assisting them—packaging a FrontierWork task end to end with Docker, Harbor, and Hugging Face.

*Prefer zero Docker or GitHub overhead? Use the [Domain Expert Guide (Track B)](../track-b-guide/). Looking for two-tier data gating, desensitization rules, or reference-repo access? See [Data Architecture, Desensitization & Reference Access](../data-and-reference-access/). Looking for authorship thresholds and credit math? See [Credits, Authorship & Governance Roles](../credits-and-authorship/).*

## 1. Prerequisites & Proposal Gate

Every new task PR must reference an approved proposal issue (`proposal:accepted`) before CI will pass `proposal-gate`.

1. Submit a short pitch through the [Task Proposal Form](https://docs.google.com/forms/d/e/1FAIpQLSfYVkxSUfSPRWY8sJmqRAjJ5DlL884aD0Esafmyvp1_GbOtCw/viewform) and wait for `/approve`.
2. Ensure your machine has **Docker**, **Python 3.11+**, and **Harbor** (`uv tool install harbor`).
3. Click **Agree and access dataset** once at [`frontierwork/frontierwork-data`](https://huggingface.co/datasets/frontierwork/frontierwork-data) (automatic approval) so you can open runtime Hugging Face PRs. External contributors do **not** need access to the manual-gated [`frontierwork/frontierwork-reference`](https://huggingface.co/datasets/frontierwork/frontierwork-reference) repository—you hand off your `admit` bundle either through the **private upload folder** emailed upon `/approve`, or via a private personal HF staging repo (see §5).

## 2. Fork, Scaffold, or Hand Off to a Coding Agent

Fork [`frontierwork/frontierwork`](https://github.com/frontierwork/frontierwork), clone your fork, and work on a feature branch:

```bash
git clone https://github.com/<your-github-username>/frontierwork.git && cd frontierwork
git checkout -b feat/<task-id>
```

### Option A: Package with a Coding Agent (Recommended)

Place your desensitized raw project files under `raw_tasks/<name>/` (ignored by Git) and prompt your coding agent (Claude Code, Codex, Antigravity, Cursor) from the repository root:

> Follow `AGENTS.md` and `skills/package-task/SKILL.md` to package the material in `raw_tasks/<name>/` as a task under `tasks/<task-id>/`.

The repo's `skills/` directory carries the exact machine-readable specs (`skills/package-task/`, `skills/taste-task/`, `skills/review-grader/`, `skills/sync-data/`). Review every file and diff yourself before opening a PR.

### Option B: Scaffold by Hand

```bash
python3 -B -m frontierwork new <task-id>
```

Inspect `examples/vibclean-hum/` (complete CLI task) and `examples/runsheet-update/` (complete Linux desktop task) as working references. If your task needs software absent from the shared Ubuntu 24.04 image, add a pinned package under `images/linux/packages/<pkg-id>/` (`images/README.md`) and declare it in `[metadata].packages`. Tasks needing startup services or seeded state add a paired executable `environment/setup.sh` and `environment/ready.sh`.

## 3. Task Directory Contract

A FrontierWork task is natively a single-step Harbor task (`schema_version = "1.4"`, `verifier.environment_mode = "shared"`). Edit only the authored files and let `python3 -m frontierwork sync` write all generated wrappers.

| Path | Ownership | Role |
|---|---|---|
| `task.toml` | Author | Metadata (`field`, `origin`, `difficulty`, `toolchain`, `interface`, `workdir`, `release = "candidate"`, `packages`, `[metadata.credits]`) and timeouts |
| `instruction.md` | Author | Natural delegation message as received (no numbered procedure, no grading mentions) |
| `README.md` | Author + `sync` | Reviewer card (`## Origin`, `## Request`, `## Constraints`, `## Reference and controls`, `## Environment`); `sync` fills the two tables |
| `environment/workspace/` | Author → HF (`runtime`) | Subtract-only starting workspace in Auto Gated `frontierwork-data` (credentials, PII, `.git/`, and unlicensed files removed; existing project files and quirks kept) |
| `solution/files/` | Author → HF (`admit`) | Contributor's reference diff relative to `environment/workspace/`, isolated in Manual Gated `frontierwork-reference` (proves solvability only; never used for scoring) |
| `tests/constraints.toml` & `tests/checks.py` | Author | Deterministic `goal` (`G`), `preserve` (`P`), and `valid` (`V`) checks graded through real project entrypoints |
| `tests/data/` | Author → HF (`runtime`) | Optional minimal immutable fixtures or preserved copies of original workspace tests (`frontierwork-data`) |
| `controls/<name>/files/` | Author → HF (`admit`) | At least one independent `alternative` (`base = "none"`, passes all) + negative controls (`near-miss`, `degenerate`, `stub`, `regression`) in Manual Gated `frontierwork-reference` |
| `environment/{Dockerfile,.dockerignore,entrypoint.sh}`, `solution/solve.sh`, `tests/{test.sh,grade.py}` | **Generated (`sync`)** | Never edit by hand; regenerate with `python3 -m frontierwork sync` (`solution/solve.sh` is byte-locked to the official scaffold) |

## 4. Desensitize, Pack & Verify Locally (`save` → `admit` → `check`)

Before your first `save` and `push`, complete the pre-upload desensitization checklist in [Data Architecture, Desensitization & Reference Access](../data-and-reference-access/) (scrub credentials, PII, `.git/`, `.FCBak`/editor backups, and deep metadata inside CAD/BIM/Office/PDF files, and document every redaction in `## Origin`).

Always build the shared image first, run Python with `-B` (preventing `__pycache__`/`.pyc` static-check failures), and run **`save` before `admit --docker`** so `data.json` and `.gitignore` are hashed into `admission.json`'s `content_sha256`:

```bash
python3 -B -m frontierwork image --task tasks/<task-id>
python3 -B -m frontierwork sync
python3 -B -m frontierwork save tasks/<task-id>             # packs runtime + admit .tar.zst and locks data.json
python3 -B -m frontierwork admit --docker tasks/<task-id>   # must print "admitted"; writes sanitized admission.json
python3 -B -m frontierwork check                            # must report 0 errors
```

Whenever you modify any externalized file under `workspace/`, `tests/data/`, `solution/files/`, or `controls/*/files/`, re-run `save` → `admit --docker` → `check` in that exact order. Before pushing, also run the Harbor checks and self-audit your grader against `skills/review-grader/SKILL.md`:

```bash
harbor lint tasks/<task-id>
harbor run -p tasks/<task-id> -a oracle -o jobs --job-name oracle -y   # expect reward 1
harbor run -p tasks/<task-id> -a nop    -o jobs --job-name nop -y      # expect reward 0
```

## 5. Push Split Runtime & Reference Bundles to Hugging Face

All formal tasks under `tasks/` and `lite/` split externalized payloads across two Hugging Face datasets:

- **Runtime (`runtime.tar.zst`):** `environment/workspace/` and `tests/data/` -> Auto Gated `frontierwork/frontierwork-data`.
- **Reference (`admit.tar.zst`):** `solution/files/` and `controls/*/files/` -> Manual Gated `frontierwork/frontierwork-reference` (external contributors upload via their private per-task upload folder or push to a private personal HF staging repo).

Push strictly through `skills/sync-data/sync.py`:

```bash
export HF_TOKEN=<your-hf-token>

# Maintainers / certified engineers with frontierwork-reference access:
python3 -B skills/sync-data/sync.py push tasks/<task-id>

# External independent contributors (no full reference-repo access needed):
# 1) Always push runtime via official frontierwork-data PR:
python3 -B skills/sync-data/sync.py push tasks/<task-id> --tier runtime

# 2) Hand off admit bundle via EITHER:
#    Option A (no extra HF repo): upload cache/data/<task-id>/admit.tar.zst + manifest.json
#    to the private Google Drive upload folder (issue-<N>-<slug>) emailed upon /approve.
#    Option B (private personal HF staging repo):
python3 -B skills/sync-data/sync.py push tasks/<task-id> \
  --tier admit --staging-repo <your-hf-handle>/fw-<task-id> --private --direct
```

- `sync.py push` verifies target repository `private`/`gated` status before uploading and opens Hugging Face PRs (`refs/pr/<N>` on `frontierwork-data` and `refs/pr/<M>` on `frontierwork-reference`) without touching HF `main`.
- For Option A (private upload folder), maintainers pull and verify your `admit` bundle directly and mirror it into `frontierwork-reference` before `/confirm` and `/land`; external folder access is revoked automatically once the PR lands or closes.
- For Option B (private HF staging repo), grant read access on `<your-hf-handle>/fw-<task-id>` to your assigned reviewer/maintainer, let maintainers mirror it into `frontierwork-reference` before `/confirm` and `/land`, and delete your temporary private staging repo after merge.
- **Strictly forbidden:** committing unpacked payload directories into Git, pushing `admit.tar.zst` to `frontierwork-data` or any public repo, uploading loose files or bypassing `sync.py` for HF pushes, passing `--direct` on official HF repos, or committing `HF_TOKEN` anywhere (`repo-no-secrets`).

## 6. Open the PR, Confirm & Land

Push your branch and open one pull request against `frontierwork/frontierwork` `main`:

```bash
git push -u origin feat/<task-id>
```

Fill out `.github/PULL_REQUEST_TEMPLATE.md` carefully:

1. Declare the approved proposal on an explicit **`Proposal: #<number>`** line (`proposal-gate` rejects new task PRs without it).
2. Record **both** Hugging Face references in `## External Data`—runtime **`refs/pr/<N>`** on `frontierwork/frontierwork-data` and reference **`refs/pr/<M>`** on `frontierwork/frontierwork-reference` (or your private staging repo, or note that `admit` was uploaded to your private upload folder)—without leaving superseded `refs/pr/<X>` tags on the same line, and keep **`[metadata].release = "candidate"`** (never set `"admitted"` manually).
3. Register your profile in `contributors.toml` (no private email) and fill `[metadata.credits]` in `task.toml`.
4. Leave **Allow edits by maintainers** enabled on your fork PR so atomic `/land` can finalize metadata smoothly.
5. After reviewers approve and CI is green, comment **`/confirm`** on its own line to bind final desensitization and licensing sign-off to the exact triple (`head_sha` + runtime archive SHA + admit archive SHA). Maintainers then run `/land` (or `/land --lite`) to merge both HF repos and GitHub atomically.

## 7. Real Pitfalls From Past Reviews

These are the exact failure modes repeatedly caught during admission audits and cross-model trials—check them before requesting review:

- **Static-check hygiene (`frontierwork check`):** Comments (`#`) and docstrings are disallowed in `task.toml`, `tests/constraints.toml`, `tests/checks.py`, `controls/*/expect.toml`, and `environment/{setup,ready}.sh` (`layout-no-comments`; keep original code comments inside `workspace/` and `solution/files/`). Avoid symlinks, `.DS_Store`, `__pycache__`/`.pyc`, and duplicate task IDs across `tasks/`, `lite/`, and `examples/`.
- **Environment & path symmetry:** Never hardcode `/root/...` in `tests/checks.py`—always read `ctx.workspace`. Forward every environment variable that existing workspace scripts expect; do not omit an env var merely because `solution/` hardcoded a fallback path.
- **Heavy simulations & disk amplification:** For large workspaces or slow runs, execute shared simulation profiles once inside `prepare()` and set `READONLY_CHECKS = True` so `grade.py` snapshots the workspace once instead of copying hundreds of megabytes per constraint and hitting `ENOSPC`. Raise `ctx.infra_error()` for unresolved infrastructure faults rather than letting them silently score `reward = 0`.
- **Reference overfitting & numeric drift:** Verify behavioral outcomes at the project boundary—drop assertions on private helper names, internal flags, or unrequested output keys. Watch IEEE-754 tie-breaks and `float32` numerical drift (`0.5 * (0.48 + 0.59) != 0.535` broke exact equality in past audits); use scale-aware tolerances paired with anti-degenerate checks.
- **Anti-shortcut verification:** Never grade from agent-printed stdout logs or mutable test files inside the workspace. Re-run project entrypoints independently, run preserved original test copies from `tests/data/`, and use held-out or fixed-seed inputs where applicable.
- **Non-copying controls:** Your `alternative` control (`base = "none"`) must be a genuinely distinct valid implementation, not a cosmetic copy of `solution/`. Every constraint must fail in at least one run across `nop` and your negative controls (and `BLKD` rows do not count as true failures).
- **PR & fork snags:** Most CI blocks on new PRs come from omitting the `Proposal: #<number>` line, stale `admission.json` after editing `tests/` or `task.toml` (re-run `save` → `admit --docker` → `check`), or disabling **Allow edits by maintainers** on a fork PR.
