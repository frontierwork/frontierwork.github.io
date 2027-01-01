# Domain Expert Guide: Contributing Without Docker or GitHub

This guide is for domain experts contributing through **Track B**—and anyone checking whether a real piece of work fits FrontierWork. You do not need GitHub, Docker, or grading scripts. Share your desensitized project files and plain-language acceptance criteria; a paired engineer handles the container, automated checks, and verification controls.

*Comfortable with Docker and Git and want to open a pull request yourself (Track A)? Go straight to the [Engineering Guide](../engineering-guide/).*

## 1. Is Your Work a Fit?

FrontierWork tests whether an AI agent can advance a real project inside its existing workspace. The core premise is simple: you did a hard, non-trivial piece of work inside a project that already existed, and you can state clearly why you would accept or send back a collaborator's result.

| Dimension | Not a fit | Good fit |
|---|---|---|
| **Real history** | Creating a fresh file just to invent a benchmark task | A project that predates the task—real revisions, added experiments, bug hunts, or reviewer/client requests |
| **Project coupling** | Fitting a standalone CSV into a new file (still works if the project folder is deleted) | Changes plug into the existing workflow—for example, updating boundary conditions so original post-processing scripts still run |
| **Substantive effort** | A 2-minute tweak (swapping a 10 kΩ resistor to 4.7 kΩ) | Hours, days, or weeks with coupled trade-offs (replacing an obsolete IC across part selection, schematic, PCB layout, and BOM) |
| **Objective sign-off** | Pure visual taste ("make Figure 3 look cleaner") or multi-turn back-and-forth | Clear, checkable rejection reasons verified by re-running the project or scripts |

### Task Shape

- **Natural request, no recipe:** Keep the original message you received (or write down what was asked verbally). State the goal and delivery entrypoint—do not add troubleshooting steps or artificial formatting rules.
- **Untouched workspace:** Keep existing docs, comments, and even pre-existing bugs intact. Never add an agent-facing README or hint file inside the project directory; put acceptance criteria only in a separate `task.md`.
- **Match the real tool:** Terminal work stays CLI (`shell`). Work that needs visual inspection or interactive software runs in a Linux desktop plus terminal (`desktop`).
- **Clear single-turn target:** Achievable in one pass without iterative human feedback, using only data you have the right to share.

## 2. Writing Acceptance Criteria

Write criteria the way you actually review a colleague's delivery: *what makes you sign off, and what makes you send it back?* Cover three areas:

1. **Requested goals:** What the request explicitly asked to achieve.
2. **What must not break:** Existing functions, files, interfaces, linked formulas, or prior results that must stay intact.
3. **Unstated domain baselines:** Standard professional rules any competent practitioner upholds, plus pre-existing project defects that must be fixed rather than ignored.

Keep every condition objectively checkable—existing tests passing, ERC/DRC or rule checks, valid numeric ranges, or expected states—rather than demanding bit-for-bit agreement with your reference files. Every requirement must be knowable from the request, the existing workspace, or standard field practice; never turn unstated personal preferences, arbitrary filenames, or internal style into hard checks.

If you are not sure how to structure your criteria, check four questions in order:

1. Does the project already have built-in checks (unit tests, ERC/DRC, build scripts, or simulations)?
2. Do you check specific metrics (error, ripple, dimensions, *p*-values)? State the allowed range and where to read it.
3. Which existing files, modules, or outputs must not be broken?
4. Mostly judgment-based or hard to formalize? Note that in your proposal—we will check with you whether an objective core can be extracted.

## 3. Software and Offline Environment

- **Toolchain:** We prioritize Linux-friendly open-source and cross-platform software—including `KiCad`, `FreeCAD`, `OpenFOAM`, `ngspice`, `GNU Octave`, `Blender`, `LibreOffice`, `Python`, `R`, `3D Slicer`, `RDKit`, `SUMO`, `QGIS`, `EnergyPlus`, and `ffmpeg`. If your project uses commercial software, check format conversion or open-source equivalents with us during proposal review.
- **Offline CPU execution:** Tasks run offline on standard CPUs with no paid APIs or external logins. If your workflow uses physical GPUs or live external services, we can confirm during intake whether local simulation or offline mocks work.

## 4. What to Hand Over

Once your proposal is approved (`/approve`), FrontierWork creates a **private per-task upload folder** (`issue-<N>-<slug>`, hosted on Google Drive) and emails the direct link to the address you submitted in the proposal form (**never upload raw project files to public GitHub**):

- **Google Account email on file:** Access is granted immediately—open the folder link in your approval email and upload your files, `.zip` / `.tar.zst` archives, or project directories directly.
- **Non-Google institutional or work email on file:** You will receive a short email asking you to reply with **only** your Google Account email address; access opens automatically within ~5 minutes and the folder link is emailed straight back.
- **Automatic revocation:** External edit access is revoked automatically once the task lands or closes.

### Desensitization and Consent

Before sharing, strip personal data, credentials, internal hostnames, `.git/` directories, editor backups, and unlicensed files—including embedded metadata inside CAD/BIM/Office files and PDF title blocks or XMP tags (keep existing project files, configs, and pre-existing quirks intact). Any necessary data substitution must preserve the task's structure and difficulty; document every removal or replacement in `task.md`. Your finished `after/` solution is stored in the **Manual Gated** [`frontierwork/frontierwork-reference`](https://huggingface.co/datasets/frontierwork/frontierwork-reference) repository (restricted to maintainers, certified reviewers, and vetted auditors—never exposed to ordinary benchmark evaluators or model training corpora). See [Data Architecture, Desensitization & Reference Access](../data-and-reference-access/).

### Item 1: Project Files (`before/` + `after/`)

Standard Track B submissions include **both** the pre-change starting workspace (`before/`) and your finished copy (`after/`). If you use Git, you can share the before/after commits with your paired engineer (we strip `.git/` before packaging). Only kept the finished copy? Use Option B below so we can reconstruct `before/`.

```text title="PROJECT LAYOUT · OPTION A OR B"
# Option A: Pre-change and finished versions (recommended)
<task-name>/
├── before/   # Full project directory before your work (leave as-is)
├── after/    # Full finished project directory
└── task.md   # Brief below — NEVER place inside before/ or after/

# Option B: Finished version only
<task-name>/
├── after/    # Full finished project directory (keep surrounding configs/files)
└── task.md   # Include "Starting-State Notes" so we can reconstruct before/
```

### Item 2: Task Brief (`task.md`)

Copy and fill out this template (or share it as a separate doc). **Never place `task.md` inside `before/` or `after/`.**

```markdown title="TASK.MD TEMPLATE" copy
# <task-name>
- Field / domain:
- Origin & license: research / industry · (own work / OSS license / owner clearance)
- Contributor name:
- Affiliation:
- Contact email (private, maintainer contact only):
- Public profile URL (GitHub / ORCID / homepage, optional):
- Software & versions:
- Entrypoint & runtime notes: (command/UI steps to run the project; note any large files, env vars, local services, or GPU/API dependencies)
- Human effort: Hours / Days / Weeks
- Files provided: Option A (before + after) / Option B (after only)
- Desensitization & consent: Credentials, personal data, and unlicensed files removed; cleared for FrontierWork evaluation (changes made: )

## Background
(2–3 sentences on what the project does, why this work happened, and its provenance—commit log, change order, or reviewer request.)

## Request (Original Delegation)
(Paste the natural request you received. Do not add step-by-step instructions or hidden grading hints.)

## Starting-State Notes (Option B only)
- Files, modules, or parameters added or changed:
- State of the project before you started:

## Acceptance Criteria
- Requested goals (what counts as done, with allowed numeric ranges & where to read them):
- What must not break (regressions that trigger rejection):
- Unstated domain baselines (field conventions or pre-existing bugs):
- Other valid approaches you would also accept (optional):
- Common shortcuts or mistakes you would reject (optional):
```

## 5. After Handoff and Final QC

### Paired Engineering

Your paired engineer handles all remaining engineering:

- Reconstructs `before/` from your notes (if Option B).
- Installs required tools into the shared offline container image.
- Translates your criteria into deterministic checks, plus an independent valid solution and targeted failing test cases.

During packaging, they may ask two quick questions: *is there another valid approach you would also accept?* and *what common shortcuts look finished on the surface but fail review?*

### Final QC (No Code Reading Required)

When packaging finishes, you receive a plain-language summary of the acceptance criteria and test-case results. Review three points from your domain judgment:

1. **Request & provenance:** Are the request wording, background, and desensitization notes accurate?
2. **Criteria table:** Would you reject a delivery whenever any row fails—and is any important rejection reason missing?
3. **Test-case results:** Would you accept every passing case, and reject every failing case for the exact reasons listed?

**The engineering team will never silently loosen or tighten your criteria just to make tests pass.** Once you confirm Final QC (`/confirm` binds the final commit plus both runtime and reference archive digests) and a maintainer lands the task via `/land`, it joins FrontierWork and counts toward your [contributor credits](../credits-and-authorship/)—external access to your private upload folder is revoked automatically. If model trials show frontier agents already saturate the task, maintainers may instead place it in the [lite split](../lite-split/) with recognition under Acknowledgements.
