/* ==========================================================================
   Admin dashboard — vanilla JS, no build step.
   Talks to /api/admin/* on the Node server.
   ========================================================================== */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let db = null;
  let current = "dashboard";
  let editing = { collection: null, item: null };

  /* ---------------- infra ---------------- */
  let csrf = "";

  async function api(path, options = {}) {
    const opts = { credentials: "same-origin", ...options };
    opts.headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      ...(options.headers || {}),
    };
    opts.body = options.body ? JSON.stringify(options.body) : undefined;
    const res = await fetch(path, opts);
    if (res.status === 401) { showLogin(); throw new Error("unauthorized"); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "تعذر تنفيذ الطلب");
    return data;
  }

  function toast(message, type = "success", title = "") {
    const stack = $("#toastStack");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `${title ? `<b>${esc(title)}</b>` : ""}<span>${esc(message)}</span>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }
  function saveState(text) {
    const el = $("#saveState");
    el.textContent = text;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("is-on"), 2400);
  }

  function confirmDialog(text) {
    return new Promise((resolve) => {
      const modal = $("#confirmModal");
      $("#confirmText").textContent = text;
      modal.hidden = false;
      const done = (val) => { modal.hidden = true; $("#confirmYes").onclick = null; $("#confirmNo").onclick = null; resolve(val); };
      $("#confirmYes").onclick = () => done(true);
      $("#confirmNo").onclick = () => done(false);
      modal.onclick = (e) => { if (e.target === modal) done(false); };
    });
  }

  /* ---------------- auth ---------------- */
  function showLogin() {
    $("#appView").hidden = true;
    $("#loginView").hidden = false;
    $("#password").focus();
  }
  function showApp() {
    $("#loginView").hidden = true;
    $("#appView").hidden = false;
  }

  async function boot() {
    try {
      const session = await api("/api/admin/session");
      if (!session || !session.ok) return showLogin();
      csrf = session.csrfToken || "";
      await refresh();
      showApp();
      render("dashboard");
    } catch (e) {
      showLogin();
    }
  }

  async function refresh() {
    db = await api("/api/admin/content");
    const openLeads = (db.leads || []).filter((l) => (l.status || "new") === "new").length;
    const badge = $("#leadsBadge");
    badge.hidden = openLeads === 0;
    badge.textContent = openLeads;
  }

  /* ---------------- schemas ---------------- */
  const ICON_OPTIONS = ["users", "search", "target", "layers", "gear", "doc", "scale", "graduation", "sparkles", "chart", "compass", "shield", "book", "cert"];
  const STATUS_OPTIONS = [
    ["published", "منشور"],
    ["draft", "مسودة"],
    ["archived", "مؤرشف"],
  ];

  const SCHEMAS = {
    services: {
      title: "الخدمات", singular: "خدمة", sub: "إدارة مجالات الخدمة ومحتواها وترتيب ظهورها",
      fields: [
        { key: "title", label: "اسم الخدمة", type: "text", required: true, full: true },
        { key: "slug", label: "الرابط المختصر (slug)", type: "text", i18n: false, hint: "مثال: hr-management — يُستخدم في عنوان الصفحة" },
        { key: "category", label: "التصنيف", type: "text", hint: "يُستخدم في الفلاتر" },
        { key: "icon", label: "الأيقونة", type: "select", options: ICON_OPTIONS.map((i) => [i, i]) },
        { key: "short", label: "وصف قصير (يظهر في الكروت)", type: "textarea" },
        { key: "full", label: "الوصف الكامل", type: "textarea", tall: true },
        { key: "problem", label: "المشكلة التي تُحل", type: "textarea" },
        { key: "solution", label: "المقاربة / الحل", type: "textarea" },
        { key: "deliverables", label: "المخرجات", type: "lines", hint: "مخرج واحد في كل سطر" },
        { key: "faq", label: "أسئلة متكررة", type: "faq" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "title", label: "الخدمة", primary: true },
        { key: "category", label: "التصنيف" },
        { key: "status", label: "الحالة", type: "status" },
        { key: "order", label: "الترتيب" },
      ],
    },
    projects: {
      title: "المشروعات", singular: "مشروع", sub: "دراسات الحالة: التحدي والتحليل والحل والنتائج",
      fields: [
        { key: "name", label: "اسم المشروع", type: "text", required: true, full: true },
        { key: "slug", label: "الرابط المختصر", type: "text", i18n: false },
        { key: "client", label: "الجهة / العميل", type: "text", hint: "اتركه فارغًا إن لم تُرد ذكر الجهة" },
        { key: "category", label: "التصنيف", type: "text" },
        { key: "challenge", label: "التحدي", type: "textarea" },
        { key: "analysis", label: "التحليل", type: "textarea" },
        { key: "solution", label: "الحل", type: "textarea" },
        { key: "implementation", label: "التنفيذ", type: "textarea" },
        { key: "results", label: "النتائج", type: "lines", hint: "نتيجة واحدة في كل سطر — لا تُضف نتائج غير موثقة" },
        { key: "services", label: "الخدمات المرتبطة", type: "lines" },
        { key: "image", label: "صورة المشروع", type: "image" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "name", label: "المشروع", primary: true },
        { key: "client", label: "الجهة" },
        { key: "status", label: "الحالة", type: "status" },
        { key: "order", label: "الترتيب" },
      ],
    },
    books: {
      title: "الكتب", singular: "كتاب", sub: "المؤلفات والمشروعات الفكرية",
      fields: [
        { key: "title", label: "العنوان", type: "text", required: true, full: true },
        { key: "subtitle", label: "العنوان الفرعي", type: "text", full: true },
        { key: "description", label: "الوصف", type: "textarea" },
        { key: "cover", label: "صورة الغلاف", type: "image" },
        { key: "year", label: "سنة الإصدار", type: "text" },
        { key: "pages", label: "عدد الصفحات", type: "text" },
        { key: "buyUrl", label: "رابط الشراء", type: "text" },
        { key: "readUrl", label: "رابط القراءة", type: "text" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "title", label: "الكتاب", primary: true },
        { key: "year", label: "السنة" },
        { key: "status", label: "الحالة", type: "status" },
        { key: "order", label: "الترتيب" },
      ],
    },
    certificates: {
      title: "الشهادات", singular: "شهادة", sub: "الشهادات والاعتمادات المهنية",
      fields: [
        { key: "title", label: "اسم الشهادة", type: "text", required: true, full: true },
        { key: "issuer", label: "جهة الإصدار", type: "text" },
        { key: "date", label: "التاريخ", type: "text", hint: "مثال: 2026-05-20 أو 2026-07" },
        { key: "number", label: "رقم الشهادة", type: "text" },
        { key: "image", label: "صورة الشهادة", type: "image" },
        { key: "verifyUrl", label: "رابط التحقق", type: "text" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "title", label: "الشهادة", primary: true },
        { key: "issuer", label: "الجهة" },
        { key: "date", label: "التاريخ" },
        { key: "status", label: "الحالة", type: "status" },
      ],
    },
    articles: {
      title: "المقالات", singular: "مقال", sub: "المعرفة والمقالات التطبيقية",
      fields: [
        { key: "title", label: "عنوان المقال", type: "text", required: true, full: true },
        { key: "slug", label: "الرابط المختصر", type: "text", i18n: false },
        { key: "category", label: "التصنيف", type: "text", hint: "HR / قانون / AI / قيادة ..." },
        { key: "excerpt", label: "مقدمة قصيرة", type: "textarea" },
        { key: "content", label: "المحتوى", type: "textarea", tall: true, hint: "اترك سطرًا فارغًا بين الفقرات" },
        { key: "image", label: "الصورة البارزة", type: "image" },
        { key: "date", label: "تاريخ النشر", type: "date" },
        { key: "author", label: "الكاتب", type: "text" },
        { key: "seoTitle", label: "عنوان SEO", type: "text" },
        { key: "metaDescription", label: "وصف SEO", type: "textarea" },
        { key: "keywords", label: "الكلمات المفتاحية", type: "text" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "title", label: "المقال", primary: true },
        { key: "category", label: "التصنيف" },
        { key: "date", label: "التاريخ" },
        { key: "status", label: "الحالة", type: "status" },
      ],
    },
    clients: {
      title: "العملاء", singular: "عميل", sub: "شعارات الجهات التي تظهر في شريط «عملاؤنا»",
      fields: [
        { key: "name", label: "الاسم (إنجليزي / كما يظهر بالإنجليزية)", type: "text", required: true },
        { key: "nameAr", label: "الاسم بالعربية", type: "text" },
        { key: "url", label: "رابط الجهة", type: "text" },
        { key: "order", label: "الترتيب", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "name", label: "العميل", primary: true },
        { key: "nameAr", label: "بالعربية" },
        { key: "status", label: "الحالة", type: "status" },
        { key: "order", label: "الترتيب" },
      ],
    },
    testimonials: {
      title: "آراء العملاء", singular: "رأي", sub: "لا تُضف آراء غير حقيقية — القسم يظهر فقط عند وجود رأي منشور",
      fields: [
        { key: "name", label: "الاسم", type: "text", required: true },
        { key: "position", label: "المسمى الوظيفي", type: "text" },
        { key: "company", label: "جهة العمل", type: "text" },
        { key: "text", label: "نص الرأي", type: "textarea", tall: true, full: true },
        { key: "photo", label: "الصورة", type: "image" },
        { key: "rating", label: "التقييم (1-5)", type: "number" },
        { key: "status", label: "الحالة", type: "status" },
      ],
      columns: [
        { key: "name", label: "الاسم", primary: true },
        { key: "company", label: "الجهة" },
        { key: "rating", label: "التقييم" },
        { key: "status", label: "الحالة", type: "status" },
      ],
    },
  };

  /* ---------------- field rendering ---------------- */
  const BI_TYPES = ["text", "textarea", "lines"];

  function fieldHtml(f, value, enValue, idPrefix = "") {
    const id = idPrefix + f.key;
    const v = value == null ? "" : value;
    const ev = enValue == null ? "" : enValue;
    const cls = `field ${f.full ? "full" : ""}`;
    if (f.type === "textarea" || f.type === "lines") {
      const val = f.type === "lines" && Array.isArray(v) ? v.join("\n") : v;
      const eval_ = f.type === "lines" && Array.isArray(ev) ? ev.join("\n") : ev;
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <div class="bi-grid">
          <div class="bi-cell"><span class="bi-tag">ع</span>
            <textarea id="${id}" data-key="${f.key}" data-type="${f.type}" class="${f.tall ? "tall" : ""}" dir="rtl">${esc(val)}</textarea></div>
          <div class="bi-cell"><span class="bi-tag bi-tag--en">EN</span>
            <textarea data-key="en.${f.key}" data-type="${f.type}" class="${f.tall ? "tall" : ""}" dir="ltr" placeholder="English">${esc(eval_)}</textarea></div>
        </div>
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
    }
    if (f.type === "faq") {
      const items = Array.isArray(v) ? v : [];
      const itemsEn = Array.isArray(ev) ? ev : [];
      return `<div class="${cls}"><label>${esc(f.label)}</label>
        <div class="bi-grid">
          <div class="bi-cell"><span class="bi-tag">ع</span>
            <div class="repeat-list" data-faq-list>${items.map((it) => faqRow(it)).join("")}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-add-faq>+ إضافة سؤال</button></div>
          <div class="bi-cell"><span class="bi-tag bi-tag--en">EN</span>
            <div class="repeat-list" data-faq-list-en>${itemsEn.map((it) => faqRow(it, "en")).join("")}</div>
            <button type="button" class="btn btn-ghost btn-sm" data-add-faq="en">+ Add question</button></div>
        </div></div>`;
    }
    if (f.type === "select") {
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <select id="${id}" data-key="${f.key}" data-type="select">
          ${f.options.map(([val, label]) => `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(label)}</option>`).join("")}
        </select></div>`;
    }
    if (f.type === "status") {
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <select id="${id}" data-key="${f.key}" data-type="text">
          ${STATUS_OPTIONS.map(([val, label]) => `<option value="${val}" ${(v || "published") === val ? "selected" : ""}>${label}</option>`).join("")}
        </select></div>`;
    }
    if (f.type === "image") {
      return `<div class="${cls}"><label>${esc(f.label)}</label>
        <div class="upload-row">
          <label class="btn btn-primary btn-sm upload-btn">⬆ رفع صورة من الجهاز
            <input type="file" accept="image/*" data-upload-for="${f.key}" hidden></label>
          <input id="${id}" data-key="${f.key}" data-type="text" value="${esc(v)}" placeholder="أو الصق رابط الصورة" dir="ltr">
        </div>
        <div class="upload-preview" data-preview-for="${f.key}">${v ? `<img src="${esc(v)}" alt="">` : `<span class="muted">لا صورة</span>`}</div>
        <span class="hint">الرفع من الجهاز هو الأساسي. الحد الأقصى 2.5 ميجابايت (jpg, png, webp, gif).</span></div>`;
    }
    if (f.type === "number" || f.type === "date") {
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <input id="${id}" data-key="${f.key}" data-type="${f.type}" type="${f.type}" value="${esc(v)}">
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
    }
    if (f.type === "text" && f.i18n === false) {
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <input id="${id}" data-key="${f.key}" data-type="text" value="${esc(v)}" dir="ltr" ${f.required ? "required" : ""}>
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
    }
    if (f.type === "text") {
      return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
        <div class="bi-grid">
          <div class="bi-cell"><span class="bi-tag">ع</span><input id="${id}" data-key="${f.key}" data-type="text" value="${esc(v)}" dir="rtl" ${f.required ? "required" : ""}></div>
          <div class="bi-cell"><span class="bi-tag bi-tag--en">EN</span><input data-key="en.${f.key}" data-type="text" value="${esc(ev)}" dir="ltr" placeholder="English"></div>
        </div>
        ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
    }
    return `<div class="${cls}"><label for="${id}">${esc(f.label)}</label>
      <input id="${id}" data-key="${f.key}" data-type="text" value="${esc(v)}">
      ${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ""}</div>`;
  }

  function faqRow(it = {}, lang = "ar") {
    const en = lang === "en";
    return `<div class="repeat-block" data-faq-row>
      <div class="repeat-head"><h4>${en ? "Question" : "سؤال"}</h4><button type="button" class="icon-btn danger" data-remove-faq aria-label="حذف">✕</button></div>
      <input data-faq-q placeholder="${en ? "Question" : "السؤال"}" dir="${en ? "ltr" : "rtl"}" value="${esc(it.q || "")}">
      <textarea data-faq-a placeholder="${en ? "Answer" : "الإجابة"}" dir="${en ? "ltr" : "rtl"}" style="min-height:70px">${esc(it.a || "")}</textarea>
    </div>`;
  }

  function collectForm(form) {
    const out = {};
    const put = (key, val) => {
      if (key.startsWith("en.")) {
        out.en = out.en || {};
        out.en[key.slice(3)] = val;
      } else out[key] = val;
    };
    $$("[data-key]", form).forEach((el) => {
      const key = el.dataset.key;
      const type = el.dataset.type;
      if (type === "lines") put(key, el.value.split("\n").map((s) => s.trim()).filter(Boolean));
      else if (type === "number") put(key, el.value === "" ? "" : Number(el.value));
      else put(key, el.value.trim());
    });
    const readFaq = (list) => $$("[data-faq-row]", list).map((row) => ({
      q: $("[data-faq-q]", row).value.trim(),
      a: $("[data-faq-a]", row).value.trim(),
    })).filter((f) => f.q || f.a);
    const faqList = $("[data-faq-list]", form);
    if (faqList) out.faq = readFaq(faqList);
    const faqEn = $("[data-faq-list-en]", form);
    if (faqEn) { out.en = out.en || {}; out.en.faq = readFaq(faqEn); }
    return out;
  }

  /* ---------------- editor modal ---------------- */
  function openEditor(collection, item) {
    const schema = SCHEMAS[collection];
    editing = { collection, item };
    $("#editorTitle").textContent = item ? `تعديل ${schema.singular}: ${item.title || item.name || ""}` : `إضافة ${schema.singular} جديد`;
    const form = $("#editorForm");
    form.innerHTML = `<div class="form-row">${schema.fields.map((f) => fieldHtml(f, item ? item[f.key] : "", item && item.en ? item.en[f.key] : "")).join("")}</div>`;
    $("#editorModal").hidden = false;

    $$("[data-add-faq]", form).forEach((btn) =>
      btn.addEventListener("click", () => {
        const en = btn.dataset.addFaq === "en";
        const list = $(en ? "[data-faq-list-en]" : "[data-faq-list]", form);
        if (list) list.insertAdjacentHTML("beforeend", faqRow({}, en ? "en" : "ar"));
      })
    );
    form.addEventListener("click", (e) => {
      if (e.target.matches("[data-remove-faq]")) e.target.closest("[data-faq-row]").remove();
    });
    $$("[data-upload-for]", form).forEach((input) => {
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          const url = await uploadFile(file);
          const target = form.querySelector(`[data-key="${input.dataset.uploadFor}"]`);
          const preview = form.querySelector(`[data-preview-for="${input.dataset.uploadFor}"]`);
          if (target) target.value = url;
          if (preview) preview.innerHTML = `<img src="${esc(url)}" alt="">`;
          toast("تم رفع الصورة", "success");
        } catch (err) {
          toast(err.message, "error");
        }
      });
    });
    $("#editorModal").onclick = (e) => { if (e.target.id === "editorModal") closeEditor(); };
  }
  function closeEditor() { $("#editorModal").hidden = true; editing = { collection: null, item: null }; }

  async function uploadFile(file) {
    if (file.size > 2.5 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 2.5 ميجابايت");
    const dataUrl = await new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    const res = await api("/api/admin/media/upload", { method: "POST", body: { name: file.name, dataUrl } });
    return res.item.url;
  }

  async function saveEditor(e) {
    e.preventDefault();
    const form = $("#editorForm");
    if (!form.reportValidity()) return;
    const payload = collectForm(form);
    const btn = $("#editorSave");
    btn.disabled = true;
    try {
      if (editing.item) {
        await api(`/api/admin/${editing.collection}/${encodeURIComponent(editing.item.id)}`, { method: "PUT", body: payload });
        toast("تم تحديث العنصر");
      } else {
        await api(`/api/admin/${editing.collection}`, { method: "POST", body: payload });
        toast("تمت إضافة العنصر");
      }
      closeEditor();
      await refresh();
      render(current);
      saveState("تم الحفظ");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      btn.disabled = false;
    }
  }

  /* ---------------- collection section ---------------- */
  function renderCollection(collection) {
    const schema = SCHEMAS[collection];
    const items = (db[collection] || []).slice().sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    const rows = items.map((item) => `
      <tr>
        <td>
          <div class="cell-title">${esc(item[schema.columns[0].key] || "بدون عنوان")}</div>
          <div class="cell-sub">${esc(item.slug || item.issuer || "")}</div>
        </td>
        ${schema.columns.slice(1).map((c) => {
          if (c.type === "status") return `<td><span class="status-pill status-${esc(item.status || "published")}">${{ published: "منشور", draft: "مسودة", archived: "مؤرشف" }[item.status || "published"]}</span></td>`;
          return `<td>${esc(item[c.key] || "—")}</td>`;
        }).join("")}
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-edit="${esc(item.id)}" title="تعديل">✎</button>
            <button class="icon-btn" data-duplicate="${esc(item.id)}" title="نسخ">⧉</button>
            <button class="icon-btn" data-toggle="${esc(item.id)}" title="${(item.status || "published") === "published" ? "إلغاء النشر" : "نشر"}">${(item.status || "published") === "published" ? "◐" : "◉"}</button>
            <button class="icon-btn danger" data-delete="${esc(item.id)}" title="حذف">🗑</button>
          </div>
        </td>
      </tr>`).join("");

    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div><h2>${esc(schema.title)} <span class="muted" style="font-weight:500">(${items.length})</span></h2><p>${esc(schema.sub)}</p></div>
          <div class="panel-actions">
            <input type="search" id="tableSearch" placeholder="بحث..." style="font:inherit;font-size:.84rem;padding:.5rem .8rem;border:1px solid var(--line-strong);border-radius:999px">
            <button class="btn btn-primary btn-sm" id="addItem">+ إضافة ${esc(schema.singular)}</button>
          </div>
        </div>
        ${items.length ? `<div class="table-wrap"><table class="admin-table">
          <thead><tr><th>${esc(schema.columns[0].label)}</th>${schema.columns.slice(1).map((c) => `<th>${esc(c.label)}</th>`).join("")}<th>إجراءات</th></tr></thead>
          <tbody id="tableBody">${rows}</tbody></table></div>`
        : `<div class="empty-admin">لا توجد عناصر بعد. اضغط «إضافة ${esc(schema.singular)}» للبدء.</div>`}
      </div>`;

    $("#addItem").addEventListener("click", () => openEditor(collection, null));
    const body = $("#tableBody");
    if (body) {
      body.addEventListener("click", async (e) => {
        const editBtn = e.target.closest("[data-edit]");
        const dupBtn = e.target.closest("[data-duplicate]");
        const togBtn = e.target.closest("[data-toggle]");
        const delBtn = e.target.closest("[data-delete]");
        const item = (id) => db[collection].find((i) => i.id === id);
        try {
          if (editBtn) openEditor(collection, item(editBtn.dataset.edit));
          if (dupBtn) {
            const src = item(dupBtn.dataset.duplicate);
            const copy = { ...src };
            delete copy.id;
            copy.title = (copy.title || copy.name || "") + " (نسخة)";
            if (copy.name) copy.name = copy.name + " (نسخة)";
            if (copy.slug) copy.slug = copy.slug + "-copy";
            copy.status = "draft";
            await api(`/api/admin/${collection}`, { method: "POST", body: copy });
            await refresh(); render(current); toast("تم إنشاء نسخة");
          }
          if (togBtn) {
            const it = item(togBtn.dataset.toggle);
            const next = (it.status || "published") === "published" ? "draft" : "published";
            await api(`/api/admin/${collection}/${encodeURIComponent(it.id)}`, { method: "PUT", body: { status: next } });
            await refresh(); render(current); toast(next === "published" ? "تم النشر" : "تم إلغاء النشر");
          }
          if (delBtn) {
            const it = item(delBtn.dataset.delete);
            const ok = await confirmDialog(`هل أنت متأكد من حذف «${it.title || it.name || ""}»؟ لا يمكن التراجع.`);
            if (!ok) return;
            await api(`/api/admin/${collection}/${encodeURIComponent(it.id)}`, { method: "DELETE" });
            await refresh(); render(current); toast("تم الحذف", "warning");
          }
        } catch (err) { toast(err.message, "error"); }
      });
    }
    const search = $("#tableSearch");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        $$("#tableBody tr").forEach((tr) => (tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? "" : "none"));
      });
    }
  }

  /* ---------------- dashboard ---------------- */
  function renderDashboard() {
    const count = (k) => (db[k] || []).length;
    const published = (k) => (db[k] || []).filter((i) => (i.status || "published") === "published").length;
    const drafts = ["services", "projects", "books", "certificates", "articles"].reduce((n, k) => n + (db[k] || []).filter((i) => i.status === "draft").length, 0);
    const newLeads = (db.leads || []).filter((l) => (l.status || "new") === "new").length;
    const kpis = [
      ["الخدمات", count("services")], ["المشروعات", count("projects")], ["الكتب", count("books")],
      ["الشهادات", count("certificates")], ["المقالات", count("articles")], ["الآراء", count("testimonials")],
      ["الطلبات", count("leads")], ["طلبات جديدة", newLeads], ["محتوى منشور", ["services", "projects", "books", "certificates", "articles"].reduce((n, k) => n + published(k), 0)],
      ["مسودات", drafts],
    ];
    const recentLeads = (db.leads || []).slice(0, 4);
    const activity = (db.activity || []).slice(0, 8);

    $("#adminContent").innerHTML = `
      <div class="kpi-grid">
        ${kpis.map(([label, value], i) => `<div class="kpi ${i > 6 ? "kpi--muted" : ""}"><b>${value}</b><span>${label}</span></div>`).join("")}
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>إجراءات سريعة</h2><p>ابدأ من هنا</p></div></div>
        <div class="quick-grid">
          <button class="quick-btn" data-quick="services">+ خدمة<small>إضافة مجال خدمة</small></button>
          <button class="quick-btn" data-quick="projects">+ مشروع<small>دراسة حالة جديدة</small></button>
          <button class="quick-btn" data-quick="articles">+ مقال<small>مقال جديد</small></button>
          <button class="quick-btn" data-quick="books">+ كتاب<small>إضافة إصدار</small></button>
          <button class="quick-btn" data-quick="certificates">+ شهادة<small>إضافة اعتماد</small></button>
          <button class="quick-btn" data-goto="leads">الطلبات<small>عرض طلبات الموقع</small></button>
          <button class="quick-btn" data-goto="profile">الملف الشخصي<small>تعديل البيانات</small></button>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>أحدث الطلبات</h2><p>آخر ما وصل من الموقع</p></div><button class="btn btn-ghost btn-sm" data-goto="leads">كل الطلبات</button></div>
        ${recentLeads.length ? `<ul class="list-reset">${recentLeads.map((l) => `<li class="activity-item"><span><b>${esc(l.name)}</b> — ${esc(l.service || l.type)} · ${esc(l.phone)}</span><time>${esc(String(l.createdAt || "").slice(0, 10))}</time></li>`).join("")}</ul>` : `<div class="empty-admin">لا توجد طلبات بعد.</div>`}
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>سجل النشاط</h2><p>آخر التغييرات على المحتوى</p></div><button class="btn btn-ghost btn-sm" data-goto="activity">السجل الكامل</button></div>
        ${activity.length ? `<ul class="list-reset">${activity.map((a) => `<li class="activity-item"><span>${esc(a.action)}</span><time>${esc(String(a.at || "").slice(0, 16).replace("T", " "))}</time></li>`).join("")}</ul>` : `<div class="empty-admin">لا يوجد نشاط مسجل بعد.</div>`}
      </div>`;

    $$("[data-quick]").forEach((b) => b.addEventListener("click", () => openEditor(b.dataset.quick, null)));
    $$("[data-goto]").forEach((b) => b.addEventListener("click", () => render(b.dataset.goto)));
  }

  /* ---------------- profile ---------------- */
  function renderProfile() {
    const s = db.site;
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>البيانات الأساسية</h2><p>تظهر في الترويسة والتذييل والصفحة الرئيسية</p></div></div>
        <form class="admin-form" id="profileForm">
          <div class="form-row">
            <div class="field"><label>الاسم بالعربية</label><input data-key="nameAr" value="${esc(s.nameAr)}" dir="rtl"></div>
            <div class="field"><label>الاسم بالإنجليزية</label><input data-key="nameEn" value="${esc(s.nameEn)}" dir="ltr"></div>
            <div class="field full"><label>سطرا الشعار (سطر لكل سطر) — عربي</label><textarea data-key="brandLinesAr" data-type="lines" dir="rtl">${esc((s.brandLinesAr || []).join("\n"))}</textarea></div>
            <div class="field full"><label>Brand lock-up lines (one per line) — English</label><textarea data-key="brandLinesEn" data-type="lines" dir="ltr">${esc((s.brandLinesEn || []).join("\n"))}</textarea></div>
            <div class="field full"><label>المسمى المهني (عربي)</label><input data-key="title" value="${esc(s.title)}" dir="rtl"></div>
            <div class="field full"><label>Professional title (English)</label><input data-key="en.title" value="${esc((s.en || {}).title || "")}" dir="ltr"></div>
            <div class="field full"><label>الشعار النصي (عربي)</label><input data-key="tagline" value="${esc(s.tagline)}" dir="rtl"></div>
            <div class="field full"><label>Slogan (English)</label><input data-key="en.tagline" value="${esc((s.en || {}).tagline || "")}" dir="ltr"></div>
            <div class="field full"><label>التخصصات في الصفحة الرئيسية (سطر لكل تخصص) — عربي</label><textarea data-key="disciplinesAr" data-type="lines" dir="rtl">${esc((s.disciplinesAr || []).join("\n"))}</textarea></div>
            <div class="field full"><label>Hero disciplines (one per line) — English</label><textarea data-key="disciplinesEn" data-type="lines" dir="ltr">${esc((s.disciplinesEn || []).join("\n"))}</textarea></div>
            <div class="field full"><label>أسباب الاختيار — عربي (سطر لكل سبب)</label><textarea data-key="whyChooseAr" data-type="lines" dir="rtl">${esc((s.whyChooseAr || []).join("\n"))}</textarea></div>
            <div class="field full"><label>Why choose us — English (one per line)</label><textarea data-key="whyChooseEn" data-type="lines" dir="ltr">${esc((s.whyChooseEn || []).join("\n"))}</textarea></div>
            <div class="field"><label>اقتباس «لماذا نحن» (عربي)</label><textarea data-key="whyQuoteAr" dir="rtl">${esc(s.whyQuoteAr || "")}</textarea></div>
            <div class="field"><label>Why quote (English)</label><textarea data-key="en.whyQuote" dir="ltr">${esc((s.en || {}).whyQuote || "")}</textarea></div>
            <div class="field"><label>بداية المسار المهني</label><input data-key="careerStart" type="number" value="${esc(s.careerStart)}"></div>
            <div class="field"><label>الموقع</label><input data-key="address" value="${esc(s.address)}"></div>
            <div class="field"><label>الهاتف</label><input data-key="phone" value="${esc(s.phone)}"></div>
            <div class="field"><label>واتساب (بالصيغة الدولية)</label><input data-key="whatsapp" value="${esc(s.whatsapp)}"></div>
            <div class="field"><label>البريد الإلكتروني</label><input data-key="email" type="email" value="${esc(s.email)}"></div>
            <div class="field full"><label>صورة الملف الشخصي</label>
              <div class="upload-row">
                <label class="btn btn-primary btn-sm upload-btn">⬆ رفع صورة من الجهاز
                  <input type="file" accept="image/*" data-upload-for="profileImage" hidden></label>
                <input data-key="profileImage" value="${esc(s.profileImage)}" dir="ltr" placeholder="أو الصق رابط الصورة">
              </div>
              <div class="upload-preview" data-preview-for="profileImage">${s.profileImage ? `<img src="${esc(s.profileImage)}" alt="">` : `<span class="muted">لا صورة</span>`}</div>
            </div>
            <div class="field full"><label>نبذة مختصرة (عربي)</label><textarea data-key="shortBio" dir="rtl">${esc(s.shortBio)}</textarea></div>
            <div class="field full"><label>Short bio (English)</label><textarea data-key="en.shortBio" dir="ltr">${esc((s.en || {}).shortBio || "")}</textarea></div>
            <div class="field full"><label>النبذة الطويلة (عربي)</label><textarea data-key="longBio" class="tall" dir="rtl">${esc(s.longBio)}</textarea></div>
            <div class="field full"><label>Long bio (English)</label><textarea data-key="en.longBio" class="tall" dir="ltr">${esc((s.en || {}).longBio || "")}</textarea></div>
            <div class="field full"><label>الميزة الأساسية للعلامة (عربي)</label><textarea data-key="positioning" dir="rtl">${esc(s.positioning)}</textarea></div>
            <div class="field full"><label>Brand positioning (English)</label><textarea data-key="en.positioning" dir="ltr">${esc((s.en || {}).positioning || "")}</textarea></div>
            <div class="field"><label>الأدوار — عربي (سطر لكل دور)</label><textarea data-key="roles" data-type="lines" dir="rtl">${esc((s.roles || []).join("\n"))}</textarea></div>
            <div class="field"><label>Roles — English</label><textarea data-key="en.roles" data-type="lines" dir="ltr">${esc(((s.en || {}).roles || []).join("\n"))}</textarea></div>
            <div class="field"><label>مجالات الكفاءة — عربي</label><textarea data-key="competencies" data-type="lines" dir="rtl">${esc((s.competencies || []).join("\n"))}</textarea></div>
            <div class="field"><label>Competencies — English</label><textarea data-key="en.competencies" data-type="lines" dir="ltr">${esc(((s.en || {}).competencies || []).join("\n"))}</textarea></div>
            <div class="field full"><label>اللغات — عربي (سطر لكل لغة)</label><textarea data-key="languages" data-type="lines" dir="rtl">${esc((s.languages || []).join("\n"))}</textarea></div>
            <div class="field full"><label>Languages — English</label><textarea data-key="en.languages" data-type="lines" dir="ltr">${esc(((s.en || {}).languages || []).join("\n"))}</textarea></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">حفظ البيانات</button><span class="muted" style="font-size:.78rem">تُحدَّث الصفحات فورًا.</span></div>
        </form>
      </div>

      <div class="panel">
        <div class="panel-head"><div><h2>الخبرة العملية</h2><p>تظهر في صفحة «من أنا»</p></div><button class="btn btn-ghost btn-sm" id="addExp">+ إضافة دور</button></div>
        <div class="repeat-list" id="expList">
          ${(s.experience || []).map((e, i) => expBlock(e, i)).join("")}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="button" id="saveExp">حفظ الخبرة</button></div>
      </div>

      <div class="panel">
        <div class="panel-head"><div><h2>المؤهلات الدراسية</h2></div><button class="btn btn-ghost btn-sm" id="addEdu">+ إضافة مؤهل</button></div>
        <div class="repeat-list" id="eduList">
          ${(s.education || []).map((e, i) => eduBlock(e, i)).join("")}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="button" id="saveEdu">حفظ المؤهلات</button></div>
      </div>

      <div class="panel">
        <div class="panel-head"><div><h2>أرقام الصفحة الرئيسية</h2><p>لا تظهر على الموقع إلا بعد إدخال قيمة. اتركها فارغة إن لم تكن لديك أرقام موثقة.</p></div></div>
        <div class="form-row" id="statsRows">
          ${(s.homeStats || []).map((st, i) => `
            <div class="field" data-stat-row="${i}">
              <label>${esc(st.label || "")}</label>
              <input data-stat-value type="text" inputmode="numeric" value="${esc(st.value || "")}" placeholder="مثال: 100">
              <input data-stat-label-ar value="${esc(st.label || "")}" dir="rtl" placeholder="الوصف بالعربية">
              <input data-stat-label-en value="${esc(st.labelEn || "")}" dir="ltr" placeholder="Label in English">
              <input data-stat-suffix value="${esc(st.suffix || "")}" dir="ltr" placeholder="+ أو %">
            </div>`).join("")}
        </div>
        <div class="form-actions"><button class="btn btn-primary" type="button" id="saveStats">حفظ الأرقام</button>
          <span class="muted" style="font-size:.78rem">تظهر الأرقام في شريط «عن حسام الورداني» على الصفحة الرئيسية.</span></div>
      </div>`;

    $("#profileForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const patch = collectForm(e.target);
      ["roles", "competencies", "languages"].forEach((k) => {
        if (typeof patch[k] === "string") patch[k] = patch[k].split("\n").map((x) => x.trim()).filter(Boolean);
        if (patch.en && typeof patch.en[k] === "string") patch.en[k] = patch.en[k].split("\n").map((x) => x.trim()).filter(Boolean);
      });
      patch.careerStart = Number(patch.careerStart) || patch.careerStart;
      await saveSite(patch);
    });

    const expList = $("#expList");
    $("#addExp").addEventListener("click", () => expList.insertAdjacentHTML("beforeend", expBlock({ points: [] }, expList.children.length)));
    $("#saveExp").addEventListener("click", async () => {
      const items = $$("[data-exp-block]", expList).map((b) => ({
        title: $("[data-exp-title]", b).value.trim(),
        org: $("[data-exp-org]", b).value.trim(),
        from: $("[data-exp-from]", b).value.trim(),
        to: $("[data-exp-to]", b).value.trim(),
        points: $("[data-exp-points]", b).value.split("\n").map((x) => x.trim()).filter(Boolean),
      })).filter((e) => e.title);
      await saveSite({ experience: items });
    });

    $("#saveStats").addEventListener("click", async () => {
      const rows = $$("[data-stat-row]").map((row, i) => ({
        key: (s.homeStats && s.homeStats[i] && s.homeStats[i].key) || "stat" + i,
        value: $("[data-stat-value]", row).value.trim(),
        label: $("[data-stat-label-ar]", row).value.trim(),
        labelEn: $("[data-stat-label-en]", row).value.trim(),
        suffix: $("[data-stat-suffix]", row).value.trim(),
      }));
      await saveSite({ homeStats: rows });
    });

    const eduList = $("#eduList");
    $("#addEdu").addEventListener("click", () => eduList.insertAdjacentHTML("beforeend", eduBlock({}, eduList.children.length)));
    $("#saveEdu").addEventListener("click", async () => {
      const items = $$("[data-edu-block]", eduList).map((b) => ({
        title: $("[data-edu-title]", b).value.trim(),
        org: $("[data-edu-org]", b).value.trim(),
        from: $("[data-edu-from]", b).value.trim(),
        to: $("[data-edu-to]", b).value.trim(),
      })).filter((e) => e.title);
      await saveSite({ education: items });
    });

    $("#adminContent").addEventListener("click", (e) => {
      if (e.target.matches("[data-remove-exp]")) e.target.closest("[data-exp-block]").remove();
      if (e.target.matches("[data-remove-edu]")) e.target.closest("[data-edu-block]").remove();
    });
  }

  function expBlock(e = {}, i = 0) {
    return `<div class="repeat-block" data-exp-block>
      <div class="repeat-head"><h4>دور ${i + 1}</h4><button type="button" class="icon-btn danger" data-remove-exp>✕</button></div>
      <div class="form-row">
        <div class="field"><label>المسمى</label><input data-exp-title value="${esc(e.title || "")}"></div>
        <div class="field"><label>الجهة</label><input data-exp-org value="${esc(e.org || "")}"></div>
        <div class="field"><label>من</label><input data-exp-from value="${esc(e.from || "")}"></div>
        <div class="field"><label>إلى</label><input data-exp-to value="${esc(e.to || "")}"></div>
      </div>
      <div class="field"><label>النقاط (سطر لكل نقطة)</label><textarea data-exp-points>${esc((e.points || []).join("\n"))}</textarea></div>
    </div>`;
  }
  function eduBlock(e = {}, i = 0) {
    return `<div class="repeat-block" data-edu-block>
      <div class="repeat-head"><h4>مؤهل ${i + 1}</h4><button type="button" class="icon-btn danger" data-remove-edu>✕</button></div>
      <div class="form-row">
        <div class="field"><label>المؤهل</label><input data-edu-title value="${esc(e.title || "")}"></div>
        <div class="field"><label>الجهة</label><input data-edu-org value="${esc(e.org || "")}"></div>
        <div class="field"><label>من</label><input data-edu-from value="${esc(e.from || "")}"></div>
        <div class="field"><label>إلى</label><input data-edu-to value="${esc(e.to || "")}"></div>
      </div>
    </div>`;
  }

  async function saveSite(patch) {
    try {
      await api("/api/admin/content", { method: "PUT", body: { site: { ...db.site, ...patch } } });
      await refresh();
      saveState("تم الحفظ");
      toast("تم حفظ البيانات");
    } catch (err) { toast(err.message, "error"); }
  }

  /* ---------------- leads ---------------- */
  function renderLeads() {
    const leads = db.leads || [];
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div><h2>الطلبات (${leads.length})</h2><p>طلبات التواصل والاستشارات الواردة من الموقع</p></div>
          <div class="panel-actions">
            <input type="search" id="leadSearch" placeholder="بحث بالاسم أو الرقم..." style="font:inherit;font-size:.84rem;padding:.5rem .8rem;border:1px solid var(--line-strong);border-radius:999px">
            <a class="btn btn-ghost btn-sm" href="/api/admin/leads.csv">تصدير CSV</a>
          </div>
        </div>
        ${leads.length ? `<div style="display:grid;gap:.8rem" id="leadList">
          ${leads.map((l) => `<article class="lead-card" data-lead="${esc(l.id)}">
            <div class="lead-head">
              <b>${esc(l.name)} <span class="status-pill status-${esc(l.status || "new")}">${({ new: "جديد", contacted: "تم التواصل", closed: "مغلق" })[l.status || "new"]}</span></b>
              <div class="lead-meta">
                <span>${esc(l.type === "consultation" ? "طلب استشارة" : "رسالة")}</span>
                <span>${esc(String(l.createdAt || "").slice(0, 16).replace("T", " "))}</span>
              </div>
            </div>
            <div class="lead-meta">
              <a href="tel:${esc(l.phone)}">${esc(l.phone)}</a>
              ${l.email ? `<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>` : ""}
              ${l.organization ? `<span>${esc(l.organization)}</span>` : ""}
              ${l.service ? `<span>الخدمة: ${esc(l.service)}</span>` : ""}
              ${l.preferredDate ? `<span>التاريخ: ${esc(l.preferredDate)} ${esc(l.preferredTime || "")}</span>` : ""}
            </div>
            <div class="lead-msg">${esc(l.message)}</div>
            <div class="row-actions">
              <select data-lead-status="${esc(l.id)}" style="font:inherit;font-size:.8rem;padding:.35rem .5rem;border:1px solid var(--line-strong);border-radius:8px">
                <option value="new" ${(l.status || "new") === "new" ? "selected" : ""}>جديد</option>
                <option value="contacted" ${l.status === "contacted" ? "selected" : ""}>تم التواصل</option>
                <option value="closed" ${l.status === "closed" ? "selected" : ""}>مغلق</option>
              </select>
              <button class="icon-btn danger" data-delete-lead="${esc(l.id)}" title="حذف">🗑</button>
            </div>
          </article>`).join("")}
        </div>` : `<div class="empty-admin">لا توجد طلبات بعد. ستظهر هنا أي رسالة أو طلب استشارة يُرسل من الموقع.</div>`}
      </div>`;

    $("#adminContent").addEventListener("change", async (e) => {
      const sel = e.target.closest("[data-lead-status]");
      if (!sel) return;
      try {
        await api(`/api/admin/leads/${encodeURIComponent(sel.dataset.leadStatus)}`, { method: "PUT", body: { status: sel.value } });
        await refresh(); toast("تم تحديث حالة الطلب");
      } catch (err) { toast(err.message, "error"); }
    });
    $("#adminContent").addEventListener("click", async (e) => {
      const del = e.target.closest("[data-delete-lead]");
      if (!del) return;
      const ok = await confirmDialog("هل تريد حذف هذا الطلب نهائيًا؟");
      if (!ok) return;
      try {
        await api(`/api/admin/leads/${encodeURIComponent(del.dataset.deleteLead)}`, { method: "DELETE" });
        await refresh(); render("leads"); toast("تم حذف الطلب", "warning");
      } catch (err) { toast(err.message, "error"); }
    });
    const search = $("#leadSearch");
    if (search) search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      $$("[data-lead]").forEach((c) => (c.style.display = !q || c.textContent.toLowerCase().includes(q) ? "" : "none"));
    });
  }

  /* ---------------- media ---------------- */
  function renderMedia() {
    const media = db.media || [];
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div><h2>مكتبة الوسائط (${media.length})</h2><p>صور الموقع — ارفع صورة أو أضف رابطًا</p></div>
          <div class="panel-actions">
            <label class="btn btn-primary btn-sm" style="cursor:pointer">رفع صورة<input type="file" id="mediaUpload" accept="image/*" hidden></label>
            <button class="btn btn-ghost btn-sm" id="mediaAddUrl">إضافة برابط</button>
          </div>
        </div>
        ${media.length ? `<div class="media-grid">${media.map((m) => `
          <div class="media-item">
            <div class="thumb">${/\.(jpe?g|png|webp|gif|svg)$/i.test(m.url || "") ? `<img src="${esc(m.url)}" alt="${esc(m.name || "")}" loading="lazy">` : `<span class="muted" style="font-size:.75rem">${esc(m.type || "ملف")}</span>`}</div>
            <div class="meta">
              <span title="${esc(m.name || "")}">${esc((m.name || m.url || "").slice(0, 26))}</span>
              <div class="row">
                <button class="icon-btn" data-copy="${esc(m.url)}" title="نسخ الرابط">⧉</button>
                <button class="icon-btn danger" data-delete-media="${esc(m.id)}" title="حذف">🗑</button>
              </div>
            </div>
          </div>`).join("")}</div>` : `<div class="empty-admin">لا توجد وسائط بعد.</div>`}
      </div>`;

    $("#mediaUpload").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try { await uploadFile(file); await refresh(); render("media"); toast("تم رفع الصورة"); }
      catch (err) { toast(err.message, "error"); }
    });
    $("#mediaAddUrl").addEventListener("click", async () => {
      const url = prompt("رابط الصورة أو الملف:");
      if (!url) return;
      try {
        await api("/api/admin/media", { method: "POST", body: { url: url.trim(), name: url.split("/").pop(), type: "image" } });
        await refresh(); render("media"); toast("تمت الإضافة");
      } catch (err) { toast(err.message, "error"); }
    });
    $("#adminContent").addEventListener("click", async (e) => {
      const copy = e.target.closest("[data-copy]");
      const del = e.target.closest("[data-delete-media]");
      if (copy) {
        try { await navigator.clipboard.writeText(location.origin + copy.dataset.copy); toast("تم نسخ الرابط"); }
        catch (err) { toast("تعذر النسخ", "error"); }
      }
      if (del) {
        const ok = await confirmDialog("حذف هذه الصورة من المكتبة؟");
        if (!ok) return;
        try { await api(`/api/admin/media/${encodeURIComponent(del.dataset.deleteMedia)}`, { method: "DELETE" }); await refresh(); render("media"); toast("تم الحذف", "warning"); }
        catch (err) { toast(err.message, "error"); }
      }
    });
  }

  /* ---------------- seo / social / settings ---------------- */
  function renderSeo() {
    const seo = db.site.seo || {};
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>SEO</h2><p>عناوين وأوصاف محركات البحث والصور الاجتماعية</p></div></div>
        <form class="admin-form" id="seoForm">
          <div class="form-row">
            <div class="field full"><label>Meta Title</label><input data-key="metaTitle" value="${esc(seo.metaTitle)}"></div>
            <div class="field full"><label>Meta Description</label><textarea data-key="metaDescription">${esc(seo.metaDescription)}</textarea></div>
            <div class="field full"><label>Keywords</label><input data-key="keywords" value="${esc(seo.keywords)}"></div>
            <div class="field full"><label>OG Title</label><input data-key="ogTitle" value="${esc(seo.ogTitle)}"></div>
            <div class="field full"><label>OG Description</label><textarea data-key="ogDescription">${esc(seo.ogDescription)}</textarea></div>
            <div class="field"><label>OG Image</label><input data-key="ogImage" value="${esc(seo.ogImage)}"></div>
            <div class="field"><label>Canonical Base URL</label><input data-key="canonicalBase" value="${esc(seo.canonicalBase)}" placeholder="https://example.com"></div>
            <div class="field"><label>Robots</label><input data-key="robots" value="${esc(seo.robots || "index,follow")}"></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">حفظ SEO</button></div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>ملفات SEO التقنية</h2></div></div>
        <p class="muted" style="font-size:.85rem">يتم توليد <code>/sitemap.xml</code> و<code>/robots.txt</code> تلقائيًا من بيانات الموقع عند كل طلب، وتشمل الصفحات والخدمات والمشروعات والمقالات المنشورة.</p>
        <p><a class="text-link" href="/sitemap.xml" target="_blank" rel="noopener">عرض sitemap.xml ↗</a></p>
      </div>`;
    $("#seoForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await saveSite({ seo: { ...seo, ...collectForm(e.target) } });
    });
  }

  function renderSocial() {
    const s = db.site;
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>التواصل الاجتماعي</h2><p>اترك الحقل فارغًا لإخفاء الأيقونة من الموقع</p></div></div>
        <form class="admin-form" id="socialForm">
          <div class="form-row">
            <div class="field full"><label>LinkedIn</label><input data-key="linkedin" value="${esc(s.linkedin)}"></div>
            <div class="field full"><label>Facebook</label><input data-key="facebook" value="${esc(s.facebook)}"></div>
            <div class="field full"><label>Instagram</label><input data-key="instagram" value="${esc(s.instagram)}"></div>
            <div class="field full"><label>YouTube</label><input data-key="youtube" value="${esc(s.youtube)}"></div>
            <div class="field full"><label>TikTok</label><input data-key="tiktok" value="${esc(s.tiktok)}"></div>
            <div class="field"><label>واتساب</label><input data-key="whatsapp" value="${esc(s.whatsapp)}"></div>
            <div class="field"><label>الهاتف</label><input data-key="phone" value="${esc(s.phone)}"></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">حفظ الروابط</button></div>
        </form>
      </div>`;
    $("#socialForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await saveSite(collectForm(e.target));
    });
  }

  function renderSettings() {
    const s = db.site;
    const c = s.consultation || {};
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>إعدادات الموقع</h2></div></div>
        <form class="admin-form" id="settingsForm">
          <div class="form-row">
            <div class="field full"><label>مقدمة صفحة الاستشارة</label><textarea data-key="intro">${esc(c.intro)}</textarea></div>
            <div class="field full"><label>ملاحظة أسفل نموذج الاستشارة</label><input data-key="note" value="${esc(c.note)}"></div>
            <div class="field full"><label>الشعار النصي</label><input data-key="tagline" value="${esc(s.tagline)}"></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">حفظ الإعدادات</button></div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>النسخ الاحتياطي</h2><p>نسخة كاملة من قاعدة البيانات (JSON)</p></div></div>
        <div class="panel-actions" style="margin-bottom:.8rem">
          <button class="btn btn-ghost btn-sm" id="exportDb">تنزيل نسخة JSON</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer">استيراد نسخة<input type="file" id="importDb" accept="application/json" hidden></label>
        </div>
        <p class="muted" style="font-size:.82rem">يتم إنشاء نسخة تلقائية بعد كل تعديل، ويُحتفظ بآخر 30 نسخة على الخادم.</p>
        <div id="backupList" class="muted" style="font-size:.8rem">جارٍ التحميل...</div>
      </div>`;
    $("#settingsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = collectForm(e.target);
      await saveSite({ tagline: v.tagline, consultation: { ...c, intro: v.intro, note: v.note } });
    });
    $("#exportDb").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `hossam-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    $("#importDb").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const ok = await confirmDialog("سيتم استبدال كل المحتوى الحالي بمحتوى الملف. متابعة؟");
      if (!ok) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        await api("/api/admin/content", { method: "PUT", body: parsed });
        await refresh(); render("settings"); toast("تم استيراد النسخة");
      } catch (err) { toast("ملف غير صالح: " + err.message, "error"); }
    });
    api("/api/admin/backups").then((r) => {
      const list = $("#backupList");
      if (!list) return;
      list.innerHTML = r.backups && r.backups.length
        ? `آخر النسخ: ${r.backups.slice(0, 6).map((b) => `<span class="chip">${esc(b.replace("db-", "").replace(".json", "").slice(0, 16))}</span>`).join(" ")}`
        : "لا توجد نسخ بعد.";
    }).catch(() => {});
  }

  function renderSecurity() {
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>تغيير كلمة المرور</h2><p>لا تُخزَّن كلمة المرور كنص؛ تُخزَّن بصيغة مشفرة (scrypt) على الخادم</p></div></div>
        <form class="admin-form" id="passForm">
          <div class="form-row">
            <div class="field full"><label>كلمة المرور الحالية</label><input type="password" data-key="current" autocomplete="current-password"></div>
            <div class="field"><label>كلمة المرور الجديدة</label><input type="password" data-key="next" autocomplete="new-password"><span class="hint">6 أحرف على الأقل — الأفضل 12 حرفًا مع أرقام ورموز</span></div>
            <div class="field"><label>تأكيد كلمة المرور</label><input type="password" data-key="confirm" autocomplete="new-password"></div>
          </div>
          <div class="form-actions"><button class="btn btn-primary" type="submit">تغيير كلمة المرور</button></div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><div><h2>ملاحظات الأمان</h2></div></div>
        <ul class="side-list">
          <li>✔ كلمة المرور تُقارن على الخادم فقط، ولا تظهر في أي ملف يُرسل للمتصفح.</li>
          <li>✔ الجلسة عبر كوكي HttpOnly وSameSite=Strict، وتنتهي بعد 12 ساعة.</li>
          <li>✔ محاولات الدخول محدودة، والحساب يُقفل 15 دقيقة بعد 5 محاولات فاشلة.</li>
          <li>✔ كل طلبات التعديل تتطلب رمز حماية (CSRF) من الجلسة نفسها.</li>
          <li>✔ الصور المرفوعة تُفحص من محتواها الفعلي (وليس امتداد الملف) وبحد 2.5 ميجابايت.</li>
          <li>✔ كل الطلبات تُنقّى من المحتوى الخطِر وتُحدَّد أحجام الحقول.</li>
          <li>✔ عند تغيير كلمة المرور تنتهي كل الجلسات القديمة تلقائيًا.</li>
          <li>✔ الطلبات العامة محدودة (8 طلبات لكل ساعة لكل IP) مع حقل مصيدة للسبام.</li>
          <li>✔ النسخ الاحتياطي يُنشأ تلقائيًا بعد كل تعديل.</li>
          <li>⚠ عند نشر الموقع على HTTPS اضبط NODE_ENV=production لتفعيل كوكي Secure.</li>
        </ul>
      </div>`;
    $("#passForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = collectForm(e.target);
      if (v.next !== v.confirm) return toast("كلمتا المرور غير متطابقتين", "error");
      try {
        const res = await api("/api/admin/password", { method: "POST", body: { current: v.current, next: v.next } });
        if (res.weak) toast(res.warning || "كلمة المرور ضعيفة، يُنصح بكلمة أطول.", "warning", "تنبيه أمان");
        toast(res.note || "تم تغيير كلمة المرور");
        e.target.reset();
      } catch (err) { toast(err.message, "error"); }
    });
  }

  function renderActivity() {
    const items = db.activity || [];
    $("#adminContent").innerHTML = `
      <div class="panel">
        <div class="panel-head"><div><h2>سجل النشاط (${items.length})</h2><p>آخر 400 عملية على المحتوى</p></div></div>
        ${items.length ? `<ul class="list-reset">${items.map((a) => `<li class="activity-item"><span>${esc(a.action)}</span><time>${esc(String(a.at || "").slice(0, 16).replace("T", " "))}</time></li>`).join("")}</ul>` : `<div class="empty-admin">لا يوجد نشاط بعد.</div>`}
      </div>`;
  }

  /* ---------------- router ---------------- */
  const SECTIONS = {
    dashboard: { title: "الرئيسية", sub: "نظرة عامة على محتوى الموقع", render: renderDashboard },
    profile: { title: "الملف الشخصي", sub: "بيانات الهوية والخبرة والتعليم", render: renderProfile },
    services: { title: "الخدمات", sub: "إدارة مجالات الخدمة", render: () => renderCollection("services") },
    projects: { title: "المشروعات", sub: "دراسات الحالة", render: () => renderCollection("projects") },
    books: { title: "الكتب", sub: "المؤلفات", render: () => renderCollection("books") },
    certificates: { title: "الشهادات", sub: "الاعتمادات المهنية", render: () => renderCollection("certificates") },
    articles: { title: "المقالات", sub: "المعرفة والمقالات", render: () => renderCollection("articles") },
    clients: { title: "العملاء", sub: "شريط الجهات على الصفحة الرئيسية", render: () => renderCollection("clients") },
    testimonials: { title: "آراء العملاء", sub: "تظهر فقط عند وجود آراء حقيقية", render: () => renderCollection("testimonials") },
    leads: { title: "الطلبات", sub: "طلبات التواصل والاستشارات", render: renderLeads },
    media: { title: "مكتبة الوسائط", sub: "صور وملفات الموقع", render: renderMedia },
    seo: { title: "SEO", sub: "عناوين وأوصاف محركات البحث", render: renderSeo },
    social: { title: "التواصل الاجتماعي", sub: "روابط الحسابات", render: renderSocial },
    settings: { title: "إعدادات الموقع", sub: "الإعدادات العامة والنسخ الاحتياطي", render: renderSettings },
    security: { title: "الأمان", sub: "كلمة المرور والجلسات", render: renderSecurity },
    activity: { title: "سجل النشاط", sub: "كل التغييرات", render: renderActivity },
  };

  async function render(section) {
    if (!SECTIONS[section]) section = "dashboard";
    current = section;
    $("#sectionTitle").textContent = SECTIONS[section].title;
    $("#sectionSub").textContent = SECTIONS[section].sub;
    $$("#sidebarNav button").forEach((b) => b.classList.toggle("is-active", b.dataset.section === section));
    $("#adminContent").innerHTML = "";
    try { await refresh(); } catch (e) { /* keep the cached copy if the refresh fails */ }
    SECTIONS[section].render();
    document.querySelector(".admin-shell").classList.remove("nav-open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- events ---------------- */
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button[type=submit]", e.target);
    const err = $("#loginError");
    btn.disabled = true;
    try {
      const login = await api("/api/admin/login", { method: "POST", body: { password: $("#password").value } });
      csrf = login.csrfToken || "";
      if (login.weakPassword) toast("كلمة المرور الحالية قصيرة أو رقمية فقط. يُنصح بتغييرها من «الأمان».", "warning", "تنبيه أمان");
      err.hidden = true;
      $("#password").value = "";
      await refresh();
      showApp();
      render("dashboard");
    } catch (ex) {
      err.hidden = false;
      err.textContent = ex.message === "unauthorized" ? "كلمة المرور غير صحيحة" : ex.message;
    } finally { btn.disabled = false; }
  });

  $("#logoutBtn").addEventListener("click", async () => {
    try { await api("/api/admin/logout", { method: "POST" }); } catch (e) {}
    showLogin();
  });

  $("#sidebarNav").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-section]");
    if (btn) render(btn.dataset.section);
  });
  $("#sidebarToggle").addEventListener("click", () => document.querySelector(".admin-shell").classList.toggle("nav-open"));

  $("#editorForm").addEventListener("submit", saveEditor);
  $("#editorClose").addEventListener("click", closeEditor);
  $("#editorCancel").addEventListener("click", closeEditor);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!$("#editorModal").hidden) closeEditor(); }
  });

  boot();
})();
