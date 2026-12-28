# Řešené příklady – 3SG201 Strategická analýza

Typové úlohy k tématům průvodce. Zkus je nejdřív bez nápovědy, postup se rozbalí pod zadáním. Firmy i čísla jsou vymyšlené, ne z žádného skutečného testu.

## 1. SCQ a strom problémů

Majitel posilovny říká: „Do loňska jsme rostli, teď máme 800 členů. V lednu otevřel přes ulici řetězec s poloviční cenou a každý měsíc nám odejde 40 lidí. Udělejte mi nějakou analýzu.“

Sestav SCQ a první úroveň stromu, která je MECE.

<details class="terms"><summary>Řešení</summary>

- **Situace:** zavedená posilovna s 800 členy, do loňska rostla.
- **Komplikace:** nový řetězec s poloviční cenou, odchází 40 členů měsíčně (5 %).
- **Otázka:** Co má posilovna udělat v příštích 12 měsících, aby počet členů přestal klesat a zůstala zisková?

Zadání samotné chybu má: „udělejte analýzu“ není otázka.

**Strom** – počet členů se mění jen dvěma způsoby, takže rozdělení je MECE:

1. Jak snížit **odchody**? (cena a typ členství, kvalita služeb, vztah s členy)
2. Jak zvýšit **příchody**? (noví zákazníci v okolí, návrat bývalých, firmy)

Dovětek „zůstala zisková“ je omezení, podle kterého se nápady hodnotí. Větev „marketing“ vedle „příchodů“ by MECE nebyla, protože se překrývají.

</details>

## 2. Koncentrace odvětví: CR4 a HHI

V odvětví mají čtyři největší firmy podíly 35 %, 25 %, 15 % a 10 %. Zbytek trhu si dělí 15 firem, každá má 1 %. Spočítej CR4 a HHI. Co se stane s HHI, když se druhá a třetí firma spojí?

<details class="terms"><summary>Řešení</summary>

- CR4 = 35 + 25 + 15 + 10 = **85 %**
- HHI = 35² + 25² + 15² + 10² + 15 · 1² = 1 225 + 625 + 225 + 100 + 15 = **2 190**
- Po spojení: 40² místo 25² + 15², tedy 1 600 místo 850 => HHI = 2 190 + 750 = **2 940**

Rozdíl jde spočítat rychle jako 2 · 25 · 15 = 750. Odvětví je koncentrované a fúze by ho posunula ještě dál, proto ji schvaluje antimonopolní úřad.

</details>

## 3. Výplatní matice

Dvě kavárny zvažují, jestli zlevnit. V buňkách je zisk (A; B) v tisících Kč.

| | B cenu nechá | B zlevní |
|---|---|---|
| **A cenu nechá** | 100; 100 | 20; 150 |
| **A zlevní** | 150; 20 | 60; 60 |

Existuje dominantní strategie? Jak hra dopadne a co by dopad zlepšilo?

<details class="terms"><summary>Řešení</summary>

- Když B cenu nechá, A má 100, nebo 150 => lepší je zlevnit.
- Když B zlevní, A má 20, nebo 60 => lepší je zlevnit.
- **Dominantní strategie je zlevnit.** Pro B platí totéž (hra je symetrická).
- Výsledek je **60; 60**, i když by oběma bylo líp při 100; 100. To je **vězňovo dilema**.

Pomůže opakování hry (zlevníš dnes, zítra ti to vrátím), signalizace a odlišení produktu. Přímá dohoda o cenách je zakázaný **kartel**.

</details>

## 4. VRIO

Výrobce nábytku hodnotí čtyři zdroje. Jaký je konkurenční důsledek každého?

1. Účetní program, který používá celé odvětví.
2. Nový design židle, zákazníci ho chtějí, nikdo ho nemá, ale dá se okopírovat za pár měsíců.
3. Parta truhlářů s postupem, který se učí deset let, a výroba je kolem něj postavená.
4. Databáze zákazníků, jakou nikdo jiný nemá a nezíská. Nikdo ve firmě s ní neumí pracovat.

<details class="terms"><summary>Řešení</summary>

| Zdroj | V | R | I | O | Důsledek |
|---|---|---|---|---|---|
| Účetní program | ano | ne | | | konkurenční shoda |
| Design židle | ano | ano | ne | | dočasná výhoda |
| Truhláři | ano | ano | ano | ano | trvalá výhoda |
| Databáze | ano | ano | ano | ne | nevyužitá výhoda |

U designu by mohl výsledek změnit průmyslový vzor, tedy právní bariéra napodobení.

</details>

## 5. BCG matice

| Produkt | Můj podíl | Největší konkurent | Růst trhu |
|---|---|---|---|
| A | 30 % | 20 % | 3 % |
| B | 10 % | 40 % | 15 % |
| C | 24 % | 16 % | 18 % |
| D | 5 % | 25 % | 1 % |

Zařaď produkty (hranice růstu 10 %, relativního podílu 1) a navrhni, co s nimi.

<details class="terms"><summary>Řešení</summary>

| Produkt | Relativní podíl | Pole | Doporučení |
|---|---|---|---|
| A | 30 / 20 = **1,5** | dojná kráva | udržovat, brát hotovost |
| B | 10 / 40 = **0,25** | otazník | rozhodnout: investovat, nebo skončit |
| C | 24 / 16 = **1,5** | hvězda | investovat, držet podíl |
| D | 5 / 25 = **0,2** | pes | omezit nebo prodat |

Hotovost z A zaplatí růst C a případně B. Pozor, B má podíl 10 % a D jen 5 %, ale rozhoduje poměr k největšímu soupeři.

</details>

## 6. SPACE

| Skupina | Hodnocení kritérií |
|---|---|
| Finanční síla | 4, 5, 3 |
| Stabilita prostředí | −2, −3, −1 |
| Konkurenční výhoda | −2, −1, −3 |
| Atraktivita odvětví | 5, 4, 6 |

Spočítej bod a pojmenuj strategii.

<details class="terms"><summary>Řešení</summary>

- Osa Y: finanční síla 12 / 3 = 4, stabilita −6 / 3 = −2 => **Y = 4 − 2 = 2**
- Osa X: výhoda −6 / 3 = −2, atraktivita 15 / 3 = 5 => **X = 5 − 2 = 3**
- Bod **[3; 2]** leží vpravo nahoře => **agresivní strategie** (růst, penetrace, akvizice).

Sčítají se **průměry**, ne součty. Skupiny totiž mohou mít různý počet kritérií.

</details>

## 7. Finanční ukazatele a DuPont

| Položka (mil. Kč) | |
|---|---|
| Tržby | 1 000 |
| EBIT | 120 |
| Nákladové úroky | 20 |
| Daň | 21 |
| Aktiva celkem | 800 |
| z toho oběžná aktiva | 300 |
| z toho zásoby | 90 |
| Vlastní kapitál | 395 |
| Krátkodobé závazky | 200 |

Spočítej ROE, ROA, ROCE, čistou marži, běžnou a pohotovou likviditu, zadluženost a dobu obratu zásob. Ověř ROE rozkladem DuPont.

<details class="terms"><summary>Řešení</summary>

- Čistý zisk = 120 − 20 − 21 = **79**
- ROE = 79 / 395 = **20 %**
- ROA = 120 / 800 = **15 %**
- ROCE = 120 / (800 − 200) = **20 %**
- Čistá marže = 79 / 1 000 = **7,9 %**
- Běžná likvidita = 300 / 200 = **1,5**, pohotová = (300 − 90) / 200 = **1,05**
- Zadluženost = (800 − 395) / 800 = **50,6 %**
- Doba obratu zásob = 90 / (1 000 / 365) = **asi 33 dní**

**DuPont:** 0,079 × (1 000 / 800) × (800 / 395) = 0,079 × 1,25 × 2,025 = **0,20** ✓

</details>

## 8. Bod zvratu a provozní páka

Fixní náklady jsou 120 000 Kč, cena 50 Kč, variabilní náklady 30 Kč na kus. Kolik kusů je bod zvratu? Jaký je zisk při 8 000 kusech a o kolik vzroste, když prodej stoupne o 10 %?

<details class="terms"><summary>Řešení</summary>

- Bod zvratu = 120 000 / (50 − 30) = **6 000 kusů**
- Zisk při 8 000 ks = 8 000 · 20 − 120 000 = **40 000 Kč**
- Zisk při 8 800 ks = 8 800 · 20 − 120 000 = **56 000 Kč**, tedy **+40 %**
- Provozní páka = 40 % / 10 % = **4**

Když prodej o 10 % klesne, zisk klesne také o 40 %. Vysoké fixní náklady zesilují obě strany.

</details>

## 9. Průměrné náklady a úspory z rozsahu

Fixní náklady jsou 900 Kč. Doplň náklady na kus a najdi objem, který by si vybral cenový šampion.

| Kusy | Celkové náklady |
|---|---|
| 10 | 1 200 |
| 20 | 1 400 |
| 30 | 1 800 |
| 40 | 2 600 |

<details class="terms"><summary>Řešení</summary>

| Kusy | Fixní na kus | Variabilní na kus | Celkem na kus |
|---|---|---|---|
| 10 | 90 | 30 | **120** |
| 20 | 45 | 25 | **70** |
| 30 | 30 | 30 | **60** |
| 40 | 22,5 | 42,5 | **65** |

Nejnižší průměrné náklady jsou při **30 kusech**. Do té doby převažuje rozkládání fixních nákladů, potom už rychleji rostou variabilní (přesčasy, poruchy). Variabilní náklady přitom od 20 do 40 kusů rostou **nadproporcionálně**.

</details>

## 10. Vyplatí se investice?

Investice 1 000 tis. Kč přinese tři roky po 400 tis. Kč, potom končí. Cena kapitálu je 10 %. Spočítej prostou dobu návratnosti a NPV.

<details class="terms"><summary>Řešení</summary>

- Prostá návratnost = 1 000 / 400 = **2,5 roku**. Vypadá dobře.
- NPV = 400 / 1,1 + 400 / 1,1² + 400 / 1,1³ − 1 000 = 363,6 + 330,6 + 300,5 − 1 000 = **asi −5 tis. Kč**

NPV je záporná => **nevyplatí se**. Diskontované příjmy investici do konce životnosti nesplatí. Prostá návratnost to neukázala, protože ignoruje cenu času. Rozdíl je ale malý, takže rozhodne citlivostní analýza: stačí o něco vyšší příjmy a výsledek se otočí.

</details>

## 11. Cross-impact analýza

Hodnoty říkají, jak faktor v řádku působí na faktor ve sloupci (−3 až +3).

| | A | B | C | D |
|---|---|---|---|---|
| **A** ceny energií | × | 2 | −1 | 3 |
| **B** podíl práce z domova | 0 | × | 1 | 0 |
| **C** přísnost regulace | −2 | 1 | × | 2 |
| **D** poptávka po úsporných domech | 1 | 0 | 0 | × |

Který faktor nejvíc ovlivňuje ostatní a který je nejvíc závislý?

<details class="terms"><summary>Řešení</summary>

Sčítají se absolutní hodnoty, na znaménku nezáleží.

- Řádky: A = 2 + 1 + 3 = **6**, B = 1, C = 2 + 1 + 2 = 5, D = 1
- Sloupce: A = 0 + 2 + 1 = 3, B = 2 + 1 + 0 = 3, C = 1 + 1 + 0 = 2, D = 3 + 0 + 2 = **5**

Hnací faktor je **A (ceny energií)**, nejzávislejší **D (poptávka po úsporných domech)**. Na osy scénářů se hodí silné hnací faktory, tedy A a C, pokud jsou zároveň nejisté. D by jako osa byla špatně, protože z velké části plyne z ostatních.

</details>

## 12. Matice scénářů

Půjčovna elektrických koloběžek plánuje na pět let. Vypsala si: stárnutí obyvatel, **přísnost městských pravidel**, digitalizace plateb, **ochota lidí sdílet dopravní prostředky**. Vyber osy, pojmenuj scénáře a navrhni krok, který obstojí ve všech.

<details class="terms"><summary>Řešení</summary>

Stárnutí a digitalizace plateb jsou **trendy** (víme, kam míří), patří do všech scénářů. Osy jsou obě **nejistoty**:

| | Lidé chtějí sdílet | Lidé chtějí vlastní |
|---|---|---|
| **Mírná pravidla** | „Koloběžka na každém rohu“ | „Garáž plná hraček“ |
| **Přísná pravidla** | „Jen pro vyvolené“ (město vybere jednoho provozovatele) | „Konec jízdy“ |

- **Krok, který obstojí skoro všude:** dobré vztahy s radnicí a bezpečné parkování. V mírném světě to neškodí, v přísném rozhodne o licenci.
- **Krok pro sloupec vpravo:** zkusit dlouhodobý pronájem nebo prodej.
- **První indikátory:** návrhy městských vyhlášek, podíl opakovaných jízd, prodeje koloběžek v obchodech.

</details>
