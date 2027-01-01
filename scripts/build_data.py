#!/usr/bin/env python3
"""Regenerate the site's data and blog pages from github.com/frontierwork/frontierwork.

Usage:  python3 scripts/build_data.py

Writes:
  assets/data/site-data.js   window.FW_DATA = {...}  (tasks, constraints, admission runs, PRs, people)
  tasks/<task-id>/index.html per-task detail pages for Clean URLs (/tasks/<task-id>/)
  blog/<slug>/index.html     blog posts rendered from Markdown sources in the repo (/blog/<slug>/)

Every value on the site that describes a task comes from this file. Nothing is typed by hand:
task.toml -> metadata, tests/constraints.toml -> G/P/V constraints, admission.json -> control matrix.
Hand-maintained media (screenshots / recordings) lives separately in assets/data/media.js.
"""
import html
import json
import os
import re
import shutil
import sys
import tomllib
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

REPO = "frontierwork/frontierwork"
REF = os.environ.get("FW_SOURCE_REF", "main")
RAW = f"https://raw.githubusercontent.com/{REPO}/{REF}"
API = f"https://api.github.com/repos/{REPO}"
ROOT = Path(__file__).resolve().parent.parent


def fetch(url, binary=False):
    headers = {"User-Agent": "frontierwork-site-build"}
    tok = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
    if tok and "api.github.com" in url:
        headers["Authorization"] = f"Bearer {tok}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read()
    return data if binary else data.decode("utf-8")


def fetch_json(url):
    return json.loads(fetch(url))


def list_dir(path):
    try:
        return [x["name"] for x in fetch_json(f"{API}/contents/{path}") if x["type"] == "dir"]
    except Exception:
        return []


def load_task(path, split):
    meta = tomllib.loads(fetch(f"{RAW}/{path}/task.toml"))
    constraints = tomllib.loads(fetch(f"{RAW}/{path}/tests/constraints.toml")).get("constraint", [])
    admission = fetch_json(f"{RAW}/{path}/admission.json")
    m = meta.get("metadata", {})
    env = meta.get("environment", {})
    runs = []
    for r in admission.get("runs", []):
        runs.append({
            "run": r.get("run"),
            "kind": r.get("kind"),
            "reward": r.get("reward"),
            "results": {c["id"]: {"passed": bool(c.get("passed")), "detail": c.get("detail", "")}
                        for c in r.get("constraints", [])},
        })
    tid = path.split("/")[-1]
    return {
        "id": tid,
        "path": path,
        "split": split,
        "description": meta.get("task", {}).get("description", ""),
        "keywords": meta.get("task", {}).get("keywords", []),
        "field": m.get("field", ""),
        "origin": m.get("origin", ""),
        "difficulty": m.get("difficulty", ""),
        "toolchain": m.get("toolchain", ""),
        "interface": m.get("interface", ""),
        "workdir": m.get("workdir", ""),
        "credits": m.get("credits", {}),
        "agent_timeout_sec": meta.get("agent", {}).get("timeout_sec"),
        "verifier_timeout_sec": meta.get("verifier", {}).get("timeout_sec"),
        "cpus": env.get("cpus"),
        "memory_mb": env.get("memory_mb"),
        "constraints": [{
            "id": c.get("id"), "group": c.get("group"), "source": c.get("source"),
            "statement": c.get("statement", ""), "evidence": c.get("evidence", ""),
        } for c in constraints],
        "admitted": bool(admission.get("admitted")),
        "content_sha256": admission.get("content_sha256", ""),
        "runs": runs,
    }


def load_people():
    toml = tomllib.loads(fetch(f"{RAW}/contributors.toml"))
    ledger = fetch(f"{RAW}/CONTRIBUTORS.md")
    people = []
    for handle, p in toml.get("people", {}).items():
        total = None
        for line in ledger.splitlines():
            if f"[@{handle}]" in line and line.startswith("|"):
                mt = re.findall(r"\*\*(\d+(?:\.\d+)?)\*\*", line)
                if mt:
                    total = float(mt[-1])
        tier = p.get("tier_override")
        if tier != "lead":
            if total is None:
                tier = "acknowledgement"
            elif total >= toml["rules"]["core_threshold"]:
                tier = "core"
            elif total >= toml["rules"]["contributor_threshold"]:
                tier = "contributor"
            else:
                tier = "acknowledgement"
        people.append({
            "handle": handle, "name": p.get("name"), "affiliations": p.get("affiliations", []),
            "profile": p.get("profile") or f"https://github.com/{handle}", "tier": tier,
            "points": total, "roles": p.get("roles", []),
        })
    return {"people": people, "rules": toml.get("rules", {}), "freeze_date": toml.get("freeze_date")}


def load_open_prs():
    prs = []
    for p in fetch_json(f"{API}/pulls?state=open&per_page=50"):
        title = p["title"]
        if not title.startswith("feat(tasks)"):
            continue
        prs.append({"number": p["number"], "title": title, "author": p["user"]["login"],
                    "url": p["html_url"], "created_at": p["created_at"][:10]})
    return prs


# ---------------------------------------------------------------- minimal Markdown -> HTML (blog)
def inline(s):
    s = html.escape(s, quote=False)
    code_spans = []
    def _save_code(m):
        code_spans.append(f"<code>{m.group(1)}</code>")
        return f"\x00CODE{len(code_spans) - 1}\x00"
    s = re.sub(r"`([^`]+)`", _save_code, s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<![\w*])\*([^*\n]+)\*(?![\w*])", r"<em>\1</em>", s)
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lambda m: f'<a href="{link(m.group(2))}">{m.group(1)}</a>', s)
    for idx, span in enumerate(code_spans):
        s = s.replace(f"\x00CODE{idx}\x00", span)
    return s


def link(href):
    if href == "WHAT_WE_ARE_LOOKING_FOR.md":
        return "../what-we-are-looking-for/"
    if href.startswith(("http://", "https://", "#", "mailto:", "./", "../", "/")):
        return href
    return f"https://github.com/{REPO}/blob/main/{href}"


def md_to_html(md):
    out, para, lst, quote = [], [], None, []
    lines = md.splitlines()
    i = 0

    def flush():
        nonlocal para, lst, quote
        if para:
            out.append(f"<p>{inline(' '.join(para))}</p>"); para = []
        if lst:
            tag, items = lst
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>"); lst = None
        if quote:
            out.append(f"<blockquote><p>{inline(' '.join(quote))}</p></blockquote>"); quote = []

    while i < len(lines):
        ln = lines[i]
        if ln.strip() == "$$":
            flush(); j = i + 1; buf = []
            while j < len(lines) and lines[j].strip() != "$$":
                buf.append(lines[j]); j += 1
            out.append('<div class="math-block">$$' + html.escape("\n".join(buf)) + "$$</div>")
            i = j + 1; continue
        if ln.startswith("```"):
            flush()
            info = ln[3:].strip()
            j = i + 1; buf = []
            while j < len(lines) and not lines[j].startswith("```"):
                buf.append(lines[j]); j += 1
            code_html = html.escape("\n".join(buf))
            tm = re.search(r'title="([^"]+)"', info)
            lang = info.split()[0].lower() if info else ""
            has_copy = bool(re.search(r'\bcopy\b', info)) or lang in ("bash", "sh", "shell")
            if tm or has_copy:
                label = html.escape(tm.group(1) if tm else (lang.upper() if lang else "CODE"))
                btn = '<button type="button" class="copy-btn" data-copy-code>Copy</button>' if has_copy else ""
                out.append(f'<div class="code-card" style="margin:1.3em 0"><div class="code-bar"><span class="label">{label}</span>{btn}</div><pre class="code">{code_html}</pre></div>')
            else:
                out.append("<pre><code>" + code_html + "</code></pre>")
            i = j + 1; continue
        if ln.startswith("|") and i + 1 < len(lines) and re.match(r"^\|\s*[-:]+", lines[i + 1]):
            flush()
            def split_row(r):
                return [c.strip() for c in r.strip().strip("|").split("|")]
            head = split_row(ln)
            j = i + 2; rows = []
            while j < len(lines) and lines[j].startswith("|"):
                rows.append(split_row(lines[j])); j += 1
            th = "".join(f"<th>{inline(c)}</th>" for c in head)
            tb = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(f'<div class="table-wrap" style="margin:1.3em 0"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>')
            i = j; continue
        h = re.match(r"^(#{1,4})\s+(.*)", ln)
        if h:
            flush(); lvl = max(2, min(4, len(h.group(1))))
            text = h.group(2)
            anchor = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
            out.append(f'<h{lvl} id="{anchor}">{inline(text)}</h{lvl}>'); i += 1; continue
        if ln.strip() == "---":
            flush(); out.append("<hr>"); i += 1; continue
        if ln.startswith(">"):
            if para or lst: flush()
            quote.append(ln.lstrip("> ").strip()); i += 1; continue
        ul = re.match(r"^\s*[-*]\s+(.*)", ln)
        ol = re.match(r"^\s*\d+\.\s+(.*)", ln)
        if ul or ol:
            tag = "ul" if ul else "ol"
            if para or quote: flush()
            if lst and lst[0] != tag: flush()
            if not lst: lst = (tag, [])
            lst[1].append((ul or ol).group(1)); i += 1; continue
        if not ln.strip():
            flush(); i += 1; continue
        if lst and ln.startswith("   "):
            lst[1][-1] += " " + ln.strip(); i += 1; continue
        if quote: flush()
        para.append(ln.strip()); i += 1
    flush()
    return "\n".join(out)


BLOG_SOURCES = [
    {
        "slug": "what-we-are-looking-for",
        "source": "WHAT_WE_ARE_LOOKING_FOR.md",
        "category": "Methodology",
        "summary": "What makes a FrontierWork task good, what makes it genuinely hard, and how graders avoid both shortcuts and false rejections.",
    },
    {
        "slug": "data-and-reference-access",
        "local": "scripts/posts/data-and-reference-access.md",
        "date": "2027-01-01",
        "category": "Policy",
        "summary": "Three-repo, two-tier data gating (Auto Gated runtime vs. Manual Gated reference), pre-upload desensitization rules, and how reviewers or auditors request reference access.",
    },
    {
        "slug": "track-b-guide",
        "local": "scripts/posts/track-b-guide.md",
        "date": "2027-01-01",
        "category": "Guide",
        "summary": "How domain experts hand off a desensitized project and plain-language acceptance criteria under Track B—no Docker, GitHub, or grading scripts required.",
    },
    {
        "slug": "engineering-guide",
        "local": "scripts/posts/engineering-guide.md",
        "date": "2027-01-01",
        "category": "Guide",
        "summary": "End-to-end Track A runbook for engineers and coding agents: desensitization, save-before-admit verification, two-tier Hugging Face sync, PR gates, and real pitfalls from past reviews.",
    },
    {
        "slug": "credits-and-authorship",
        "local": "scripts/posts/credits-and-authorship.md",
        "date": "2026-12-28",
        "category": "Policy",
        "summary": "How FrontierWork tracks contribution credits, settles paper authorship and descending author order at data freeze, and manages invited engineering and review roles.",
    },
    {
        "slug": "lite-split",
        "source": "lite/README.md",
        "category": "Benchmark",
        "summary": "Why verified tasks that frontier models already saturate move to a separate lite/ split instead of being discarded.",
    },
]


def first_commit_date(path):
    try:
        commits = fetch_json(f"{API}/commits?path={path}&per_page=100")
        return commits[-1]["commit"]["committer"]["date"][:10]
    except Exception:
        return ""


def build_blog():
    posts = []
    tpl = (ROOT / "scripts" / "blog_template.html").read_text()
    blog_root = ROOT / "blog"
    blog_root.mkdir(exist_ok=True)
    valid_slugs = {b["slug"] for b in BLOG_SOURCES}
    for entry in blog_root.iterdir():
        if entry.is_dir() and entry.name not in valid_slugs:
            shutil.rmtree(entry)
    for b in BLOG_SOURCES:
        if b.get("local"):
            md = (ROOT / b["local"]).read_text()
            date = b.get("date", "")
            src_html = ""
        else:
            md = fetch(f"{RAW}/{b['source']}")
            date = first_commit_date(b["source"])
            src_url = f"https://github.com/{REPO}/blob/main/{b['source']}"
            src_html = f'<a href="{src_url}" target="_blank" rel="noopener">source: {html.escape(b["source"])} ↗</a>'
        md = re.sub(r"<!--.*?-->", "", md, flags=re.S).strip()
        title_m = re.match(r"^#\s+(.*)", md)
        title = b.get("title") or (title_m.group(1).strip() if title_m else b["slug"])
        body = md[title_m.end():] if title_m else md
        if b["slug"] == "what-we-are-looking-for":
            body = re.sub(
                r"\n---\s*\n+\*Note:[^\n]*arXiv:2607\.12217[^\n]*\*\s*$",
                "\n\n## References\n\n1. Ivan Bercovich. *Good Benchmarks*. [arXiv:2607.12217](https://arxiv.org/abs/2607.12217), 2026.\n",
                body,
            )
        words = len(re.findall(r"\w+", body))
        post = {k: v for k, v in b.items() if k != "local"}
        post.update({"title": title, "date": date, "minutes": max(1, round(words / 230)),
                     "url": f"blog/{b['slug']}/"})
        body_html = md_to_html(body)
        headings = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body_html)
        if len(headings) >= 2:
            toc_links = "".join(
                f'<a href="#{aid}">{re.sub(r"<[^>]+>", "", label)}</a>'
                for aid, label in headings
            )
            toc_html = f'<aside class="toc" aria-label="On this page"><div class="toc-title">Contents</div>{toc_links}</aside>'
            wrap_cls = " has-toc"
        else:
            toc_html = ""
            wrap_cls = ""
        clean_md = re.sub(
            r'^```([a-zA-Z0-9_-]*)(?:\s+title="[^"]+")?(?:\s+copy)?\s*$',
            lambda m: "```" + m.group(1),
            f"# {title}\n\n{body.strip()}\n",
            flags=re.M,
        )
        raw_md_json = json.dumps(clean_md, ensure_ascii=False).replace("<", "\\u003c")
        page = (tpl.replace("{{TITLE}}", html.escape(title))
                   .replace("{{SLUG}}", html.escape(b["slug"]))
                   .replace("{{SUMMARY}}", html.escape(b["summary"]))
                   .replace("{{CATEGORY}}", html.escape(b["category"]))
                   .replace("{{DATE}}", date)
                   .replace("{{MINUTES}}", str(post["minutes"]))
                   .replace("{{SOURCE_HTML}}", src_html)
                   .replace("{{WRAP_CLASS}}", wrap_cls)
                   .replace("{{TOC}}", toc_html)
                   .replace("{{RAW_MD_JSON}}", raw_md_json)
                   .replace("{{BODY}}", body_html))
        out_dir = blog_root / b["slug"]
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "index.html").write_text(page)
        (out_dir / "index.md").write_text(clean_md)
        posts.append(post)
    return posts


def build_task_pages(tasks):
    tpl = (ROOT / "scripts" / "task_template.html").read_text()
    tasks_root = ROOT / "tasks"
    tasks_root.mkdir(exist_ok=True)
    valid_ids = {t["id"] for t in tasks}
    for entry in tasks_root.iterdir():
        if entry.is_dir() and entry.name not in valid_ids:
            shutil.rmtree(entry)
    for t in tasks:
        page = (tpl.replace("{{TASK_ID}}", html.escape(t["id"]))
                   .replace("{{TITLE}}", html.escape(t["id"]))
                   .replace("{{DESCRIPTION}}", html.escape(t.get("description", ""))))
        out_dir = tasks_root / t["id"]
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "index.html").write_text(page)


def main():
    tasks = []
    for split, base in (("flagship", "tasks"), ("lite", "lite"), ("example", "examples")):
        for name in sorted(list_dir(base)):
            try:
                tasks.append(load_task(f"{base}/{name}", split))
                print(f"  ok  {base}/{name}")
            except Exception as e:
                print(f"  skip {base}/{name}: {e}", file=sys.stderr)
    build_task_pages(tasks)
    data = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": f"https://github.com/{REPO}",
        "tasks": tasks,
        "open_prs": load_open_prs(),
        "contributors": load_people(),
        "posts": build_blog(),
    }
    out = ROOT / "assets" / "data" / "site-data.js"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("/* Generated by scripts/build_data.py from github.com/frontierwork/frontierwork. Do not edit. */\n"
                   "window.FW_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print(f"wrote {out.relative_to(ROOT)}: {len(tasks)} tasks, {len(data['open_prs'])} open PRs, "
          f"{len(data['posts'])} posts")


if __name__ == "__main__":
    main()
