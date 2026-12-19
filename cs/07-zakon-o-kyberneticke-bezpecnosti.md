[← Předchozí](06-bezpecnost-informaci-analyza-rizik.md) · [Obsah](README.md) · [Další →](08-cile-kryptografie-steganografie.md) · [🇬🇧 English version](../en/07-zakon-o-kyberneticke-bezpecnosti.md)

# 7. Zákon o kybernetické bezpečnosti

> *Zákon o kybernetické bezpečnosti a související vyhlášky. Kybernetická bezpečnostní událost a kybernetický bezpečnostní incident.*

> ⚠️ **Důležité – zákon se nedávno změnil.** Původní zákon **181/2014 Sb.** (účinný od 1. 1. 2015) byl nahrazen **novým zákonem o kybernetické bezpečnosti, který implementuje směrnici EU NIS2 (2022/2555)**. Vyšel jako **č. 264/2025 Sb.** a nabyl účinnosti **1. 11. 2025** spolu s novými prováděcími vyhláškami. Znejte oba (zkoušející se může ptát na kterýkoli). Hlavní prováděcí vyhlášky: **408/2025 Sb.** (regulované služby), **409/2025 Sb.** (bezpečnostní opatření – režim vyšších povinností), **410/2025 Sb.** (bezpečnostní opatření – režim nižších povinností). Na zavedení opatření je přechodné období 1 rok.

### 7.1 Účel a orgány
- Zákon upravuje povinnosti vybraných organizací zajišťovat **kybernetickou bezpečnost** jejich sítí a informačních systémů a vymezuje pravomoci státu.
- **NÚKIB** – *Národní úřad pro kybernetickou a informační bezpečnost* (Brno; samostatný od roku 2017, předtím součást NBÚ). Regulátor a dozorový orgán, provozuje **GovCERT.CZ** (vládní CERT), vydává **varování**, **reaktivní opatření** a **ochranná opatření**, provádí kontroly, ukládá pokuty, může vyhlásit **stav kybernetického nebezpečí**.
- **Národní CERT** – provozuje ho **CZ.NIC (CSIRT.CZ)** na základě smlouvy s NÚKIB – pro soukromý / neregulovaný sektor.
- **Další týmy CERT/CSIRT** – sektorové, firemní, univerzitní (CESNET-CERTS).

### 7.2 Starý zákon 181/2014 Sb. (pro kontext)
Povinné osoby: poskytovatelé služeb elektronických komunikací, správci **kritické informační infrastruktury (KII)**, **významných informačních systémů (VIS)** (důležité IS veřejné správy), **provozovatelé základních služeb (OZS)** (ze směrnice NIS1), poskytovatelé digitálních služeb.

Prováděcí předpisy (staré):
- **Vyhláška 82/2018 Sb.** – *o kybernetické bezpečnosti* – bezpečnostní opatření (organizační a technická), typy incidentů a jejich hlášení, reaktivní opatření, dokumentace (hlavní vyhláška; obsahuje metodiku analýzy rizik a stupnice aktiv/hrozeb/zranitelností, přílohy se seznamem hrozeb a zranitelností).
- **Vyhláška 317/2014 Sb.** – o významných informačních systémech a jejich určujících kritériích.
- **Vyhláška 437/2017 Sb.** – kritéria pro provozovatele základních služeb.
- **Nařízení vlády 432/2010 Sb.** – kritéria pro určení prvků kritické infrastruktury.

### 7.3 Nový zákon (NIS2) – hlavní myšlenky
- Mnohem širší působnost: tisíce organizací (odhadem 6 000+, dříve cca 400) v **mnoha odvětvích** (energetika, doprava, bankovnictví, zdravotnictví, vodárenství, digitální infrastruktura, řízení služeb ICT, veřejná správa, vesmír, pošta, odpady, chemie, potraviny, výroba, poskytovatelé digitálních služeb, výzkum…).
- Subjekty poskytují **regulované služby** a spadají do dvou režimů podle odvětví a velikosti (kritéria střední/velké firmy – 50+ zaměstnanců nebo obrat > 10 mil. €; velká 250+ / 50 mil. €):
  - **Režim vyšších povinností** (≈ „essential entities“ v NIS2) – podrobná bezpečnostní opatření podobná staré vyhlášce.
  - **Režim nižších povinností** (≈ „important entities“) – jednodušší, základní opatření.
- **Samoidentifikace**: organizace musí samy posoudit, zda pod zákon spadají, a ve stanovené lhůtě se **zaregistrovat u NÚKIB** (přes portál).
- **Odpovědnost vedení** – za kybernetickou bezpečnost odpovídá vrcholové vedení (*statutární orgán*), musí absolvovat školení; osobní odpovědnost.
- **Bezpečnost dodavatelského řetězce** – hodnocení dodavatelů; NÚKIB může omezit rizikové dodavatele (mechanismus „high-risk vendors“, např. kvůli vlivu cizího státu).
- **Hlášení** **významného kybernetického bezpečnostního incidentu**: **prvotní hlášení do 24 h** (*early warning*), **hlášení incidentu do 72 h**, **závěrečná zpráva do 1 měsíce**. Hlásí se NÚKIB (v nižším režimu případně národnímu CERT).
- **Sankce** – pokuty až **10 mil. € nebo 2 % celosvětového obratu** (vyšší režim) a **7 mil. € nebo 1,4 %** (nižší režim).
- Prováděcí vyhlášky (nové, 2025): vyhláška o **regulovaných službách** (kritéria, které služby jsou regulované), vyhláška o **bezpečnostních opatřeních pro režim vyšších povinností**, vyhláška o **bezpečnostních opatřeních pro režim nižších povinností** (poslední dvě nahrazují 82/2018) – postupně **408/2025, 409/2025 a 410/2025 Sb.**; dále 411/2025 Sb. (bezpečnostní úrovně informačních systémů veřejné správy) a 412/2025 Sb. (cloud computing ve veřejné správě).

### 7.4 Požadovaná bezpečnostní opatření (obecně, ve starém i novém zákoně)
**Organizační:** ISMS, řízení rizik (hodnocení aktiv, analýza rizik), bezpečnostní politika a dokumentace, organizační bezpečnost (role – *manažer kybernetické bezpečnosti, architekt, auditor, garant aktiva*, výbor), řízení dodavatelů, bezpečnost lidských zdrojů a školení, řízení změn, řízení přístupu, akvizice/vývoj/údržba, zvládání incidentů, kontinuita činností, audity.
**Technická:** fyzická bezpečnost, bezpečnost sítě (segmentace), ochrana komunikace mezi sítěmi, ověřování identity (MFA), správa přístupových oprávnění, ochrana před malwarem, zaznamenávání činností (logování), detekce kybernetických bezpečnostních událostí (IDS), sběr a vyhodnocování událostí (SIEM), bezpečnost aplikací, kryptografické prostředky, zajištění dostupnosti (zálohy, redundance), bezpečnost průmyslových a řídicích systémů.

### 7.5 Událost vs. incident (definice – naučte se zpaměti!)
- **Kybernetická bezpečnostní událost** (*cyber security event*) – událost, která **může způsobit** narušení bezpečnosti informací v informačních systémech nebo narušení bezpečnosti služeb anebo bezpečnosti a integrity sítí elektronických komunikací. → *potenciální* (např. skenování portů, neúspěšné pokusy o přihlášení, zachycený a zablokovaný malware, podezřelý záznam v logu).
- **Kybernetický bezpečnostní incident** (*cyber security incident*) – **narušení** bezpečnosti informací v informačních systémech nebo bezpečnosti služeb či sítí **v důsledku kybernetické bezpečnostní události** → *skutečná* kompromitace C, I nebo A (např. úspěšné zašifrování ransomwarem, únik dat, úspěšný DDoS, který vyřadí službu, převzetí účtu).
- Nový zákon: **incident** = událost, která **narušila** dostupnost, autenticitu, integritu nebo důvěrnost dat nebo služeb; **významný incident** = způsobil nebo může způsobit závažné narušení provozu či finanční ztrátu, nebo zasáhl jiné osoby se značnou hmotnou či nehmotnou újmou → povinné hlášení.
- Každý incident začíná jako událost; ne každá událost je incident. **Detekce** událostí (IDS, SIEM, logy) → **vyhodnocení** → pokud jde o incident → **zvládání** (klasifikace, omezení šíření, odstranění, obnova, poučení) a **hlášení**.
- Typy incidentů podle starého zákona (vyhláška 82/2018): neoprávněný přístup, škodlivý kód, DoS/DDoS, získávání informací, narušení bezpečnosti informací (únik), podvod, nedostupnost způsobená neúmyslnými faktory atd.

### Osnova odpovědi
Účel zákona → NÚKIB + CERTy (GovCERT, národní CERT CZ.NIC) → starý zákon 181/2014 (povinné osoby, vyhláška 82/2018) → nový zákon NIS2 (264/2025, režimy, samoidentifikace, odpovědnost vedení, hlášení 24 h / 72 h / 1 měsíc, pokuty) → požadovaná opatření (organizační/technická) → definice události vs. incidentu s příklady → reaktivní opatření / varování.

### Pravděpodobné doplňující otázky
- *Příklad události, která není incidentem.* Zablokované brute-force pokusy o SSH přihlášení na váš server bisXXX.
- *Kdo vydává varování a reaktivní opatření?* NÚKIB (např. varování před Huawei/ZTE v roce 2018, Kaspersky 2022).
- *Spadá VŠE pod zákon?* Vysoké školy mohou (výzkum/vysoké školství je v nějaké podobě v působnosti NIS2) – odpovídejte opatrně.

---

[← Předchozí](06-bezpecnost-informaci-analyza-rizik.md) · [Obsah](README.md) · [Další →](08-cile-kryptografie-steganografie.md)
