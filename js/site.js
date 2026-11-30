/* lilyreta — shared bits for every page */
(() => {
  const root = document.documentElement;
  const base = document.body.dataset.base || "";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const url = u => (!u || /^([a-z]+:|\/|#)/i.test(u)) ? u : base + u;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = s => document.querySelector(s);

  /* theme (dark by default) */
  const themeBtn = $("#themeBtn");
  const paintTheme = () => { if (themeBtn) themeBtn.textContent = root.dataset.theme === "light" ? "theme: light" : "theme: dark"; };
  themeBtn?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    store.set("lr-theme", root.dataset.theme);
    paintTheme();
  });
  paintTheme();

  /* pfp boop */
  const pfp = $(".pfp");
  if (pfp) {
    const lines = ["hi!", "hello :)", "boop", "that's my hat", "( ˘ ³˘)", "hiii"];
    let n = 0, t;
    pfp.addEventListener("click", () => {
      pfp.querySelector(".say").textContent = lines[n++ % lines.length];
      pfp.classList.remove("boop"); void pfp.offsetWidth; pfp.classList.add("boop");
      clearTimeout(t); t = setTimeout(() => pfp.classList.remove("boop"), 1400);
    });
  }

  /* discord: copy username */
  document.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const old = btn.innerHTML;
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.lastElementChild.textContent = "copied!"; }
      catch (e) { btn.lastElementChild.textContent = btn.dataset.copy; }
      btn.classList.add("ok");
      setTimeout(() => { btn.innerHTML = old; btn.classList.remove("ok"); }, 1400);
    });
  });

  /* last updated */
  const upd = $("#updated");
  if (upd) {
    const d = new Date(document.lastModified);
    if (!isNaN(d)) upd.textContent = d.toISOString().slice(0, 10);
  }

  /* blog posts */
  document.querySelectorAll("[data-posts]").forEach(el => {
    const posts = (window.POSTS || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const limit = +el.dataset.posts || posts.length;
    if (!posts.length) { el.outerHTML = `<p class="empty">no posts yet</p>`; return; }
    el.innerHTML = posts.slice(0, limit).map(p =>
      `<li><time datetime="${esc(p.date)}">${esc(p.date)}</time><a href="${esc(url(p.url))}">${esc(p.title)}</a></li>`).join("");
  });

  /* projects / mini sites */
  document.querySelectorAll("[data-projects]").forEach(el => {
    const want = el.dataset.projects;
    const list = (window.PROJECTS || []).filter(p => want === "site" ? p.kind === "site" : p.kind !== "site");
    if (!list.length) { el.outerHTML = `<p class="empty">nothing here yet</p>`; return; }
    el.innerHTML = list.map(p => `
      <div class="site">
        ${p.button ? `<img src="${esc(url(p.button))}" alt="" width="88" height="31">` : ""}
        ${p.url ? `<a href="${esc(url(p.url))}">${esc(p.name)}</a>` : `<b>${esc(p.name)}</b>`}
        ${p.note ? `<p>${esc(p.note)}</p>` : ""}
        ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(esc).join(" · ")}</div>` : ""}
      </div>`).join("");
  });

  /* 88x31 wall */
  document.querySelectorAll("[data-wall]").forEach(el => {
    const btns = window.BUTTONS || [];
    const slots = Math.max(window.BUTTON_SLOTS || 0, btns.length);
    let html = btns.map(b =>
      `<a href="${esc(url(b.url))}" title="${esc(b.title)}"><img src="${esc(url(b.img))}" alt="${esc(b.title)}" width="88" height="31"></a>`).join("");
    for (let i = btns.length; i < slots; i++) html += `<span class="slot">88x31</span>`;
    el.innerHTML = html;
  });

  /* cursor sparkles: little pixel crumbs that fall off the pointer */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  let on = store.get("lr-sparkles") ? store.get("lr-sparkles") === "on" : (!reduce && fine);
  const sBtn = $("#sparkBtn");
  const paintS = () => { if (sBtn) sBtn.textContent = "sparkles: " + (on ? "on" : "off"); };
  paintS();

  const cv = document.createElement("canvas");
  cv.id = "sparkles"; document.body.append(cv);
  const ctx = cv.getContext("2d");
  let parts = [], running = false, lx = 0, ly = 0;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener("resize", size);
  const colours = () => {
    const cs = getComputedStyle(root);
    return [cs.getPropertyValue("--berry"), cs.getPropertyValue("--leaf"), cs.getPropertyValue("--fg")];
  };
  let pal = colours();
  themeBtn?.addEventListener("click", () => { pal = colours(); });

  const tick = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vy += .09; p.x += p.vx; p.y += p.vy; p.life -= 1;
      ctx.globalAlpha = Math.min(1, p.life / 25);
      ctx.fillStyle = p.c;
      const s = p.s;
      if (p.star) { ctx.fillRect(p.x | 0, (p.y - s) | 0, s, s * 3); ctx.fillRect((p.x - s) | 0, p.y | 0, s * 3, s); }
      else ctx.fillRect(p.x | 0, p.y | 0, s, s);
    }
    if (parts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  };
  addEventListener("mousemove", e => {
    if (!on) return;
    const d = Math.hypot(e.clientX - lx, e.clientY - ly);
    if (d < 14) return;
    lx = e.clientX; ly = e.clientY;
    if (parts.length > 70) return;
    parts.push({
      x: lx, y: ly, vx: (Math.random() - .5) * 1.4, vy: -Math.random() * 1.2,
      life: 40 + Math.random() * 25, s: 2, star: Math.random() < .3,
      c: pal[(Math.random() * pal.length) | 0],
    });
    if (!running) { running = true; requestAnimationFrame(tick); }
  });
  sBtn?.addEventListener("click", () => { on = !on; store.set("lr-sparkles", on ? "on" : "off"); paintS(); });
})();
