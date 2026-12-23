#!/usr/bin/env python3
"""Build books/index.html and ar/books/index.html from books/catalog.json.

Run from the repo root (build-site.sh calls it). Each catalog entry has:
  url, title, subtitle, category
Categories map to page sections:
  color        -> colouring books
  stories      -> children's stories
  tota-color   -> Tota section
  tota-story   -> Tota section
  work         -> practical guides
Anything with an unknown category is appended to the Tota-agnostic "other" list
so a new category never silently disappears from the page.

Covers are optional: books/covers/<slug>.jpg is used when present.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
BOOKS = os.path.join(ROOT, "books")
CATALOG = os.path.join(BOOKS, "catalog.json")
COVERS = os.path.join(BOOKS, "covers")

H2 = '<h2 style="font-size:clamp(20px,2.2vw,26px)">%s</h2>'
LEAD = '<p class="lead" style="max-width:70ch">%s</p>'
EMPTY = ('<p class="note" style="margin-top:10px">%s</p>')
GRID_OPEN = '<div class="grid grid--3" style="margin-top:14px">'

CARD = (
    '<a class="card card--flat card--mini book" href="{url}" rel="noopener" target="_blank">'
    '{img}'
    '<h4 style="font-size:17px;margin-bottom:4px">{title}</h4>'
    '<p class="muted" style="font-size:14px">{subtitle}</p>'
    '<span class="card__foot">{cta}</span></a>'
)
IMG = ('<div class="book-cover-frame" style="display:block;width:100%;aspect-ratio:720/1018;overflow:hidden;'
       'background:#111827;border-radius:10px;margin-bottom:10px">'
       '<img src="{prefix}books/covers/{slug}.jpg" alt="" loading="lazy" width="720" height="1018" '
       'style="display:block;width:100%;height:100%;object-fit:contain"></div>')

LOCALES = {
    "en": {
        "img": "../",
        "template": os.path.join(ROOT, "books-index.template.html"),
        "out": os.path.join(BOOKS, "index.html"),
        "cta": "Buy \u2192",
        "empty": "No release yet. New titles are added here as they publish.",
        "sections": [
            ("coloring", "Colouring books",
             "Big, clear drawings for young children, printed or on a tablet.",
             ["color"]),
            ("stories", "Children's stories",
             "Short stories with a value at the centre, in clear Arabic.",
             ["stories"]),
            ("tota", "\u062d\u0643\u0627\u064a\u0627\u062a \u062a\u0648\u062a\u0627",
             "Tota's Tales \u2014 the books built on the Tota character: stories and colouring books together.",
             ["tota-story", "tota-color"]),
            ("activity", "Activity books",
             "Puzzles, tracing and practice pages.",
             []),
            ("educational", "Educational and practical guides",
             "Short, practical guides on work, study and productivity.",
             ["work"]),
            ("islamic", "Islamic titles",
             "Adhkar and values, kept simple for young readers.",
             []),
        ],
    },
    "ar": {
        "img": "../../",
        "template": os.path.join(ROOT, "ar-books-index.template.html"),
        "out": os.path.join(ROOT, "ar", "books", "index.html"),
        "cta": "\u0627\u0634\u062a\u0631\u064a \u2192",
        "empty": "\u0645\u0641\u064a\u0634 \u0625\u0635\u062f\u0627\u0631 \u0644\u0633\u0651\u0647. \u0627\u0644\u0639\u0646\u0627\u0648\u064a\u0646 \u0627\u0644\u062c\u062f\u064a\u062f\u0629 \u0628\u062a\u062a\u0636\u0627\u0641 \u0647\u0646\u0627 \u0623\u0648\u0644 \u0645\u0627 \u062a\u0646\u0632\u0644.",
        "sections": [
            ("coloring", "\u0643\u062a\u0628 \u0627\u0644\u062a\u0644\u0648\u064a\u0646",
             "\u0631\u0633\u0648\u0645\u0627\u062a \u0643\u0628\u064a\u0631\u0629 \u0648\u0648\u0627\u0636\u062d\u0629 \u0644\u0644\u0623\u0637\u0641\u0627\u0644 \u0627\u0644\u0635\u063a\u0627\u0631\u060c \u0644\u0644\u0637\u0628\u0639 \u0623\u0648 \u0639\u0644\u0649 \u0627\u0644\u062a\u0627\u0628\u0644\u062a.",
             ["color"]),
            ("stories", "\u0642\u0635\u0635 \u0627\u0644\u0623\u0637\u0641\u0627\u0644",
             "\u0642\u0635\u0635 \u0642\u0635\u064a\u0631\u0629 \u0645\u062d\u0648\u0631\u0647\u0627 \u0642\u064a\u0645\u0629\u060c \u0628\u0639\u0631\u0628\u064a \u0648\u0627\u0636\u062d.",
             ["stories"]),
            ("tota", "\u062d\u0643\u0627\u064a\u0627\u062a \u062a\u0648\u062a\u0627",
             "\u0643\u062a\u0628 \u062a\u0648\u062a\u0627: \u0642\u0635\u0635 \u0648\u0643\u062a\u0628 \u062a\u0644\u0648\u064a\u0646 \u0628\u0646\u0641\u0633 \u0627\u0644\u0634\u062e\u0635\u064a\u0627\u062a \u0648\u0627\u0644\u0631\u0633\u0648\u0645\u0627\u062a.",
             ["tota-story", "tota-color"]),
            ("activity", "\u0643\u062a\u0628 \u0627\u0644\u0623\u0646\u0634\u0637\u0629",
             "\u0623\u0644\u0639\u0627\u0628 \u0648\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0648\u062a\u062a\u0628\u0639 \u062e\u0637\u0648\u0637.",
             []),
            ("educational", "\u0643\u062a\u0628 \u062a\u0639\u0644\u064a\u0645\u064a\u0629 \u0648\u0639\u0645\u0644\u064a\u0629",
             "\u0623\u062f\u0644\u0629 \u0642\u0635\u064a\u0631\u0629 \u0648\u0639\u0645\u0644\u064a\u0629 \u0639\u0646 \u0627\u0644\u0634\u063a\u0644 \u0648\u0627\u0644\u0645\u0630\u0627\u0643\u0631\u0629 \u0648\u0627\u0644\u0625\u0646\u062a\u0627\u062c\u064a\u0629.",
             ["work"]),
            ("islamic", "\u0625\u0635\u062f\u0627\u0631\u0627\u062a \u0625\u0633\u0644\u0627\u0645\u064a\u0629",
             "\u0623\u0630\u0643\u0627\u0631 \u0648\u0642\u064a\u0645 \u0628\u0634\u0643\u0644 \u0645\u0628\u0633\u0651\u0637 \u0644\u0644\u0635\u063a\u0627\u0631.",
             []),
        ],
    },
}


def slug_of(url):
    """Last path segment of a store URL, used for the cover file name."""
    path = re.sub(r"[?#].*$", "", url).rstrip("/")
    return path.rsplit("/", 1)[-1]


def cover_of(entry):
    """Cover file stem: an explicit "cover" field wins, else the store slug."""
    if entry.get("cover"):
        return entry["cover"].rsplit(".", 1)[0]
    return slug_of(entry["url"])


def card(entry, cta, prefix):
    url = html.escape(entry["url"], quote=True)
    slug = cover_of(entry)
    img = IMG.format(slug=html.escape(slug), prefix=prefix) if os.path.exists(os.path.join(COVERS, slug + ".jpg")) else ""
    return CARD.format(
        url=url,
        img=img,
        title=html.escape(entry.get("title", "")),
        subtitle=html.escape(entry.get("subtitle", "")),
        cta=cta,
    )


def build_sections(entries, locale):
    conf = LOCALES[locale]
    by_cat = {}
    known = set()
    for sec in conf["sections"]:
        for cat in sec[3]:
            known.add(cat)
    for e in entries:
        by_cat.setdefault(e.get("category", ""), []).append(e)
    # Unknown categories go to the Tota/other bucket rather than vanishing.
    unknown = [e for cat, items in by_cat.items() if cat not in known for e in items]

    out = []
    used_unknown = False
    for sid, title, lead, cats in conf["sections"]:
        items = [e for c in cats for e in by_cat.get(c, [])]
        if sid == "tota" and unknown:
            items += unknown
            used_unknown = True
        out.append('<section class="section section--tight" id="%s"><div class="wrap">' % sid)
        out.append(H2 % html.escape(title))
        out.append(LEAD % html.escape(lead))
        if items:
            out.append(GRID_OPEN)
            out.extend(card(e, conf["cta"], conf["img"]) for e in items)
            out.append("</div>")
        else:
            out.append(EMPTY % html.escape(conf["empty"]))
        out.append("</div></section>")
    if unknown and not used_unknown:
        out.append('<section class="section section--tight" id="more"><div class="wrap">')
        out.append(H2 % "More titles")
        out.append(GRID_OPEN)
        out.extend(card(e, conf["cta"], conf["img"]) for e in unknown)
        out.append("</div></div></section>")
    return "\n".join(out)


HOME = {
    "en": {"file": "index.html", "img": "books/covers/%s.jpg", "count": 6},
    "ar": {"file": "ar/index.html", "img": "../books/covers/%s.jpg", "count": 6},
}
HOME_ORDER = ["tota-story", "stories", "tota-color", "color", "work"]
HOME_IMG = ('<div class="book-cover-frame" style="display:block;width:100%;aspect-ratio:720/1018;overflow:hidden;'
            'background:#111827;border-radius:10px;margin-bottom:10px">'
            '<img src="{src}" alt="" loading="lazy" width="720" height="1018" '
            'style="display:block;width:100%;height:100%;object-fit:contain"></div>')


def home_cards(entries, locale):
    conf = HOME[locale]
    pick = []
    for cat in HOME_ORDER:
        pick.extend([e for e in entries if e.get("category") == cat])
    chosen, seen = [], set()
    for e in pick:
        if e["url"] in seen:
            continue
        seen.add(e["url"])
        chosen.append(e)
        if len(chosen) >= conf["count"]:
            break
    out = [GRID_OPEN]
    for e in chosen:
        slug = cover_of(e)
        img = ""
        if os.path.exists(os.path.join(COVERS, slug + ".jpg")):
            img = HOME_IMG.format(src=conf["img"] % html.escape(slug))
        out.append(CARD.format(
            url=html.escape(e["url"], quote=True),
            img=img,
            title=html.escape(e.get("title", "")),
            subtitle=html.escape(e.get("subtitle", "")),
            cta=LOCALES[locale]["cta"],
        ))
    out.append("</div>")
    return "\n".join(out)


def write_home(entries, locale):
    conf = HOME[locale]
    path = os.path.join(ROOT, conf["file"])
    with open(path, encoding="utf-8") as fh:
        page = fh.read()
    start, end = "<!--BOOKS_HOME_START-->", "<!--BOOKS_HOME_END-->"
    if start not in page or end not in page:
        sys.exit("missing home markers in " + conf["file"])
    page = re.sub(re.escape(start) + r".*?" + re.escape(end),
                  start + "\n" + home_cards(entries, locale) + "\n" + end, page, flags=re.S)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(page)
    print("wrote %s home section" % conf["file"])


def main():
    with open(CATALOG, encoding="utf-8") as fh:
        entries = json.load(fh)
    if not isinstance(entries, list):
        sys.exit("catalog.json must be a list")

    for locale in ("en", "ar"):
        conf = LOCALES[locale]
        with open(conf["template"], encoding="utf-8") as fh:
            tpl = fh.read()
        if "<!--BOOKS_SECTIONS-->" not in tpl:
            sys.exit("missing <!--BOOKS_SECTIONS--> marker in " + conf["template"])
        page = tpl.replace("<!--BOOKS_SECTIONS-->", build_sections(entries, locale))
        with open(conf["out"], "w", encoding="utf-8") as fh:
            fh.write(page)
        print("wrote %s (%d entries)" % (os.path.relpath(conf["out"], ROOT), len(entries)))
        write_home(entries, locale)


if __name__ == "__main__":
    main()
