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
  const paintTheme = () => { if (themeBtn) themeBtn.textContent = root.dataset.theme === "light" ? "☀ light" : "☾ dark"; };
  themeBtn?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    store.set("lr-theme", root.dataset.theme);
    paintTheme();
  });
  paintTheme();

  /* pfp boop */
  const pfp = $(".pfp");
  if (pfp) {
    const lines = ["hi!", "hello :)", "boop", "that's my hat", "hiii"];
    let n = 0, t;
    pfp.addEventListener("click", () => {
      pfp.querySelector(".say").textContent = lines[n++ % lines.length];
      pfp.classList.remove("boop"); void pfp.offsetWidth; pfp.classList.add("boop");
      clearTimeout(t); t = setTimeout(() => pfp.classList.remove("boop"), 1400);
    });
  }

  /* discord: copy username */
  document.querySelectorAll("[data-copy]").forEach(btn => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "copied!"; }
      catch (e) { btn.textContent = btn.dataset.copy; }
      btn.classList.add("ok");
      setTimeout(() => { btn.textContent = label; btn.classList.remove("ok"); }, 1400);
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
        <div class="t">${p.url ? `<a href="${esc(url(p.url))}">${esc(p.name)}</a>` : esc(p.name)}</div>
        ${p.note ? `<p>${esc(p.note)}</p>` : ""}
        ${p.tags && p.tags.length ? `<div class="tags">${p.tags.map(esc).join(" · ")}</div>` : ""}
        ${p.url ? `<div class="url">${esc(p.url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</div>` : ""}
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
})();
