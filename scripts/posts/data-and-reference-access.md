# Data Architecture, Desensitization, and Reference Access

FrontierWork maintains a single unified benchmark set rather than a public train/dev/test split. To make **every benchmark score locally reproducible with zero manual approval** while **protecting expert oracle solutions and admission controls from contamination**, FrontierWork separates task metadata, runtime inputs, and reference payloads across three repositories and two gating tiers.

## 1. Three Repositories, Two Gating Tiers

| Repository | Platform | Access Tier & Terms | Stored Contents | Needed for Ordinary Eval? |
|---|---|---|---|---|
| [`frontierwork/frontierwork`](https://github.com/frontierwork/frontierwork) | GitHub | **Public** (`Apache-2.0`) | Task instructions, Dockerfiles, graders, locked scaffold `solution/solve.sh`, sanitized `admission.json`, `data.json` (SHA-256), CLI & CI | Yes |
| [`frontierwork/frontierwork-data`](https://huggingface.co/datasets/frontierwork/frontierwork-data) | Hugging Face | **Auto Gated** (`cc-by-4.0` + anti-contamination terms; 1-click instant approval) | `<task-id>/runtime.tar.zst` (`environment/workspace/`, `tests/data/`) and runtime `manifest.json` | Yes |
| [`frontierwork/frontierwork-reference`](https://huggingface.co/datasets/frontierwork/frontierwork-reference) | Hugging Face | **Manual Gated** (`frontierwork-reference-restricted`; manual review, no redistribution, no training) | `<task-id>/admit.tar.zst` (`solution/files/`, `controls/*/files/`) and admit `manifest.json` | **No** |

> **Least-privilege principle:** Reproducing benchmark results—or contributing a single task—never requires read access to the entire benchmark's oracle solutions.

## 2. Public Evaluation Needs Zero Manual Approval

To evaluate any agent on FrontierWork flagship (`tasks/`) or lite (`lite/`) splits, accept the 1-click gated terms once at [`frontierwork/frontierwork-data`](https://huggingface.co/datasets/frontierwork/frontierwork-data) and run:

```bash title="LOCAL EVALUATION (RUNTIME-ONLY)" copy
export HF_TOKEN=<your-hf-token>
python3 -B -m frontierwork restore tasks --runtime-only
python3 -B -m frontierwork run codex -p tasks/<task-id> -m <model> -o jobs
```

Standard evaluation commands never request `frontierwork/frontierwork-reference`, and non-oracle agents never receive `solution/files/` or `controls/*/files/`.

## 3. Pre-Upload Desensitization & Disclosure Boundaries

Public GitHub PRs and Auto Gated Hugging Face PRs preserve commit history. **Complete all desensitization before your first `save` and `push`**—never wait for final `/confirm`.

| Asset | Location | Disclosure Rule |
|---|---|---|
| `instruction.md`, `task.toml`, `README.md`, `tests/*.py` | Public GitHub | Natural delegation request; property/constraint grading with no hard-coded reference answers; every redaction documented in `## Origin` |
| `solution/solve.sh` | Public GitHub | Byte-locked to the official scaffold (only applies `solution/files/`); never place custom solving logic here |
| `admission.json`, `data.json` | Public GitHub | `admission.json` is allowlist-sanitized (raw `measured`/`error` outputs stripped); `data.json` stores SHA-256 locks only |
| `environment/workspace/`, `tests/data/` | Auto Gated `frontierwork-data` | Subtract-only starting workspace and strictly minimal test fixtures |
| `solution/files/`, `controls/*/files/` | **Manual Gated** `frontierwork-reference` | Full oracle deliverables and admission controls; isolated from public evaluation |

### Pre-Upload Checklist

- **Identity & contacts:** Strip personal names (outside public authorship credits), phone numbers, private emails, employee IDs, and client/property street addresses from code, configs, and docs.
- **Secrets & internal hosts:** Remove API keys, HF/GitHub tokens, SSH keys, internal domains/IPs, proxy URLs, database credentials, and internal codenames.
- **VCS & editor residue:** Delete `.git/`, `.DS_Store`, `__pycache__/`, `*.FCBak`, `*.blend1`, and host absolute paths (`/Users/...`, `/home/...`).
- **Compound engineering & binary files (CAD/BIM/EDA/Office/PDF):** Inspect DXF headers (`$LASTSAVEDBY`), ZIP-backed XML and embedded SVG templates (`.FCStd`, `.docx`, `.xlsx`) without corrupting `data:image/...;base64,...` image payloads, redact embedded logos/title-block PNGs, and scrub PDF text layers, raster pixels, and XMP/Info metadata.
- **Per-task private upload folder (Track B & optional Track A):** Upon proposal approval (`/approve`), FrontierWork provisions an isolated private upload folder (`issue-<N>-<slug>`, hosted on Google Drive) and emails the direct link to the author (never a public link; non-Google addresses simply reply with **only** their Google Account email and access opens automatically within ~5 minutes). External edit access is revoked automatically when the task lands or closes.
- **External Track A handoff:** External contributors without `frontierwork-reference` access push `runtime` to an official `frontierwork-data` PR and hand off `admit` either by uploading `admit.tar.zst` + `manifest.json` to their private per-task upload folder, or by pushing to a **private** personal HF staging repo (`--tier admit --staging-repo <handle>/fw-<task-id> --private --direct`). See the [Engineering Guide](../engineering-guide/).

## 4. Requesting Manual Access to `frontierwork/frontierwork-reference`

### Who Qualifies

| Role | Needs Reference Repo? | Approval Policy & Cadence |
|---|---|---|
| **Ordinary evaluators & model labs** | **No** | Declined—use Auto Gated `frontierwork-data` |
| **Single-task contributors (Track A / B)** | **No** | Use the private per-task upload folder (Track B / A) or a Track A private HF staging repo |
| **Maintainers** | Yes | Organization-managed access |
| **Certified Reviewers** | Yes | Approved by at least one Project Lead; reviewed every 6 months |
| **Certified Paired Engineers** | As needed | Scoped to active packaging assignment; revoked when inactive |
| **External Research Auditors** | Yes | Strict manual vetting (real identity, verifiable institutional affiliation, written commitment); **6-month default window** |

### Application Steps

1. Visit [`frontierwork/frontierwork-reference`](https://huggingface.co/datasets/frontierwork/frontierwork-reference), read the restricted terms, complete all four required fields (`Full Name`, `Affiliation / Organization`, `Role`, `Intended Use`), and click **Request manual access**.
2. For external auditors and newly invited reviewers, email the completed request template below from your **institutional email** (or send via verified GitHub/Discord) to `jeffzhizhouw@hkust-gz.edu.cn`. Anonymous handles or unverified free-webmail requests without a verifiable public research profile are declined.
3. Maintainers process requests within **3–5 business days** and record approved accounts, roles, and review dates in the internal access ledger.

### Mandatory Confidentiality & Anti-Contamination Terms

Access to `frontierwork/frontierwork-reference` is licensed under **`frontierwork-reference-restricted`** (not CC-BY):

1. **No Training:** Never include any files, code, text, images, binary artifacts, or derived outputs in pretraining, mid-training, post-training, RL, or synthetic-data corpora.
2. **No Redistribution:** Never redistribute, mirror, publish, upload to public drives/repos, or share files with unapproved parties (including unapproved colleagues in the same institution).
3. **Strict Evaluation Isolation:** Never download, mount, read, or expose reference payloads to any evaluated non-oracle agent during execution. Load reference payloads strictly after agent execution finishes for admission replay or post-hoc verification.
4. **No Logging Cloud Leakage:** Never paste or upload restricted reference files to public chat tools or APIs that retain inputs for training.
5. **7-Day Deletion:** Delete all local and cluster copies (`cache/data/`, `admit.tar.zst`, `solution/files/`, `controls/*/files/`) within **7 days** of expiration, audit completion, or revocation.
6. **Enforcement:** Violations (including canary leaks, unauthorized redistribution, or benchmark cheating) trigger immediate permanent access revocation, leaderboard disqualification, and institutional notification.

### Access Request Template

```markdown title="REFERENCE ACCESS REQUEST TEMPLATE" copy
# FrontierWork Reference Repository Access Request (frontierwork/frontierwork-reference)

- **Date**: YYYY-MM-DD
- **Full Name**:
- **Affiliation / Organization**:
- **Institutional Email & Public Profile (GitHub / Scholar / Homepage)**:
- **Hugging Face Username**: https://huggingface.co/<your-handle>
- **Requested Role**: [ ] Certified Reviewer / [ ] Certified Engineer (Issue/PR #...) / [ ] External Research Auditor
- **Sponsor / Maintainer Contact (if any)**:
- **Intended Use & Scope** *(why frontierwork/frontierwork-data is insufficient; requested window, max 6 months for external auditors)*:
  >
- **Isolation & Retention Plan** *(how payloads stay isolated from evaluated agents and are deleted afterward)*:
  >

### Mandatory Commitments
- [ ] I will NEVER include any contents of frontierwork/frontierwork-reference in pretraining, mid-training, post-training, or synthetic-data corpora.
- [ ] I will NEVER redistribute, publish, mirror, or share these files with unauthorized individuals or public services.
- [ ] I will NEVER expose reference or control payloads to any evaluated agent during execution; I will only load them post-hoc or for admission replay.
- [ ] I will delete all local/cluster copies within 7 days of access expiration, completion of review/audit, or revocation.
- [ ] I acknowledge that violations may lead to immediate access revocation and leaderboard disqualification.

- **Signature**:
- **Date**: YYYY-MM-DD
```

## 5. Security & Leak Reporting

If you encounter a leaked reference payload, unredacted PII/credentials, or a verifier exploit, **do not post details in public issues or PR comments**. Report privately to `jeffzhizhouw@hkust-gz.edu.cn` following [SECURITY.md](SECURITY.md). Full storage specifications, intake automation setup, and CLI rules live in [doc/data-storage-spec.md](doc/data-storage-spec.md), [doc/reference-access.md](doc/reference-access.md), and [doc/gdrive-intake-setup.md](doc/gdrive-intake-setup.md).
