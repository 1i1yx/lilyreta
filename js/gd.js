/* lilyreta — geometry dash tracker renderer. data comes from data/gd.js */
(() => {
  const G = window.GD;
  if (!G) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TIERS = ["auto", "easy", "normal", "hard", "harder", "insane", "easy demon", "medium demon", "hard demon", "insane demon", "extreme demon"];
  const diff = d => d ? `<span class="diff d${Math.max(0, TIERS.indexOf(String(d).toLowerCase()))}">${esc(d)}</span>` : "";
  const tier = l => {
    const r = parseFloat(l.gddl);
    if (isNaN(r)) return "";
    const h = Math.max(0, 150 - r * 6.5).toFixed(0);
    const inner = `tier ${Math.round(r)} <small>${r.toFixed(2)}</small>`;
    return l.id ? `<a class="tier" style="--h:${h}" href="https://gdladder.com/level/${encodeURIComponent(l.id)}" title="gd demon ladder">${inner}</a>`
                : `<span class="tier" style="--h:${h}">${inner}</span>`;
  };
  const by = l => l.creator ? `<span class="by">by ${esc(l.creator)}</span>` : "";
  const tags = l => `<span class="meta-row">${by(l)} ${diff(l.difficulty)} ${tier(l)}</span>`;
  const pct = n => Math.max(0, Math.min(100, +n || 0));
  const parseRuns = runs => (runs || []).map(r => String(r).split("-").map(Number)).filter(r => r.length === 2 && r.every(n => !isNaN(n)));
  const facts = pairs => {
    const ok = pairs.filter(p => p[1] !== undefined && p[1] !== "" && p[1] !== null);
    return ok.length ? `<dl class="facts">${ok.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "";
  };
  const enj = l => l.enjoyment ? (+l.enjoyment).toFixed(2) + " / 10" : "";

  const bar = l => {
    const runs = parseRuns(l.runs);
    const hasBest = l.best !== undefined && l.best !== "" && l.best !== null;
    const best = pct(l.best);
    return `<div class="bar" role="img" aria-label="${hasBest ? "best " + best + "% from 0, " : ""}runs ${runs.map(r => r.join(" to ")).join(", ")}">
      ${hasBest ? `<div class="lane"><span class="fill" style="width:${best}%"></span></div>` : ""}
      ${runs.map(([a, b]) => `<div class="lane runs"><span style="left:${pct(a)}%;width:${Math.max(.8, pct(b) - pct(a))}%"></span><em style="left:${pct(a)}%">${a}–${b}</em></div>`).join("")}
      <div class="ticks">${[0, 25, 50, 75, 100].map(t => `<i style="left:${t}%">${t}</i>`).join("")}</div>
    </div>`;
  };
  const runList = l => (l.runs && l.runs.length) ? l.runs.map(esc).join(", ") : "";

  /* rank completions by gddl rating (unrated ones keep their order at the end) */
  const comps = (G.completions || []).map((c, i) => ({ ...c, _i: i }))
    .sort((a, b) => {
      const ra = parseFloat(a.gddl), rb = parseFloat(b.gddl);
      if (isNaN(ra) && isNaN(rb)) return a._i - b._i;
      if (isNaN(ra)) return 1;
      if (isNaN(rb)) return -1;
      return rb - ra;
    });
  const hardest = comps[0];
  const recent = G.recent ? comps.find(c => c.name === G.recent) : null;
  const grind = G.grinding && G.grinding.name ? G.grinding : null;
  const empty = t => `<p class="empty">${t}</p>`;

  /* small version (sidebar on the homepage) */
  const mini = document.getElementById("gd-mini");
  if (mini) {
    let h = "";
    if (hardest) h += `<div class="gd-line"><span class="k">hardest</span><b>${esc(hardest.name)}</b>${tags(hardest)}</div>`;
    if (grind) h += `<div class="gd-line"><span class="k">grinding</span><b>${esc(grind.name)}</b>${tags(grind)}</div>${bar(grind)}`;
    if (recent) h += `<div class="gd-line"><span class="k">recent</span><b>${esc(recent.name)}</b></div>`;
    mini.innerHTML = h || empty("nothing tracked yet");
  }

  /* full tracker page */
  const page = document.getElementById("gd");
  if (!page) return;

  const st = G.stats || {};
  const statNames = { stars: "stars", moons: "moons", demons: "demons", userCoins: "user coins", secretCoins: "secret coins" };
  const stats = Object.keys(statNames).filter(k => st[k] !== "" && st[k] != null)
    .map(k => `<div class="stat"><b>${esc(st[k])}</b><span>${statNames[k]}</span></div>`).join("");

  page.innerHTML = `
    <section class="card">
      <div class="player">
        <div>
          <div class="gd-name">${esc(G.username)}</div>
          <a href="https://gdbrowser.com/u/${encodeURIComponent(G.username)}">profile on gdbrowser</a>
        </div>
        ${stats ? `<div class="stats">${stats}</div>` : ""}
      </div>
    </section>

    <section class="card">
      <h2>hardest</h2>
      ${hardest ? `
        <div class="hero-lvl">
          <div>
            <div class="big">${esc(hardest.name)}</div>
            ${tags(hardest)}
          </div>
          ${hardest.attempts ? `<div class="num"><b>${esc(hardest.attempts)}</b><span>attempts</span></div>` : ""}
        </div>
        ${facts([["enjoyment", enj(hardest)], ["id", esc(hardest.id)], ["beaten", esc(hardest.date)]])}
        ${hardest.note ? `<p class="note">${esc(hardest.note)}</p>` : ""}`
      : empty("no completions yet")}
    </section>

    <section class="card">
      <h2>current grind</h2>
      ${grind ? `
        <div class="lvl-head"><b>${esc(grind.name)}</b>${tags(grind)}</div>
        ${bar(grind)}
        <div class="legend">${grind.best ? `<span><i style="background:var(--mauve)"></i>best from 0: ${esc(grind.best)}%</span>` : ""}<span><i style="background:var(--peach)"></i>best runs: ${runList(grind)}</span></div>
        ${facts([["attempts", esc(grind.attempts)], ["since", esc(grind.since)], ["enjoyment", enj(grind)]])}
        ${grind.note ? `<p class="note">${esc(grind.note)}</p>` : ""}`
      : empty("not grinding anything right now")}
    </section>

    ${recent ? `
    <section class="card">
      <h2>most recent hard completion</h2>
      <div class="lvl-head"><b>${esc(recent.name)}</b>${tags(recent)}</div>
      ${facts([["attempts", esc(recent.attempts)], ["enjoyment", enj(recent)], ["beaten", esc(recent.date)]])}
    </section>` : ""}

    <section class="card">
      <h2>top 5 <small>by gddl rating</small></h2>
      ${comps.length ? `<ol class="top5">${comps.slice(0, 5).map((c, i) => `
        <li><span class="rk">#${i + 1}</span><span><b>${esc(c.name)}</b> ${by(c)}</span>${tier(c)}</li>`).join("")}</ol>`
      : empty("no completions yet")}
    </section>

    <section class="card">
      <h2>progress</h2>
      ${(G.progress || []).length ? (G.progress || []).map(l => `
        <div class="prog">
          <div class="lvl-head"><b>${esc(l.name)}</b>${tags(l)}</div>
          ${bar(l)}
          <div class="legend">${l.best ? `<span><i style="background:var(--mauve)"></i>best from 0: ${esc(l.best)}%</span>` : ""}<span><i style="background:var(--peach)"></i>best runs: ${runList(l)}</span>${l.attempts ? `<span>attempts: ${esc(l.attempts)}</span>` : ""}</div>
        </div>`).join("")
      : empty("no progress tracked")}
    </section>

    <section class="card">
      <h2>completions <small>${comps.length}</small></h2>
      ${comps.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>#</th><th>level</th><th>difficulty</th><th>gddl</th><th>enjoyment</th><th>attempts</th></tr></thead>
        <tbody>${comps.map((c, i) => `<tr>
          <td class="mono">${i + 1}</td>
          <td><b>${esc(c.name)}</b> ${by(c)}${recent && c.name === recent.name ? `<span class="recent-tag">recent</span>` : ""}</td>
          <td>${diff(c.difficulty)}</td>
          <td>${tier(c) || "—"}</td>
          <td class="mono">${c.enjoyment ? (+c.enjoyment).toFixed(2) : "—"}</td>
          <td class="mono">${esc(c.attempts || "—")}</td></tr>`).join("")}</tbody></table></div>`
      : empty("no completions yet")}
      ${G.gddlAsOf ? `<p class="empty" style="margin-top:14px">gddl ratings from <a href="https://gdladder.com">gdladder.com</a>, as of ${esc(G.gddlAsOf)}</p>` : ""}
    </section>`;
})();
