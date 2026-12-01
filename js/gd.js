/* lilyreta — geometry dash tracker renderer. data comes from data/gd.js */
(() => {
  const G = window.GD;
  if (!G) return;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TIERS = ["auto", "easy", "normal", "hard", "harder", "insane", "easy demon", "medium demon", "hard demon", "insane demon", "extreme demon"];
  const diff = d => d ? `<span class="diff d${Math.max(0, TIERS.indexOf(String(d).toLowerCase()))}">${esc(d)}</span>` : "";
  const hue = r => ((140 - r * 5) % 360 + 360) % 360;
  const rated = l => !isNaN(parseFloat(l.gddl));
  const tier = l => {
    const r = parseFloat(l.gddl);
    if (isNaN(r)) return l.note ? `<span class="diff">${esc(l.note)}</span>` : "";
    const inner = `tier ${Math.round(r)} <small>${r.toFixed(2)}</small>`;
    return l.id ? `<a class="tier" style="--h:${hue(r)}" href="https://gdladder.com/level/${encodeURIComponent(l.id)}" title="gd demon ladder">${inner}</a>`
                : `<span class="tier" style="--h:${hue(r)}">${inner}</span>`;
  };
  const by = l => l.creator ? `<span class="by">by ${esc(l.creator)}</span>` : "";
  const play = l => l.showcase ? `<button class="play" type="button" data-video="${esc(l.showcase)}" data-title="${esc(l.name)}" title="watch showcase">▶ showcase</button>` : "";
  const thumbUrl = (l, size = "small") => l.id ? `https://levelthumbs.prevter.me/thumbnail/${encodeURIComponent(l.id)}/${size}` : "";
  const pct = n => Math.max(0, Math.min(100, +n || 0));
  const parseRuns = runs => (runs || []).map(r => String(r).split("-").map(Number)).filter(r => r.length === 2 && r.every(n => !isNaN(n)));
  const facts = pairs => {
    const ok = pairs.filter(p => p[1] !== undefined && p[1] !== "" && p[1] !== null);
    return ok.length ? `<dl class="facts">${ok.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>` : "";
  };
  const enj = l => l.enjoyment ? (+l.enjoyment).toFixed(2) + " / 10" : "";

  const bar = l => {
    const runs = parseRuns(l.runs);
    if (!runs.length && (l.best === undefined || l.best === "")) return "";
    const hasBest = l.best !== undefined && l.best !== "" && l.best !== null;
    const best = pct(l.best);
    return `<div class="bar" role="img" aria-label="${hasBest ? "best " + best + "% from 0, " : ""}runs ${runs.map(r => r.join(" to ")).join(", ")}">
      ${hasBest ? `<div class="lane"><span class="fill" style="width:${best}%"></span></div>` : ""}
      ${runs.map(([a, b]) => `<div class="lane runs"><span style="left:${pct(a)}%;width:${Math.max(.8, pct(b) - pct(a))}%"></span><em style="left:${pct(a)}%">${a}–${b}</em></div>`).join("")}
      <div class="ticks">${[0, 25, 50, 75, 100].map(t => `<i style="left:${t}%">${t}</i>`).join("")}</div>
    </div>`;
  };

  /*
    one card for every level: thumbnail behind it on the right, fading into the card.
    size: "xl" (hardest), "lg", "md", "sm" (grids), "mini" (sidebar)
  */
  const card = (l, { size = "lg", label = "", tag = "", stat = null, bars = false, info = [], note = true, thumb = "small" } = {}) => `
    <article class="lc lc-${size}">
      ${l.id ? `<div class="lc-bg" style="background-image:url('${thumbUrl(l, thumb)}')"></div>` : ""}
      <div class="lc-in">
        ${label || tag ? `<div class="lc-top">${label ? `<span class="lc-label">${label}</span>` : ""}${tag}</div>` : ""}
        <div class="lc-main">
          <div class="lc-txt">
            <div class="lc-name">${esc(l.name)}</div>
            <div class="meta-row">${by(l)} ${size === "mini" ? "" : diff(l.difficulty)} ${tier(l)} ${size === "mini" ? "" : play(l)}</div>
          </div>
          ${stat && stat[1] ? `<div class="num"><b>${esc(stat[1])}</b><span>${stat[0]}</span></div>` : ""}
        </div>
        ${bars ? bar(l) : ""}
        ${facts(info)}
        ${note && l.note && rated(l) ? `<p class="note">${esc(l.note)}</p>` : ""}
      </div>
    </article>`;

  /* rank by gddl rating (unrated ones keep their order at the end) */
  const byRating = list => (list || []).map((c, i) => ({ ...c, _i: i })).sort((a, b) => {
    const ra = parseFloat(a.gddl), rb = parseFloat(b.gddl);
    if (isNaN(ra) && isNaN(rb)) return a._i - b._i;
    if (isNaN(ra)) return 1;
    if (isNaN(rb)) return -1;
    return rb - ra;
  });
  const comps = byRating(G.completions);
  const goals = (() => { const r = byRating(G.goals); return r.filter(rated).reverse().concat(r.filter(l => !rated(l))); })();
  const hardest = comps[0];
  const recent = G.recent ? comps.find(c => c.name === G.recent) : null;
  const grind = G.grinding && G.grinding.name ? G.grinding : null;
  const empty = t => `<p class="empty">${t}</p>`;
  const recentTag = c => recent && c.name === recent.name ? `<span class="recent-tag">most recent</span>` : "";

  /* showcase popup */
  let last = null;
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

  /* sidebar */
  const mini = document.getElementById("gd-mini");
  if (mini) {
    let h = "";
    if (hardest) h += card(hardest, { size: "mini", label: "hardest" });
    if (grind) h += card(grind, { size: "mini", label: "grinding", bars: true });
    if (recent) h += card(recent, { size: "mini", label: "recent" });
    mini.innerHTML = h ? `<div class="lc-stack">${h}</div>` : empty("nothing tracked yet");
  }

  /* full tracker page */
  const page = document.getElementById("gd");
  if (!page) return;

  const st = G.stats || {};
  const statNames = { stars: "stars", moons: "moons", demons: "demons", userCoins: "user coins", secretCoins: "secret coins" };
  const stats = Object.keys(statNames).filter(k => st[k] !== "" && st[k] != null)
    .map(k => `<div class="stat"><b>${esc(st[k])}</b><span>${statNames[k]}</span></div>`).join("");

  const section = (title, body, small = "") => `
    <section class="lc-section">
      <h2>${title}${small ? ` <small>${small}</small>` : ""}</h2>
      ${body}
    </section>`;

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

    ${hardest ? card(hardest, { size: "xl", label: "hardest", thumb: "medium", stat: ["attempts", hardest.attempts],
        info: [["enjoyment", enj(hardest)], ["id", esc(hardest.id)], ["beaten", esc(hardest.date)]] })
      : section("hardest", empty("no completions yet"))}

    ${section("current grind", grind ? card(grind, { bars: true, stat: ["attempts", grind.attempts],
        info: [["since", esc(grind.since)], ["enjoyment", enj(grind)], ["id", esc(grind.id)]] })
      : empty("not grinding anything right now"))}

    ${recent ? section("most recent hard completion", card(recent, { stat: ["attempts", recent.attempts],
        info: [["enjoyment", enj(recent)], ["id", esc(recent.id)], ["beaten", esc(recent.date)]] })) : ""}

    ${section("progress", (G.progress || []).length ? `<div class="lc-list">${(G.progress || []).map(l => card(l, { size: "md", bars: true, stat: ["attempts", l.attempts],
        info: [["enjoyment", enj(l)], ["id", esc(l.id)]] })).join("")}</div>` : empty("no progress tracked"))}

    ${section("completions", comps.length ? `<div class="lc-list">${comps.map((c, i) => card(c, {
        size: i < 5 ? "md" : "sm", label: `#${i + 1}${i < 5 ? " · top 5" : ""}`, tag: recentTag(c), stat: ["attempts", c.attempts],
        info: [["enjoyment", enj(c)], ["id", esc(c.id)], ["beaten", esc(c.date)]] })).join("")}</div>` : empty("no completions yet"),
      comps.length ? `${comps.length} · ranked by gddl rating` : "")}

    ${section("goals", goals.length ? `<div class="lc-grid">${goals.map(l => card(l, { size: "sm",
        info: [["enjoyment", enj(l)], ["id", esc(l.id)]] })).join("")}</div>` : empty("no goals yet"),
      goals.length ? `${goals.length} · easiest first` : "")}

    <p class="empty credits">${G.gddlAsOf ? `gddl ratings from <a href="https://gdladder.com">gdladder.com</a> as of ${esc(G.gddlAsOf)} · ` : ""}thumbnails from <a href="https://levelthumbs.prevter.me">level thumbnails</a></p>`;
})();
