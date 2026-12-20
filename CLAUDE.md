# Notes for Claude (read first)

This repo is a **multi-subject study hub** published with GitHub Pages:
https://lepirem.github.io/Study-Guide/ (repo: https://github.com/Lepirem/Study-Guide).
The owner works from two computers (a laptop and a desktop) and syncs through git. **Always `git pull` before editing. (Private context and the history of decisions are kept in a separate private repo.)**

## Conventions
- Study material is **in Czech only**, unless the owner asks for English. Keep established technical terms in their original form (hash, frame, cookie…). Don't write "haš".
- The teacher of 4SA313 is strict, so keep the detail level high. Mark lecture-specific facts with "přednáška" or "cvičení". Where the lecture and the standards disagree, mention both.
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
  src/pruvodce.md     SOURCE of the guide – edit this
  src/priklady.md     SOURCE of the examples page
tools/build.js        generator (Node + marked v12)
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
- The text "otázka 16" (and its declined forms) becomes a link automatically.

## Adding a subject
Create a folder named after the course code (e.g. `4it101/`) with the same structure. Extend `tools/build.js` or add a similar generator, and add a card to the root `index.html`. Use relative links only.
