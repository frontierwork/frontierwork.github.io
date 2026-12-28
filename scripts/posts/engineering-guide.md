# Engineering Guide: Packaging & Submitting a Task (Track A)

This runbook is for **Track A** contributors—and coding agents assisting them—packaging a FrontierWork task end to end with Docker, Harbor, and Hugging Face.

*Prefer zero Docker or GitHub overhead? Use the [Domain Expert Guide (Track B)](../track-b-guide/). Looking for authorship thresholds and credit math? See [Credits, Authorship & Governance Roles](../credits-and-authorship/).*

## 1. Prerequisites & Proposal Gate

Every new task PR must reference an approved proposal issue (`proposal:accepted`) before CI will pass `proposal-gate`.

1. Submit a short pitch through the [Task Proposal Form](https://docs.google.com/forms/d/e/1FAIpQLSfYVkxSUfSPRWY8sJmqRAjJ5DlL884aD0Esafmyvp1_GbOtCw/viewform) and wait for `/approve`.
2. Ensure your machine has **Docker**, **Python 3.11+**, and **Harbor** (`uv tool install harbor`).
3. Click **Agree and access dataset** once at [`frontierwork/frontierwork-data`](https://huggingface.co/datasets/frontierwork/frontierwork-data) (automatic approval) so you can push task archives via a Hugging Face PR.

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
| `environment/workspace/` | Author → HF | Subtract-only starting workspace (credentials, PII, and unlicensed files removed; real history kept) |
| `solution/files/` | Author → HF | Contributor's reference diff relative to `environment/workspace/` (proves solvability only; never used for scoring) |
| `tests/constraints.toml` & `tests/checks.py` | Author | Deterministic `goal` (`G`), `preserve` (`P`), and `valid` (`V`) checks graded through real project entrypoints |
| `tests/data/` | Author → HF | Optional immutable fixtures or preserved copies of original workspace tests |
| `controls/<name>/` | Author → HF | At least one independent `alternative` (`base = "none"`, passes all) + negative controls (`near-miss`, `degenerate`, `stub`, `regression`) |
| `environment/{Dockerfile,.dockerignore,entrypoint.sh}`, `solution/solve.sh`, `tests/{test.sh,grade.py}` | **Generated (`sync`)** | Never edit by hand; regenerate with `python3 -m frontierwork sync` |

## 4. Verify Locally (Sync, Admit, Check & Harbor)

Always build the shared image first so Docker and Harbor can resolve `FROM`, and run Python with `-B` so `__pycache__` / `.pyc` files never trigger static-check errors:

```bash
python3 -B -m frontierwork image --task tasks/<task-id>
python3 -B -m frontierwork sync
python3 -B -m frontierwork admit --docker tasks/<task-id>   # must print "admitted"
python3 -B -m frontierwork check                            # must report 0 errors
```

Before pushing, run the Harbor checks and self-audit your grader against `skills/review-grader/SKILL.md`:

```bash
harbor lint tasks/<task-id>
harbor run -p tasks/<task-id> -a oracle -o jobs --job-name oracle -y   # expect reward 1
harbor run -p tasks/<task-id> -a nop    -o jobs --job-name nop -y      # expect reward 0
```

## 5. Pack & Push Task Data to Hugging Face

All tasks under `tasks/` store `environment/workspace/`, `tests/data/`, `solution/files/`, and `controls/*/files/` as verified `.tar.zst` bundles in `frontierwork/frontierwork-data`, keeping Git diffs clean and lightweight.

```bash
python3 -B -m frontierwork save tasks/<task-id>
python3 -B -m frontierwork check
export HF_TOKEN=<your-hf-token>
python3 -B skills/sync-data/sync.py push tasks/<task-id>
```

- `save` writes `data.json` (locking SHA-256 digests in Git), `.gitignore`, and deterministic `.tar.zst` archives under `cache/data/<task-id>/`.
- `push` opens a Hugging Face Pull Request (`refs/pr/<N>`) without modifying HF `main`. Copy `refs/pr/<N>` into your GitHub PR description.
- **Strictly forbidden:** committing unpacked payload directories into Git, uploading loose files to Hugging Face, passing `--direct` on `frontierwork/frontierwork-data`, or committing `HF_TOKEN` anywhere (`repo-no-secrets`).

## 6. Open the PR, Confirm & Land

Push your branch and open one pull request against `frontierwork/frontierwork` `main`:

```bash
git push -u origin feat/<task-id>
```

Fill out `.github/PULL_REQUEST_TEMPLATE.md` carefully:

1. Declare the approved proposal on an explicit **`Proposal: #<number>`** line (`proposal-gate` rejects new task PRs without it).
2. Include your paired Hugging Face PR **`refs/pr/<N>`** and keep **`[metadata].release = "candidate"`** (never set `"admitted"` manually).
3. Register your profile in `contributors.toml` (no private email) and fill `[metadata.credits]` in `task.toml`.
4. Leave **Allow edits by maintainers** enabled on your fork PR so atomic `/land` can finalize metadata smoothly.
5. After reviewers approve and CI is green, comment **`/confirm`** on its own line to record final desensitization and licensing sign-off on the exact `head_sha`. Maintainers then run `/land` (or `/land --lite`) to merge both HF and GitHub atomically.

## 7. Real Pitfalls From Past Reviews

These are the exact failure modes repeatedly caught during admission audits and cross-model trials—check them before requesting review:

- **Static-check hygiene (`frontierwork check`):** Comments (`#`) and docstrings are disallowed in `task.toml`, `tests/constraints.toml`, `tests/checks.py`, `controls/*/expect.toml`, and `environment/{setup,ready}.sh` (`layout-no-comments`; keep original code comments inside `workspace/` and `solution/files/`). Avoid symlinks, `.DS_Store`, `__pycache__`/`.pyc`, and duplicate task IDs across `tasks/`, `lite/`, and `examples/`.
- **Environment & path symmetry:** Never hardcode `/root/...` in `tests/checks.py`—always read `ctx.workspace`. Forward every environment variable that existing workspace scripts expect; do not omit an env var merely because `solution/` hardcoded a fallback path.
- **Heavy simulations & disk amplification:** For large workspaces or slow runs, execute shared simulation profiles once inside `prepare()` and set `READONLY_CHECKS = True` so `grade.py` snapshots the workspace once instead of copying hundreds of megabytes per constraint and hitting `ENOSPC`. Raise `ctx.infra_error()` for unresolved infrastructure faults rather than letting them silently score `reward = 0`.
- **Reference overfitting & numeric drift:** Verify behavioral outcomes at the project boundary—drop assertions on private helper names, internal flags, or unrequested output keys. Watch IEEE-754 tie-breaks and `float32` numerical drift (`0.5 * (0.48 + 0.59) != 0.535` broke exact equality in past audits); use scale-aware tolerances paired with anti-degenerate checks.
- **Anti-shortcut verification:** Never grade from agent-printed stdout logs or mutable test files inside the workspace. Re-run project entrypoints independently, run preserved original test copies from `tests/data/`, and use held-out or fixed-seed inputs where applicable.
- **Non-copying controls:** Your `alternative` control (`base = "none"`) must be a genuinely distinct valid implementation, not a cosmetic copy of `solution/`. Every constraint must fail in at least one run across `nop` and your negative controls (and `BLKD` rows do not count as true failures).
- **PR & fork snags:** Most CI blocks on new PRs come from omitting the `Proposal: #<number>` line, stale `admission.json` after editing `tests/` or `task.toml` (re-run `admit --docker` → `save` → `check`), or disabling **Allow edits by maintainers** on a fork PR.
