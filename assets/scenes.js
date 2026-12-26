/* FrontierWork — animated task schematics.
   Each scene plays in three beats: (1) the existing workspace draws itself, (2) the agent's change lands,
   (3) the grader's G / P / V checks tick. Labels only use facts from the task's README, task.toml or
   constraints.toml. When a real recording or screenshot is registered in assets/data/media.js it replaces
   the schematic automatically. */
(() => {
  "use strict";
  const W = 800, H = 420;
  const d = (s) => `style="--d:${s}s"`;
  const svg = (body, label) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;

  /* beat 3: grader strip, counts come from constraints.toml */
  function grader(t, start) {
    const c = window.FW.counts(t);
    const groups = [["goal", "G", c.goal, "acc"], ["preserve", "P", c.preserve, "pass"], ["valid", "V", c.valid, "warn"]];
    let out = `<g class="fade-in" ${d(start)}><rect x="24" y="352" width="752" height="48" rx="6" class="fl-sheet" style="stroke:var(--hairline);stroke-width:1"/>
      <text x="40" y="381" class="tx b ink">grader</text></g>`;
    // fit all squares between x=110 and x=630, leaving room for the verdict on the right
    const total = c.goal + c.preserve + c.valid, LABEL = 92, GAP = 18;
    const step = Math.max(6, Math.min(15, (520 - groups.length * (LABEL + GAP)) / Math.max(total, 1)));
    const sq = Math.max(4, step - 4);
    let x = 110;
    groups.forEach(([g, k, n, cls], gi) => {
      out += `<g class="fade-in" ${d(start + 0.15 + gi * 0.25)}><text x="${x}" y="381" class="tx b ${cls}">${k} · ${g}</text>`;
      for (let i = 0; i < n; i++) {
        out += `<rect x="${x + LABEL + i * step}" y="369" width="${sq}" height="15" rx="2" class="${cls === "acc" ? "fl-acc" : cls === "pass" ? "fl-pass" : "fl-warn"} fade-in" ${d(start + 0.25 + gi * 0.25 + i * 0.04)}/>`;
      }
      out += `</g>`;
      x += LABEL + n * step + GAP;
    });
    out += `<text x="760" y="382" text-anchor="end" class="tx b pass fade-in" ${d(start + 1.2)}>all hold → R = 1</text>`;
    return out;
  }
  const grid = `<defs><pattern id="g20" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" style="stroke:var(--hairline);stroke-width:.6;opacity:.7"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#g20)"/>`;
  const beat = (n, label, y) => `<text x="40" y="${y || (n === 1 ? 26 : n === 2 ? 46 : 344)}" class="tx sm b acc fade-in" ${d(n === 1 ? 0 : n === 2 ? 1.1 : 2.5)}>${n} · ${label}</text>`;

  const SCENES = {
    "ingolstadt-gtfs-peak": (t) => {
      const route = "M60 150 H330 V250 H560 V120 H740";
      return svg(grid + beat(1, "existing city model — SUMO network + 24 h background demand") +
        `<g>
          <path pathLength="1" class="sk fat draw" ${d(.1)} d="M40 150 H760"/><path pathLength="1" class="sk fat draw" ${d(.2)} d="M40 250 H760"/>
          <path pathLength="1" class="sk fat draw" ${d(.3)} d="M180 60 V330"/><path pathLength="1" class="sk fat draw" ${d(.4)} d="M330 60 V330"/>
          <path pathLength="1" class="sk fat draw" ${d(.5)} d="M560 60 V330"/><path pathLength="1" class="sk fat draw" ${d(.6)} d="M740 60 V330"/>
          ${[[180,150],[330,150],[560,150],[180,250],[330,250],[560,250],[740,250]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="6" class="fl-sheet fade-in" style="stroke:var(--ink-3);stroke-width:1.5;--d:${.9+i*.06}s"/>`).join("")}
        </g>
        ${[0,1,2,3,4,5].map(i=>`<circle r="3.2" class="fl-ink3"><animateMotion dur="${6+i}s" repeatCount="indefinite" begin="${i*.7}s" path="${i%2?"M40 150 H760":"M40 250 H760"}"/></circle>`).join("")}
        ${beat(2, "agent integrates GTFS bus service + rebuild.sh")}
        <path pathLength="1" class="sk acc draw" style="--d:1.1s;stroke-width:3" d="${route}"/>
        ${[[110,150],[260,150],[330,200],[450,250],[560,190],[650,120]].map(([x,y],i)=>`<rect x="${x-7}" y="${y-5}" width="14" height="10" rx="2" class="fl-acc fade-in" style="--d:${1.4+i*.1}s"/>`).join("")}
        ${[0,1,2].map(i=>`<g class="fade-in" ${d(1.8)}><rect x="-9" y="-5" width="18" height="10" rx="2.5" class="fl-acc"/><animateMotion dur="9s" begin="${1.8+i*3}s" repeatCount="indefinite" path="${route}" rotate="auto"/></g>`).join("")}
        <text x="760" y="104" text-anchor="end" class="tx sm fade-in" ${d(1.6)}>429 stops · 1,882 service segments · 28,055 stop events</text>
        <text x="760" y="88" text-anchor="end" class="tx sm fade-in" ${d(1.4)}>simulation/24h_sim.sumocfg · 0.25 s step</text>
        ${beat(3, "grader rebuilds from raw GTFS, replays the all-day model", 344)}` + grader(t, 2.7), "SUMO city network with a bus route being integrated");
    },

    "openingdesign-bonsai-aperture-framing": (t) => {
      const wall = `<rect x="60" y="70" width="680" height="250" class="fl-surf" style="stroke:var(--hairline-strong);stroke-width:1.5"/>`;
      const open = (x) => `<rect pathLength="1" x="${x}" y="150" width="170" height="170" class="sk ink draw" style="--d:.6s;stroke-dasharray:1;fill:var(--sheet-bg)"/>`;
      const header = (x, dl) => `<g class="drop-in" ${d(dl)}><rect x="${x-14}" y="118" width="198" height="32" class="fl-soft" style="stroke:var(--accent);stroke-width:2"/><line x1="${x-14}" y1="128.6" x2="${x+184}" y2="128.6" style="stroke:var(--accent);opacity:.5"/><line x1="${x-14}" y1="139.3" x2="${x+184}" y2="139.3" style="stroke:var(--accent);opacity:.5"/></g>`;
      const jacks = (x, dl) => `<g class="drop-in" ${d(dl)}><rect x="${x-14}" y="150" width="14" height="170" class="fl-pass-soft" style="stroke:var(--pass);stroke-width:1.6"/><rect x="${x+170}" y="150" width="14" height="170" class="fl-pass-soft" style="stroke:var(--pass);stroke-width:1.6"/></g>`;
      return svg(grid + beat(1, "native Blender/Bonsai IFC4 renovation model — exterior wall with two apertures") +
        `<g class="fade-in" ${d(0)}>${wall}</g>${open(130)}${open(500)}
        <text x="215" y="240" text-anchor="middle" class="tx fade-in" ${d(.4)}>opening void</text><text x="585" y="240" text-anchor="middle" class="tx fade-in" ${d(.4)}>opening void</text>
        ${beat(2, "agent authors engineered framing from the NDS 2018 report")}
        ${header(130, 1.2)}${header(500, 1.4)}${jacks(130, 1.7)}${jacks(500, 1.9)}
        <text x="215" y="108" text-anchor="middle" class="tx sm b acc fade-in" ${d(1.5)}>(3) 2×8 header · lintel Z = 1.852 m</text>
        <text x="585" y="108" text-anchor="middle" class="tx sm b acc fade-in" ${d(1.6)}>(3) 2×8 header · lintel Z = 1.852 m</text>
        <text x="400" y="240" text-anchor="middle" class="tx sm b pass fade-in" ${d(2.0)}>(2) 2×6 jack studs</text>
        <g class="fade-in" ${d(2.2)}>
          <rect x="664" y="36" width="86" height="24" rx="3" class="fl-sheet" style="stroke:var(--accent);stroke-width:1.2"/><text x="707" y="52" text-anchor="middle" class="tx sm b acc">sheets ↻</text></g>
        ${beat(3, "headless Bonsai regenerates FLOOR PLAN - 1ST and A100/A700/A750", 344)}` + grader(t, 2.7), "Wall elevation where headers and jack studs are added above two openings");
    },

    "slime-cua-rl": (t) => {
      const box = (x, y, w, title, sub, cls, dl) => `<g class="fade-in" ${d(dl)}><rect x="${x}" y="${y}" width="${w}" height="92" rx="6" class="fl-sheet" style="stroke:var(--${cls});stroke-width:1.8"/>
        <text x="${x + w / 2}" y="${y + 36}" text-anchor="middle" class="tx b" style="fill:var(--${cls})">${title}</text>
        <text x="${x + w / 2}" y="${y + 60}" text-anchor="middle" class="tx sm">${sub}</text></g>`;
      const pk = (path, cls, begin, dur) => `<circle r="5" class="${cls}" opacity="0"><set attributeName="opacity" to="1" begin="${begin}s"/><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/></circle>`;
      return svg(grid + beat(1, "existing RL framework — slime (text rollouts already work)") +
        box(40, 80, 170, "OSWorld pool", "768 tasks · desktops", "ink-3", 0) +
        box(320, 80, 170, "rollout", "screenshots → actions", "ink-3", .2) +
        box(600, 80, 160, "trainer", "actor update", "ink-3", .4) +
        `${beat(2, "agent adds computer-use RL: two reward sources behind one option, DAPO")}
        ${box(320, 210, 170, "reward", "env score · or · judge", "warn", 1.2)}
        ${box(600, 210, 160, "DAPO", "informative groups", "pass", 1.5)}
        <path pathLength="1" class="sk acc draw" ${d(1.1)} d="M210 126 H320"/><path pathLength="1" class="sk acc draw" ${d(1.3)} d="M405 172 V210"/>
        <path pathLength="1" class="sk acc draw" ${d(1.5)} d="M490 256 H600"/><path pathLength="1" class="sk acc draw" ${d(1.7)} d="M680 210 V172"/>
        <path pathLength="1" class="sk ink draw" style="--d:1.9s;stroke-dasharray:1" d="M405 302 V330 H125 V172"/>
        <text x="132" y="322" class="tx sm fade-in" ${d(2.0)}>desktops released</text>
        ${pk("M210 126 H320", "fl-acc", 2.0, 1.6)}${pk("M405 172 V210", "fl-acc", 2.3, 1.2)}${pk("M490 256 H600", "fl-warn", 2.5, 1.6)}${pk("M680 210 V172", "fl-pass", 2.8, 1.2)}
        <text x="512" y="244" class="tx sm warn fade-in" ${d(2.1)}>probe if uncertain</text>
        ${beat(3, "grader launches the real training loop and inspects what was trained", 344)}` + grader(t, 2.7), "RL pipeline from OSWorld tasks through rollout, reward and DAPO training");
    },

    "multienv-replay-reliability": (t) => {
      const chunk = (i, dl, fail) => `<rect x="${220 + i * 34}" y="128" width="26" height="22" rx="3" class="${fail ? "fl-fail" : "fl-acc"} fade-in" ${d(dl)}/>`;
      return svg(grid + beat(1, "existing multi-environment GUI replay evaluation") +
        `<g class="fade-in" ${d(0)}><rect x="40" y="96" width="150" height="86" rx="6" class="fl-sheet" style="stroke:var(--ink-3);stroke-width:1.6"/><text x="115" y="134" text-anchor="middle" class="tx b ink">client</text><text x="115" y="156" text-anchor="middle" class="tx sm">replay-eval</text></g>
        <g class="fade-in" ${d(.2)}><rect x="610" y="96" width="150" height="86" rx="6" class="fl-sheet" style="stroke:var(--ink-3);stroke-width:1.6"/><text x="685" y="134" text-anchor="middle" class="tx b ink">model API</text><text x="685" y="156" text-anchor="middle" class="tx sm">SSE stream</text></g>
        <path pathLength="1" class="sk ink draw" ${d(.35)} d="M190 139 H610"/>
        ${beat(2, "agent: strict SSE reassembly, no retry storms, honest resume accounting")}
        ${[0,1,2,3,4,5,6,7,8,9,10].map(i=>chunk(i, 1.1 + i * .07, false)).join("")}
        <text x="400" y="118" text-anchor="middle" class="tx sm fade-in" ${d(1.1)}>chunks reassembled · finish_reason required</text>
        <g class="fade-in" ${d(1.8)}><rect x="300" y="205" width="200" height="34" rx="4" class="fl-fail-soft" style="stroke:var(--fail);stroke-width:1.4"/><text x="400" y="227" text-anchor="middle" class="tx b fail">HTTP 500 / timeout</text></g>
        <g class="fade-in" ${d(2.0)}><path d="M300 222 H200" class="sk fail" style="stroke-dasharray:5 5"/><text x="194" y="226" text-anchor="end" class="tx sm fail">no duplicate submission</text></g>
        <g class="fade-in" ${d(2.2)}>
          <rect x="40" y="262" width="720" height="70" rx="6" class="fl-surf" style="stroke:var(--hairline-strong)"/>
          <text x="60" y="290" class="tx b ink">resume inventory</text>
          ${Array.from({length: 24}, (_, i) => `<rect x="${220 + i * 21}" y="278" width="15" height="15" rx="2" class="${i % 7 === 5 ? "fl-ink3" : "fl-pass"} fade-in" style="--d:${2.3 + i * .03}s;${i % 7 === 5 ? "opacity:.35" : ""}"/>`).join("")}
          <text x="60" y="316" class="tx sm">missing results stay in the strict_rate denominator</text>
        </g>
        ${beat(3, "grader injects transport faults and replays interrupted runs", 344)}` + grader(t, 2.7), "Streaming client receiving chunks, a server error without duplicate retry, and a resume inventory");
    },

    "lighthermes-memory-refactor": (t) => svg(grid + beat(1, "existing agent runtime with scattered multi-tier memory") +
      [[60,90],[60,170],[60,250],[200,130],[200,210]].map(([x,y],i)=>`<g class="fade-in" style="--d:${i*.1}s"><rect x="${x}" y="${y}" width="110" height="46" rx="5" class="fl-surf" style="stroke:var(--ink-3);stroke-dasharray:4 3"/><text x="${x+55}" y="${y+28}" text-anchor="middle" class="tx sm">legacy tier ${i+1}</text></g>`).join("") +
      `${beat(2, "agent: one bounded tool loop + transactional SQLite / FTS5 memory")}
      <path pathLength="1" class="sk acc draw" ${d(1.1)} d="M330 200 H420"/>
      <g class="fade-in" ${d(1.3)}><circle cx="530" cy="190" r="80" class="fl-sheet" style="stroke:var(--accent);stroke-width:2"/>
      <text x="530" y="150" text-anchor="middle" class="tx b acc">model</text><text x="600" y="230" text-anchor="middle" class="tx b acc">tool</text><text x="460" y="230" text-anchor="middle" class="tx b acc">observe</text></g>
      <circle r="6" class="fl-acc"><animateMotion dur="3s" begin="1.5s" repeatCount="indefinite" path="M530 110 A80 80 0 1 1 529.9 110"/></circle>
      <g class="fade-in" ${d(1.7)}><rect x="660" y="260" width="110" height="60" rx="6" class="fl-pass-soft" style="stroke:var(--pass);stroke-width:1.6"/><text x="715" y="286" text-anchor="middle" class="tx b pass">SQLite</text><text x="715" y="304" text-anchor="middle" class="tx sm">FTS5 · atomic</text></g>
      <path pathLength="1" class="sk pass draw" ${d(1.9)} d="M590 245 L660 275"/>
      <text x="60" y="330" class="tx sm fade-in" ${d(2.1)}>forgotten memories never resurrect · legacy migration is idempotent</text>
      ${beat(3, "grader exercises sessions, scopes, forgetting and crashes", 344)}` + grader(t, 2.7), "Legacy memory tiers consolidated into one bounded loop with SQLite memory"),

    "active-inference-lacan-audit": (t) => {
      const curve = (k, cls, dl) => `<path pathLength="1" class="sk ${cls} draw" style="--d:${dl}s;stroke-width:2" d="M440 300 ${Array.from({length: 16}, (_, i) => `L${440 + i * 20} ${300 - (1 - Math.exp(-i / k)) * 170 + Math.sin(i * 1.3 + k) * 6}`).join(" ")}"/>`;
      return svg(grid + beat(1, "existing research repo — 49 archived scripts, figures and CSVs (byte-locked)") +
        Array.from({length: 49}, (_, i) => `<rect x="${40 + (i % 7) * 46}" y="${60 + Math.floor(i / 7) * 38}" width="38" height="28" rx="3" class="fl-surf fade-in" style="stroke:var(--hairline-strong);--d:${(i * .012).toFixed(3)}s"/>`).join("") +
        `<text x="40" y="335" class="tx sm fade-in" ${d(.7)}>SHA-256 unchanged</text>
        ${beat(2, "agent adds a confirmatory audit: CRN limit, 6 update orders, entropy-matched smoothing")}
        <path class="sk thin fade-in" ${d(1.1)} d="M430 310 H770 M440 320 V100"/>
        ${curve(3, "acc", 1.25)}${curve(5, "pass", 1.5)}${curve(8, "warn", 1.75)}
        <text x="770" y="96" text-anchor="end" class="tx sm fade-in" ${d(2.0)}>paired bootstrap CIs · sign-flip tests · Holm</text>
        ${beat(3, "grader recomputes every metric from timeseries.npz on held-out seeds", 344)}` + grader(t, 2.7), "Locked baseline files and new confirmatory analysis curves");
    },

    "vibclean-hum": (t) => {
      const spec = (y, hum) => Array.from({length: 60}, (_, i) => {
        const f = i * 5, x = 60 + i * 11.5;
        let h = 12 + Math.sin(i * .9) * 5 + 6;
        if (f === 50 && hum) h = 100; if (f === 120) h = 78;
        return `<rect x="${x}" y="${y - h}" width="8" height="${h}" rx="1" class="${f === 50 ? "fl-fail" : f === 120 ? "fl-pass" : "fl-ink3"}" style="opacity:${f === 50 || f === 120 ? 1 : .45}"/>`;
      }).join("");
      return svg(grid + beat(1, "existing vibration-cleaning package — 50 Hz mains hum in the signal") +
        `<text x="740" y="80" text-anchor="end" class="tx sm fade-in" ${d(.15)}>before</text><g class="fade-in" ${d(.15)}>${spec(172, true)}</g>
        ${beat(2, "agent removes the hum")}
        <text x="740" y="214" text-anchor="end" class="tx sm fade-in" ${d(1.2)}>after</text><g class="fade-in" ${d(1.2)}>${spec(318, false)}</g>
        <text x="60" y="190" class="tx sm fail fade-in" ${d(.45)}>50 Hz hum</text>
        <text x="60" y="214" class="tx sm pass fade-in" ${d(1.6)}>50 Hz removed · 120 Hz bearing line kept · other bands intact</text>
        ${beat(3, "grader checks hum, bearing line, other bands, CLI and existing tests", 344)}` + grader(t, 2.7), "Spectrum before and after hum removal");
    }
  };

  function generic(t) {
    const c = t.constraints;
    return svg(grid + beat(1, `existing project — ${window.FW.esc(t.field)}`) +
      `<g class="fade-in" ${d(0)}><rect x="40" y="70" width="300" height="250" rx="8" class="fl-surf" style="stroke:var(--hairline-strong)"/>
      ${Array.from({length: 8}, (_, i) => `<rect x="62" y="${94 + i * 26}" width="${120 + (i * 37) % 130}" height="10" rx="3" class="fl-ink3" style="opacity:.35"/>`).join("")}</g>
      ${beat(2, "agent advances the project in place")}
      <path pathLength="1" class="sk acc draw" ${d(1.1)} d="M340 195 H430"/>
      ${c.slice(0, 9).map((x, i) => `<g class="fade-in" style="--d:${(1.25 + i * .1).toFixed(2)}s"><rect x="440" y="${70 + i * 28}" width="320" height="22" rx="4" class="fl-sheet" style="stroke:var(--hairline)"/><circle cx="454" cy="${81 + i * 28}" r="5" class="${x.group === "goal" ? "fl-acc" : x.group === "preserve" ? "fl-pass" : "fl-warn"}"/><text x="468" y="${85 + i * 28}" class="tx sm">${window.FW.esc(x.id)}</text></g>`).join("")}
      ${beat(3, "grader checks every constraint through the project's own entrypoints", 344)}` + grader(t, 2.7), `Schematic of ${t.id}`);
  }

  /* render the scene into `el`: registered media wins, otherwise the animated schematic */
  function render(el, t, { thumb = false } = {}) {
    const m = window.FW.media(t.id);
    const chip = (live, text) => thumb ? "" : `<span class="media-chip${live ? " live" : ""}">${text}</span>`;
    if (m.video) {
      el.innerHTML = `<video src="${window.FW.ROOT}${m.video}" ${m.poster ? `poster="${window.FW.ROOT}${m.poster}"` : ""} autoplay muted loop playsinline></video>${chip(true, "● workspace recording")}`;
    } else if (m.image) {
      el.innerHTML = `<img src="${window.FW.ROOT}${m.image}" alt="${window.FW.esc(m.caption || t.id)}" loading="lazy">${chip(true, "workspace screenshot")}`;
    } else {
      el.innerHTML = (SCENES[t.id] || generic)(t);
      if (thumb) el.classList.add("static");
    }
  }

  const status = (t) => {
    const m = window.FW.media(t.id);
    return m.video ? "workspace recording" : m.image ? "workspace screenshot" : "schematic · workspace recording coming soon";
  };

  window.FW_SCENES = { render, status, has: (id) => !!SCENES[id] };
})();
