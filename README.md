# IGCSE Educational Platform

Interactive lessons, tests and practice for **Cambridge IGCSE™ English as a Second Language (0510 / 0511)**, prepared for the English Department of London International Schools – Sudan.

**Open it here: https://abuahmedjibber-maker.github.io/igcse-platform/**

Designed by Dr. Jibber Ahmed Mohammed — PhD, MA, B.Ed. · ESL & TESOL certified.

## What is on the platform

| Section | Address | What it holds |
|---|---|---|
| Home | `/` | The library of every resource, search, find-by-unit table, notes for teachers |
| My learning | [`/my-learning/`](https://abuahmedjibber-maker.github.io/igcse-platform/my-learning/) | Every saved result in one place, what to do next, a report for the teacher, backup file |
| Study app | [`/app/`](https://abuahmedjibber-maker.github.io/igcse-platform/app/) | Course, skill labs, mock exams, vocabulary bank, model answers, progress |
| Interactive lessons | [`/lessons/`](https://abuahmedjibber-maker.github.io/igcse-platform/lessons/) | 20 coursebook units (Grades 8–9) as classroom lessons, with PowerPoints |
| Live worksheets | [`/worksheets/`](https://abuahmedjibber-maker.github.io/igcse-platform/worksheets/) | Six interactive worksheets per unit, with medals |
| Listening tests | [`/listening/`](https://abuahmedjibber-maker.github.io/igcse-platform/listening/) | IGCSE Units 1–20, Cambridge Global English Stages 6–8, mid-terms, speaking practice |
| Reading tests | [`/reading-tests/`](https://abuahmedjibber-maker.github.io/igcse-platform/reading-tests/) | Self-marking tests on the coursebook texts, Units 1–20 |
| Writing studios | [`/writing-tasks/`](https://abuahmedjibber-maker.github.io/igcse-platform/writing-tasks/) | One studio per unit with a live checklist |
| Grammar labs | [`/grammar/`](https://abuahmedjibber-maker.github.io/igcse-platform/grammar/) | The 12 tenses, the conditionals, relative clauses, pronouns |
| Speaking | [`/speaking/`](https://abuahmedjibber-maker.github.io/igcse-platform/speaking/) | Photo speaking test with timers, recording and model answers |
| Geography 6 | [`/geography6/`](https://abuahmedjibber-maker.github.io/igcse-platform/geography6/) | Reading tests for Units 1–5 of the Grade 6 Student Book |

Short links: `/t1` … `/t12` (tenses), `/c0` … `/c3` (conditionals), `/t` and `/c` (lesson menus).

Companion game: https://abuahmedjibber-maker.github.io/igcse-game/

## How the site is put together

- Every page is a self-contained HTML file; there is no build step, server, account or tracking. Students' names, answers and scores stay in their own browser.
- `assets/site.css` — shared design system for the home page, the section hubs and the 404 page.
- `assets/platform.js` — the slim navigation bar on every content page (school mark, breadcrumb back to the section, link to all resources). Add it to a new page with
  `<script src="../../assets/platform.js" defer></script>` before `</head>` (adjust `../` to the page's depth).
- `tools/build_home.py` — after adding or renaming pages, run `python3 tools/build_home.py` to refresh the home page's counts, unit table and search index, and `sitemap.xml`.
  It also writes `assets/catalog.js`, which tells My learning where each page saves its result. Pages marked `noindex` (such as the final papers) are never listed.
- `assets/progress.js` — reads the results each activity saves. It never changes them.
- `tools/add_meta.py` — run `python3 tools/add_meta.py` to give new pages their description, favicon and link-preview tags.

## Note on Cambridge

Cambridge IGCSE™ is a trademark of Cambridge University Press & Assessment. This platform is an independent teaching resource and is not produced, endorsed or approved by Cambridge.
