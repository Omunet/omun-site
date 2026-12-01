#!/usr/bin/env python3
"""Writes the Projects, Supporting and Branding pages in all four languages.

Each page is the same language shell as that language's privacy page, with a
tile grid in <main>. Tiles come from js/pages.js, so adding a tile never needs
this script. Run it only to change a shell, a title, or the page list:

    python3 tools/gen-pages.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = ["en", "fr", "es", "ca"]
PAGES = ["projects", "supporting", "branding"]
NAMES = {
    "en": {"projects": "Projects", "supporting": "Supporting", "branding": "Branding"},
    "fr": {"projects": "Projets", "supporting": "Soutiens", "branding": "Branding"},
    "es": {"projects": "Proyectos", "supporting": "Apoyos", "branding": "Branding"},
    "ca": {"projects": "Projectes", "supporting": "Suports", "branding": "Branding"},
}
LOGOS = {"en": "Logos", "fr": "Logos", "es": "Logotipos", "ca": "Logotips"}
NOSCRIPT = {
    "en": "Turn on JavaScript to see this page.",
    "fr": "Activez JavaScript pour voir cette page.",
    "es": "Activa JavaScript para ver esta página.",
    "ca": "Activa JavaScript per veure aquesta pàgina.",
}


def prefix(lang):
    return "" if lang == "en" else "/" + lang


def build(lang, page):
    src = (ROOT / prefix(lang).lstrip("/") / "privacy" / "index.html").read_text(encoding="utf-8")
    name = NAMES[lang][page]
    title = f"{name} — Omun"
    h = src

    h = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", h, count=1)
    h = re.sub(r'(<meta name="description" content=")[^"]*(")', rf"\g<1>{title}\2", h, count=1)

    # Head URLs, language switcher and the saved-language redirect: privacy -> page.
    def swap_line(line):
        if any(k in line for k in ('rel="canonical"', 'rel="alternate"', 'property="og:url"',
                                   'role="option"', 'location.replace', 'path ===')):
            return line.replace("privacy/", f"{page}/")
        return line

    h = "\n".join(swap_line(l) for l in h.split("\n"))
    h = h.replace('<body data-page="privacy">', f'<body data-page="{page}">')
    h = h.replace('<link rel="stylesheet" href="/css/styles.css">',
                  '<link rel="stylesheet" href="/css/styles.css">\n  <link rel="stylesheet" href="/css/projects.css">', 1)

    home = (prefix(lang) or "") + "/"
    section = ""
    if page == "branding":
        section = f'\n    <h2 class="section-heading" data-i18n="branding.logos">{LOGOS[lang]}</h2>'
    main = (
        f'<main class="projects-page" id="content">\n'
        f'    <p class="legal-home"><a href="{home}">Omun</a></p>\n'
        f'    <h1 data-i18n="{page}.heading">{name}</h1>{section}\n'
        f'    <noscript><p class="project-fallback">{NOSCRIPT[lang]}</p></noscript>\n'
        f'    <ul class="project-grid" id="project-grid" aria-label="{name}"></ul>\n'
        f'  </main>'
    )
    h = re.sub(r"<main class=\"legal-page\".*?</main>", lambda m: main, h, count=1, flags=re.S)
    # The footer keeps its Privacy link; only the "current page" mark goes.
    h = h.replace(' data-i18n="legal.privacy" aria-current="page"', ' data-i18n="legal.privacy"')
    h = h.replace('<script src="/js/contact.js"></script>',
                  '<script src="/js/contact.js"></script>\n  <script src="/js/pages.js"></script>', 1)

    out = ROOT / prefix(lang).lstrip("/") / page / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(h, encoding="utf-8")
    return out


def sitemap():
    path = ROOT / "sitemap.xml"
    xml = path.read_text(encoding="utf-8")
    xml = re.sub(r"\s*<url>\s*<loc>https://omun\.net/(?:(?:fr|es|ca)/)?(?:projects|supporting|branding)/</loc>.*?</url>", "", xml, flags=re.S)
    blocks = ""
    for page in PAGES:
        alts = "\n".join(
            f'    <xhtml:link rel="alternate" hreflang="{l}" href="https://omun.net{prefix(l)}/{page}/"/>' for l in LANGS
        ) + f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="https://omun.net/{page}/"/>'
        for lang in LANGS:
            blocks += f"  <url>\n    <loc>https://omun.net{prefix(lang)}/{page}/</loc>\n{alts}\n  </url>\n"
    xml = xml.replace("</urlset>", blocks + "</urlset>")
    path.write_text(xml, encoding="utf-8")


if __name__ == "__main__":
    for p in PAGES:
        for l in LANGS:
            print("wrote", build(l, p).relative_to(ROOT))
    sitemap()
    print("updated sitemap.xml")
