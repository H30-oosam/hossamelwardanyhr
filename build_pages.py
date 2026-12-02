#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generates the public HTML shells for the Hossam Elwardany site.

Bilingual by design: every string that is not a content record carries a
data-i18n key. The shells ship Arabic (default, RTL); app.js swaps the same
keys to English and flips the document to LTR. Content records carry their own
English layer under `en`, edited from the dashboard.

Run:  python3 tools/build_pages.py
"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from ui_text import UI  # noqa: E402

ROOT = HERE.parent
PUB = ROOT / "public"
DB = json.loads((ROOT / "data" / "db.json").read_text(encoding="utf-8"))
SITE = DB["site"]
AR = UI["ar"]

BRAND_MARK = """<svg class="brand-mark" viewBox="0 0 64 64" role="img" aria-label="HE"><rect width="64" height="64" rx="12" fill="#0b2545"/><path d="M14 47V17h6.6v11.6h11.2V17H38v30h-6.2V35.2H20.6V47z" fill="#fff"/><path d="M44 17h6.2v30H44z" fill="#d3a227"/><path d="M50.2 17 44 22.6v-5.6z" fill="#e6bb4f"/><path d="M36 17h8.2v5.2H36z" fill="#d3a227"/><path d="M36 36.4h8.2v5.2H36z" fill="#d3a227"/><path d="M36 26.7h8.2v5.2H36z" fill="#e6bb4f"/></svg>"""

ICON = {
    "wa": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3zM12 21.5c-1.7 0-3.3-.5-4.7-1.3L3 21.5l1.4-4.1A9.4 9.4 0 0 1 2.5 12C2.5 6.8 6.8 2.5 12 2.5S21.5 6.8 21.5 12 17.2 21.5 12 21.5z"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6.6 3.5h2.2l1.6 4-2 1.4a11 11 0 0 0 5.2 5.2l1.4-2 4 1.6v2.2a2.2 2.2 0 0 1-2.4 2.2A15.5 15.5 0 0 1 4.4 5.9 2.2 2.2 0 0 1 6.6 3.5z"/></svg>',
    "chat": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
    "linkedin": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-.9 1.8-1.9 3.7-1.9 4 0 4.7 2.5 4.7 5.8V21h-4v-5.4c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z"/></svg>',
    "facebook": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.3c0-.9.3-1.5 1.5-1.5H16.5V5.1A20 20 0 0 0 14.3 5C12 5 10.5 6.4 10.5 9v2H8v3h2.5v7z"/></svg>',
    "instagram": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.7"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/></svg>',
    "youtube": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>',
    "tiktok": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-3v12.2a2.6 2.6 0 1 1-2.1-2.5V9.6a5.7 5.7 0 1 0 5.1 5.7V8.9a6.4 6.4 0 0 0 3.6 1.1V7a3.6 3.6 0 0 1-3.6-3.6z"/></svg>',
}

NAV = [
    ("/", "nav_home", "home"),
    ("/services", "nav_services", "services"),
    ("/about", "nav_about", "about"),
    ("/services/training-development", "nav_training", "training"),
    ("/#clients", "nav_clients", "clients"),
    ("/contact", "nav_contact", "contact"),
]


def t(key, tag="span", cls="", **attrs):
    """Element whose text swaps with the language."""
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attrs.items())
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c}{a} data-i18n="{key}">{AR[key]}</{tag}>'


# ---------------------------------------------------------------- illustrations
def blocks_svg():
    """Wooden-block pyramid from the reference design (labels are i18n keys)."""
    w, h, dx, dy = 150, 140, 32, 26
    cubes = [
        (196, 40, "block_people", "users"),
        (108, 190, "block_development", "chart"),
        (284, 190, "block_performance", "target"),
        (20, 340, "block_compliance", "scale"),
        (196, 340, "block_training", "graduation"),
        (372, 340, "block_growth", "growth"),
    ]
    glyph = {
        "users": '<path d="M16 20v-1.6a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.4"/><path d="M21 20v-1.6a4 4 0 0 0-3-3.8"/>',
        "chart": '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5M12.5 16V8M17 16v-7"/>',
        "target": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/>',
        "scale": '<path d="M12 3v18M5 8h14M7 8l-3 6a3 3 0 0 0 6 0zM17 8l-3 6a3 3 0 0 0 6 0z"/>',
        "graduation": '<path d="M12 4 3 8l9 4 9-4z"/><path d="M7 11v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5"/>',
        "growth": '<path d="M3 17l5-5 3 3 5-6"/><path d="M21 5h-5M21 5v5"/>',
    }
    out = []
    for x, y, key, ic in cubes:
        gx, gy = x + w / 2 - 12, y + 30
        out.append(f"""    <g class="blk">
      <polygon points="{x},{y} {x+dx},{y-dy} {x+w+dx},{y-dy} {x+w},{y}" fill="url(#woodTop)"/>
      <polygon points="{x+w},{y} {x+w+dx},{y-dy} {x+w+dx},{y+h-dy} {x+w},{y+h}" fill="url(#woodSide)"/>
      <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="url(#woodFront)"/>
      <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="none" stroke="#c9a227" stroke-opacity=".28"/>
      <g transform="translate({gx},{gy})" fill="none" stroke="#0b2545" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{glyph[ic]}</g>
      <text x="{x+w/2}" y="{y+108}" text-anchor="middle" class="blk-label" data-i18n="{key}">{AR[key]}</text>
    </g>""")
    return f"""<svg class="blocks-art" viewBox="0 0 560 512" role="img" aria-label="People, development, performance, compliance, training, growth">
  <defs>
    <linearGradient id="woodFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d8b8"/><stop offset="1" stop-color="#e2c39c"/></linearGradient>
    <linearGradient id="woodTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e7cd"/><stop offset="1" stop-color="#eed7b4"/></linearGradient>
    <linearGradient id="woodSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b78e"/><stop offset="1" stop-color="#c8a377"/></linearGradient>
  </defs>
  <ellipse cx="280" cy="500" rx="240" ry="16" fill="#0b2545" opacity=".07"/>
{chr(10).join(out)}
</svg>"""


def why_svg():
    """Wooden figures under a magnifier, with the gold growth arrow."""
    figs = ""
    for i, x in enumerate((150, 210, 270, 330, 390)):
        hot = i == 2
        col = "url(#figHot)" if hot else "url(#figWood)"
        figs += f"""
    <g transform="translate({x},0)">
      <circle cx="0" cy="196" r="15" fill="{col}"/>
      <path d="M-16 246c0-14 7-24 16-24s16 10 16 24v14h-32z" fill="{col}"/>
    </g>"""
    return f"""<svg class="why-art" viewBox="0 0 560 330" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="figWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c9a4"/><stop offset="1" stop-color="#cba97e"/></linearGradient>
    <linearGradient id="figHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3f6e"/><stop offset="1" stop-color="#0b2545"/></linearGradient>
    <linearGradient id="goldArc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6bb4f"/><stop offset="1" stop-color="#c9971f"/></linearGradient>
  </defs>
  <path d="M300 320C380 320 470 250 500 150" fill="none" stroke="url(#goldArc)" stroke-width="16" stroke-linecap="round" opacity=".9"/>
  <path d="M500 150l-30-6 16-26z" fill="#d3a227"/>
{figs}
  <g>
    <circle cx="270" cy="212" r="62" fill="#fff" opacity=".55"/>
    <circle cx="270" cy="212" r="62" fill="none" stroke="#0b2545" stroke-width="7"/>
    <circle cx="270" cy="212" r="52" fill="none" stroke="#d3a227" stroke-width="2" opacity=".8"/>
    <path d="M314 256l34 34" stroke="#0b2545" stroke-width="12" stroke-linecap="round"/>
  </g>
  <ellipse cx="270" cy="288" rx="220" ry="12" fill="#0b2545" opacity=".07"/>
</svg>"""


SKYLINE = """<svg class="hero-skyline" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
<g fill="#0b2545" opacity=".10">
<rect x="20" y="150" width="60" height="150"/><rect x="88" y="110" width="46" height="190"/><rect x="142" y="170" width="70" height="130"/>
<rect x="220" y="90" width="54" height="210"/><rect x="282" y="140" width="80" height="160"/><rect x="370" y="60" width="44" height="240"/>
<rect x="422" y="120" width="66" height="180"/><rect x="496" y="160" width="90" height="140"/><rect x="594" y="80" width="50" height="220"/>
<rect x="652" y="130" width="72" height="170"/><rect x="732" y="100" width="48" height="200"/><rect x="788" y="150" width="86" height="150"/>
<rect x="882" y="70" width="52" height="230"/><rect x="942" y="120" width="70" height="180"/><rect x="1020" y="160" width="64" height="140"/>
<rect x="1092" y="100" width="48" height="200"/>
</g></svg>"""

GOLD_WAVE = """<div class="gold-wave" aria-hidden="true"><svg viewBox="0 0 1440 70" preserveAspectRatio="none"><defs><linearGradient id="gw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d3a227"/><stop offset=".5" stop-color="#e6bb4f"/><stop offset="1" stop-color="#c9971f"/></linearGradient></defs><path d="M0 46C300 4 620 66 900 40s380-22 540 2v28H0z" fill="url(#gw)"/></svg></div>"""


# ---------------------------------------------------------------- head / chrome
def head(page_title, page_desc, page_key, canonical, title_en, desc_en, extra=""):
    return f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b2545">
<title>{page_title}</title>
<meta name="description" content="{page_desc}">
<link rel="canonical" href="{canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE['brandNameAr']}">
<meta property="og:title" content="{page_title}">
<meta property="og:description" content="{page_desc}">
<meta property="og:locale" content="ar_EG">
<meta property="og:locale:alternate" content="en_US">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="/assets/img/og-cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{page_title}">
<meta name="twitter:description" content="{page_desc}">
<meta name="twitter:image" content="/assets/img/og-cover.jpg">
<link rel="alternate" hreflang="ar" href="{canonical}">
<link rel="alternate" hreflang="en" href="{canonical}{'&' if '?' in canonical else '?'}lang=en">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/favicon.svg">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/assets/css/style.css">
<script src="/assets/js/lang-boot.js"></script>
<script type="application/ld+json" id="ld-default">{{"@context":"https://schema.org","@type":"Person","name":"Hossam Elwardany","alternateName":"حسام الورداني","jobTitle":"HR Consultant | Legal Consultant | Internationally Certified Trainer","url":"/","image":"/assets/img/portrait.jpg","email":"mailto:{SITE['email']}","telephone":"+20{SITE['phone'][1:]}","sameAs":["{SITE['linkedin']}"]}}</script>
{extra}</head>
<body data-page="{page_key}" data-title-ar="{page_title}" data-title-en="{title_en}" data-desc-ar="{page_desc}" data-desc-en="{desc_en}">
<a class="skip-link" href="#main" data-i18n="skip">{AR['skip']}</a>
"""


def header():
    links = "\n".join(
        f'        <a href="{href}" data-nav="{key}" data-i18n="{ui}">{AR[ui]}</a>' for href, ui, key in NAV
    )
    return f"""<header class="site-header" id="siteHeader">
  <div class="container header-inner">
    <a class="brand" href="/" data-i18n-aria="brand_home">
      {BRAND_MARK}
      <span class="brand-text"><b data-brand-line="1">{SITE['brandLinesAr'][0]}</b><span data-brand-line="2">{SITE['brandLinesAr'][1]}</span></span>
    </a>
    <button class="menu-toggle" id="menuToggle" data-i18n-aria="menu" aria-expanded="false" aria-controls="mainNav"><span></span></button>
    <nav class="nav" id="mainNav" data-i18n-aria="nav_label">
{links}
      <div class="lang-switch" role="group" data-i18n-aria="lang_switch">
        <button type="button" data-lang-btn="ar" aria-pressed="true">ع</button>
        <button type="button" data-lang-btn="en" aria-pressed="false">EN</button>
      </div>
      <a class="btn-gold-pill nav-cta" href="/contact"><span data-i18n="cta_contact">{AR['cta_contact']}</span><span class="pill-arrow">{ICON['chat']}</span></a>
    </nav>
  </div>
</header>
"""


def footer():
    socials = "\n".join(
        f'          <a href="{SITE[k]}" data-social="{k}" target="_blank" rel="noopener" aria-label="{k}" hidden>{ICON[k]}</a>'
        for k in ("linkedin", "facebook", "instagram", "youtube", "tiktok")
    )
    return f"""<footer class="site-footer footer-ref">
  <div class="container">
    <div class="footer-row">
      <a class="brand brand--light" href="/">
        {BRAND_MARK}
        <span class="brand-text"><b data-brand-line="1">{SITE['brandLinesAr'][0]}</b><span data-brand-line="2">{SITE['brandLinesAr'][1]}</span></span>
      </a>
      <a class="footer-item" data-contact="email" href="mailto:{SITE['email']}">{ICON['mail']}<span data-setting="email">{SITE['email']}</span></a>
      <a class="footer-item" data-contact="phone" href="tel:+20{SITE['phone'][1:]}">{ICON['phone']}<span data-setting="phone">{SITE['phone']}</span></a>
      <span class="footer-slogan" data-setting="tagline">{SITE['tagline']}</span>
      <div class="footer-social">
{socials}
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> <span data-setting="name-ar">{SITE['nameAr']}</span>. <span data-i18n="footer_rights">{AR['footer_rights']}</span></span>
      <span class="footer-links"><a href="/privacy" data-i18n="footer_privacy">{AR['footer_privacy']}</a> · <a href="/terms" data-i18n="footer_terms">{AR['footer_terms']}</a> · <a href="/admin" data-i18n="footer_admin">{AR['footer_admin']}</a></span>
    </div>
  </div>
</footer>
<a class="float-wa" data-contact="whatsapp" href="https://wa.me/{SITE['whatsapp']}" target="_blank" rel="noopener" data-i18n-aria="footer_wa">{ICON['wa']}<span data-i18n="wa">{AR['wa']}</span></a>
<button class="to-top" id="toTop" data-i18n-aria="to_top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button>
<div class="toast-stack" id="toastStack" aria-live="polite" aria-atomic="false"></div>
<script src="/assets/js/app.js" defer></script>
<script src="/assets/js/immersive.js" defer></script>
</body>
</html>
"""


def page(key, title, desc, canonical, body, extra_head="", title_en="", desc_en=""):
    html = (
        head(title, desc, key, canonical, title_en or title, desc_en or desc, extra_head)
        + header()
        + f'\n<main id="main">\n{body}\n</main>\n'
        + footer()
    )
    (PUB / f"{key}.html").write_text(html, encoding="utf-8")
    return key


def page_hero(crumbs, eyebrow_key, title_key, lead_key):
    cr = "".join(
        f'<li><a href="{u}" data-i18n="crumb_home">{AR["crumb_home"]}</a></li>' if u
        else f'<li aria-current="page" data-i18n="{tkey}">{AR[tkey]}</li>'
        for tkey, u in crumbs
    )
    return f"""<section class="page-hero">
  <div class="container">
    <ol class="breadcrumbs">{cr}</ol>
    <p class="eyebrow" data-i18n="{eyebrow_key}">{AR[eyebrow_key]}</p>
    <h1 data-i18n="{title_key}">{AR[title_key]}</h1>
    <p data-i18n="{lead_key}">{AR[lead_key]}</p>
  </div>
</section>"""


# ---------------------------------------------------------------- home
HOME = f"""
<section class="hero hero-lite" id="hero">
  {SKYLINE}
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow" data-setting="title">{SITE['title']}</p>
      <h1>
        <span class="brand-line" data-brand-line="1">{SITE['brandLinesAr'][0]}</span>
        <span class="brand-line brand-line--2" data-brand-line="2">{SITE['brandLinesAr'][1]}</span>
      </h1>
      <p class="hero-slogan" data-setting="tagline">{SITE['tagline']}</p>
      <ul class="disciplines" data-disciplines></ul>
      <div class="hero-actions">
        <a class="btn-gold-pill" href="/consultation"><span data-i18n="hero_cta">{AR['hero_cta']}</span><span class="pill-arrow">{ICON['arrow']}</span></a>
      </div>
    </div>
    <div class="hero-blocks">{blocks_svg()}</div>
  </div>
  {GOLD_WAVE}
</section>

<section class="section section--services" id="services">
  <div class="container">
    <div class="section-title">
      {t('services_title', 'h2')}
      {t('services_sub', 'p')}
    </div>
    <div class="services-five" data-services-five></div>
  </div>
</section>

<section class="section section--why">
  <div class="container why-grid">
    <div class="why-copy reveal">
      {t('why_title', 'h2')}
      <ul class="why-list" data-why-list></ul>
      <a class="btn-navy-pill" href="/about"><span data-i18n="why_learn">{AR['why_learn']}</span><span class="pill-arrow">{ICON['arrow']}</span></a>
    </div>
    <div class="why-visual reveal reveal-2">
      {why_svg()}
      <div class="quote-panel"><span class="qmark">“</span><p data-why-quote></p></div>
    </div>
  </div>
</section>

<section class="section section--about">
  <div class="container about-lite">
    <div class="about-photo reveal">
      <img data-profile-image src="/assets/img/portrait.jpg" alt="{SITE['nameAr']}" width="561" height="1058" loading="lazy">
    </div>
    <div class="about-copy reveal reveal-2">
      {t('about_title', 'h2')}
      <p class="lead" data-about-lead></p>
      <div data-about-body></div>
      <p class="about-cta"><a class="btn-navy-pill" href="/about"><span data-i18n="about_cta">{AR['about_cta']}</span><span class="pill-arrow">{ICON['arrow']}</span></a></p>
      <div class="about-stats" data-home-stats hidden></div>
    </div>
  </div>
</section>

<section class="section section--clients" id="clients">
  <div class="container">
    <div class="section-title">{t('clients_title', 'h2')}</div>
  </div>
  <div class="clients-strip" data-clients></div>
</section>

<section class="section" data-home-testimonials hidden>
  <div class="container">
    <div class="section-title">{t('testimonials_title', 'h2')}</div>
    <div class="testimonial-wrap" data-testimonials></div>
  </div>
</section>

<section class="section section--cta">
  <div class="container">
    <div class="cta-sky">
      <div>
        <h2 data-i18n="cta_title">{AR['cta_title']}</h2>
        <p data-i18n="cta_sub">{AR['cta_sub']}</p>
      </div>
      <div class="cta-actions">
        <a class="btn-gold-pill" href="/contact"><span data-i18n="cta_contact">{AR['cta_contact']}</span><span class="pill-arrow">{ICON['chat']}</span></a>
      </div>
    </div>
  </div>
</section>
"""

ABOUT = page_hero([("crumb_home", "/"), ("pg_about_title", None)], "pg_about_eyebrow", "pg_about_title", "pg_about_lead") + f"""
<section class="section">
  <div class="container detail-grid">
    <div class="prose" data-about-page>
      <div class="skeleton" style="height:180px"></div>
    </div>
    <aside class="side-panel">
      {t('side_brief', 'h3')}
      <ul class="side-list" data-about-facts></ul>
      <a class="btn btn-primary" style="width:100%" href="/consultation" data-i18n="side_book">{AR['side_book']}</a>
    </aside>
  </div>
</section>
<section class="section section--paper">
  <div class="container">
    <div class="section-head">
      <p class="eyebrow" data-i18n="about_path">{AR['about_path']}</p>
      {t('about_exp_title', 'h2')}
      {t('about_exp_sub', 'p')}
    </div>
    <div data-experience></div>
  </div>
</section>
<section class="section">
  <div class="container grid-2">
    <div>
      <p class="eyebrow" data-i18n="about_edu_eyebrow">{AR['about_edu_eyebrow']}</p>
      {t('about_edu_title', 'h2')}
      <div class="grid-auto" data-education></div>
    </div>
    <div>
      <p class="eyebrow" data-i18n="about_skills_eyebrow">{AR['about_skills_eyebrow']}</p>
      {t('about_skills_title', 'h2')}
      <ul class="pill-list" data-competencies></ul>
      {t('about_langs', 'h3', 'sub-h')}
      <ul class="side-list" data-languages></ul>
    </div>
  </div>
</section>
"""

SERVICES = page_hero([("crumb_home", "/"), ("pg_services_title", None)], "pg_services_eyebrow", "pg_services_title", "pg_services_lead") + f"""
<section class="section">
  <div class="container">
    <div class="toolbar">
      <input type="search" id="serviceSearch" data-i18n-ph="svc_search_ph" placeholder="{AR['svc_search_ph']}" data-i18n-aria="svc_search_ph">
      <div class="filters" data-service-filters></div>
    </div>
    <div class="services-grid" data-services-grid></div>
  </div>
</section>
<section class="section section--paper">
  <div class="container">
    <div class="section-title">
      <p class="eyebrow" data-i18n="method_eyebrow">{AR['method_eyebrow']}</p>
      {t('method_title', 'h2')}
      {t('method_sub', 'p')}
    </div>
    <div class="method" data-method></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="cta-band">
      <div>{t('svc_unsure_title', 'h2')}{t('svc_unsure_sub', 'p')}</div>
      <div class="cta-actions"><a class="btn btn-gold" href="/contact" data-i18n="cta_contact_me">{AR['cta_contact_me']}</a></div>
    </div>
  </div>
</section>
"""

SERVICE_DETAIL = page_hero([("crumb_home", "/"), ("pg_services_title", "/services"), ("sd_service", None)],
                           "sd_service", "sd_service", "sd_service") + f"""
<section class="section">
  <div class="container detail-grid">
    <div class="prose" data-service-detail><div class="skeleton" style="height:220px"></div></div>
    <aside class="side-panel">
      {t('sd_request', 'h3')}
      <p class="muted" style="font-size:.88rem" data-i18n="sd_note">{AR['sd_note']}</p>
      <a class="btn btn-primary" style="width:100%;margin-bottom:.6rem" data-consult-link href="/consultation" data-i18n="hero_cta">{AR['hero_cta']}</a>
      <a class="btn btn-ghost" style="width:100%" data-contact="whatsapp" href="#" target="_blank" rel="noopener" data-i18n="wa">{AR['wa']}</a>
      {t('sd_related', 'h3', 'sub-h')}
      <ul class="side-list" data-related-services></ul>
    </aside>
  </div>
</section>
"""

PROJECTS = page_hero([("crumb_home", "/"), ("pg_projects_title", None)], "pg_projects_eyebrow", "pg_projects_title", "pg_projects_lead") + f"""
<section class="section">
  <div class="container">
    <div class="toolbar">
      <input type="search" id="projectSearch" data-i18n-ph="pr_search_ph" placeholder="{AR['pr_search_ph']}" data-i18n-aria="pr_search_ph">
      <div class="filters" data-project-filters></div>
    </div>
    <div class="grid-3" data-projects-grid></div>
  </div>
</section>
"""

PROJECT_DETAIL = page_hero([("crumb_home", "/"), ("pg_projects_title", "/projects"), ("pr_case", None)],
                           "pr_case", "pr_case", "pr_case") + f"""
<section class="section">
  <div class="container detail-grid">
    <div class="prose" data-project-detail><div class="skeleton" style="height:220px"></div></div>
    <aside class="side-panel">
      {t('pr_meta_title', 'h3')}
      <ul class="side-list" data-project-meta></ul>
      <a class="btn btn-primary" style="width:100%" href="/consultation" data-i18n="pr_cta">{AR['pr_cta']}</a>
    </aside>
  </div>
</section>
"""

BOOKS = page_hero([("crumb_home", "/"), ("pg_books_title", None)], "pg_books_eyebrow", "pg_books_title", "pg_books_lead") + """
<section class="section">
  <div class="container">
    <div class="books-grid" data-books-grid></div>
  </div>
</section>
"""

CERTS = page_hero([("crumb_home", "/"), ("pg_certs_title", None)], "pg_certs_eyebrow", "pg_certs_title", "pg_certs_lead") + f"""
<section class="section">
  <div class="container">
    <div class="toolbar">
      <input type="search" id="certSearch" data-i18n-ph="cert_search_ph" placeholder="{AR['cert_search_ph']}" data-i18n-aria="cert_search_ph">
      <div class="filters" data-cert-filters></div>
    </div>
    <p class="muted" id="certGalleryNote" style="font-size:.85rem;margin:-.6rem 0 1.2rem" data-i18n="cert_gallery_note">{AR['cert_gallery_note']}</p>
    <div class="certs-grid" data-certs-grid></div>
    <div style="margin-top:2rem">
      {t('cert_list_title', 'h2', 'sub-h')}
      <ul class="credentials-list" data-credentials-list></ul>
    </div>
  </div>
</section>
"""

ARTICLES = page_hero([("crumb_home", "/"), ("pg_articles_title", None)], "pg_articles_eyebrow", "pg_articles_title", "pg_articles_lead") + f"""
<section class="section">
  <div class="container">
    <div class="toolbar">
      <input type="search" id="articleSearch" data-i18n-ph="art_search_ph" placeholder="{AR['art_search_ph']}" data-i18n-aria="art_search_ph">
      <div class="filters" data-article-filters></div>
    </div>
    <div class="articles-grid" data-articles-grid></div>
  </div>
</section>
"""

ARTICLE_DETAIL = page_hero([("crumb_home", "/"), ("pg_articles_title", "/articles"), ("pg_articles_eyebrow", None)],
                           "pg_articles_eyebrow", "pg_articles_title", "pg_articles_lead") + f"""
<section class="section">
  <div class="container detail-grid">
    <article class="prose" data-article-detail><div class="skeleton" style="height:220px"></div></article>
    <aside class="side-panel">
      {t('art_share', 'h3')}
      <p class="muted" style="font-size:.86rem" data-i18n="art_share_sub">{AR['art_share_sub']}</p>
      <div class="footer-social" style="margin:0 0 1rem">
        <a data-share="linkedin" href="#" data-i18n-aria="art_share_li">{ICON['linkedin']}</a>
        <a data-share="whatsapp" href="#" data-i18n-aria="art_share_wa">{ICON['wa']}</a>
        <a data-share="copy" href="#" data-i18n-aria="art_copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H6a2 2 0 0 0-2 2v9"/></svg></a>
      </div>
      {t('art_related', 'h3')}
      <ul class="side-list" data-related-articles></ul>
    </aside>
  </div>
</section>
"""

CONTACT = page_hero([("crumb_home", "/"), ("pg_contact_title", None)], "pg_contact_eyebrow", "pg_contact_title", "pg_contact_lead") + f"""
<section class="section">
  <div class="container contact-grid">
    <div>
      {t('ct_data_title', 'h2', 'sub-h')}
      <div class="contact-cards" data-contact-cards></div>
      <div class="notice info" style="margin-top:1.2rem">
        <b data-i18n="ct_notice_b">{AR['ct_notice_b']}</b> <span data-i18n="ct_notice">{AR['ct_notice']}</span>
      </div>
    </div>
    <div class="form-card">
      {t('ct_form_title', 'h2', 'sub-h')}
      <p class="muted" style="font-size:.88rem" data-i18n="ct_required">{AR['ct_required']}</p>
      <form data-lead-form data-form-type="contact" novalidate>
        <div class="form-grid">
          <div class="field"><label for="cName" data-i18n="f_name">{AR['f_name']}</label><input id="cName" name="name" autocomplete="name" required><span class="err" data-i18n="err_name">{AR['err_name']}</span></div>
          <div class="field"><label for="cPhone" data-i18n="f_phone">{AR['f_phone']}</label><input id="cPhone" name="phone" inputmode="tel" autocomplete="tel" required placeholder="01xxxxxxxxx"><span class="err" data-i18n="err_phone">{AR['err_phone']}</span></div>
          <div class="field"><label for="cEmail" data-i18n="f_email">{AR['f_email']}</label><input id="cEmail" name="email" type="email" autocomplete="email"><span class="err" data-i18n="err_email">{AR['err_email']}</span></div>
          <div class="field"><label for="cService" data-i18n="f_service">{AR['f_service']}</label><select id="cService" name="service" data-service-options><option value="" data-i18n="f_service_pick">{AR['f_service_pick']}</option></select></div>
          <div class="field full"><label for="cMsg" data-i18n="f_msg">{AR['f_msg']}</label><textarea id="cMsg" name="message" required></textarea><span class="err" data-i18n="err_msg">{AR['err_msg']}</span></div>
        </div>
        <div class="hp-field" aria-hidden="true"><label for="cWebsite">Website</label><input id="cWebsite" name="website" tabindex="-1" autocomplete="off"></div>
        <div class="form-foot">
          <button class="btn btn-primary" type="submit" data-i18n="f_submit">{AR['f_submit']}</button>
          <small><span data-i18n="f_privacy_note">{AR['f_privacy_note']}</span> <a href="/privacy" data-i18n="footer_privacy">{AR['footer_privacy']}</a>.</small>
        </div>
        <p class="notice" data-form-status hidden></p>
      </form>
    </div>
  </div>
</section>
"""

CONSULTATION = page_hero([("crumb_home", "/"), ("pg_consult_title", None)], "pg_consult_eyebrow", "pg_consult_title", "pg_consult_lead") + f"""
<section class="section">
  <div class="container contact-grid">
    <div class="form-card" style="order:1">
      {t('cq_title', 'h2', 'sub-h')}
      <p class="muted" style="font-size:.88rem" data-i18n="ct_required">{AR['ct_required']}</p>
      <form data-lead-form data-form-type="consultation" novalidate>
        <div class="form-grid">
          <div class="field"><label for="qName" data-i18n="f_name">{AR['f_name']}</label><input id="qName" name="name" autocomplete="name" required><span class="err" data-i18n="err_name">{AR['err_name']}</span></div>
          <div class="field"><label for="qPhone" data-i18n="f_phone">{AR['f_phone']}</label><input id="qPhone" name="phone" inputmode="tel" autocomplete="tel" required placeholder="01xxxxxxxxx"><span class="err" data-i18n="err_phone">{AR['err_phone']}</span></div>
          <div class="field"><label for="qEmail" data-i18n="f_email">{AR['f_email']}</label><input id="qEmail" name="email" type="email" autocomplete="email"><span class="err" data-i18n="err_email">{AR['err_email']}</span></div>
          <div class="field"><label for="qOrg" data-i18n="cq_org">{AR['cq_org']}</label><input id="qOrg" name="organization" autocomplete="organization"></div>
          <div class="field"><label for="qService" data-i18n="cq_service">{AR['cq_service']}</label><select id="qService" name="service" data-service-options required><option value="" data-i18n="f_service_pick">{AR['f_service_pick']}</option></select><span class="err" data-i18n="err_service">{AR['err_service']}</span></div>
          <div class="field"><label for="qDate" data-i18n="cq_date">{AR['cq_date']}</label><input id="qDate" name="preferredDate" type="date"></div>
          <div class="field"><label for="qTime" data-i18n="cq_time">{AR['cq_time']}</label><input id="qTime" name="preferredTime" type="time"></div>
          <div class="field full"><label for="qMsg" data-i18n="cq_details">{AR['cq_details']}</label><textarea id="qMsg" name="message" required data-i18n-ph="cq_details_ph" placeholder="{AR['cq_details_ph']}"></textarea><span class="err" data-i18n="err_msg">{AR['err_msg']}</span></div>
        </div>
        <div class="hp-field" aria-hidden="true"><label for="qWebsite">Website</label><input id="qWebsite" name="website" tabindex="-1" autocomplete="off"></div>
        <div class="form-foot">
          <button class="btn btn-primary" type="submit" data-i18n="cq_submit">{AR['cq_submit']}</button>
          <small data-i18n="cq_note">{AR['cq_note']}</small>
        </div>
        <p class="notice" data-form-status hidden></p>
      </form>
    </div>
    <div style="order:2">
      {t('cq_after', 'h2', 'sub-h')}
      <ul class="side-list" data-next-steps></ul>
      <div class="contact-cards" data-contact-cards></div>
    </div>
  </div>
</section>
"""

LEGAL_SHELL = f"""<section class="section">
  <div class="container" style="max-width:820px">
    <div class="prose" data-legal>
      <div class="skeleton" style="height:220px"></div>
    </div>
  </div>
</section>"""

PRIVACY = page_hero([("crumb_home", "/"), ("pg_privacy_title", None)], "pg_privacy_eyebrow", "pg_privacy_title", "pg_privacy_lead") + LEGAL_SHELL
TERMS = page_hero([("crumb_home", "/"), ("pg_terms_title", None)], "pg_terms_eyebrow", "pg_terms_title", "pg_terms_lead") + LEGAL_SHELL

NOT_FOUND = f"""<section class="section" style="min-height:60vh;display:grid;place-items:center">
  <div class="container center">
    <p class="eyebrow" style="justify-content:center">404</p>
    {t('nf_title', 'h1')}
    {t('nf_lead', 'p', 'lead')}
    <p><a class="btn btn-primary" href="/" data-i18n="nf_home">{AR['nf_home']}</a> <a class="btn btn-ghost" href="/contact" data-i18n="cta_contact_me">{AR['cta_contact_me']}</a></p>
  </div>
</section>"""

EN_SEO = SITE["en"]["seo"]

PAGES = [
    ("index", SITE["seo"]["metaTitle"], SITE["seo"]["metaDescription"], "/", HOME,
     EN_SEO["metaTitle"], EN_SEO["metaDescription"]),
    ("about", f"من أنا | {SITE['nameAr']}", "المسيرة المهنية للمستشار حسام الورداني: موارد بشرية، استشارات قانونية، تدريب، وخبرة تشغيلية منذ 2017.", "/about", ABOUT,
     "About | Hossam Elwardany", "Hossam Elwardany's career: human resources, legal consulting, training and operational experience since 2017."),
    ("services", f"الخدمات | {SITE['nameAr']}", "خدمات الموارد البشرية والاستشارات القانونية والتدريب والذكاء الاصطناعي في الموارد البشرية.", "/services", SERVICES,
     "Services | Hossam Elwardany", "HR consulting, legal consulting, training and AI in human resources."),
    ("service", f"خدمة | {SITE['nameAr']}", "تفاصيل خدمة من خدمات المستشار حسام الورداني.", "/services", SERVICE_DETAIL,
     "Service | Hossam Elwardany", "Details of a service by Hossam Elwardany."),
    ("projects", f"المشروعات | {SITE['nameAr']}", "حالات عمل ودراسات حالة في الموارد البشرية والتطوير التنظيمي.", "/projects", PROJECTS,
     "Projects | Hossam Elwardany", "Case studies in human resources and organizational development."),
    ("project", f"دراسة حالة | {SITE['nameAr']}", "تفاصيل مشروع ودراسة حالة.", "/projects", PROJECT_DETAIL,
     "Case study | Hossam Elwardany", "Project and case study details."),
    ("books", f"المؤلفات | {SITE['nameAr']}", "كتب ومشروعات فكرية في الموارد البشرية والذكاء الاصطناعي وبنية المؤسسات.", "/books", BOOKS,
     "Books | Hossam Elwardany", "Books and writing projects on HR, AI and how organizations work."),
    ("certificates", f"الشهادات | {SITE['nameAr']}", "الشهادات والاعتمادات المهنية للمستشار حسام الورداني.", "/certificates", CERTS,
     "Certificates | Hossam Elwardany", "Professional certificates and accreditations."),
    ("articles", f"المقالات | {SITE['nameAr']}", "مقالات في الموارد البشرية والقانون والذكاء الاصطناعي والتطوير المؤسسي.", "/articles", ARTICLES,
     "Articles | Hossam Elwardany", "Articles on HR, law, AI and organizational development."),
    ("article", f"مقال | {SITE['nameAr']}", "مقال من مقالات المستشار حسام الورداني.", "/articles", ARTICLE_DETAIL,
     "Article | Hossam Elwardany", "An article by Hossam Elwardany."),
    ("contact", f"تواصل | {SITE['nameAr']}", "تواصل مع المستشار حسام الورداني عبر النموذج أو واتساب أو البريد أو الهاتف.", "/contact", CONTACT,
     "Contact | Hossam Elwardany", "Contact Hossam Elwardany by form, WhatsApp, email or phone."),
    ("consultation", f"طلب استشارة | {SITE['nameAr']}", "أرسل طلب استشارة موارد بشرية أو قانونية أو تدريبية.", "/consultation", CONSULTATION,
     "Request a consultation | Hossam Elwardany", "Send a request for HR, legal or training consulting."),
    ("privacy", f"سياسة الخصوصية | {SITE['nameAr']}", "سياسة الخصوصية وكيفية التعامل مع البيانات المرسلة عبر الموقع.", "/privacy", PRIVACY,
     "Privacy Policy | Hossam Elwardany", "Privacy policy and how data sent through the site is handled."),
    ("terms", f"الشروط والأحكام | {SITE['nameAr']}", "شروط استخدام الموقع والخدمات.", "/terms", TERMS,
     "Terms & Conditions | Hossam Elwardany", "Terms for using the site and its services."),
    ("404", f"الصفحة غير موجودة | {SITE['nameAr']}", "الصفحة المطلوبة غير متوفرة.", "/404", NOT_FOUND,
     "Page not found | Hossam Elwardany", "The requested page is not available."),
]

if __name__ == "__main__":
    # keep the interface dictionary inside the data file so the runtime and the
    # shells always share one source of truth
    DB["ui"] = UI
    (ROOT / "data" / "db.json").write_text(json.dumps(DB, ensure_ascii=False, indent=2), encoding="utf-8")
    for key, title, desc, canon, body, title_en, desc_en in PAGES:
        page(key, title, desc, canon, body, title_en=title_en, desc_en=desc_en)
    print(f"built {len(PAGES)} pages into {PUB}")
