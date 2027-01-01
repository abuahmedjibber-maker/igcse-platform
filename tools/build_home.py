#!/usr/bin/env python3
"""
Rebuilds the generated parts of the home page (index.html) and sitemap.xml
from the pages that actually exist in this repository.

Run from the repository root after adding or renaming pages:

    python3 tools/build_home.py

It rewrites only the regions between these markers in index.html:
    <!-- build:stats -->   … <!-- /build:stats -->
    <!-- build:counts -->  … <!-- /build:counts -->   (data for the section cards)
    <!-- build:matrix -->  … <!-- /build:matrix -->
    <!-- build:catalog --> … <!-- /build:catalog -->
and regenerates sitemap.xml and assets/catalog.js (used by /my-learning/). Nothing is invented: every title, count and link
is read from the files on disk.
"""
import glob
import html
import json
import os
import re
import sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://abuahmedjibber-maker.github.io/igcse-platform/"
os.chdir(ROOT)


def read(p):
    with open(p, encoding="utf-8", errors="replace") as f:
        return f.read()


def title_of(p):
    m = re.search(r"<title>(.*?)</title>", read(p), re.S)
    return html.unescape(m.group(1).strip()) if m else ""


def unlisted(p):
    """Pages marked noindex (for example the end-of-term final papers) are shared by
    direct link only, so they must never appear in search, counts or the sitemap."""
    return bool(re.search(r'<meta name="robots" content="[^"]*noindex', read(p)))


def dirs(folder):
    return sorted(d for d in os.listdir(folder)
                  if os.path.isfile(os.path.join(folder, d, "index.html"))
                  and not unlisted(os.path.join(folder, d, "index.html")))


def unit_no(name):
    m = re.search(r"unit0*(\d+)", name)
    return int(m.group(1)) if m else None


def esc(s):
    return html.escape(s, quote=True)


# ---------------------------------------------------------------- IGCSE units
# Unit names: the listening and writing pages use the coursebook's unit names.
UNIT_NAMES = {}
for d in dirs("writing-tasks"):
    t = title_of(f"writing-tasks/{d}/index.html")
    m = re.search(r"Unit (\d+):\s*(.+)$", t)
    if m:
        UNIT_NAMES[int(m.group(1))] = m.group(2).strip()

lessons = {unit_no(d): d for d in dirs("lessons")}
worksheets = {unit_no(d): d for d in dirs("worksheets")}
writing = {unit_no(d): d for d in dirs("writing-tasks")}
listening_igcse = {unit_no(d): d for d in dirs("listening") if re.match(r"g[89]-unit", d)}
reading = {}
for d in dirs("reading-tests"):
    reading.setdefault(unit_no(d), []).append(d)
pptx = {}
for p in glob.glob("lessons/*/*.pptx"):
    pptx[unit_no(p.split("/")[1])] = p


def reading_label(d):
    t = title_of(f"reading-tests/{d}/index.html")
    m = re.search(r"Unit \d+:\s*(.+)$", t)
    label = m.group(1).strip() if m else d
    return label, ("Grammar" in t)


def matrix_rows(lo, hi):
    out = []
    for u in range(lo, hi + 1):
        name = UNIT_NAMES.get(u, "")
        cells = []
        # lesson
        if u in lessons:
            cells.append(f'<a class="pill" href="lessons/{lessons[u]}/">Open lesson</a>')
        else:
            cells.append('<span class="na">—</span>')
        # worksheets
        cells.append(f'<a class="pill" href="worksheets/{worksheets[u]}/">6 worksheets</a>'
                     if u in worksheets else '<span class="na">—</span>')
        # listening
        cells.append(f'<a class="pill" href="listening/{listening_igcse[u]}/">Listening test</a>'
                     if u in listening_igcse else '<span class="na">—</span>')
        # reading
        rs = reading.get(u, [])
        if rs:
            links = []
            for d in rs:
                label, is_grammar = reading_label(d)
                links.append(f'<a class="pill" href="reading-tests/{d}/" title="{esc(label)}">'
                             f'{esc(label if len(label) <= 30 else label[:28].rstrip() + "…")}</a>')
            cells.append('<div class="cell-list">' + "".join(links) + "</div>")
        else:
            cells.append('<span class="na">—</span>')
        # writing
        cells.append(f'<a class="pill" href="writing-tasks/{writing[u]}/">Writing studio</a>'
                     if u in writing else '<span class="na">—</span>')
        # slides
        cells.append(f'<a class="pill" href="{pptx[u]}" download>PowerPoint</a>'
                     if u in pptx else '<span class="na">—</span>')
        out.append(
            f'<tr><td class="u">Unit {u}</td><td><span class="t">{esc(name)}</span></td>'
            + "".join(f"<td>{c}</td>" for c in cells) + "</tr>")
    return "\n".join(out)


def matrix_table(lo, hi, grade):
    return (
        f'<div class="matrix-wrap" data-grade="{grade}"><table class="matrix">'
        f'<caption>Grade {grade} · English as a Second Language for Cambridge IGCSE™ · Units {lo}–{hi}</caption>'
        '<colgroup><col style="width:78px"><col style="width:150px"><col style="width:118px"><col style="width:124px">'
        '<col style="width:128px"><col><col style="width:132px"><col style="width:118px"></colgroup>'
        '<thead><tr><th scope="col">Unit</th><th scope="col">Topic</th><th scope="col">Lesson</th>'
        '<th scope="col">Worksheets</th><th scope="col">Listening</th><th scope="col">Reading tests</th>'
        '<th scope="col">Writing</th><th scope="col">Slides</th></tr></thead>'
        f"<tbody>\n{matrix_rows(lo, hi)}\n</tbody></table></div>")


# ---------------------------------------------------------------- catalog
SECTION = {
    "app": "Study app", "lessons": "Lesson", "worksheets": "Worksheets", "listening": "Listening",
    "reading-tests": "Reading", "writing-tasks": "Writing", "grammar": "Grammar",
    "speaking": "Speaking", "geography6": "Geography 6",
}
catalog = []


def add(sec, url, title, detail=""):
    catalog.append({"s": sec, "u": url, "t": title, "d": detail})


def progress_meta(c):
    """Where each page keeps its result (k), its full mark (m), unit (n) and grade (g).
    Read from the page itself so that /my-learning/ can never disagree with it."""
    sec, url = c["s"], c["u"]
    out = {"s": sec, "u": url, "t": c["t"]}
    if sec == "app":
        out["k"] = "igcse_platform_v1"
        return out
    slug = url.rstrip("/").split("/")[-1]
    src = read(url + "index.html")
    u = unit_no(slug)
    if u and sec not in ("geography6",):
        out["n"] = u
    if sec in ("lessons", "worksheets", "reading-tests", "writing-tasks") and u:
        out["g"] = "8" if u <= 10 else "9"
    elif sec == "listening":
        out["g"] = {"g6": "6", "g8": "8", "g9": "9", "cge7": "7", "cge8": "s8"}[slug.split("-")[0]]
    elif sec == "geography6":
        out["g"] = "geo"

    def need(pat, what):
        m = re.search(pat, src)
        if not m:
            sys.exit(f"{url}: cannot find {what}; update progress_meta() in tools/build_home.py")
        return m.group(1)
    if sec == "lessons":
        out["k"] = "lis-lesson-" + slug
    elif sec == "worksheets":
        out["k"] = need(r"(?:META = \{.*?key: |const KEY = )'([^'.]+)", "META.key") + ".v1"
    elif sec == "listening":
        out["k"] = need(r"pk='([^']+)'", "the result key")
    elif sec in ("reading-tests", "geography6"):
        out["k"] = need(r"KEY = '([^']+)'", "KEY")
        out["m"] = int(need(r"TOTAL = (\d+)", "TOTAL"))
    elif sec == "writing-tasks":
        out["k"] = need(r"KEY = '([^']+)'", "KEY")
        tasks = src[re.search(r"const [^;]*?TASKS ?= ?\[|TASKS=\[", src).end():]
        tasks = tasks[:re.search(r"\n ?\];", tasks).start()]
        out["m"] = sum(int(x) for x in re.findall(r"[,{ ]max: ?(\d+)", tasks))
    elif sec == "grammar":
        out["k"] = need(r'STORE = "([^"]+)"', "STORE")
        out["m"] = int(need(r"(?:TOTAL = |\$\{total\} / )(\d+)", "TOTAL"))
    elif sec == "speaking":
        out["k"] = need(r'STORE = "([^"]+)"', "STORE")
        out["m"] = 100
    return out


add("app", "app/", "Study app", "Course, skill labs, mock exams, vocabulary and progress")
for u, d in sorted(lessons.items()):
    t = title_of(f"lessons/{d}/index.html")          # "Grade 8 · Unit 1: Sports and free time"
    g = re.search(r"Grade (\d+)", t)
    add("lessons", f"lessons/{d}/", f"Unit {u} · {UNIT_NAMES.get(u, '')}",
        f"Grade {g.group(1) if g else ''} · interactive lesson")
for u, d in sorted(worksheets.items()):
    add("worksheets", f"worksheets/{d}/", f"Unit {u} · {title_of(f'worksheets/{d}/index.html').split(' ', 2)[-1]}",
        "Six live worksheets")
for d in dirs("listening"):
    t = title_of(f"listening/{d}/index.html").replace(" · LIS Sudan", "")
    add("listening", f"listening/{d}/", t, "Live listening test + speaking practice")
for u, ds in sorted(reading.items()):
    for d in ds:
        label, is_grammar = reading_label(d)
        add("reading-tests", f"reading-tests/{d}/", label,
            f"Unit {u} · {UNIT_NAMES.get(u, '')} · " + ("grammar practice" if is_grammar else "reading test"))
for u, d in sorted(writing.items()):
    add("writing-tasks", f"writing-tasks/{d}/", f"Unit {u} · {UNIT_NAMES.get(u, '')}", "Writing studio")
for sub in ("tenses", "conditionals"):
    for d in dirs(f"grammar/{sub}"):
        t = title_of(f"grammar/{sub}/{d}/index.html").split(" · ")[0]
        add("grammar", f"grammar/{sub}/{d}/", t, "Grammar lab")
for d in ("grade9-relative-clauses", "pronouns-possessives-reflexives"):
    if os.path.isfile(f"grammar/{d}/index.html"):
        add("grammar", f"grammar/{d}/", title_of(f"grammar/{d}/index.html").split(" · ")[0].split(" | ")[0], "Grammar lab")
if os.path.isfile("speaking/photo-speaking-test/index.html"):
    add("speaking", "speaking/photo-speaking-test/", "Photo Speaking Test", "Photos, timers, recording and model answers")
for d in dirs("geography6"):
    t = title_of(f"geography6/{d}/index.html").replace("Geography 6 Reading – ", "")
    add("geography6", f"geography6/{d}/", t, "Geography 6 reading test")

# ---------------------------------------------------------------- counts
mp3 = sum(len(glob.glob(f"listening/{d}/**/*.mp3", recursive=True)) for d in dirs("listening"))
slides = sum(len(glob.glob(f"lessons/{d}/s/*.webp")) for d in lessons.values())
n_reading_esl = sum(1 for c in catalog if c["s"] == "reading-tests" and "reading test" in c["d"])
n_geo = sum(1 for c in catalog if c["s"] == "geography6")
counts = {
    "lessons": len(lessons), "slides": slides, "worksheets": len(worksheets) * 6,
    "listening": len(dirs("listening")), "recordings": mp3,
    "reading": n_reading_esl, "geography": n_geo, "reading_all": n_reading_esl + n_geo,
    "writing": len(writing), "grammar": sum(1 for c in catalog if c["s"] == "grammar"),
    "pptx": len(pptx), "resources": len(catalog),
}

stats_html = "\n".join([
    f'<div><b>{counts["lessons"]}</b><span>interactive unit lessons</span></div>',
    f'<div><b>{counts["worksheets"]}</b><span>live worksheets</span></div>',
    f'<div><b>{counts["listening"]}</b><span>listening tests</span></div>',
    f'<div><b>{counts["reading_all"]}</b><span>reading tests</span></div>',
    f'<div><b>{counts["writing"]}</b><span>writing studios</span></div>',
    f'<div><b>{counts["grammar"]}</b><span>grammar labs</span></div>',
])

catalog_js = ("<script type=\"application/json\" id=\"catalog\">"
              + json.dumps(catalog, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
              + "</script>")
counts_js = ("<script type=\"application/json\" id=\"counts\">"
             + json.dumps(counts, separators=(",", ":")) + "</script>")
matrix_html = matrix_table(1, 10, 8) + "\n" + matrix_table(11, 20, 9)


def put(doc, name, body):
    pat = re.compile(r"(<!-- build:%s -->)(.*?)(<!-- /build:%s -->)" % (name, name), re.S)
    if not pat.search(doc):
        sys.exit(f"marker build:{name} not found in index.html")
    return pat.sub(lambda m: m.group(1) + "\n" + body + "\n" + m.group(3), doc, count=1)


doc = read("index.html")
doc = put(doc, "stats", stats_html)
doc = put(doc, "counts", counts_js)
doc = put(doc, "matrix", matrix_html)
doc = put(doc, "catalog", catalog_js)
# keep the visible counts in the section cards in step
for key, val in counts.items():
    doc = re.sub(r'(<span data-count="%s">)[^<]*(</span>)' % key, lambda m: m.group(1) + str(val) + m.group(2), doc)
with open("index.html", "w", encoding="utf-8") as f:
    f.write(doc)

# ---------------------------------------------------------------- catalogue for /my-learning/
with open("assets/catalog.js", "w", encoding="utf-8") as f:
    f.write("/* Generated by tools/build_home.py - do not edit by hand. */\nwindow.LIS_CATALOG="
            + json.dumps([progress_meta(c) for c in catalog], ensure_ascii=False, separators=(",", ":"))
            + ";\nwindow.LIS_UNITS="
            + json.dumps(UNIT_NAMES, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + ";\n")

# ---------------------------------------------------------------- sitemap
urls = [""]
for p in sorted(glob.glob("**/index.html", recursive=True)):
    d = os.path.dirname(p)
    if d and unlisted(p):
        continue
    if not d or re.fullmatch(r"[tc]\d*", d):     # root handled; skip short-link redirect stubs
        continue
    urls.append(d + "/")
today = date.today().isoformat()
with open("sitemap.xml", "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for u in urls:
        f.write(f"  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod></url>\n")
    f.write("</urlset>\n")

print(json.dumps(counts, indent=1))
print(f"catalog: {len(catalog)} entries · sitemap: {len(urls)} URLs")
