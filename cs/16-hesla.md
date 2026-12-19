[← Předchozí](15-identita-a-identifikace.md) · [Obsah](README.md) · [Další →](17-vicefaktorova-autentizace.md) · [🇬🇧 English version](../en/16-hesla.md)

# 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

### 16.1 Přihlašování heslem – výhody a nevýhody
**Výhody:** jednoduché na implementaci i pochopení, nepotřebuje hardware, levné, funguje všude (jakékoli zařízení, offline), snadno se mění, lze si ho zapamatovat (nelze ho fyzicky ukrást), má ho pod kontrolou uživatel.

**Nevýhody:** lidé volí **slabá, předvídatelná hesla** (123456, Leto2024!); **opakovaně je používají** napříč službami (jeden únik → **credential stuffing** jinde); **phishing** – tajemství se zadá do jakékoli stránky, která si o něj řekne (není svázané s webem); lze ho sdílet, odpozorovat (shoulder surfing), zachytit keyloggerem; server musí ukládat verifikátor → úniky databází; **zapomenutá hesla** → procesy resetu (často nejslabší místo), náklady na helpdesk; heslo se při každém přihlášení **přenáší na server** (server ho vidí v otevřené podobě); jediný faktor.

### 16.2 Jak ukládat hesla (strana serveru)
- **Nikdy v otevřené podobě**; **nikdy vratně zašifrovaná** (klíč by byl na stejném serveru); **ne prostým rychlým hašem** (MD5/SHA-1/SHA-256 – GPU spočítají miliardy za sekundu; rainbow tabulky).
- Správně: **osolená, pomalá, (paměťově náročná) funkce pro hašování hesel** – **Argon2id** (vítěz Password Hashing Competition 2015, doporučuje OWASP), **scrypt**, **bcrypt** (cost faktor; limit 72 bajtů), **PBKDF2** (HMAC-SHA256 s ≥ 600 000 iteracemi – OWASP; v souladu s FIPS). yescrypt (moderní linuxový `/etc/shadow` – `$y$`), SHA-512 crypt (`$6$`).
  - **Sůl** (*salt*) – náhodná jedinečná hodnota (≥ 16 bajtů) pro každého uživatele, uložená vedle haše. Účel: stejná hesla → různé haše; znemožňuje **rainbow tabulky / předvýpočet**; útočník musí lámat každý haš zvlášť.
  - **Pracovní faktor / cena** (*key stretching*) – každý pokus útočníka zpomalí (cca 100 ms – 1 s), pro jedno přihlášení zanedbatelné. Lze ho zvyšovat, jak se zlepšuje hardware.
  - **Paměťová náročnost** (Argon2, scrypt) – vyžaduje hodně RAM → ztěžuje paralelní lámání na GPU/ASIC.
  - **Pepř** (*pepper*) – volitelný tajný klíč uložený odděleně (HSM/konfigurace), např. HMAC před hašováním → samotný únik databáze nestačí.
- Příklad uloženého formátu: `$argon2id$v=19$m=65536,t=3,p=4$<sůl>$<haš>`.
- Ověření: přepočítat s uloženou solí/parametry, porovnat v konstantním čase. Staré haše při příštím přihlášení přehašovat novějším algoritmem.
- Ještě lépe: neukládat vůbec nic, co je ekvivalentem hesla (PAKE jako OPAQUE/SRP; passkeys).

### 16.3 Doporučení
**Pro správce / vývojáře (NIST SP 800-63B, NÚKIB, OWASP):**
- **Minimální délka**: ≥ 8 (s MFA) – lépe **≥ 12–15** znaků; povolit dlouhá hesla (≥ 64) a **všechny znaky vč. mezer a Unicode** (passphrases); žádné ořezávání.
- **Žádná vynucená pravidla složení** (musí obsahovat velké písmeno + číslici + symbol → vede k „Heslo1!“) a **žádné pravidelné vynucené změny** – měnit jen při podezření na kompromitaci (NIST, od roku 2017).
- **Kontrolovat nová hesla proti blocklistům** – uniklá hesla (**Have I Been Pwned – Pwned Passwords API s k-anonymitou**), slovníky, kontextová slova (název služby, uživatelské jméno). Měřiče síly jako **zxcvbn** (předmět ho má na 4bis.vse.cz/…/zxcvbn).
- **Omezení počtu pokusů** (*rate limiting / throttling*), postupně se prodlužující prodlevy, dočasné zablokování (pozor – DoS na účty), CAPTCHA po neúspěších; monitoring a upozornění na brute-force/credential stuffing; reputace IP; fail2ban.
- **Nabízet/vynucovat MFA** (zejména pro administrátory a vzdálený přístup), podporovat správce hesel (povolit vkládání, správné atributy `autocomplete`), passkeys.
- **Bezpečný přenos** – jen HTTPS, HSTS; bezpečná správa relace po přihlášení (nové ID relace, cookies HttpOnly/Secure).
- Bezpečný **proces resetu** – jednorázový, časově omezený náhodný token zaslaný na ověřený kanál; neprozrazovat, zda účet existuje (obecné hlášky); upozornit uživatele na změny.
- Správné hašování (viz výše); žádná výchozí hesla; bezpečné doručení počátečního hesla; žádné „bezpečnostní otázky“; logovat autentizační události.
- Kde to jde, přihlašování heslem vypnout (SSH – váš úkol ze cvičení!).
**Pro uživatele:**
- **Pro každou službu jedinečné heslo** (nejdůležitější!) → reálně proveditelné jen se **správcem hesel**.
- Dlouhé passphrase (např. 4–6 náhodných slov – diceware cca 13 bitů na slovo) pro to, co si musíte pamatovat (hlavní heslo, přihlášení do OS).
- Všude zapnout **MFA**, zejména u e-mailu (e-mail = klíč k resetu všeho ostatního).
- Hesla nikdy nesdílet, dávat pozor na **phishing** (kontrolovat URL; správce hesel na falešné doméně automaticky nevyplní), nezadávat hesla na nedůvěryhodných zařízeních.
- Kontrolovat úniky (haveibeenpwned.com), při kompromitaci heslo změnit.
- Nepsat hesla na lepicí papírky (ale papír v trezoru doma je lepší než opakované používání hesel).

### 16.4 Vektory útoku na hesla pro webovou aplikaci (např. InSIS)
Projděte celou cestu **uživatel → zařízení → síť → server → databáze → obnova**:
1. **Hádání / online brute-force** – zkoušení mnoha hesel v přihlašovacím formuláři; **password spraying** (jedno běžné heslo proti mnoha účtům – obchází zablokování) → zmírnění: rate limiting, zablokování, MFA, CAPTCHA, monitoring.
2. **Credential stuffing** – použití dvojic jméno/heslo uniklých z jiných webů (opakované použití) → kontroly uniklých hesel, MFA, detekce anomálií.
3. **Phishing** – falešná přihlašovací stránka InSIS/VŠE (e-mail „vaše schránka je plná“), také **AiTM (adversary-in-the-middle) phishingové proxy** (Evilginx), které kradou hesla i session cookies a obejdou dokonce i TOTP → osvěta uživatelů, MFA odolné proti phishingu (FIDO2/passkeys), správci hesel.
4. **Malware na zařízení uživatele** – keyloggery, infostealery (kradou hesla uložená v prohlížeči a session cookies), škodlivá rozšíření prohlížeče.
5. **Shoulder surfing, sociální inženýrství** (zavolání na helpdesk s předstíráním, že jde o studenta), opakované používání hesel v počítačové učebně, neodemčené (resp. neuzamčené) PC, uložená hesla na sdílených počítačích.
6. **Odposlech sítě / MITM** – bez HTTPS nebo při SSL strippingu (brání HSTS), podvržená Wi-Fi, TLS interception.
7. **Kompromitace serveru / únik databáze** – SQL injection, únik zálohy, insider → **offline lámání** hašů (slovník, pravidla, masky, hrubá síla, rainbow tabulky u neosolených – hashcat, John the Ripper) → správné hašování ho zpomalí.
8. **Logování/úniky** – hesla v logech serveru, v URL (parametry GET), v chybových hláškách, v analytice.
9. **Slabý reset hesla / obnova účtu** – předvídatelné tokeny pro reset, reset přes kompromitovaný e-mail, bezpečnostní otázky, SIM swap u SMS.
10. **Útoky na relaci po přihlášení** – únos relace přes XSS (krádež cookie), session fixation, CSRF – nejde přímo o útoky na hesla, ale výsledek je stejný.
11. **Nezměněná výchozí/počáteční hesla** (počáteční heslo odvozené z rodného čísla apod.).
12. **Clickjacking / útoky na UI**, škodlivé automatické vyplňování při XSS.
→ Opatření v InSIS: HTTPS + HSTS, TOTP (InSIS podporuje 2FA přes TOTP), přihlášení přes NIA, upozornění na přihlášení, rate limiting.

### 16.5 Správce hesel (*password manager*)
**Co to je:** aplikace, která ukládá přihlašovací údaje do **šifrovaného trezoru** (databáze) chráněného **hlavním heslem** (→ klíč odvozený pomalou KDF – PBKDF2/Argon2) a případně dalším faktorem / klíčem zařízení; generuje a automaticky vyplňuje hesla. Typy: lokální (**KeePass/KeePassXC** – soubor .kdbx, synchronizujete si ho sami), synchronizované přes cloud (**Bitwarden**, 1Password, Proton Pass, Dashlane), zabudované v prohlížeči/OS (Správce hesel Google, iCloud Keychain, Firefox).

**Požadované vlastnosti:**
- Silné šifrování (AES-256/ChaCha20) s návrhem **end-to-end / zero-knowledge** – poskytovatel trezor dešifrovat nemůže; klíč se odvozuje lokálně z hlavního hesla pomalou, osolenou KDF (vysoký počet iterací / Argon2).
- **Silný generátor náhodných hesel**.
- **Automatické vyplňování vázané na doménu/origin** (porovnání URL) – na phishingových doménách nevyplní; ideálně vyplňuje jen na pokyn uživatele.
- Synchronizace mezi zařízeními (šifrovaná), záloha/export, offline přístup, nouzový přístup / možnosti obnovy.
- Podpora **MFA pro trezor**, ukládání TOTP (pozor – míchání faktorů), ukládání **passkeys**.
- Sledování úniků (integrace HIBP), přehledy opakovaně použitých/slabých hesel.
- Otevřený / nezávisle auditovaný kód, dobrá bezpečnostní historie, bezpečná práce se schránkou (automatické vymazání), automatické zamknutí po nečinnosti.
- (Únik z LastPass 2022 – ukradeny šifrované trezory, ohroženi uživatelé se slabým hlavním heslem / nízkým počtem iterací – příklad, proč na KDF a hlavním hesle záleží.)

**Jak ho používat:**
- Zvolte **silné, jedinečné hlavní heslo** (dlouhou passphrase), které nikde jinde nepoužíváte; **zapněte MFA** pro účet.
- Generujte **náhodné jedinečné heslo pro každý web** (např. 20+ znaků), ukládejte do něj všechno.
- Nechte ho vyplňovat automaticky – **když automaticky nevyplní, zbystřete (phishing)**.
- Udržujte ho aktualizovaný; při odchodu ho zamkněte; chraňte zařízení (aktualizace OS, šifrování disku, žádný malware).
- Zálohujte trezor / nouzovou sadu; naplánujte obnovu (při zapomenutí hlavního hesla jsou data v návrhu zero-knowledge ztracena).
- Neukládejte do něj hlavní heslo ;) Zvažte, zda MFA/TOTP pro nejdůležitější účty nemít mimo něj.

**Chrání proti:** **opakovanému používání hesel → credential stuffing**, **slabým heslům → hádání / hrubá síla / offline lámání**, **phishingu** (vyplňování vázané na doménu), shoulder surfingu / keyloggingu (částečně – automatické vyplnění místo psaní), zapomínání hesel, zapisování hesel na papír.
**NECHRÁNÍ proti:** malwaru v zařízení (může číst odemčený trezor/paměť/schránku), kompromitovanému hlavnímu heslu, únikům na straně cílového webu (ale omezí škodu na jeden web), AiTM phishingu přes proxy v reálném čase, pokud uživatel heslo zkopíruje ručně, únosu relace. Vytváří **jediný bod selhání** (trezor + hlavní heslo) – proto MFA a silné hlavní heslo.

### Osnova odpovědi
Výhody/nevýhody → ukládání (ne v otevřené podobě / šifrované / rychlým hašem; sůl, pomalá KDF, Argon2id/bcrypt/PBKDF2, pepř) → doporučení pro správce (NIST: délka, žádná pravidla složení / expirace, blocklisty, rate limiting, MFA) a uživatele (jedinečná hesla, správce, passphrase, MFA) → vektory útoku po celé cestě (online hádání, spraying, stuffing, phishing/AiTM, malware, MITM, únik DB + offline lámání, reset) → správce hesel: vlastnosti, používání, proti čemu chrání a proti čemu ne.

---

[← Předchozí](15-identita-a-identifikace.md) · [Obsah](README.md) · [Další →](17-vicefaktorova-autentizace.md)
