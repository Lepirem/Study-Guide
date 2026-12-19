[← Předchozí](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [Obsah](README.md) · [Další →](16-hesla.md) · [🇬🇧 English version](../en/15-identita-a-identifikace.md)

# 15. Identita a identifikace

> *Fyzická a elektronická identita. Identifikátory, verifikátory a autentizace. Přiřazení identity (identifikátoru a verifikátoru), ztotožnění identit. Úrovně elektronických identit dle eIDAS.*

### 15.1 Identita
- **Identita** = soubor atributů (charakteristik), které jednoznačně popisují subjekt (osobu, zařízení, službu) v daném kontextu. Člověk má **jednu fyzickou identitu**, ale **mnoho elektronických (dílčích) identit** (účtů).
- **Fyzická identita** – skutečná osoba; atributy: jméno, datum a místo narození, rodné číslo, fotografie, biometrie (otisk prstu, obličej), adresa, státní občanství. Prokazuje se úředními doklady: občanský průkaz, cestovní pas – vydává je stát po ověření (registry – základní registr obyvatel ROB).
- **Elektronická (digitální) identita** – reprezentace subjektu v informačním systému: **identifikátor + atributy + autentizační prostředky (verifikátory)**, např. účet v InSIS (uživatelské jméno xname00, UČO/ID, role student, fakulta), účet Google, eID v eObčance, Bank iD, identita v NIA.
- Elektronická identita může být **propojená** s fyzickou osobou (ověřená – „skutečná“ identita: bankovní účet, NIA), nebo **anonymní / pseudonymní** (herní přezdívka, anonymní e-mail).
- **Životní cyklus identity**: registrace (ověření identity, *identity proofing*) → vydání autentizačních prostředků → používání (autentizace) → údržba (změny atributů, obnova/výměna prostředků) → pozastavení/zneplatnění/smazání. **IAM** (Identity and Access Management, správa identit a přístupů).

### 15.2 Identifikace, identifikátor, verifikátor, autentizace
- **Identifikace** – subjekt **tvrdí** určitou identitu – „jsem X“ – tím, že předloží **identifikátor**.
- **Identifikátor** – hodnota **jedinečná v daném kontextu (jmenném prostoru)**, která identitu označuje: uživatelské jméno, e-mail, číslo studenta, rodné číslo, číslo karty, sériové číslo/DN certifikátu, IP/MAC adresa (u zařízení), `sub` v OIDC, BSI v NIA. Identifikátory **nejsou tajné** (často jsou veřejné). Vlastnosti: jedinečnost, trvalost (nemění se – problémy se změnou e-mailu/jména), může být **významový** (rodné číslo kóduje datum narození a pohlaví → problém se soukromím) nebo **bezvýznamový** (náhodná ID; český eGovernment používá **BSI/AIFO – agendový identifikátor fyzické osoby**, který je pro každou agendu jiný, takže registry nelze snadno propojit).
- **Verifikátor / autentizátor** (*verifier, authenticator*; autentizační údaj/prostředek) – důkaz, kterým se tvrzená identita **prokazuje**: něco, co **znáte** (heslo, PIN), **máte** (token, čipová karta, telefon s TOTP aplikací, soukromý klíč), **jste** (biometrie). Na straně serveru je „verifikátorem“ uložený údaj, se kterým se porovnává (haš hesla, veřejný klíč, sdílené tajemství TOTP, biometrická šablona).
- **Autentizace** – proces **ověření**, že subjekt je tím, za koho se vydává (ověření dvojice identifikátor–verifikátor). Výsledek: autentizovaná identita (s určitou **úrovní záruky**).
- Následuje **autorizace** (otázka 18) – co smí autentizovaný subjekt dělat.
- Pořadí: **identifikace → autentizace → autorizace → odpovědnost (audit/logování)** (IAAA).

### 15.3 Přiřazení identity
Jak osoba získá elektronickou identitu – **registrace**:
1. **Ověření identity** (*identity proofing*) – ověření, kdo osoba skutečně je, ještě před vytvořením účtu: osobně s dokladem totožnosti (pobočka banky, CzechPOINT, studijní oddělení při zápisu), vzdálená videoidentifikace, přes jinou důvěryhodnou elektronickou identitu (Bank iD, NIA, eObčanka), data z registrů, nebo **bez ověření** (samoregistrace na webu – jen e-mail).
2. **Přidělení identifikátoru** – jedinečné uživatelské jméno / číslo.
3. **Vydání a svázání verifikátoru** – počáteční heslo (doručené bezpečně, např. na VŠE: počáteční heslo převzaté osobně / dopisem; na vašem serveru bisXXX počáteční heslo v `/var/heslo`, které jste pak změnili a nastavili SSH klíče), aktivace TOTP (QR kód se sdíleným tajemstvím), registrace veřejného klíče / passkey, vydání čipové karty s certifikátem.
- **Síla identity = nejslabší z (kvalita ověření identity, síla autentizátoru, proces vydání/obnovy)**. Slabá **obnova účtu** (bezpečnostní otázky, reset přes SMS) podkopává silnou autentizaci – útočníci míří právě na obnovu (SIM swap).

### 15.4 Ztotožnění identit (*identity matching / linking*)
- Zjištění, že **dvě (elektronické) identity patří stejné fyzické osobě** – např. propojení externí identity (NIA, eduID, Google) s lokálním účtem (InSIS).
- Metody:
  - **Ztotožnění podle atributů** – jméno, příjmení, datum narození, místo narození, adresa, rodné číslo… (NIA poskytuje ověřené atributy) – riziko chybného ztotožnění (jmenovci) nebo nenalezení (změna jména, překlepy, diakritika).
  - **Spárování účtů uživatelem** – uživatel se v jedné relaci přihlásí oběma identitami (nejprve lokálním jménem a heslem, poté přes NIA) → systém uloží externí identifikátor (BSI) k lokálnímu účtu. Takto funguje párování v InSIS (Příloha A).
  - Přes sdílený identifikátor – rodné číslo (citlivé), AIFO přes ORG základních registrů (*převodník identifikátorů*, Správa základních registrů).
- Přínosy: obnova hesla bez znalosti starého hesla, přihlášení i po odchodu ze školy (poznámky VŠE).
- Rizika: chybné propojení = přístup k cizím datům; soukromí (propojování identit napříč kontexty, sledování) – proto **párové/směrové identifikátory** (pro každého SP jiný identifikátor: BSI v NIA, párový `sub` v OIDC).

### 15.5 Úrovně elektronických identit dle eIDAS (úrovně záruky – LoA)
Čl. 8 eIDAS + **prováděcí nařízení (EU) 2015/1502** definují tři úrovně pro **prostředky elektronické identifikace**:
- **Nízká** (*low*) – omezená míra důvěry v tvrzenou identitu; snižuje riziko zneužití nebo pozměnění. Např. samoregistrace, autentizace heslem (s požadavky: heslo nesmí jít snadno uhodnout, je bezpečně uloženo – hašované + osolené).
- **Značná** (*substantial*) – značná míra důvěry; **podstatně snižuje** riziko zneužití. Identita ověřená proti autoritativním zdrojům/dokladům (nebo přes existující prostředek úrovně značné), **dvoufaktorová autentizace** (alespoň dva faktory z různých kategorií), dynamická autentizace. Např. **Bank iD**, **Mobilní klíč eGovernmentu**, NIA ID (jméno + heslo + SMS), mojeID s bezpečnostním klíčem / ověřené.
- **Vysoká** (*high*) – vyšší míra důvěry; **zabraňuje** zneužití. Ověření identity osobně nebo rovnocenným způsobem s dokladem s fotografií/biometrií, MFA s **hardwarem chráněným proti klonování a manipulaci** (čipová karta), ochrana proti útočníkům s vysokým potenciálem útoku. Např. **eObčanka (občanský průkaz s čipem) + čtečka + PIN**, Mobilní klíč (vysoká v závislosti na způsobu aktivace), některé kvalifikované karty.
- Posuzuje se: **registrace** (žádost, ověření identity, ověření, svázání), **správa prostředků elektronické identifikace** (vlastnosti, vydání, pozastavení/zneplatnění, obnova), **autentizace** (mechanismus, odolnost proti útokům), **řízení a organizace** (audity, bezpečnost).
- **Český zákon 250/2017 Sb.** – online služby veřejné správy, které vyžadují identifikaci, musí přijímat prostředky eID na úrovni **značné nebo vysoké** přes **NIA (Národní identitní autorita, „Identita občana“)**; systém eID musí být pro přeshraniční použití **notifikován** EU (český systém s eObčankou je notifikován na úrovni „vysoká“).
- Srovnání: **NIST SP 800-63-3/4**: IAL (záruka identity – ověření), AAL (záruka autentizátoru), FAL (federace); ISO/IEC 29115 úrovně 1–4 (nízká ≈ 2, značná ≈ 3, vysoká ≈ 4) – viz schéma na stránce přednášek.

### Osnova odpovědi
Definice identity, fyzická vs. elektronická, dílčí identity → identifikace (tvrzení) vs. autentizace (důkaz); identifikátor (jedinečný, netajný, významový vs. bezvýznamový / BSI) vs. verifikátor (faktory; data uložená na serveru) → přiřazení identity: ověření, identifikátor, svázání verifikátoru; nejslabší článek; obnova → ztotožnění identit (atributy vs. párování uživatelem, InSIS + NIA, rizika, párové identifikátory) → úrovně záruky eIDAS nízká/značná/vysoká s příklady a kritérii, 250/2017 Sb., NIA.

---

[← Předchozí](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [Obsah](README.md) · [Další →](16-hesla.md)
