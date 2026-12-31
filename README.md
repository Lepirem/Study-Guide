# Studijní hub

Neoficiální studijní materiály ke zkouškám, publikované přes GitHub Pages. Úvodní stránka (`index.html`) je rozcestník s kartami předmětů; každý předmět má vlastní složku.

## Předměty

| Kód | Předmět | Složka |
|---|---|---|
| 4SA313 | Bezpečnost informačních systémů (4BIS) | [`4sa313/`](4sa313/) |
| 2SM101 | Úvod do mezinárodních studií a diplomacie | [`2sm101/`](2sm101/) |
| 3MI204 | Makroekonomie 1 (hodí se i na 5EN107 Základy makroekonomie) | [`3mi204/`](3mi204/) |
| 3SG201 | Strategická analýza | [`3sg201/`](3sg201/) |
| 4IZ238 | XML – teorie a praxe značkovacích jazyků | [`4iz238/`](4iz238/) |

### 4SA313 – obsah

- `4sa313/index.html` – rozcestník předmětu
- `4sa313/pruvodce.html` – kompletní průvodce všemi 22 otázkami (vysvětlivky, osnovy odpovědí, doplňující otázky, tlačítko „Uložit jako PDF“)
- `4sa313/otazky/` – každá otázka na samostatné stránce (+ příloha A: NIA, příloha B: tahák)
- `4sa313/priklady.html` – řešené příklady z 1. cvičení (entropie, lámání hesel, PBKDF2, narozeninový paradox)
- `4sa313/kviz.html` – kvíz ke všem 22 otázkám (zdroj `4sa313/src/kviz.js`)
- `4sa313/src/` – zdrojové Markdown soubory, ze kterých se stránky generují

## Úpravy a sestavení

HTML se neupravuje ručně – upravte Markdown ve složce `src/` předmětu a spusťte:

```
npm install
npm run build
```

Skript `tools/build.js` (knihovna [marked](https://marked.js.org/)) vytvoří celý průvodce, stránky jednotlivých otázek s odkazy předchozí/další, rozcestník předmětu a stránku příkladů. Nadpisy otázek vedou zpět na obsah a zmínky typu „otázka 16“ se automaticky mění na odkazy.

Nový předmět: vytvořte složku (např. `4it101/`) se stejnou strukturou a přidejte kartu do kořenového `index.html`. Všechny odkazy jsou relativní, takže přejmenování repozitáře nic nerozbije (změní se jen adresa GitHub Pages).

## Upozornění

Materiály sestavil student, nejde o oficiální podklady předmětů. V případě rozporu mají přednost přednášky a materiály vyučujících. Repozitář neobsahuje prezentace ani jiné materiály vyučujících – ty najdete na stránkách předmětů (4SA313 na [4bis.vse.cz](https://4bis.vse.cz/), 4IZ238 na [4iz238.gitlab.io](https://4iz238.gitlab.io/)).

Ikony: [Lucide](https://lucide.dev), licence ISC (`assets/LICENSE-lucide.txt`).
