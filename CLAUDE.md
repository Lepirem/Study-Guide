# Notes for Claude (read first)

This repo is a **multi-subject study hub** published with GitHub Pages:
https://lepirem.github.io/Study-Guide/ (repo: https://github.com/Lepirem/Study-Guide).
The owner works from two computers (a laptop and a desktop) and syncs through git. **Always `git pull` before editing. (Private context and the history of decisions are kept in a separate private repo.)**

## Conventions
- Study material is **in Czech only**, unless the owner asks for English. Keep established technical terms in their original form (hash, frame, cookie…). Don't write "haš".
- Notes are for a ~15-minute oral exam: be correct, not exhaustive. Length: **at most 3 A4 PDF pages per question, counted without collapsible blocks** (no total page target). Harder questions may be longer than others. Explain in plain sentences what each thing is, what it does and why it matters; use bullets for details. Vysvětlivky hold only knowledge slightly beyond what the exam needs; explain the question's own terms in the text. Use analogies only where they help, and none is fine. Leave out dates and version numbers nobody needs to know, or keep a few as a "**Zajímavost:**" line or a collapsible block. Check a draft with `npm run score`. Where the lecture and the standards disagree, mention both briefly.
- **Sources go outside the study text.** Don't write "(přednáška)" / "(cvičení)" into sentences; put a source mark right after the claim instead (see below). The build turns it into a small superscript number and lists the sources at the end of the page.
- **Version (semver)** is in `package.json` and the build shows it next to "Poslední aktualizace" on the hub and subject pages. MAJOR = restructuring of a guide, MINOR = new content or a new subject, PATCH = fixes and wording. Bump it in the same commit as the change and tag it (`git tag vX.Y.Z`, pushed with the commit).
- **No change logs on the pages.** The build writes "Poslední aktualizace: DD.MM.YYYY" on the hub and subject pages (date of the last commit touching `<subject>/src`, or today if uncommitted) and links to the commit history. The commit history is the public changelog.
- **Never publish** lecture slides, assignments or other students' notes. Link to the course site (https://4bis.vse.cz) instead.
- Don't put personal data (e-mail, local paths, names) in published files.
- Commit and push only when the owner asks. Commit messages end with a `Co-Authored-By` line for Claude.

## Layout
```
index.html            hub page with one card per subject
assets/style.css      shared styles (cards, Vysvětlivky boxes, print CSS)
4sa313/               subject 4SA313 – Bezpečnost informačních systémů (4BIS)
  index.html          subject card page (generated)
  pruvodce.html       full guide (generated)
  otazky/*.html       one page per question + A-nia + B-tahak (generated)
  priklady.html       solved seminar examples (generated)
  podrobne/           older long version (generated from src/pruvodce-podrobny.md), linked only from the last card; its appendices redirect to the current ones
  src/pruvodce.md     SOURCE of the main (short) guide – edit this
  src/pruvodce-podrobny.md  frozen original long guide – fix real errors only, don't extend
  src/priklady.md     SOURCE of the examples page
  src/kviz.js         SOURCE of the quiz (t = exam question number; plain text, `…` = code); facts must match pruvodce.md
3mi204/               subject 3MI204 – Makroekonomie 1, also usable for the simpler 5EN107 Základy makroekonomie (written test; topics instead of questions, ordered by the 5EN107 syllabus)
  src/pruvodce.md     SOURCE of the guide: topics `## N. Title` + `## Příloha A` (cheat sheet)
  src/priklady.md     SOURCE of the solved problems (own numbers, never copied from school tests)
  src/kviz.js         SOURCE of the quiz (multiple choice, calculations, drawing tasks; format described at the top)
  temata/, *.html     generated
2sm101/               subject 2SM101 – Úvod do mezinárodních studií a diplomacie (test; 14 topics from the public syllabus; settings tools/vztahy.js). Written without lectures or the textbook: check against them when available
4iz238/               subject 4IZ238 – XML (handwritten test; 13 topics following the lectures)
  src/pruvodce.md     SOURCE of the guide; src/priklady.md = handwriting tasks with collapsible solutions; src/kviz.js = quiz
                      Code fences with a second word (```xml name.xsl) are complete runnable examples: extract and run them after every change
3sg201/               subject 3SG201 – Strategická analýza (13 topics in syllabus order; settings tools/strategie.js, graphs tools/grafy-strategie.js)
  src/                the usual three sources; quiz questions are our own wording, never copied from circulating test sets
linux/                skill path "Linux a zabezpečení serveru" (section Dovednosti on the hub, not a course; settings tools/linux.js with dovednost: true)
  src/pruvodce.md     lessons `## N. Title` + Příloha A; src/priklady.md = exercises with command output; src/kviz.js = quiz
                      Generic only: never describe a real server, its name or its weaknesses
assets/kviz.js        quiz engine (progress in localStorage), subject-independent
assets/hub.js         hub page: sorts cards by code, search, faculty filter, codes-only view (remembered in localStorage)
assets/favicon.svg    favicon of all pages
tools/build.js        generator (Node + marked v12)
tools/predmet.js      shared generator for subjects with topics + quiz, called from build.js with the shared helpers
tools/kviz-stranka.js shared generator of kviz.html, called from predmet.js and build.js (4SA313)
tools/makro.js, xml.js  settings of 3MI204 and 4IZ238 (names, cards, literature)
tools/grafy-makro.js  graphs as inline SVG; `{{graf:name}}` on its own line in Markdown. Equilibria are computed as intersections
tools/zkratky.js      fills the Zkratky lines and the list in Příloha B from tools/zkratky.tsv
tools/score.js        measures a guide (PDF pages via Edge/Chrome headless, bullets, glossary…): npm run score [-- file.md] [--no-pdf]
4BIS_Exam_Study_Guide_CS.html   redirect stub for the old URL
```

## Workflow
1. `git pull`
2. Edit the Markdown in `4sa313/src/` (never edit the generated HTML by hand).
3. `npm install` (first time on a machine), then `npm run build`.
4. Check the pages, then commit and push (when asked).

Markdown conventions that the build relies on:
- Questions are `## N. Title`; appendices are `## Příloha A – …` / `## Příloha B – …`.
- Each question starts with a collapsible glossary block. Keep the blank lines:
  ```
  <details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

  - **Term** – explanation

  </details>
  ```
- Abbreviations: the last line of each Vysvětlivky block is `**Zkratky:** **AES** Advanced Encryption Standard (…) · …`, and Příloha B ends with the full list in `<div class="abbr-list">`. Both are generated: add a new abbreviation to `tools/zkratky.tsv`, then run `npm run zkratky` (rewrites both, safe to rerun) and `npm run build`. The score counts them as explained; they do not count toward the page limit (the Zkratky line is in a collapsible block).
- The text "otázka 16" (and its declined forms) becomes a link automatically; in 3MI204 and 4IZ238 "téma 5" does.
- Source marks: `[[P5]]` = lecture 5, `[[C1]]` = seminar 1, `[[P]]` / `[[C]]` = unnumbered (prefer a number), `[[P5: slide 12]]` = with a note, `[[https://…]]` = a URL, `[[any text]]` = free text. Identical marks share one number. On question pages the list is at the end of the page; in the full guide it is at the very end of the file.
- Every page has a "Zpětná vazba" button that opens a pre-filled GitHub issue (form: `.github/ISSUE_TEMPLATE/zpetna-vazba.yml`, field `stranka` gets the page URL). The root `index.html` is hand-written; the build only fills the `<!--updated:…-->` markers in it.

## Skills (Dovednosti)
Practical topics outside courses go in the hub's Dovednosti section (own `.cards` block below the subjects, not in `#predmety`, so the faculty filter ignores them). They use `buildPredmet` with `dovednost: true` (wording without "předmět"/"test") and the neutral `.skill` colour; `facultyClass` in build.js maps the folder to it.

## Icons
No emojis. The build inlines Lucide icons (`lucide-static`, licence in `assets/LICENSE-lucide.txt`): `icon('name')` in `build.js`, `{{ikona:name}}` in subject cards, `<!--icon:name--><!--/icon-->` in the hand-written `index.html`.

## Adding a subject
Colours: the first digit of the course code is the faculty (1 FFÚ, 2 FMV, 3 FPH, 4 FIS, 5 NF, 6 FM). Subject pages get the class `f<digit>` automatically; on the hub card add it by hand (`class="card f4"`) (card text goes in `<span class="desc">`) and extend the legend line; sorting and the faculty filter pick the card up automatically. Colours are defined in `assets/style.css`. Graph colours stay the same in every subject.

Create a folder named after the course code (e.g. `4it101/`) with the same structure. For topics + quiz add a settings file like `tools/xml.js` and call `buildPredmet` in `tools/build.js` (plus the `<!--updated:…-->` marker), and add a card to the root `index.html`. Use relative links only.
