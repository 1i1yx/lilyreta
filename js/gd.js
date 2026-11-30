/* lilyreta — geometry dash tracker renderer. data comes from data/gd.js */
(() => {
  const G = window.GD;
  if (!G) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TIERS = ["auto", "easy", "normal", "hard", "harder", "insane", "easy demon", "medium demon", "hard demon", "insane demon", "extreme demon"];
  const diff = d => d ? `<span class="diff d${Math.max(0, TIERS.indexOf(String(d).toLowerCase()))}">${esc(d)}</span>` : "";
  const hue = r => ((140 - r * 5) % 360 + 360) % 360;
  const tier = l => {
    const r = parseFloat(l.gddl);
    if (isNaN(r)) return "";
    const inner = `tier ${Math.round(r)} <small>${r.toFixed(2)}</small>`;
    return l.id ? `<a class="tier" style="--h:${hue(r)}" href="https://gdladder.com/level/${encodeURIComponent(l.id)}" title="gd demon ladder">${inner}</a>`
                : `<span class="tier" style="--h:${hue(r)}">${inner}</span>`;
  };
  const by = l => l.creator ? `<span class="by">by ${esc(l.creator)}</span>` : "";
  const play = l => l.showcase ? `<button class="play" type="button" data-video="${esc(l.showcase)}" data-title="${esc(l.name)}" title="watch showcase">▶ showcase</button>` : "";
  const tags = (l, withPlay = true) => `<span class="meta-row">${by(l)} ${diff(l.difficulty)} ${tier(l)} ${withPlay ? play(l) : ""}</span>`;
  const thumbUrl = (l, size = "small") => l.id ? `https://levelthumbs.prevter.me/thumbnail/${encodeURIComponent(l.id)}/${size}` : "";
  const thumb = (l, cls = "thumb") => l.id
    ? `<img class="${cls}" src="${thumbUrl(l)}" alt="${esc(l.name)} thumbnail" loading="lazy" onerror="this.remove()">` : "";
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

  /* rank by gddl rating (unrated ones keep their order at the end) */
  const byRating = list => (list || []).map((c, i) => ({ ...c, _i: i })).sort((a, b) => {
    const ra = parseFloat(a.gddl), rb = parseFloat(b.gddl);
    if (isNaN(ra) && isNaN(rb)) return a._i - b._i;
    if (isNaN(ra)) return 1;
    if (isNaN(rb)) return -1;
    return rb - ra;
  });
  const comps = byRating(G.completions);
  const goals = (() => {
    const r = byRating(G.goals), rated = l => !isNaN(parseFloat(l.gddl));
    return r.filter(rated).reverse().concat(r.filter(l => !rated(l)));
  })();
  const hardest = comps[0];
  const recent = G.recent ? comps.find(c => c.name === G.recent) : null;
  const grind = G.grinding && G.grinding.name ? G.grinding : null;
  const empty = t => `<p class="empty">${t}</p>`;

  /* showcase popup */
  const modal = () => {
    let m = document.getElementById("vid");
    if (m) return m;
    m = document.createElement("div");
    m.id = "vid"; m.className = "vid"; m.hidden = true;
    m.innerHTML = `<div class="vid-box" role="dialog" aria-modal="true" aria-labelledby="vidTitle">
      <div class="vid-head"><b id="vidTitle"></b><span class="sp"></span>
        <a id="vidYt" target="_blank" rel="noopener">open on youtube ↗</a>
        <button type="button" class="vid-x" aria-label="close">✕</button></div>
      <div class="vid-frame"></div></div>`;
    document.body.append(m);
    const close = () => { m.hidden = true; m.querySelector(".vid-frame").innerHTML = ""; document.body.style.overflow = ""; last && last.focus(); };
    m.addEventListener("click", e => { if (e.target === m || e.target.closest(".vid-x")) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden) close(); });
    return m;
  };
  let last = null;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-video]");
    if (!b) return;
    last = b;
    const m = modal(), id = encodeURIComponent(b.dataset.video);
    m.querySelector("#vidTitle").textContent = b.dataset.title + " · showcase";
    m.querySelector("#vidYt").href = `https://www.youtube.com/watch?v=${id}`;
    m.querySelector(".vid-frame").innerHTML =
      `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(b.dataset.title)} showcase" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    m.hidden = false; document.body.style.overflow = "hidden";
    m.querySelector(".vid-x").focus();
  });

  /* small version (sidebar) */
  const mini = document.getElementById("gd-mini");
  if (mini) {
    let h = "";
    if (hardest) h += `<div class="mini-lvl">${thumb(hardest)}<div><span class="k">hardest</span><b>${esc(hardest.name)}</b>${tier(hardest)}</div></div>`;
    if (grind) h += `<div class="mini-lvl">${thumb(grind)}<div><span class="k">grinding</span><b>${esc(grind.name)}</b>${tier(grind)}</div></div>${bar(grind)}`;
    if (recent) h += `<div class="mini-lvl">${thumb(recent)}<div><span class="k">recent</span><b>${esc(recent.name)}</b>${tier(recent)}</div></div>`;
    mini.innerHTML = h || empty("nothing tracked yet");
  }

  /* full tracker page */
  const page = document.getElementById("gd");
  if (!page) return;

  const st = G.stats || {};
  const statNames = { stars: "stars", moons: "moons", demons: "demons", userCoins: "user coins", secretCoins: "secret coins" };
  const stats = Object.keys(statNames).filter(k => st[k] !== "" && st[k] != null)
    .map(k => `<div class="stat"><b>${esc(st[k])}</b><span>${statNames[k]}</span></div>`).join("");

  const lvlBlock = (l, extra = "") => `
    <div class="lvl">
      ${thumb(l, "thumb lvl-thumb")}
      <div class="lvl-body">
        <div class="lvl-head"><b>${esc(l.name)}</b></div>
        ${tags(l)}
        ${bar(l)}
        ${extra}
      </div>
    </div>`;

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

    ${hardest ? `
    <section class="card hero-card">
      ${hardest.id ? `<div class="hero-bg" style="background-image:url('${thumbUrl(hardest, "medium")}')"></div>` : ""}
      <div class="hero-in">
        <h2>hardest</h2>
        <div class="hero-lvl">
          <div>
            <div class="big">${esc(hardest.name)}</div>
            ${tags(hardest)}
          </div>
          ${hardest.attempts ? `<div class="num"><b>${esc(hardest.attempts)}</b><span>attempts</span></div>` : ""}
        </div>
        ${facts([["enjoyment", enj(hardest)], ["id", esc(hardest.id)], ["beaten", esc(hardest.date)]])}
        ${hardest.note ? `<p class="note">${esc(hardest.note)}</p>` : ""}
      </div>
    </section>` : `<section class="card"><h2>hardest</h2>${empty("no completions yet")}</section>`}

    <section class="card">
      <h2>current grind</h2>
      ${grind ? lvlBlock(grind, facts([["attempts", esc(grind.attempts)], ["since", esc(grind.since)], ["enjoyment", enj(grind)]]) + (grind.note ? `<p class="note">${esc(grind.note)}</p>` : ""))
      : empty("not grinding anything right now")}
    </section>

    ${recent ? `
    <section class="card">
      <h2>most recent hard completion</h2>
      <div class="lvl">
        ${thumb(recent, "thumb lvl-thumb")}
        <div class="lvl-body">
          <div class="lvl-head"><b>${esc(recent.name)}</b></div>
          ${tags(recent)}
          ${facts([["attempts", esc(recent.attempts)], ["enjoyment", enj(recent)], ["beaten", esc(recent.date)]])}
        </div>
      </div>
    </section>` : ""}

    <section class="card">
      <h2>top 5 <small>by gddl rating</small></h2>
      ${comps.length ? `<ol class="top5">${comps.slice(0, 5).map((c, i) => `
        <li><span class="rk">#${i + 1}</span>${thumb(c, "thumb t5-thumb")}<span class="t5-name"><b>${esc(c.name)}</b> ${by(c)}</span><span class="meta-row">${tier(c)} ${play(c)}</span></li>`).join("")}</ol>`
      : empty("no completions yet")}
    </section>

    <section class="card">
      <h2>progress</h2>
      ${(G.progress || []).length ? (G.progress || []).map(l => lvlBlock(l, l.attempts ? facts([["attempts", esc(l.attempts)]]) : "")).join("")
      : empty("no progress tracked")}
    </section>

    <section class="card">
      <h2>goals <small>${goals.length} · easiest first</small></h2>
      ${goals.length ? `<div class="goals">${goals.map(l => `
        <div class="goal">
          <div class="goal-img">${thumb(l)}${l.showcase ? `<button class="goal-play" type="button" data-video="${esc(l.showcase)}" data-title="${esc(l.name)}" aria-label="watch ${esc(l.name)} showcase">▶</button>` : ""}</div>
          <div class="goal-txt"><b>${esc(l.name)}</b>${by(l)}<span class="meta-row">${tier(l) || `<span class="diff">${esc(l.note || "no gddl rating")}</span>`}</span></div>
        </div>`).join("")}</div>`
      : empty("no goals yet")}
    </section>

    <section class="card">
      <h2>completions <small>${comps.length}</small></h2>
      ${comps.length ? `<div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>#</th><th>level</th><th>difficulty</th><th>gddl</th><th>enjoyment</th><th>attempts</th><th></th></tr></thead>
        <tbody>${comps.map((c, i) => `<tr>
          <td class="mono">${i + 1}</td>
          <td><b>${esc(c.name)}</b> ${by(c)}${recent && c.name === recent.name ? `<span class="recent-tag">recent</span>` : ""}</td>
          <td>${diff(c.difficulty)}</td>
          <td>${tier(c) || "—"}</td>
          <td class="mono">${c.enjoyment ? (+c.enjoyment).toFixed(2) : "—"}</td>
          <td class="mono">${esc(c.attempts || "—")}</td>
          <td>${play(c)}</td></tr>`).join("")}</tbody></table></div>`
      : empty("no completions yet")}
      <p class="empty" style="margin-top:16px">${G.gddlAsOf ? `gddl ratings from <a href="https://gdladder.com">gdladder.com</a> as of ${esc(G.gddlAsOf)} · ` : ""}thumbnails from <a href="https://levelthumbs.prevter.me">level thumbnails</a></p>
    </section>`;
})();
