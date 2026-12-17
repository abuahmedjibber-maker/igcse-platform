#!/usr/bin/env python3
"""
Adds search and social-sharing metadata to every content page that lacks it:
meta description, canonical URL, favicon, Open Graph and Twitter card tags.

    python3 tools/add_meta.py          # apply
    python3 tools/add_meta.py --check  # report only
    python3 tools/add_meta.py lessons grammar  # only these folders

Idempotent: a page that already has the block (marked <!-- platform-meta -->)
is left alone, and existing tags (description, icon, og:*) are never replaced.
Descriptions are built from each page's own <title> plus a sentence that is
true for every page of that family (checked against the pages).
"""
import glob
import html
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://abuahmedjibber-maker.github.io/igcse-platform/"
OG_IMAGE = SITE + "assets/og-image.jpg"
MARK = "<!-- platform-meta -->"
os.chdir(ROOT)
CHECK = "--check" in sys.argv
ONLY = [a.strip("/") for a in sys.argv[1:] if not a.startswith("--")]  # optional folder filters


def page_title(s):
    m = re.search(r"<title>(.*?)</title>", s, re.S | re.I)
    return html.unescape(re.sub(r"\s+", " ", m.group(1)).strip()) if m else ""


def clean(t):
    t = re.sub(r"\s·\s(Dr\.|Mr\.) Jibber Ahmed Mohammed$", "", t)
    t = re.sub(r"\s·\sLIS Sudan$", "", t)
    return t.strip()


def sent(x):
    """End a title as a sentence without doubling its own punctuation."""
    return x if x[-1:] in ".?!" else x + "."


def describe(path, t):
    d = path.split("/")
    fam = d[0]
    if fam == "lessons" and len(d) == 3:
        return (f"Interactive classroom lesson — {sent(t)} English as a Second Language for Cambridge IGCSE™ "
                "with click-to-reveal answers, Word Lab flashcards and a Unit Challenge.")
    if fam == "worksheets" and len(d) == 3:
        return (f"Six live worksheets for {t} — IGCSE English as a Second Language practice. "
                "Win a gold, silver or bronze medal in every lesson.")
    if fam == "listening" and len(d) == 3:
        if "Listening Test" in t:
            return f"{t} with speaking practice. Each recording can be played twice."
        return f"{t}: live listening test with speaking practice. Each recording can be played twice."
    if fam == "reading-tests" and len(d) == 3:
        name = re.sub(r"^IGCSE ESL (Reading|Grammar)\s[–-]\s", "", t)
        if "Grammar" in t:
            return f"Interactive grammar practice — {sent(name)} IGCSE English as a Second Language, with an instant score."
        return (f"Self-marking IGCSE ESL reading test — {sent(name)} Answer questions on the coursebook text "
                "and see your score when you submit.")
    if fam == "writing-tasks" and len(d) == 3:
        name = re.sub(r"^IGCSE ESL Writing Studio\s[–-]\s", "", t)
        return (f"IGCSE ESL writing studio — {sent(name)} Writing tasks with a live checklist that turns green "
                "as you include what each task needs.")
    if fam == "geography6" and len(d) == 3:
        name = re.sub(r"^Geography 6 Reading\s[–-]\s", "", t)
        return f"Self-marking Geography 6 reading test — {sent(name)} Read the Student Book pages, answer and see your score."
    if fam == "grammar" and len(d) >= 3 and d[-2] not in ("tenses", "conditionals", "grammar"):
        return f"Interactive grammar lab: {sent(t)} A clear language focus and auto-marked questions with an instant score."
    if fam == "speaking" and len(d) == 3:
        return ("Photo speaking test: 10 photos, 30 seconds to think and 1 minute to speak, voice recording, "
                "model answers and marking.")
    return None


changed, skipped = [], []
for p in sorted(glob.glob("**/index.html", recursive=True)):
    folder = os.path.dirname(p)
    if not folder or folder.startswith("app") or re.fullmatch(r"[tc]\d*", folder):
        continue  # home page and app have their own tags; short links are redirects
    if ONLY and not any(folder == o or folder.startswith(o + "/") for o in ONLY):
        continue
    s = open(p, encoding="utf-8").read()
    if MARK in s:
        skipped.append(p)
        continue
    t = clean(page_title(s))
    depth = folder.count("/") + 1
    rel = "../" * depth
    url = SITE + folder + "/"
    tags = [MARK]
    desc = None
    m = re.search(r'<meta\s+name=["\']description["\']\s+content=["\']([^"\']*)', s, re.I)
    if m:
        desc = html.unescape(m.group(1))
    else:
        desc = describe(p, t)
        if desc:
            tags.append(f'<meta name="description" content="{html.escape(desc)}">')
    if not re.search(r'rel=["\']canonical', s, re.I):
        tags.append(f'<link rel="canonical" href="{url}">')
    if not re.search(r'rel=["\'](shortcut )?icon', s, re.I):
        tags.append(f'<link rel="icon" type="image/png" sizes="32x32" href="{rel}assets/favicon-32.png">')
    if not re.search(r'rel=["\']apple-touch-icon', s, re.I):
        tags.append(f'<link rel="apple-touch-icon" href="{rel}assets/apple-touch-icon.png">')
    if not re.search(r'property=["\']og:', s, re.I):
        tags += [
            '<meta property="og:type" content="website">',
            '<meta property="og:site_name" content="IGCSE Educational Platform">',
            f'<meta property="og:title" content="{html.escape(t)}">',
        ]
        if desc:
            tags.append(f'<meta property="og:description" content="{html.escape(desc)}">')
        tags += [
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{OG_IMAGE}">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]
    if len(tags) == 1:
        skipped.append(p)
        continue
    block = "\n".join(tags) + "\n"
    i = s.lower().find("</head>")
    if i < 0:
        print("no </head>:", p)
        continue
    s = s[:i] + block + s[i:]
    changed.append(p)
    if not CHECK:
        with open(p, "w", encoding="utf-8") as f:
            f.write(s)

print(f"{'would change' if CHECK else 'changed'}: {len(changed)} · already done or nothing to add: {len(skipped)}")
