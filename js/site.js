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

  /* favourites */
  document.querySelectorAll("[data-favs]").forEach(el => {
    const list = ((window.FAVOURITES || {})[el.dataset.favs]) || [];
    if (!list.length) { el.outerHTML = `<p class="empty">nothing here yet</p>`; return; }
    el.innerHTML = list.map(f => {
      const inner = `<span class="cover"><span class="cover-fallback">${esc(f.name)}</span>${f.img ? `<img src="${esc(url(f.img))}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}</span>
        <span class="fav-name">${esc(f.name)}${f.note ? ` <small>${esc(f.note)}</small>` : ""}</span>`;
      return f.url ? `<a class="fav" href="${esc(url(f.url))}">${inner}</a>` : `<div class="fav">${inner}</div>`;
    }).join("");
  });

  /* changelog */
  document.querySelectorAll("[data-changelog]").forEach(el => {
    const list = window.CHANGELOG || [];
    const limit = +el.dataset.changelog || list.length;
    if (!list.length) { el.outerHTML = `<p class="empty">nothing yet</p>`; return; }
    el.innerHTML = list.slice(0, limit).map(c =>
      `<li><time datetime="${esc(c.date)}">${esc(c.date)}</time><span>${esc(c.text)}</span></li>`).join("");
  });

  /* live discord status via lanyard (https://github.com/Phineas/lanyard) */
  const did = (window.SITE || {}).discordId;
  const dcard = $("#discord");
  if (did && dcard) {
    const STATUS = { online: "online", idle: "idle", dnd: "do not disturb", offline: "offline" };
    const ago = ms => { const s = Math.max(0, (Date.now() - ms) / 1000 | 0); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? `${h}h ${m}m` : `${m}m`; };
    const assetUrl = (a, img) => {
      if (!img) return "";
      if (img.startsWith("mp:external/")) return "https://media.discordapp.net/external/" + img.slice(12);
      if (img.startsWith("spotify:")) return "https://i.scdn.co/image/" + img.slice(8);
      return `https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png`;
    };
    const paint = d => {
      const st = d.discord_status || "offline";
      document.querySelectorAll(".pfp").forEach(p => { p.dataset.status = st; p.title = "discord: " + STATUS[st]; });
      const custom = (d.activities || []).find(a => a.type === 4);
      const games = (d.activities || []).filter(a => a.type === 0);
      let h = `<div class="dc-status"><i class="dot ${st}"></i>${STATUS[st] || st}</div>`;
      if (custom && (custom.state || custom.emoji)) h += `<p class="dc-custom">${custom.emoji && !custom.emoji.id ? esc(custom.emoji.name) + " " : ""}${esc(custom.state || "")}</p>`;
      if (d.listening_to_spotify && d.spotify) {
        const s = d.spotify;
        h += `<div class="dc-act">${s.album_art_url ? `<img src="${esc(s.album_art_url)}" alt="">` : ""}<div><span class="k">listening to spotify</span><b>${esc(s.song)}</b><span>${esc(s.artist)}</span></div></div>`;
      }
      games.forEach(a => {
        const img = a.assets && assetUrl(a, a.assets.large_image);
        h += `<div class="dc-act">${img ? `<img src="${esc(img)}" alt="" onerror="this.remove()">` : ""}<div><span class="k">playing</span><b>${esc(a.name)}</b>${a.details ? `<span>${esc(a.details)}</span>` : ""}${a.state ? `<span>${esc(a.state)}</span>` : ""}${a.timestamps && a.timestamps.start ? `<span class="k">for ${ago(a.timestamps.start)}</span>` : ""}</div></div>`;
      });
      dcard.querySelector(".dc").innerHTML = h;
      dcard.hidden = false;
    };
    const load = () => fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(did)}`)
      .then(r => r.json()).then(j => { if (j.success) paint(j.data); }).catch(() => {});
    load(); setInterval(load, 30000);
  }
})();
