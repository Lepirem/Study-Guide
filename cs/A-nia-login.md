[← Předchozí](22-ssh.md) · [Obsah](README.md) · [Další →](B-cheat-sheet.md) · [🇬🇧 English version](../en/A-nia-login.md)

# Příloha A – Přihlášení přes NIA (Identita občana) – otázky ze stránky přednášek

Vyučující výslovně uvádí, že úkol s přihlášením přes NIA (párování s InSIS) je součástí jedné z otázek ústní zkoušky (pravděpodobně SSO, identita nebo MFA). Připravte si tyto odpovědi:

**1. Je přihlášení přes NIA SSO? Jaký protokol?**
- **Ano** – jde o **federované SSO**: NIA (Národní identitní autorita, portál **identitaobcana.cz**, provozuje Digitální a informační agentura / Správa základních registrů) vystupuje jako **identity broker / IdP** pro veřejné služby (**SP – „kvalifikovaný poskytovatel služeb“**, např. InSIS, Portál občana, ePortál ČSSZ). Jakmile se jednou přihlásíte u NIA, ostatní služby mohou relaci NIA znovu využít (po dobu její platnosti).
- Protokol: **SAML 2.0** (historicky profily WS-Federation/SAML; NIA nyní nabízí i **OpenID Connect**). SP musí být u NIA zaregistrován a důvěra je nastavena přes certifikáty/metadata.

**2. Jak přihlášení probíhá (kroky a se kterými weby prohlížeč komunikuje)?**
1. Uživatel otevře **insis.vse.cz/auth** a zvolí *eID (NIA)*.
2. InSIS (SP) vytvoří **SAML AuthnRequest** (požadovaná úroveň záruky, požadované atributy) a **přesměruje prohlížeč** na přihlašovací stránku **NIA** (identitaobcana.cz / nia.identitaobcana.cz).
3. Na NIA si uživatel **zvolí identifikační prostředek / poskytovatele identity**: státní prostředky (eObčanka, NIA ID – jméno + heslo + SMS, Mobilní klíč eGovernmentu), **bankovní identitu** (Bank iD), **MojeID / I.CA** nebo zahraniční uzel eIDAS.
4. Prohlížeč je **přesměrován ke zvolenému poskytovateli identity** (např. přihlášení do banky – přes bankid.cz do vaší banky, nebo mojeid.cz), kde se uživatel autentizuje (potvrzení v bankovní aplikaci / MFA).
5. Poskytovatel identity pošle výsledek (assertion) **přes prohlížeč zpět do NIA**.
6. NIA ho ověří, vyhledá osobu v **základním registru obyvatel (ROB)**, vytvoří pro InSIS **SAML assertion** obsahující **BSI (bezvýznamový směrový identifikátor)** – bezvýznamový identifikátor **specifický pro daného SP** (pseudonym, pro každou službu jiný, aby služby nemohly uživatele vzájemně korelovat) – plus požadované atributy, s jejichž předáním uživatel souhlasil (jméno, datum narození, adresa, e-mail…), a dosaženou úroveň záruky; podepíše ji.
7. NIA **přesměruje/odešle (POST) assertion přes prohlížeč zpět do InSIS** (Assertion Consumer Service). InSIS ověří podpis a uživatele přihlásí.
→ Prohlížeč komunikuje s: **InSIS → NIA → poskytovatel identity (banka/mojeID/…) → NIA → InSIS**.

**3. Jak se identita v InSIS páruje (ztotožňuje) s identitou v NIA?**
- Při prvním přihlášení přes NIA dostane InSIS **BSI**, které nezná. Uživatel se musí v rámci stejného procesu **přihlásit svými údaji do InSIS** (uživatelské jméno + heslo [+ TOTP]) → InSIS uloží **BSI propojené s účtem uživatele v InSIS** (spárování). Příště už účet identifikuje samotné BSI.
- (Alternativně ztotožnění podle atributů – jméno + datum narození – proti záznamům univerzity, ale explicitní spárování, které prokazuje kontrolu nad oběma identitami, je bezpečnější.)
- Přínosy (poznámky VŠE): změna hesla bez znalosti starého, vlastní reset TOTP, přihlášení i roky po odchodu ze školy bez pamatování si univerzitních údajů.

**4. Úrovně záruky eIDAS a úroveň vyžadovaná pro InSIS**
- **Nízká, značná, vysoká** (viz otázky 15/17).
- České veřejné online služby, které vyžadují identifikaci, musí přijímat prostředky úrovně **značné nebo vysoké** (zákon 250/2017 Sb.) – **InSIS vyžaduje minimálně úroveň „značná“**. Bank iD, Mobilní klíč, NIA ID s SMS = značná; eObčanka s čipem = vysoká.

**5. Úroveň záruky se netýká jen autentizace, ale i ověření identity**
- Úroveň záruky zahrnuje (a) **ověření identity před vydáním prostředku** (a při **obnově po ztrátě**) – např. osobní kontrola občanského průkazu v bance / na CzechPOINTu, vzdálené ověření přes jiný prostředek úrovně značné; (b) **vlastnosti autentizačního prostředku** – počet faktorů, odolnost proti útokům, ochrana proti duplikaci; (c) vydávání, správu, zneplatnění.
- Mapování podle schématu (methics.fi): eIDAS nízká ≈ ISO 29115 LoA2 ≈ NIST IAL1/AAL1-2; značná ≈ LoA3 ≈ IAL2/AAL2; vysoká ≈ LoA4 ≈ IAL3/AAL3.
- Upřesnění vyučujícího: na úrovni eIDAS **nízká** (ISO LoA 2) je **přihlášení pouze jménem a heslem možné**, ale hesla nesmí být snadno prolomitelná (složitost, délka, kontrola proti slovníku) a musí být **bezpečně uložena** (správné hašování se solí).

**Specifika Bank iD (z poznámek k přednášce):** lze se jí přihlásit do státních systémů; do soukromých systémů (placená služba); **nelze** ji použít v zahraničí; **nelze** se jí přihlásit do veřejnoprávních systémů jako **InSIS** (pokud škola neplatí za každé přihlášení – proto NIA v InSIS nabízí jiné možnosti); lze ji použít k aktivaci Mobilního klíče eGovernmentu. Doporučení: nastavte si dva prostředky NIA (např. Bank iD + Mobilní klíč/mojeID/eObčanka) – zvažte, aby nezávisely oba na telefonu.

**Úkol ze cvičení č. 1 (vypnout přihlašování heslem přes SSH)** → souvisí s otázkami 16, 17, 22.

---

[← Předchozí](22-ssh.md) · [Obsah](README.md) · [Další →](B-cheat-sheet.md)
