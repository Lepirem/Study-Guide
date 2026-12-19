[← Předchozí](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [Obsah](README.md) · [Další →](15-identita-a-identifikace.md) · [🇬🇧 English version](../en/14-eidas-a-elektronicke-podpisy-casove-znacky.md)

# 14. eIDAS a elektronické podpisy, časové značky

> *eIDAS: typy elektronických podpisů. Kvalifikovaný certifikát, kvalifikovaný prostředek, kvalifikovaná pečeť. Časové značky (časová razítka) a proč se používají (jaké problémy řeší)?*

### 14.1 eIDAS
- **Nařízení (EU) č. 910/2014** o **e**lektronické **id**entifikaci a službách vytvářejících důvěru pro elektronické transakce na vnitřním trhu (*electronic identification and trust services*); přímo použitelné od **1. 7. 2016**; nahradilo směrnici 1999/93/ES.
- Dva pilíře: (1) **vzájemné uznávání elektronické identifikace (eID)** mezi členskými státy (notifikované systémy eID, úrovně záruky – otázky 15/17); (2) **služby vytvářející důvěru** (*trust services*): elektronické podpisy, pečetě, časová razítka, služby elektronického doporučeného doručování, certifikáty pro autentizaci internetových stránek (QWAC), a jejich **kvalifikované** verze poskytované **kvalifikovanými poskytovateli služeb vytvářejících důvěru (QTSP)** uvedenými na **důvěryhodném seznamu EU** (*EU Trusted List*; dozor – v ČR **Digitální a informační agentura (DIA)**, dříve Ministerstvo vnitra).
- Český adaptační zákon: **zákon č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce**; elektronická identifikace: **zákon 250/2017 Sb., o elektronické identifikaci**.
- **eIDAS 2.0 – nařízení (EU) 2024/1183** (v platnosti od května 2024): **evropská peněženka digitální identity (EUDI Wallet)**, kterou musí každý členský stát nabídnout (zhruba do konce roku 2026), nové služby vytvářející důvěru – elektronické ověřování atributů, elektronická archivace, elektronické knihy záznamů, vzdálená správa QSCD; uznávání QWAC prohlížeči.

### 14.2 Typy elektronických podpisů
1. **Elektronický podpis (prostý)** – „data v elektronické podobě, která jsou připojena k jiným datům v elektronické podobě nebo jsou s nimi logicky spojena a která podepisující osoba používá k podepsání“. Může to být napsané jméno na konci e-mailu, naskenovaný obrázek podpisu, zaškrtávací políčko. Právně přípustný, ale slabý důkaz.
2. **Zaručený elektronický podpis – AdES** (*advanced electronic signature*) – musí splňovat 4 požadavky (čl. 26):
   - (a) je **jednoznačně spojen** s podepisující osobou;
   - (b) **umožňuje identifikaci** podepisující osoby;
   - (c) je vytvořen pomocí dat pro vytváření elektronických podpisů, která podepisující osoba může s vysokou úrovní důvěry použít **pod svou výhradní kontrolou**;
   - (d) je k podepsaným datům připojen takovým způsobem, že **jakoukoli následnou změnu lze zjistit**.
   → V praxi kryptografický digitální podpis (soukromý klíč + certifikát).
3. *(kategorie českého práva)* **Uznávaný elektronický podpis** = zaručený podpis založený na kvalifikovaném certifikátu **nebo** kvalifikovaný podpis – český zákon 297/2016 Sb. vyžaduje **uznávaný podpis** pro komunikaci s orgány veřejné moci (státem).
4. **Kvalifikovaný elektronický podpis – QES** = zaručený podpis **vytvořený kvalifikovaným prostředkem pro vytváření elektronických podpisů (QSCD)** **a založený na kvalifikovaném certifikátu** pro elektronické podpisy. **Má stejný právní účinek jako vlastnoruční podpis** ve všech členských státech EU (čl. 25 odst. 2) a je vzájemně uznáván.

Formáty: **PAdES** (PDF), **XAdES** (XML), **CAdES** (CMS/PKCS#7), **ASiC** (kontejner) – s úrovněmi B (základní), T (s časovým razítkem), LT (dlouhodobá – obsahuje validační data: certifikáty, CRL/OCSP), LTA (dlouhodobá s archivními časovými razítky).

### 14.3 Kvalifikovaný certifikát, QSCD, kvalifikovaná pečeť
- **Kvalifikovaný certifikát pro elektronický podpis** – vydává se **pouze fyzické osobě**, a to **kvalifikovaným poskytovatelem služeb vytvářejících důvěru**, a splňuje požadavky přílohy I: údaj, že jde o kvalifikovaný certifikát (QCStatement), identifikace QTSP, jméno/pseudonym podepisující osoby, data pro ověření (veřejný klíč), doba platnosti, identifikační kód, zaručený podpis/pečeť QTSP, umístění služby pro zjištění stavu (CRL/OCSP)… Vydání vyžaduje **ověření totožnosti** – fyzickou přítomnost nebo rovnocennou záruku (např. eID s úrovní vysoká/značná). Čeští QTSP: **PostSignum, I.CA, eIdentity**.
- **Kvalifikovaný prostředek pro vytváření elektronických podpisů – QSCD** (*qualified electronic signature creation device*) – certifikovaný hardware (čipová karta, USB token, HSM), který zajišťuje, že soukromý klíč je **jedinečný**, **utajený**, **nelze ho odvodit ani vyexportovat**, je chráněn proti padělání, použít ho může jen oprávněná podepisující osoba (PIN) a prostředek nemění podepisovaná data. Certifikovaný podle Common Criteria (ochranné profily EAL4+ EN 419211); seznam vede Komise. Od eIDAS existuje i **vzdálený QSCD** – klíč je v HSM poskytovatele, podepisující autorizuje podpis vzdáleně (cloudové podepisování, např. s 2FA) – nabývá na významu (peněženky eIDAS 2.0).
- **Elektronická pečeť** (*electronic seal*) – jako podpis, ale pro **právnickou osobu** (organizaci) – zaručuje **původ a integritu** dokumentů (faktury, úřední rozhodnutí, automatizované výstupy z IS), aniž by podepisoval konkrétní člověk. Úrovně: pečeť, **zaručená pečeť**, **kvalifikovaná elektronická pečeť** = zaručená pečeť vytvořená **kvalifikovaným prostředkem pro vytváření pečetí (QSCD)** s **kvalifikovaným certifikátem pro elektronickou pečeť** → domněnka integrity a správnosti původu. V ČR: *uznávaná elektronická pečeť* pro orgány veřejné moci (např. dokumenty vydávané úřady, výstupy z datových schránek).
- **QWAC** – kvalifikovaný certifikát pro autentizaci internetových stránek.

### 14.4 Časová razítka (*elektronické časové značky, time stamps*)
**Co to je:** datová struktura podepsaná **autoritou časových razítek (TSA)**, která dokazuje, že **určitá data existovala v určitém čase** (a od té doby se nezměnila). Protokol **RFC 3161 (TSP)**:
1. Klient spočítá **haš** dokumentu (nebo podpisu) a pošle ho TSA (TSA dokument nikdy nevidí → důvěrnost).
2. TSA připojí **důvěryhodný čas** (synchronizovaný s UTC, např. NTP/GPS, auditovaný), sériové číslo, politiku a **podepíše** to svým soukromým klíčem.
3. Klient uloží **token časového razítka** spolu s dokumentem.
- **Kvalifikované elektronické časové razítko** – od QTSP; domněnka přesnosti data a času a integrity dat (čl. 41).

**Proč se používají / jaké problémy řeší:**
1. **Prokázání, kdy byl podpis vytvořen** – samotný podpis obsahuje jen čas z počítače podepisujícího (lze ho podvrhnout). Bez časového razítka nelze zjistit, zda byl dokument podepsán **před vypršením nebo revokací certifikátu**.
2. **Platnost po vypršení/revokaci certifikátu** – certifikát platí cca 1 rok; pokud je klíč později kompromitován a certifikát revokován, byl podpis vytvořen před kompromitací? Časové razítko dokazuje, že byl podepsán v době platnosti certifikátu → podpis zůstává ověřitelný (**dlouhodobá validace**, AdES-T/LT).
3. **Stárnutí algoritmů / dlouhodobá archivace (*digitální kontinuita*)** – algoritmy časem slábnou (SHA-1, RSA-1024). **Opětovné razítkování** (*re-timestamping*; archivní razítka, řetězená) silnějšími algoritmy dřív, než jsou ty staré prolomeny, udrží důkazní hodnotu po desetiletí (PAdES-LTA, ASiC-E s ERS – Evidence Record Syntax RFC 4998). České archivy / spisová služba to vyžadují (*převzetí, konverze, re-timestamping*).
4. **Důkaz existence / priority** – duševní vlastnictví, patenty, smlouvy (důkaz, že jste dokument měli v čase T), auditní logy, lhůty (podání nabídky do tendru), loterie, podepisování kódu (podepsaný software zůstává platný i po vypršení certifikátu pro podepisování kódu, je-li opatřen časovým razítkem).
5. **Neodmítnutelnost** – autor nemůže tvrdit, že dokument byl podepsán až poté, co nahlásil ztrátu klíče.
- Alternativy: ukotvení v blockchainu (OpenTimestamps), propojené razítkování (*linked timestamping*).

### Osnova odpovědi
eIDAS (910/2014, 2016, dva pilíře, QTSP, důvěryhodný seznam, 297/2016 Sb., peněženka eIDAS 2.0) → typy podpisů (prostý, zaručený – 4 požadavky, český uznávaný, kvalifikovaný = vlastnoruční) → kvalifikovaný certifikát (fyzická osoba, ověření totožnosti), QSCD (klíč nelze vyexportovat, certifikovaný, vzdálený), pečeť (právnická osoba) → časová razítka: co (RFC 3161 – haš do TSA), kvalifikovaná, řešené problémy (čas podpisu vs. vypršení/revokace, dlouhodobá platnost a re-timestamping, důkaz existence).

### Pravděpodobné doplňující otázky
- *Rozdíl mezi podpisem a pečetí?* Fyzická vs. právnická osoba; pečeť = původ a integrita.
- *Proč se TSA posílá jen haš?* Důvěrnost + velikost.
- *Co se stane s podepsaným PDF po vypršení certifikátu?* Zůstává platné, pokud má časové razítko a vložené informace LTV.

---

[← Předchozí](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [Obsah](README.md) · [Další →](15-identita-a-identifikace.md)
