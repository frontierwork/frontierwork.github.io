# Credits, Authorship, and Governance Roles

FrontierWork 0.1 (data freeze: **2027-02-28**) is built around one governance principle: **open task contributions, controlled engineering pairing and review—stronger contributor incentives without lowering task quality.**

This page documents how credits are calculated, how live standings translate into final paper authorship and author order at data freeze, and how invited engineering and review roles work. Live standings and the per-task ledger are maintained automatically in [CONTRIBUTORS.md](CONTRIBUTORS.md) from `contributors.toml` and each admitted task's `[metadata.credits]` section.

## 1. Credit Schedule

Each formally admitted flagship task under `tasks/` carries **1.5 conserved task credits** (`1.5` for Track A, or `1.0 + 0.5` split between domain expert and paired engineer under Track B). When multiple contributors share the same role on a task, credits divide proportionally by actual contribution (equal split by default, or explicit shares summing to `1.0`).

| Contribution | Credit | Eligibility & Requirements |
|---|---:|---|
| **Track A · Independent task engineering** | `1.5` / task | Independently design, package, and verify a real flagship task |
| **Track B · Domain expert** | `1.0` / task | Provide real project files, natural request, acceptance criteria, and complete Final QC |
| **Track B · Paired engineer** | `0.5` / task | Maintainer-approved and assigned engineers only (`paired_engineer` or `maintainer` role) |
| **Deep PR review** | `0.5` / 2 PRs (`0.25` / PR) | Maintainer-invited formal reviewers only (`reviewer`, `senior_reviewer`, or `maintainer` role); independent substantive review, uncapped |
| **Exceptional Task Bonus** | `0.5` / task | Optional maintainer-awarded bonus for especially valuable, complex, or scarce-domain flagship tasks |
| **Lite task (`lite/`)** | `0` | Verified tasks too easy or saturated for flagship; listed under Acknowledgements only |

## 2. Live Standings vs. Final Authorship

The contributor roster shown on the website and in `CONTRIBUTORS.md` reflects **live standings** during open collection. **Final authorship tiers and author ordering are settled uniformly at the data freeze (`2027-02-28`)**, based on the tasks included in the official release rather than at PR merge.

- **Core Contributors (`≥ 4` credits):** Reflects sustained, high-impact contributions across multiple flagship tasks and/or formal reviews.
- **Contributors (`≥ 1` credit):** Eligible for co-authorship on the FrontierWork paper. A single admitted flagship task—either Track B (`1.0`) or Track A (`1.5`)—qualifies.
- **Acknowledgements (`< 1` credit, `lite/` tasks, or voluntary opt-out):** Recognized in the paper Acknowledgements section and the `Acknowledgements` / `Lite Tasks` tables in `CONTRIBUTORS.md`.
- **Project Leadership:** Listed separately from credit-based contributor tiers; leads' task and review records still appear in the ledger so task-credit conservation stays transparent.

### Paper Author Ordering

Within each credit-based tier (`Core Contributors` and `Contributors`), authors are ordered by **descending total credits** settled at the data freeze (breaking ties by merged task count, then alphabetical name). Once a task ships in an official release, attribution in `CITATION.cff` is append-only and permanent.

## 3. Controlled Governance Roles

Task contribution is open to everyone; **engineering pairing and formal review are controlled roles**:

- **`Paired Engineer`, `Reviewer`, and `Senior Reviewer`** roles are invited or promoted by maintainers based on domain capability, trustworthiness, and sustained contribution.
- Governance roles are **never automatically granted by reaching a credit threshold**, and submitting a task does not confer pairing or review permissions.
- Role eligibility is enforced automatically in CI (`contributors.toml` + `python3 -m frontierwork check`): `packagers` must hold `paired_engineer` or `maintainer`, and `reviewers` must hold `reviewer`, `senior_reviewer`, or `maintainer`.

## 4. Settlement, Saturation, and Maintenance

- **Flagship admission only:** Only formally admitted flagship tasks (`tasks/`) accrue task and bonus credits.
- **Independent review accounting:** Only formally assigned, independent Deep Reviews earn review credit. A PR is never double-counted for the same reviewer, and task authors or paired engineers cannot review their own tasks.
- **Pre-freeze saturation check:** Before the data freeze, active flagship tasks are re-evaluated against current frontier models. If a merged task has become saturated, its authors may strengthen the task before the freeze or let it move cleanly to the [lite split](../lite-split/) (`0` credits, listed under Acknowledgements).
- **Author responsibilities:** Paper co-authors remain responsible for Final QC sign-off, fixing bugs surfaced in their tasks before release, and supporting necessary paper analysis on their tasks.

## 5. Registering Your Profile

When submitting a task under Track A (or coordinating with your paired engineer under Track B), register your public profile in `contributors.toml` (never store private emails in Git; use `Independent Researcher` if unaffiliated) and declare `[metadata.credits]` in `tasks/<task-id>/task.toml`. When maintainers land an admitted task via `/land`, `CONTRIBUTORS.md` and the public roster refresh automatically.
