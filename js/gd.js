/* lilyreta — geometry dash tracker renderer. data comes from data/gd.js */
(() => {
  const G = window.GD;
  if (!G) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TIERS = ["auto", "easy", "normal", "hard", "harder", "insane", "easy demon", "medium demon", "hard demon", "insane demon", "extreme demon"];
  const tierClass = d => "d" + Math.max(0, TIERS.indexOf(String(d || "").toLowerCase()));
  const diff = d => d ? `<span class="diff ${tierClass(d)}">${esc(d)}</span>` : "";
  const by = l => l.creator ? `<span class="by">by ${esc(l.creator)}</span>` : "";
  const pct = n => Math.max(0, Math.min(100, +n || 0));
  const parseRuns = runs => (runs || []).map(r => String(r).split("-").map(Number)).filter(r => r.length === 2 && r.every(n => !isNaN(n)));
  const facts = pairs => `<dl class="facts">${pairs.filter(p => p[1] !== undefined && p[1] !== "" && p[1] !== null)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
  const vid = l => l.video ? `<a href="${esc(l.video)}">video</a>` : "";

  const bar = l => {
    const runs = parseRuns(l.runs);
    const best = pct(l.best);
    return `<div class="bar" role="img" aria-label="best ${best}%${runs.length ? ", runs " + runs.map(r => r.join("-")).join(", ") : ""}">
      <div class="lane"><span class="fill" style="width:${best}%"></span><b style="left:${best}%">${best}%</b></div>
      ${runs.length ? `<div class="lane runs">${runs.map(([a, b]) =>
        `<span style="left:${pct(a)}%;width:${Math.max(.8, pct(b) - pct(a))}%" title="${a}-${b}"></span>`).join("")}</div>` : ""}
      <div class="ticks">${[0, 25, 50, 75, 100].map(t => `<i style="left:${t}%">${t}</i>`).join("")}</div>
    </div>`;
  };
  const runList = l => (l.runs && l.runs.length) ? l.runs.map(esc).join(", ") : "";

  const comps = G.completions || [];
  const hardest = comps[0];
  const empty = t => `<p class="empty">${t}</p>`;

  /* small version on the homepage */
  const mini = document.getElementById("gd-mini");
  if (mini) {
    let h = "";
    if (hardest) h += `<div class="gd-line"><span class="k">hardest</span><b>${esc(hardest.name)}</b> ${diff(hardest.difficulty)}</div>`;
    if (G.grinding && G.grinding.name) h += `<div class="gd-line"><span class="k">grinding</span><b>${esc(G.grinding.name)}</b> ${diff(G.grinding.difficulty)}</div>${bar(G.grinding)}`;
    mini.innerHTML = h || empty("nothing tracked yet");
  }

  /* full tracker page */
  const page = document.getElementById("gd");
  if (!page) return;

  const st = G.stats || {};
  const statNames = { stars: "stars", moons: "moons", demons: "demons", userCoins: "user coins", secretCoins: "secret coins" };
  const stats = Object.keys(statNames).filter(k => st[k] !== "" && st[k] != null)
    .map(k => `<div class="stat"><b>${esc(st[k])}</b><span>${statNames[k]}</span></div>`).join("");

  const sorted = comps.map((c, i) => ({ ...c, rank: i + 1 }))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  page.innerHTML = `
    <section class="box">
      <h2 class="tab sky">player</h2>
      <div class="player">
        <div>
          <div class="gd-name">${esc(G.username)}</div>
          <a href="https://gdbrowser.com/u/${encodeURIComponent(G.username)}">profile on gdbrowser</a>
          ${G.updated ? `<div class="by">updated ${esc(G.updated)}</div>` : ""}
        </div>
        <div class="stats">${stats}</div>
      </div>
    </section>

    <section class="box hardest">
      <h2 class="tab">hardest</h2>
      ${hardest ? `
        <div class="big">${esc(hardest.name)}</div>
        <div class="sub">${by(hardest)} ${diff(hardest.difficulty)}</div>
        ${facts([["beaten", esc(hardest.date)], ["attempts", esc(hardest.attempts)], ["id", esc(hardest.id)], ["", vid(hardest)]])}
        ${hardest.note ? `<p class="note">${esc(hardest.note)}</p>` : ""}`
      : empty("no completions yet")}
    </section>

    <section class="box">
      <h2 class="tab leaf">current grind</h2>
      ${G.grinding && G.grinding.name ? `
        <div class="lvl-head"><b>${esc(G.grinding.name)}</b> ${by(G.grinding)} ${diff(G.grinding.difficulty)}</div>
        ${bar(G.grinding)}
        ${facts([["best runs", runList(G.grinding)], ["attempts", esc(G.grinding.attempts)], ["since", esc(G.grinding.since)], ["id", esc(G.grinding.id)]])}
        ${G.grinding.note ? `<p class="note">${esc(G.grinding.note)}</p>` : ""}`
      : empty("not grinding anything right now")}
    </section>

    <section class="box">
      <h2 class="tab">top 5</h2>
      ${comps.length ? `<ol class="top5">${comps.slice(0, 5).map((c, i) => `
        <li><span class="rk">#${i + 1}</span><span><b>${esc(c.name)}</b> ${by(c)}</span>${diff(c.difficulty)}</li>`).join("")}</ol>`
      : empty("no completions yet")}
    </section>

    <section class="box">
      <h2 class="tab sky">progress</h2>
      ${(G.progress || []).length ? (G.progress || []).map(l => `
        <div class="prog">
          <div class="lvl-head"><b>${esc(l.name)}</b> ${by(l)} ${diff(l.difficulty)}</div>
          ${bar(l)}
          ${facts([["best runs", runList(l)], ["attempts", esc(l.attempts)]])}
        </div>`).join("")
      : empty("no progress tracked")}
    </section>

    <section class="box">
      <h2 class="tab">past completions <small>${comps.length}</small></h2>
      ${comps.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>date</th><th>level</th><th>difficulty</th><th>attempts</th><th>rank</th></tr></thead>
        <tbody>${sorted.map(c => `<tr>
          <td class="mono">${esc(c.date || "—")}</td>
          <td><b>${esc(c.name)}</b> ${by(c)}</td>
          <td>${diff(c.difficulty)}</td>
          <td class="mono">${esc(c.attempts || "—")}</td>
          <td class="mono">#${c.rank}</td></tr>`).join("")}</tbody></table></div>`
      : empty("no completions yet")}
    </section>`;
})();
