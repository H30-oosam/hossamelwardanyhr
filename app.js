/* ==========================================================================
   Hossam Elwardany — public site renderer
   Bilingual (Arabic default, RTL; English LTR), content from /api/content
   with /data/content.json fallback so the same pages work on static hosting.
   ========================================================================== */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (v) =>
    String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const has = (v) => typeof v === "string" && v.trim().length > 0;
  const LANG_KEY = "he-lang";

  const ICONS = {
    users: '<path d="M16 20v-1.6a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.4"/><path d="M21 20v-1.6a4 4 0 0 0-3-3.8"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h6M10 16h6"/>',
    scale: '<path d="M12 3v18M5 8h14M7 8l-3 6a3 3 0 0 0 6 0zM17 8l-3 6a3 3 0 0 0 6 0z"/>',
    graduation: '<path d="M12 4 3 8l9 4 9-4z"/><path d="M7 11v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5M12.5 16V8M17 16v-7"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    shield: '<path d="M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
    cert: '<circle cx="12" cy="9" r="5"/><path d="m9 13-1 8 4-2 4 2-1-8"/>',
    check: '<path d="M20 7 9 18l-5-5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    empty: '<path d="M4 7h16v12H4z"/><path d="M4 7l3-3h10l3 3"/><path d="M9 13h6"/>',
    phone: '<path d="M6.6 3.5h2.2l1.6 4-2 1.4a11 11 0 0 0 5.2 5.2l1.4-2 4 1.6v2.2a2.2 2.2 0 0 1-2.4 2.2A15.5 15.5 0 0 1 4.4 5.9 2.2 2.2 0 0 1 6.6 3.5z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    heart: '<path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/>',
    leaf: '<path d="M20 4C10 4 4 9 4 16c0 2 .6 3.4.6 3.4S8 12 20 4z"/><path d="M4 20c4-6 9-9 14-10"/>',
    quote: '<path d="M9 7c-3 1.2-4.5 3.6-4.5 7.2C4.5 17 6 18.5 8 18.5S11.5 17 11.5 15 10 11.5 8 11.5c-.4 0-.7 0-1 .1C7.4 10 8 9 9.4 8.3zM19 7c-3 1.2-4.5 3.6-4.5 7.2 0 2.8 1.5 4.3 3.5 4.3s3.5-1.5 3.5-3.5-1.5-3.5-3.5-3.5c-.4 0-.7 0-1 .1C17.4 10 18 9 19.4 8.3z"/>',
  };
  const svg = (name, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.check}</svg>`;

  const state = { data: null, lang: "ar" };

  /* ---------------- language ---------------- */
  function detectLang() {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "ar") return q;
      const s = localStorage.getItem(LANG_KEY);
      if (s === "en" || s === "ar") return s;
    } catch (e) {}
    return document.documentElement.lang === "en" ? "en" : "ar";
  }
  const isEN = () => state.lang === "en";
  const t = (key) => {
    const ui = state.data && state.data.ui;
    if (!ui) return "";
    const v = (ui[state.lang] || {})[key];
    if (has(v)) return v;
    return (ui.ar || {})[key] || "";
  };
  const pick = (rec, key) => {
    if (!rec) return "";
    if (isEN()) {
      const en = rec.en;
      if (en && en[key] !== undefined && en[key] !== null && !(typeof en[key] === "string" && !en[key].trim())) return en[key];
      if (en && Array.isArray(en[key]) && en[key].length) return en[key];
    }
    const v = rec[key];
    return v == null ? "" : v;
  };
  const usable = (v) => {
    if (v === undefined || v === null) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  };
  const siteVal = (key) => {
    const s = state.data.site;
    if (isEN()) {
      const en = s.en || {};
      if (usable(en[key])) return en[key];
      if (usable(s[key + "En"])) return s[key + "En"];
      return s[key] == null ? "" : s[key];
    }
    if (usable(s[key + "Ar"])) return s[key + "Ar"];
    return s[key] == null ? "" : s[key];
  };
  const siteList = (key) => {
    const v = siteVal(key);
    return Array.isArray(v) ? v : [];
  };
  const brandLines = () => {
    const s = state.data.site;
    const en = isEN() ? s.brandLinesEn : s.brandLinesAr;
    const ar = s.brandLinesAr || [];
    const arr = Array.isArray(en) && en.length ? en : ar;
    return [arr[0] || "", arr[1] || ""];
  };

  function applyLang() {
    const h = document.documentElement;
    h.lang = state.lang;
    h.dir = isEN() ? "ltr" : "rtl";
    h.classList.toggle("lang-en", isEN());
    document.body.classList.toggle("lang-en", isEN());
    $$("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (v) el.textContent = v;
    });
    $$("[data-i18n-aria]").forEach((el) => {
      const v = t(el.dataset.i18nAria);
      if (v) el.setAttribute("aria-label", v);
    });
    $$("[data-i18n-ph]").forEach((el) => {
      const v = t(el.dataset.i18nPh);
      if (v) el.placeholder = v;
    });
    $$("[data-lang-btn]").forEach((b) => {
      const on = b.dataset.langBtn === state.lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const page = document.body;
    if (isEN() && page.dataset.titleEn) document.title = page.dataset.titleEn;
    else if (page.dataset.titleAr) document.title = page.dataset.titleAr;
    const desc = isEN() ? page.dataset.descEn : page.dataset.descAr;
    const md = $('meta[name="description"]');
    if (md && desc) md.setAttribute("content", desc);
    const og = $('meta[property="og:title"]');
    if (og) og.setAttribute("content", document.title);
    const ogd = $('meta[property="og:description"]');
    if (ogd && desc) ogd.setAttribute("content", desc);
    const ogl = $('meta[property="og:locale"]');
    if (ogl) ogl.setAttribute("content", isEN() ? "en_US" : "ar_EG");
  }

  function setLang(next) {
    state.lang = next === "en" ? "en" : "ar";
    try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
    try {
      const url = new URL(location.href);
      if (state.lang === "en") url.searchParams.set("lang", "en");
      else url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    } catch (e) {}
    applyLang();
    if (state.data) renderPage(state.data);
  }

  /* ---------------- data ---------------- */
  async function loadContent() {
    const sources = ["/api/content", "/data/content.json"];
    for (const url of sources) {
      try {
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && json.site) return json;
      } catch (e) { /* try next source */ }
    }
    return null;
  }

  const fmtDate = (value, opts) => {
    if (!has(value)) return "";
    const d = new Date(value.length <= 7 ? value + "-01" : value);
    if (isNaN(d)) return String(value);
    try {
      return new Intl.DateTimeFormat(isEN() ? "en-GB" : "ar-EG", opts || { year: "numeric", month: "long" }).format(d);
    } catch (e) {
      return String(value);
    }
  };

  const waLink = (site, text) =>
    `https://wa.me/${site.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

  const published = (list) => (Array.isArray(list) ? list.filter((i) => (i.status || "published") === "published") : []);
  const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0);
  const digits = (v) => String(v == null ? "" : v).replace(/[0-9]/g, (d) => (isEN() ? d : "٠١٢٣٤٥٦٧٨٩"[Number(d)]));

  /* ---------------- toast ---------------- */
  function toast(message, type = "info", title = "") {
    const stack = $("#toastStack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `${title ? `<b>${esc(title)}</b>` : ""}<span>${esc(message)}</span>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }

  function emptyState(message, hint = true) {
    return `<div class="empty-state">
      <div class="empty-icon">${svg("empty")}</div>
      <h3>${esc(t("empty_title"))}</h3>
      <p>${esc(message)}</p>
      ${hint ? `<p class="admin-hint">${esc(t("empty_hint"))}</p>` : ""}
    </div>`;
  }

  /* ---------------- shell ---------------- */
  function renderShell(data) {
    const { site } = data;
    const lines = brandLines();
    $$("[data-brand-line]").forEach((e) => {
      const i = Number(e.dataset.brandLine) - 1;
      e.textContent = lines[i] || "";
    });
    $$("[data-setting=name-ar]").forEach((e) => (e.textContent = siteVal("name") || site.nameAr));
    $$("[data-setting=title]").forEach((e) => (e.textContent = siteVal("title")));
    $$("[data-setting=tagline]").forEach((e) => (e.textContent = siteVal("tagline")));
    $$("[data-setting=email]").forEach((e) => (e.textContent = site.email));
    $$("[data-setting=phone]").forEach((e) => (e.textContent = site.phone));
    $$("[data-setting=address]").forEach((e) => (e.textContent = siteVal("address")));
    $$("[data-contact=email]").forEach((a) => (a.href = "mailto:" + site.email));
    $$("[data-contact=phone]").forEach((a) => (a.href = "tel:+20" + String(site.phone || "").replace(/^0/, "")));
    $$("[data-contact=whatsapp]").forEach((a) => {
      a.href = waLink(site, isEN() ? "Hello, I would like to ask about one of your services." : "مرحبًا، أرغب في الاستفسار عن إحدى خدماتكم.");
    });
    $$("[data-profile-image]").forEach((img) => {
      if (has(site.profileImage)) img.src = site.profileImage;
    });
    $$("[data-year]").forEach((e) => (e.textContent = digits(new Date().getFullYear())));
    $$("[data-today]").forEach((e) => (e.textContent = fmtDate(new Date().toISOString().slice(0, 10), { year: "numeric", month: "long", day: "numeric" })));

    const socials = { linkedin: site.linkedin, facebook: site.facebook, instagram: site.instagram, youtube: site.youtube, tiktok: site.tiktok };
    Object.entries(socials).forEach(([key, url]) => {
      $$(`[data-social=${key}]`).forEach((a) => {
        if (has(url)) { a.hidden = false; a.href = url; }
        else a.remove();
      });
    });

    const navKey = document.body.dataset.page;
    $$("[data-nav]").forEach((a) => {
      const k = a.dataset.nav;
      if (k === navKey || (navKey === "index" && k === "home") || (navKey === "service" && k === "services") || (navKey === "consultation" && k === "contact")) a.classList.add("is-active");
    });
  }

  /* ---------------- home ---------------- */
  function renderHome(data) {
    const site = data.site;

    const disc = $("[data-disciplines]");
    if (disc) {
      const items = siteList("disciplines");
      disc.innerHTML = items.map((d, i) => (i ? '<li class="sep" aria-hidden="true"></li>' : "") + `<li>${esc(d)}</li>`).join("");
    }

    const five = $("[data-services-five]");
    if (five) {
      const all = published(data.services).sort(byOrder);
      const ORDER = ["ai-in-hr", "recruitment", "labor-relations-legal", "training-development", "hr-management"];
      const rank = (s) => { const i = ORDER.indexOf(s.slug); return i === -1 ? 99 : i; };
      const featured = all.filter((s) => s.featured).sort((a, b) => rank(a) - rank(b));
      const list = (featured.length ? featured : all).slice(0, 5);
      five.innerHTML = list.length
        ? list.map((s) => `<article class="svc-card">
            <span class="ico">${svg(s.icon || "users")}</span>
            <h3>${esc(pick(s, "title"))}</h3>
            <p>${esc(pick(s, "tag"))}</p>
            <a class="stretched" href="/services/${encodeURIComponent(s.slug)}" aria-label="${esc(pick(s, "title"))}">${esc(pick(s, "title"))}</a>
          </article>`).join("")
        : emptyState(t("empty_services"));
    }

    const why = $("[data-why-list]");
    if (why) why.innerHTML = siteList("whyChoose").map((w) => `<li><span class="why-check">${svg("check")}</span><span>${esc(w)}</span></li>`).join("");
    const quote = $("[data-why-quote]");
    if (quote) quote.textContent = siteVal("whyQuote");

    const lead = $("[data-about-lead]");
    if (lead) lead.textContent = siteVal("shortBio");
    const body = $("[data-about-body]");
    if (body) {
      const paras = String(siteVal("longBio") || "").split(/\n{2,}/).slice(0, 1);
      body.innerHTML = paras.map((p) => `<p>${esc(p)}</p>`).join("");
    }

    const stats = $("[data-home-stats]");
    if (stats) {
      const rows = (site.homeStats || [])
        .map((s) => ({ value: s.value, label: isEN() ? s.labelEn || s.label : s.label, suffix: s.suffix || "" }))
        .filter((s) => has(String(s.value)));
      if (rows.length) {
        stats.hidden = false;
        stats.innerHTML = rows.map((s) => `<div class="about-stat"><span class="ic">${svg(s.key === "clients" ? "users" : s.key === "satisfaction" ? "heart" : "cert")}</span><b>${esc(digits(s.value))}${esc(s.suffix)}</b><span>${esc(s.label)}</span></div>`).join("");
      } else stats.hidden = true;
    }

    const clients = $("[data-clients]");
    if (clients) {
      const list = published(data.clients || (site && site.clients) || []).sort(byOrder);
      const glyphs = ["heart", "layers", "compass", "target", "leaf"];
      clients.innerHTML = list.length
        ? list.map((c, i) => `<span class="client-logo">${svg(glyphs[i % glyphs.length])}${esc(isEN() ? c.name : c.nameAr || c.name)}</span>`).join("") +
          `<span class="client-logo client-logo--more">${esc(t("clients_more"))}</span>`
        : "";
      const band = clients.closest(".section--clients");
      if (!list.length && band) band.remove();
    }

    const testiSection = $("[data-home-testimonials]");
    const testimonials = published(data.testimonials || []);
    if (testiSection) {
      const host = $("[data-testimonials]", testiSection);
      if (testimonials.length && host) {
        testiSection.hidden = false;
        host.innerHTML = testimonials.slice(0, 3).map((x) => `<article class="testimonial-card">
          ${has(x.photo) ? `<span class="avatar"><img src="${esc(x.photo)}" alt="${esc(x.name)}" loading="lazy"></span>` : `<span class="avatar">${svg("users")}</span>`}
          <div>
            <span class="qmark">“</span>
            <blockquote>${esc(pick(x, "text"))}</blockquote>
            <cite>${esc(x.name)}<span>${esc([pick(x, "position"), x.company].filter(has).join(" — "))}</span></cite>
          </div>
        </article>`).join("");
      } else testiSection.remove();
    }
  }

  /* ---------------- list renderers ---------------- */
  function renderServices(grid, items) {
    if (!grid) return;
    const limit = Number(grid.dataset.limit || 0);
    const list = limit ? items.slice(0, limit) : items;
    if (!list.length) { grid.innerHTML = emptyState(t("empty_services")); return; }
    grid.innerHTML = list.map((s, i) => `<article class="card service-card">
        <span class="service-no">${esc(digits(String(i + 1).padStart(2, "0")))}</span>
        <div class="card-icon">${svg(s.icon || "users")}</div>
        <h3>${esc(pick(s, "title"))}</h3>
        <p>${esc(pick(s, "short"))}</p>
        <div class="card-foot"><span class="tag">${esc(pick(s, "category") || t("sd_service"))}</span><span class="text-link link-arrow">${esc(t("details"))}</span></div>
        <a class="stretched" href="/services/${encodeURIComponent(s.slug)}" aria-label="${esc(pick(s, "title"))}">${esc(pick(s, "title"))}</a>
      </article>`).join("");
  }

  function renderBooks(grid, items) {
    if (!grid) return;
    const limit = Number(grid.dataset.limit || 0);
    const list = limit ? items.slice(0, limit) : items;
    if (!list.length) { grid.innerHTML = emptyState(t("empty_books")); return; }
    grid.innerHTML = list.map((b) => `<article class="card book-card">
        <div class="book-cover">${has(b.cover) ? `<img src="${esc(b.cover)}" alt="${esc(pick(b, "title"))}" loading="lazy">` : '<span class="cover-mono">HE</span>'}</div>
        <div>
          <h3>${esc(pick(b, "title"))}</h3>
          ${has(pick(b, "subtitle")) ? `<p class="book-sub">${esc(pick(b, "subtitle"))}</p>` : ""}
          <p>${esc(pick(b, "description"))}</p>
          <div class="book-meta">
            ${has(b.pages) ? `<span class="chip">${esc(digits(b.pages))} ${esc(t("bk_pages"))}</span>` : ""}
            ${has(b.year) ? `<span class="chip">${esc(digits(b.year))}</span>` : ""}
            <span class="chip ${b.status === "published" ? "chip--gold" : ""}">${esc(b.status === "draft" ? t("bk_draft") : t("bk_published"))}</span>
          </div>
          ${has(b.buyUrl) || has(b.readUrl)
            ? `<p style="margin:.8rem 0 0">${has(b.buyUrl) ? `<a class="text-link" href="${esc(b.buyUrl)}" target="_blank" rel="noopener">${esc(t("bk_buy"))}</a>` : ""} ${has(b.readUrl) ? `<a class="text-link" href="${esc(b.readUrl)}" target="_blank" rel="noopener">${esc(t("bk_read"))}</a>` : ""}</p>`
            : ""}
        </div>
      </article>`).join("");
  }

  function renderCerts(grid, items) {
    if (!grid) return;
    const limit = Number(grid.dataset.limit || 0);
    const list = limit ? items.slice(0, limit) : items;
    if (!list.length) { grid.innerHTML = emptyState(t("empty_certs")); return; }
    grid.innerHTML = list.map((c) => `<article class="cert-card">
        <div class="cert-thumb">${has(c.image)
          ? `<img src="${esc(c.image)}" alt="${esc(pick(c, "title"))}" loading="lazy">`
          : `<div class="cert-placeholder">${svg("cert")}<span>${esc(t("cert_ph"))}</span></div>`}</div>
        <div class="cert-body">
          <h3>${esc(pick(c, "title"))}</h3>
          <p>${esc(pick(c, "issuer") || "")}${has(c.date) ? " — " + esc(fmtDate(c.date)) : ""}</p>
        </div>
      </article>`).join("");
  }

  function renderProjects(grid, items) {
    if (!grid) return;
    const limit = Number(grid.dataset.limit || 0);
    const list = limit ? items.slice(0, limit) : items;
    if (!list.length) { grid.innerHTML = emptyState(t("empty_projects")); return; }
    grid.innerHTML = list.map((p) => `<article class="card case-card">
        ${has(p.image) ? `<img class="case-image" src="${esc(p.image)}" alt="${esc(pick(p, "name"))}" loading="lazy">` : ""}
        <div class="case-meta">
          ${has(pick(p, "category")) ? `<span class="chip chip--gold">${esc(pick(p, "category"))}</span>` : ""}
          ${has(p.client) ? `<span class="chip">${esc(p.client)}</span>` : ""}
        </div>
        <h3>${esc(pick(p, "name"))}</h3>
        <p>${esc(pick(p, "challenge") || pick(p, "description"))}</p>
        <div class="card-foot"><span class="text-link link-arrow">${esc(t("pr_case"))}</span></div>
        <a class="stretched" href="/projects/${encodeURIComponent(p.slug)}" aria-label="${esc(pick(p, "name"))}">${esc(pick(p, "name"))}</a>
      </article>`).join("");
  }

  function renderArticles(grid, items) {
    if (!grid) return;
    const limit = Number(grid.dataset.limit || 0);
    const list = limit ? items.slice(0, limit) : items;
    if (!list.length) { grid.innerHTML = emptyState(t("empty_articles")); return; }
    grid.innerHTML = list.map((a) => `<article class="article-card">
        ${has(a.image) ? `<img class="article-image" src="${esc(a.image)}" alt="${esc(pick(a, "title"))}" loading="lazy">` : ""}
        <div class="article-body">
          ${has(pick(a, "category")) ? `<span class="chip chip--gold" style="align-self:flex-start">${esc(pick(a, "category"))}</span>` : ""}
          <h3>${esc(pick(a, "title"))}</h3>
          <p>${esc(pick(a, "excerpt") || String(pick(a, "content") || "").slice(0, 140))}</p>
          <div class="article-meta"><span>${esc(fmtDate(a.date))}</span><span>${esc(pick(a, "author") || siteVal("name"))}</span></div>
          <a class="stretched" href="/articles/${encodeURIComponent(a.slug)}" aria-label="${esc(pick(a, "title"))}">${esc(pick(a, "title"))}</a>
        </div>
      </article>`).join("");
  }

  /* ---------------- filters ---------------- */
  function setupFilterBar(bar, input, items, onFilter, labelAll) {
    if (!bar) return;
    const cats = Array.from(new Set(items.map((i) => pick(i, "category")).filter(has)));
    bar.innerHTML = [`<button type="button" class="filter-btn is-active" data-cat="">${esc(labelAll)}</button>`]
      .concat(cats.map((c) => `<button type="button" class="filter-btn" data-cat="${esc(c)}">${esc(c)}</button>`))
      .join("");
    let cat = "";
    let q = "";
    const apply = () => {
      const filtered = items.filter((i) =>
        (!cat || pick(i, "category") === cat) &&
        (!q || JSON.stringify(i).toLowerCase().includes(q.toLowerCase())));
      onFilter(filtered);
    };
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      cat = btn.dataset.cat || "";
      $$(".filter-btn", bar).forEach((b) => b.classList.toggle("is-active", b === btn));
      apply();
    });
    if (input) input.addEventListener("input", () => { q = input.value.trim(); apply(); });
  }

  /* ---------------- detail pages ---------------- */
  const slugFromPath = () => {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length >= 2 && ["services", "projects", "articles"].includes(parts[0])) return decodeURIComponent(parts[1]);
    return new URLSearchParams(location.search).get("slug") || "";
  };

  function setMeta({ title, description, url, image, type = "article" }) {
    if (title) document.title = title;
    const set = (sel, attr, value) => { const el = $(sel); if (el && value) el.setAttribute(attr, value); };
    set('meta[name="description"]', "content", description);
    set('link[rel="canonical"]', "href", url);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[property="og:url"]', "content", url);
    set('meta[property="og:image"]', "content", image);
    set('meta[property="og:type"]', "content", type);
  }

  function injectJsonLd(obj, id) {
    const old = document.getElementById(id);
    if (old) old.remove();
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = id;
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }

  function renderServiceDetail(data) {
    const host = $("[data-service-detail]");
    if (!host) return;
    const slug = slugFromPath();
    const list = published(data.services);
    const s = list.find((x) => x.slug === slug) || list[0];
    if (!s) { host.innerHTML = emptyState(t("empty_services")); return; }
    const title = pick(s, "title");
    const h1 = $(".page-hero h1"); if (h1) h1.textContent = title;
    const lead = $(".page-hero p:not(.eyebrow)"); if (lead) lead.textContent = pick(s, "short") || "";
    const crumb = $(".breadcrumbs li:last-child"); if (crumb) crumb.textContent = title;
    setMeta({ title: `${title} | ${siteVal("name")}`, description: pick(s, "short") || pick(s, "full"), url: `${location.origin}/services/${s.slug}`, image: data.site.coverImage });
    injectJsonLd({ "@context": "https://schema.org", "@type": "Service", name: title, description: pick(s, "short") || pick(s, "full"), serviceType: pick(s, "category"), provider: { "@type": "Person", name: data.site.nameEn, url: location.origin } }, "ld-service");

    const deliverables = Array.isArray(pick(s, "deliverables")) ? pick(s, "deliverables") : [];
    const faq = Array.isArray(pick(s, "faq")) ? pick(s, "faq") : [];
    host.innerHTML = `
      <p class="eyebrow">${esc(pick(s, "category") || t("sd_service"))}</p>
      <h2 style="margin-top:0">${esc(title)}</h2>
      <p class="lead">${esc(pick(s, "full") || pick(s, "short"))}</p>
      ${has(pick(s, "problem")) ? `<h3>${esc(t("sd_problem"))}</h3><p>${esc(pick(s, "problem"))}</p>` : ""}
      ${has(pick(s, "solution")) ? `<h3>${esc(t("sd_approach"))}</h3><p>${esc(pick(s, "solution"))}</p>` : ""}
      ${deliverables.length ? `<h3>${esc(t("sd_deliverables"))}</h3><ul>${deliverables.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
      <h3>${esc(t("sd_steps"))}</h3>
      <ol>${[1, 2, 3, 4, 5, 6].map((n) => `<li>${esc(t("sd_step" + n))}</li>`).join("")}</ol>
      ${faq.length ? `<h3>${esc(t("sd_faq"))}</h3><div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>` : ""}
      <p style="margin-top:1.6rem"><a class="btn btn-primary" href="/consultation?service=${encodeURIComponent(title)}">${esc(t("sd_request"))}</a></p>`;

    const consult = $("[data-consult-link]");
    if (consult) consult.href = `/consultation?service=${encodeURIComponent(title)}`;
    const related = $("[data-related-services]");
    if (related) {
      const others = list.filter((x) => x.slug !== s.slug).sort(byOrder).slice(0, 4);
      related.innerHTML = others.map((o) => `<li>${svg("arrow")}<a href="/services/${encodeURIComponent(o.slug)}">${esc(pick(o, "title"))}</a></li>`).join("");
    }
  }

  function renderProjectDetail(data) {
    const host = $("[data-project-detail]");
    if (!host) return;
    const p = published(data.projects).find((x) => x.slug === slugFromPath());
    if (!p) { host.innerHTML = emptyState(t("empty_projects")); return; }
    const name = pick(p, "name");
    const h1 = $(".page-hero h1"); if (h1) h1.textContent = name;
    setMeta({ title: `${name} | ${siteVal("name")}`, description: pick(p, "challenge") || pick(p, "description"), url: `${location.origin}/projects/${p.slug}`, image: p.image || data.site.coverImage });
    const results = Array.isArray(pick(p, "results")) ? pick(p, "results") : [];
    host.innerHTML = `
      ${has(pick(p, "category")) ? `<p class="eyebrow">${esc(pick(p, "category"))}</p>` : ""}
      <h2 style="margin-top:0">${esc(name)}</h2>
      ${["challenge", "analysis", "solution", "implementation"]
        .filter((k) => has(pick(p, k)))
        .map((k) => `<h3>${esc(t("pr_" + k))}</h3><p>${esc(pick(p, k))}</p>`)
        .join("")}
      ${results.length ? `<h3>${esc(t("pr_results"))}</h3><ul>${results.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}`;
    const meta = $("[data-project-meta]");
    if (meta) {
      const rows = [
        [t("pr_client"), p.client],
        [t("pr_cat"), pick(p, "category")],
        [t("pr_services"), Array.isArray(p.services) ? p.services.join(isEN() ? ", " : "، ") : p.services],
      ].filter(([, v]) => has(v));
      meta.innerHTML = rows.map(([k, v]) => `<li>${svg("check")}<span><b>${esc(k)}:</b> ${esc(v)}</span></li>`).join("") || `<li>${svg("check")}<span>${esc(t("empty_hint"))}</span></li>`;
    }
  }

  function renderArticleDetail(data) {
    const host = $("[data-article-detail]");
    if (!host) return;
    const list = published(data.articles);
    const a = list.find((x) => x.slug === slugFromPath()) || list[0];
    if (!a) { host.innerHTML = emptyState(t("empty_articles")); return; }
    const title = pick(a, "title");
    const h1 = $(".page-hero h1"); if (h1) h1.textContent = title;
    setMeta({ title: `${pick(a, "seoTitle") || title} | ${siteVal("name")}`, description: pick(a, "metaDescription") || pick(a, "excerpt"), url: `${location.origin}/articles/${a.slug}`, image: a.image || data.site.coverImage });
    injectJsonLd({ "@context": "https://schema.org", "@type": "Article", headline: title, description: pick(a, "excerpt") || "", datePublished: a.date || "", author: { "@type": "Person", name: pick(a, "author") || data.site.nameEn }, image: a.image || "" }, "ld-article");
    const paragraphs = String(pick(a, "content") || "").split(/\n{2,}/).map((p) => `<p>${esc(p)}</p>`).join("");
    host.innerHTML = `
      ${has(pick(a, "category")) ? `<p class="eyebrow">${esc(pick(a, "category"))}</p>` : ""}
      <h2 style="margin-top:0">${esc(title)}</h2>
      <div class="article-meta" style="border:0;padding:0;margin-bottom:1.4rem"><span>${esc(fmtDate(a.date, { year: "numeric", month: "long", day: "numeric" }))}</span><span>${esc(pick(a, "author") || siteVal("name"))}</span></div>
      ${has(a.image) ? `<img src="${esc(a.image)}" alt="${esc(title)}" style="border-radius:16px;margin-bottom:1.4rem">` : ""}
      ${paragraphs || `<p>${esc(pick(a, "excerpt") || "")}</p>`}`;
    const shareUrl = location.href;
    $$("[data-share]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const kind = el.dataset.share;
        if (kind === "linkedin") window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, "_blank", "noopener");
        else if (kind === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(title + " " + shareUrl)}`, "_blank", "noopener");
        else if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => toast(t("art_copied"), "success"));
      });
    });
    const related = $("[data-related-articles]");
    if (related) {
      const others = list.filter((x) => x.slug !== a.slug).slice(0, 4);
      related.innerHTML = others.length
        ? others.map((o) => `<li>${svg("arrow")}<a href="/articles/${encodeURIComponent(o.slug)}">${esc(pick(o, "title"))}</a></li>`).join("")
        : `<li><span class="muted">${esc(t("art_no_related"))}</span></li>`;
    }
  }

  /* ---------------- about page ---------------- */
  function renderAboutPage(data) {
    const host = $("[data-about-page]");
    if (!host) return;
    const site = data.site;
    host.innerHTML = `
      <p class="eyebrow">${esc(t("about_brief"))}</p>
      <h2 style="margin-top:0">${esc(siteVal("name"))}</h2>
      <p class="lead">${esc(siteVal("shortBio"))}</p>
      ${String(siteVal("longBio") || "").split(/\n{2,}/).map((p) => `<p>${esc(p)}</p>`).join("")}
      <h3>${esc(t("about_areas"))}</h3>
      <p>${esc(siteVal("positioning"))}</p>`;
    const facts = $("[data-about-facts]");
    if (facts) {
      facts.innerHTML = [
        [t("fact_title"), siteVal("title")],
        [t("fact_start"), site.careerStart ? digits(String(site.careerStart)) : ""],
        [t("fact_loc"), siteVal("address")],
        [t("fact_langs"), siteList("languages").join(" · ")],
      ].filter(([, v]) => has(v)).map(([k, v]) => `<li>${svg("check")}<span><b>${esc(k)}:</b> ${esc(v)}</span></li>`).join("");
    }
    const exp = $("[data-experience]");
    if (exp) {
      const items = siteList("experience");
      exp.innerHTML = items.length ? items.map((e) => `<article class="card" style="margin-bottom:1rem">
          <div class="case-meta"><span class="chip chip--gold">${esc(digits(e.from || ""))}${has(e.to) ? " — " + esc(digits(e.to)) : ""}</span></div>
          <h3 style="font-size:1.05rem">${esc(e.title)}</h3>
          <p class="muted" style="font-size:.86rem;margin-bottom:.6rem">${esc(e.org || "")}</p>
          ${Array.isArray(e.points) && e.points.length ? `<ul style="margin:0;padding-inline-start:1.1em">${e.points.map((p) => `<li style="font-size:.9rem;color:var(--muted)">${esc(p)}</li>`).join("")}</ul>` : ""}
        </article>`).join("") : emptyState(t("empty_hint"));
    }
    const edu = $("[data-education]");
    if (edu) {
      edu.innerHTML = siteList("education").map((e) => `<div class="card" style="padding:1rem">
          <h3 style="font-size:.98rem;margin-bottom:.2rem">${esc(e.title)}</h3>
          <p style="font-size:.84rem">${esc(e.org || "")}${has(e.from) ? " · " + esc(digits(e.from)) + (has(e.to) ? "–" + esc(digits(e.to)) : "") : ""}</p>
        </div>`).join("");
    }
    const comp = $("[data-competencies]");
    if (comp) comp.innerHTML = siteList("competencies").map((c) => `<li class="chip">${esc(c)}</li>`).join("");
    const langs = $("[data-languages]");
    if (langs) langs.innerHTML = siteList("languages").map((l) => `<li>${svg("check")}<span>${esc(l)}</span></li>`).join("");
  }

  /* ---------------- page routers ---------------- */
  const METHOD_KEYS = [1, 2, 3, 4, 5, 6];
  function renderMethod() {
    const host = $("[data-method]");
    if (!host) return;
    host.innerHTML = METHOD_KEYS.map((n) => `<article class="method-step"><div class="bar"></div><h4>${esc(t("m" + n + "_t"))}</h4><p>${esc(t("m" + n + "_d"))}</p></article>`).join("");
  }

  function renderServicesPage(data) {
    const grid = $("[data-services-grid]");
    if (!grid) return;
    const items = published(data.services).sort(byOrder);
    renderServices(grid, items);
    setupFilterBar($("[data-service-filters]"), $("#serviceSearch"), items, (list) => renderServices(grid, list), t("svc_all"));
    renderMethod();
  }

  function renderProjectsPage(data) {
    const grid = $("[data-projects-grid]");
    if (!grid) return;
    const items = published(data.projects).sort(byOrder);
    renderProjects(grid, items);
    setupFilterBar($("[data-project-filters]"), $("#projectSearch"), items, (list) => renderProjects(grid, list), t("pr_all"));
  }

  function renderCertsPage(data) {
    const grid = $("[data-certs-grid]");
    if (!grid) return;
    const items = published(data.certificates).sort(byOrder);
    const withImages = items.filter((c) => has(c.image));
    renderCerts(grid, withImages.length ? withImages : items);
    const note = document.getElementById("certGalleryNote");
    if (note) note.hidden = withImages.length === items.length;
    const list = $("[data-credentials-list]");
    if (list) {
      list.innerHTML = items.map((c) => `<li>${svg("check")}<span>${esc(pick(c, "title"))}${has(pick(c, "issuer")) ? " — " + esc(pick(c, "issuer")) : ""}${has(c.number) ? ` <span class="muted" style="font-size:.78rem">(${esc(c.number)})</span>` : ""}</span></li>`).join("");
    }
    setupFilterBar($("[data-cert-filters]"), $("#certSearch"), items, (l) => renderCerts(grid, l), t("cert_all"));
  }

  function renderArticlesPage(data) {
    const grid = $("[data-articles-grid]");
    if (!grid) return;
    const items = published(data.articles).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const perPage = 9;
    let page = 1;
    let current = items;
    const pager = document.createElement("nav");
    pager.className = "pagination";
    pager.setAttribute("aria-label", "pagination");
    grid.after(pager);

    const paint = () => {
      const pages = Math.max(1, Math.ceil(current.length / perPage));
      page = Math.min(Math.max(1, page), pages);
      const slice = current.slice((page - 1) * perPage, page * perPage);
      renderArticles(grid, slice);
      pager.hidden = pages <= 1;
      pager.innerHTML = pages <= 1 ? "" :
        `<button type="button" class="page-btn" data-page="${page - 1}" ${page === 1 ? "disabled" : ""} aria-label="previous">‹</button>` +
        Array.from({ length: pages }, (_, i) => i + 1)
          .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
          .map((n, i, arr) => `${i && n - arr[i - 1] > 1 ? '<span class="page-gap">…</span>' : ""}<button type="button" class="page-btn ${n === page ? "is-active" : ""}" data-page="${n}">${esc(digits(String(n)))}</button>`)
          .join("") +
        `<button type="button" class="page-btn" data-page="${page + 1}" ${page === pages ? "disabled" : ""} aria-label="next">›</button>`;
    };
    pager.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      page = Number(btn.dataset.page) || 1;
      paint();
      const top = grid.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: "smooth" });
    });
    renderArticles(grid, items.slice(0, perPage));
    pager.hidden = items.length <= perPage;
    setupFilterBar($("[data-article-filters]"), $("#articleSearch"), items, (list) => { current = list; page = 1; paint(); }, t("art_all"));
    paint();
  }

  function renderBooksPage(data) {
    renderBooks($("[data-books-grid]"), published(data.books).sort(byOrder));
  }

  function renderLegal(data) {
    const host = $("[data-legal]");
    if (!host) return;
    const isPrivacy = document.body.dataset.page === "privacy";
    const key = (isPrivacy ? "privacy" : "terms") + (isEN() ? "En" : "Ar");
    const rows = (data.site.legal && data.site.legal[key]) || [];
    if (!rows.length) { host.innerHTML = `<p>${esc(t("empty_item"))}</p>`; return; }
    host.innerHTML = `<p>${esc(t("updated"))} <span data-today>${esc(digits(new Date().getFullYear()))}</span></p>` +
      rows.map((r) => `<h2>${esc(r.h)}</h2><p>${esc(r.p)}</p>`).join("");
  }

  /* ---------------- contact / forms ---------------- */
  function renderContactBits(data) {
    const site = data.site;
    const cards = $("[data-contact-cards]");
    if (cards) {
      cards.innerHTML = `
        <a class="contact-card" data-contact="whatsapp" href="${waLink(site)}" target="_blank" rel="noopener">
          <span class="ci"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.5c-1.7 0-3.3-.5-4.7-1.3L3 21.5l1.4-4.1A9.4 9.4 0 0 1 2.5 12C2.5 6.8 6.8 2.5 12 2.5S21.5 6.8 21.5 12 17.2 21.5 12 21.5z"/></svg></span>
          <span><b>${esc(t("wa"))}</b><span dir="ltr">${esc(site.phone)}</span></span>
        </a>
        <a class="contact-card" href="mailto:${esc(site.email)}">
          <span class="ci">${svg("mail")}</span><span><b>${esc(t("ct_email"))}</b><span dir="ltr">${esc(site.email)}</span></span>
        </a>
        <a class="contact-card" href="tel:+20${esc(String(site.phone).replace(/^0/, ""))}">
          <span class="ci">${svg("phone")}</span><span><b>${esc(t("ct_phone"))}</b><span dir="ltr">${esc(site.phone)}</span></span>
        </a>
        ${has(siteVal("address")) ? `<div class="contact-card"><span class="ci">${svg("compass")}</span><span><b>${esc(t("ct_loc"))}</b><span>${esc(siteVal("address"))}</span></span></div>` : ""}`;
    }
    $$("[data-service-options]").forEach((sel) => {
      const first = sel.querySelector("option");
      const opts = published(data.services).sort(byOrder).map((s) => `<option value="${esc(pick(s, "title"))}">${esc(pick(s, "title"))}</option>`).join("");
      if (first) first.textContent = t("f_service_pick");
      sel.querySelectorAll("option:not(:first-child)").forEach((o) => o.remove());
      sel.insertAdjacentHTML("beforeend", opts);
      const preset = new URLSearchParams(location.search).get("service");
      if (preset) sel.value = preset;
    });
    const steps = $("[data-next-steps]");
    if (steps) steps.innerHTML = [1, 2, 3, 4].map((n) => `<li>${svg("check")}<span>${esc(t("cq_a" + n))}</span></li>`).join("");
  }

  function validate(form) {
    let ok = true;
    const mark = (field, bad) => {
      const wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("has-error", bad);
      field.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) ok = false;
    };
    $$("input,textarea,select", form).forEach((f) => {
      if (!f.name || f.name === "website") return;
      if (f.required && !f.value.trim()) mark(f, true);
      else if (f.type === "email" && f.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value)) mark(f, true);
      else if (f.name === "phone" && f.value && !/^[0-9+\s()-]{8,20}$/.test(f.value)) mark(f, true);
      else mark(f, false);
    });
    return ok;
  }

  function setupForms(data) {
    $$("form[data-lead-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const status = $("[data-form-status]", form);
        const btn = $("button[type=submit]", form);
        if (!validate(form)) {
          if (status) { status.hidden = false; status.className = "notice error"; status.textContent = t("err_required"); }
          const firstBad = $(".has-error input,.has-error textarea,.has-error select", form);
          if (firstBad) firstBad.focus();
          return;
        }
        const payload = Object.fromEntries(new FormData(form).entries());
        payload.type = form.dataset.formType || "contact";
        payload.lang = state.lang;
        btn.classList.add("is-loading");
        btn.disabled = true;
        try {
          const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          if (!res.ok) throw new Error("request failed");
          const json = await res.json().catch(() => ({}));
          if (status) {
            status.hidden = false;
            status.className = "notice success";
            status.textContent = json.message || t("sent_body");
          }
          toast(t("sent_msg"), "success", t("sent_title"));
          form.reset();
        } catch (err) {
          if (status) {
            status.hidden = false;
            status.className = "notice info";
            status.innerHTML = `${esc(t("send_fail"))} <a data-contact="whatsapp" href="${waLink(data.site)}" target="_blank" rel="noopener">${esc(t("wa"))}</a> ${esc(t("send_fail_or"))} <a href="mailto:${esc(data.site.email)}">${esc(data.site.email)}</a>.`;
          }
        } finally {
          btn.classList.remove("is-loading");
          btn.disabled = false;
        }
      });
    });
  }

  /* ---------------- chrome ---------------- */
  function setupChrome() {
    const toggle = $("#menuToggle");
    const header = $("#siteHeader");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = document.body.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      $$("#mainNav a").forEach((a) => a.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }));
    }
    const onScroll = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
      const top = $("#toTop");
      if (top) top.classList.toggle("is-visible", window.scrollY > 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const top = $("#toTop");
    if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    $$("[data-lang-btn]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.langBtn === state.lang) return;
      setLang(b.dataset.langBtn);
    }));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js-reveal");
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      $$(".reveal").forEach((el) => io.observe(el));
    } else {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
    }

    if (!reduce && window.matchMedia("(pointer:fine)").matches) {
      $$(".card,.cert-card,.article-card,.svc-card,.blocks-art,.why-art").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 2.4).toFixed(2)}deg) rotateY(${(x * 2.4).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener("pointerleave", () => { card.style.transform = ""; });
      });
    }
  }

  /* ---------------- router ---------------- */
  function renderPage(data) {
    renderShell(data);
    const page = document.body.dataset.page;
    if (page === "index") renderHome(data);
    if (page === "about") renderAboutPage(data);
    if (page === "services") renderServicesPage(data);
    if (page === "service") renderServiceDetail(data);
    if (page === "projects") renderProjectsPage(data);
    if (page === "project") renderProjectDetail(data);
    if (page === "books") renderBooksPage(data);
    if (page === "certificates") renderCertsPage(data);
    if (page === "articles") renderArticlesPage(data);
    if (page === "article") renderArticleDetail(data);
    if (page === "privacy" || page === "terms") renderLegal(data);
    if (page === "contact" || page === "consultation") renderContactBits(data);
    $$("[data-today]").forEach((e) => (e.textContent = digits(new Date().getFullYear())));
  }

  async function boot() {
    state.lang = detectLang();
    setupChrome();
    applyLang();
    const data = await loadContent();
    if (!data) {
      $$(".skeleton").forEach((s) => s.replaceWith(document.createRange().createContextualFragment(emptyState(t("empty_item")))));
      return;
    }
    state.data = data;
    applyLang();
    renderPage(data);
    const page = document.body.dataset.page;
    if (page === "contact" || page === "consultation") setupForms(data);
    setTimeout(() => $$(".reveal:not(.is-visible)").forEach((el) => el.classList.add("is-visible")), 1400);
    document.dispatchEvent(new CustomEvent("site:ready", { detail: data }));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.HE = { toast, esc, svg, setLang };
})();
