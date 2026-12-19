[← Předchozí](05-vpn.md) · [Obsah](README.md) · [Další →](07-zakon-o-kyberneticke-bezpecnosti.md) · [🇬🇧 English version](../en/06-bezpecnost-informaci-analyza-rizik.md)

# 6. Bezpečnost informací, analýza rizik

> *Bezpečnost informací: důvěrnost, integrita a dostupnost. Hrozby, zranitelnosti, dopady, rizika, opatření, chráněná aktiva. Analýza bezpečnostních rizik.*

### 6.1 Triáda CIA
- **Důvěrnost** (*confidentiality*) – informace je přístupná pouze oprávněným subjektům. Prostředky: šifrování, řízení přístupu, klasifikace. Narušení: únik dat, odposlech.
- **Integrita** (*integrity*) – informace je přesná a úplná, nebyla neoprávněně / nepozorovaně změněna. Prostředky: haše, MAC, digitální podpisy, řízení přístupu, verzování, validace vstupů. Narušení: podvržení, neoprávněné změny, poškození.
- **Dostupnost** (*availability*) – informace/služby jsou oprávněným uživatelům k dispozici, když je potřebují. Prostředky: redundance, zálohy, ochrana proti DDoS, BCP/DRP, monitoring, kapacita. Narušení: DDoS, ransomware, porucha hardwaru, výpadek proudu.
- Rozšiřující atributy: **autenticita** (*authenticity*), **nepopiratelnost** (*non-repudiation*), **odpovědnost** (*accountability*, auditní stopa), spolehlivost. Parkerův hexagon přidává vlastnictví/kontrolu (*possession/control*) a užitečnost (*utility*).
- **Bezpečnost informací** (ISO/IEC 27000) = zachování C, I, A informací (v jakékoli podobě – papírové, ústní, elektronické); **kybernetická bezpečnost** = bezpečnost kyberprostoru/ICT.

### 6.2 Klíčové pojmy (velmi důležité – definujte přesně)
- **Aktivum** (*asset*) – cokoli, co má pro organizaci hodnotu: **primární aktiva** (informace, obchodní procesy/služby) a **podpůrná aktiva** (hardware, software, sítě, lidé, prostory, dodavatelé). Aktiva mají vlastníka (*garant aktiva*) a hodnotu vyjádřenou dopadem na C/I/A.
- **Hrozba** (*threat*) – potenciální příčina nežádoucího incidentu, která může poškodit aktiva (např. hackerský útok, malware, požár, povodeň, chyba zaměstnance, krádež, výpadek proudu). Zdroje: přírodní, lidské úmyslné/neúmyslné, technické. *Původce hrozby* (*threat agent*) = kdo/co ji uskuteční.
- **Zranitelnost** (*vulnerability*) – slabina aktiva nebo opatření, kterou může hrozba **zneužít** (neaktualizovaný software, slabé heslo, chybějící záloha, nevyškolený personál, budova v záplavové zóně). Databáze CVE, hodnocení CVSS.
- **Dopad** (*impact*) – důsledek/škoda uskutečněné hrozby pro organizaci (finanční ztráta, poškození pověsti, právní sankce, újma na zdraví, narušení provozu).
- **Riziko** (*risk*) – možnost, že hrozba zneužije zranitelnost a způsobí dopad; ISO 27005: *účinek nejistoty na cíle*. Typicky **Riziko = Pravděpodobnost × Dopad**, nebo **Riziko = f(hodnota aktiva, hrozba, zranitelnost)**, např. R = A × T × V.
- **Opatření** (*control / countermeasure*) – prostředek, který snižuje riziko (snižuje pravděpodobnost nebo dopad): **podle typu** – preventivní, detekční, nápravná, odstrašující, obnovovací, kompenzační; **podle povahy** – technická (firewall, šifrování), organizační/administrativní (politiky, školení, postupy), fyzická (zámky, ostraha). Katalog ISO 27002 (93 opatření ve verzi 2022: organizační, personální, fyzická, technologická).
- **Zbytkové riziko** (*residual risk*) – riziko zbývající po uplatnění opatření; musí ho **akceptovat vedení**.
- **Bezpečnostní incident** – událost, která narušila (nebo pravděpodobně narušila) bezpečnost.

Řetězec vztahů, který je dobré říct nahlas: *původce hrozby → zneužije → zranitelnost → aktiva → způsobí dopad → riziko; opatření snižují zranitelnost/pravděpodobnost/dopad.*

### 6.3 Analýza rizik (*risk analysis*)
Součást **řízení rizik** (*risk management*; ISO/IEC 27005, ISO 31000, NIST SP 800-30). Kroky:
1. **Stanovení kontextu a rozsahu** – jaké systémy/procesy, kritéria pro akceptaci rizik.
2. **Identifikace aktiv** a jejich vlastníků; **ohodnocení** (dopad ztráty C/I/A – stupnice např. 1–4 / 1–5: nízká, střední, vysoká, kritická).
3. **Identifikace hrozeb** pro každé aktivum (katalogy: příloha ISO 27005, BSI IT-Grundschutz, vyhláška NÚKIB obsahuje seznamy hrozeb a zranitelností).
4. **Identifikace zranitelností** a existujících opatření.
5. **Odhad pravděpodobnosti a dopadu → určení úrovně rizika** (matice rizik / heat mapa).
6. **Vyhodnocení rizik** – porovnání s kritérii akceptace, prioritizace.
7. **Zvládání rizik** (*risk treatment*) – 4 možnosti:
   - **Snížení** (*mitigate/reduce*) – zavést opatření.
   - **Přenesení / sdílení** (*transfer/share*) – pojištění, outsourcing, smlouvy.
   - **Vyhnutí se** (*avoid*) – ukončit rizikovou činnost.
   - **Akceptace** (*accept*) – vědomě přijmout (když cena opatření > očekávaná ztráta).
8. **Plán zvládání rizik**, Prohlášení o aplikovatelnosti (SoA v ISO 27001), implementace, **monitoring a přezkoumání** – pravidelně, cyklicky (PDCA).

**Kvalitativní vs. kvantitativní:**
- **Kvalitativní** – stupnice (nízká/střední/vysoká), expertní odhad, matice rizik. Jednodušší, subjektivní. Nejběžnější (a používá ji i česká vyhláška).
- **Kvantitativní** – v penězích: **SLE** (*Single Loss Expectancy*) = hodnota aktiva × expoziční faktor; **ARO** (*Annualized Rate of Occurrence*, roční četnost výskytu); **ALE = SLE × ARO** (*Annualized Loss Expectancy*, očekávaná roční ztráta). Opatření se vyplatí, pokud jeho roční náklady < snížení ALE. Vypadá přesně, ale data se těžko získávají.
- Metody/nástroje: CRAMM, OCTAVE, FMEA, ISO 27005, NIST RMF, FAIR, metodika NÚKIB.

**Česká vyhláška (vyhláška o bezpečnostních opatřeních)** používá stupnice pro hodnotu aktiv (*nízká, střední, vysoká, kritická*), hrozby a zranitelnosti (*nízká, střední, vysoká, kritická*) a riziko = dopad × hrozba × zranitelnost.

### 6.4 Související kontext (z přednášky „Bezpečnost informací“)
- **Normy**: ISO/IEC 27001 (požadavky na ISMS – certifikovatelná), 27002 (opatření), 27005 (rizika), ISO 22301 (kontinuita činností), NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover), COBIT, Common Criteria (ISO 15408), PCI DSS.
- **ISMS** – systém řízení bezpečnosti informací (*Information Security Management System*), cyklus PDCA (Plan–Do–Check–Act).
- **Bezpečnostní politika** – závazek vrcholového vedení.
- **Kontinuita činností** (*business continuity*) – BIA (*Business Impact Analysis*), **RTO** (*Recovery Time Objective* – maximální doba výpadku), **RPO** (*Recovery Point Objective* – maximální ztráta dat), **MTPD**; BCP a DRP; zálohy podle pravidla 3-2-1.
- Principy: minimální oprávnění (*least privilege*), ochrana do hloubky, oddělení povinností (*separation of duties*), need to know, security by design / by default, bezpečné selhání (*fail secure*).

### Osnova odpovědi
Definice CIA + příklady narušení a opatření → rozšiřující atributy → pojmy: aktivum, hrozba, zranitelnost, dopad, riziko (vzorec), typy opatření, zbytkové riziko → kroky analýzy rizik → kvalitativní vs. kvantitativní (ALE) → možnosti zvládání → normy (ISO 27001/27005, česká vyhláška).

### Pravděpodobné doplňující otázky
- *Rozdíl mezi hrozbou a zranitelností?* Hrozba = co se může stát; zranitelnost = slabina, která to umožňuje. Bez zranitelnosti hrozba škodu způsobit nemůže.
- *Kdo akceptuje zbytkové riziko?* Vedení / vlastník (garant) aktiva.
- *Příklad narušení každé složky CIA.*

---

[← Předchozí](05-vpn.md) · [Obsah](README.md) · [Další →](07-zakon-o-kyberneticke-bezpecnosti.md)
