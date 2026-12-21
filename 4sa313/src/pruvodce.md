# 4BIS – Bezpečnost informačních systémů: příprava na ústní zkoušku

*Zdroj otázek: https://4bis.vse.cz/dokuwiki/doku.php/zkouska (verze z LS 2025/26).*
*Zkouška: ústní, vylosujete si 1 otázku, cca 15 min příprava, cca 15 min odpověď + diskuse. Minimum 10/30 bodů. Vychází hlavně z přednášek, s odkazy na praktickou práci ze cvičení (váš server bisXXX.vse.cz, SSH klíče, certifikáty, přihlášení přes NIA…).*

> **Upozornění:** jde o neoficiální studijní materiál sestavený studentem, nikoli vyučujícími. Může obsahovat chyby nebo zastaralé informace – v případě rozporu mají vždy přednost přednášky a oficiální materiály předmětu.

**Jak tento materiál používat:** každá otázka má (1) oficiální znění, (2) jeden oddíl pro každou část znění, (3) krátkou „osnovu odpovědi“ na 15 minut přípravy a (4) pravděpodobné doplňující otázky. Otázka má nejvýš 3 strany. Zápis: **pojem** = definice, `=>` = důsledek / další krok. Podrobnější verzi najdete v archivu (poslední karta na stránce předmětu).

**Orientace:** na začátku každé otázky je rozbalovací blok **Vysvětlivky** s pojmy, které jdou nad rámec zkoušky. Malá čísla v textu (např.¹) odkazují na **Zdroje** na konci stránky. Kliknutím na nadpis otázky se vrátíte na obsah. Výpočty ze cvičení najdete na stránce **Řešené příklady ze cvičení**. Chybu nebo návrh nahlásíte tlačítkem **💬 Zpětná vazba** nahoře.

**Tipy ke zkoušce**
- Zkoušející se ptá hlavně, **jak věci technicky fungují** (kroky protokolu, co se posílá, co se ověřuje) – nestačí říct, co to je a kde se to používá.
- Postup: definice → jak to funguje → proti čemu to chrání → co to **neřeší** → příklad ze cvičení.
- Nezaměňujte: šifrování × hashování × MAC × podpis; autentizace × autorizace; identifikace × autentizace; integrita × autenticita.
- Kreslete schémata (handshaky, toky SSO, řetězec PKI).

## Obsah

1. Útoky na weby a bezpečnostní hlavičky HTTP
2. Distribuce klíčů
3. Single sign-on
4. Proxy servery, IDS a IPS
5. VPN
6. Bezpečnost informací, analýza rizik
7. Zákon o kybernetické bezpečnosti
8. Cíle kryptografie, steganografie
9. Kryptografická primitiva, náhodná čísla
10. Šifrování se sdíleným klíčem
11. Hašovací funkce, ověřování integrity zpráv
12. Asymetrická kryptografie
13. Certifikáty, PKI
14. eIDAS a elektronické podpisy, časové značky
15. Identita a identifikace
16. Hesla
17. Vícefaktorová autentizace
18. Autorizace, modely přístupu, ACL
19. LDAP, centralizovaná autentizace
20. Firewally, zero trust network
21. TLS
22. SSH
- Příloha A: Přihlášení přes NIA (Identita občana) – otázky ze stránky přednášek
- Příloha B: Tahák – čísla a délky klíčů

---

## 1. Útoky na weby a bezpečnostní hlavičky HTTP

> *Bezpečnostní hlavičky HTTP protokolu (HTTP Strict Transport Security, Content Security Policy, ...) a proti jakým útokům chrání.*
>
> Pozn.: v přednášce 8 je otázka citována jako *„HTTPS a HTTP, bezpečnostní hlavičky HTTP protokolu (HSTS, CSP, …) a proti jakým útokům chrání“* → umějte i rozdíl HTTP/HTTPS a útoky MitM.

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **AiTM** (Adversary-in-the-Middle) – phishing přes reverse proxy (např. Evilginx), která ukradne session cookie i po MFA.
- **RADIUS** – autentizační server pro Wi-Fi/VPN; **MSCHAPv2** – metoda ověření hesla uvnitř tunelu eduroam.
- **Evil Twin** – falešný přístupový bod se stejným SSID jako skutečná síť.
- **WAF** (Web Application Firewall), **OWASP** (Open Worldwide Application Security Project) – komunita, známá žebříčkem OWASP Top 10.
- **COOP/COEP/CORP** – hlavičky Cross-Origin-*-Policy, izolace proti útokům typu Spectre.
- **Zastaralé hlavičky:** X-XSS-Protection (nastavuje se na 0), HPKP (Public-Key-Pins), Expect-CT.

**Zkratky:** **AP** Access Point (přístupový bod Wi-Fi) · **API** Application Programming Interface (programové rozhraní) · **ARP** Address Resolution Protocol (převod IP na MAC adresu) · **CA** Certification Authority (certifikační autorita) · **CORS** Cross-Origin Resource Sharing (povolení přístupu z jiného originu) · **CSP** Content Security Policy (hlavička HTTP proti XSS) · **CSRF** Cross-Site Request Forgery (podvržení požadavku z cizího webu) · **DB** databáze · **DHCP** Dynamic Host Configuration Protocol (automatické přidělení IP adresy) · **DNS** Domain Name System (překlad doménových jmen) · **DOM** Document Object Model (stromová reprezentace webové stránky) · **FIDO2** standard FIDO = WebAuthn + CTAP2 · **HSTS** HTTP Strict Transport Security (hlavička: jen HTTPS) · **HTTP** Hypertext Transfer Protocol · **HTTPS** HTTP Secure (HTTP přes TLS) · **ISP** Internet Service Provider (poskytovatel internetu) · **LAN** Local Area Network (lokální síť) · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **MIME** Multipurpose Internet Mail Extensions (formát e-mailových zpráv; S/MIME) · **SQL** Structured Query Language (dotazovací jazyk databází) · **SSL** Secure Sockets Layer (předchůdce TLS) · **TLS** Transport Layer Security · **TOFU** Trust On First Use (důvěra při prvním použití) · **TOTP** Time-based One-Time Password (jednorázové heslo podle času) · **URL** Uniform Resource Locator (webová adresa) · **XSS** Cross-Site Scripting (vložení skriptu do cizí stránky)

</details>

### HTTP × HTTPS a útoky MitM[[P8]]
- **HTTP** = vše v čitelné podobě => kdokoli na trase (Wi-Fi, LAN, ISP) čte hesla i cookies a může obsah měnit
- **HTTPS** = HTTP uvnitř **TLS** (port 443) => důvěrnost, integrita, autentizace serveru certifikátem (viz otázka 21)
- **MitM** (Man-in-the-Middle) = útočník stojí mezi klientem a serverem; má **2 kroky**:
  1. **dostat provoz přes sebe** – sdílená Wi-Fi/LAN, Evil Twin, ARP/DHCP spoofing, úprava DNS nebo proxy nastavení
  2. **dostat se do obsahu TLS** – podvržený certifikát (prohlížeč varuje, kolik lidí pokračuje?), **sslstrip**, TLS inspekce s firemní CA na klientovi
- **sslstrip** = útočník udrží oběť na `http://` (nebo na podobné doméně, např. webinsis.cz místo insis.vse.cz) a sám mluví se serverem přes HTTPS
- **eduroam** – klient, který **nekontroluje jméno RADIUS serveru a CA**, se připojí k falešnému AP => útočník získá výzvu a odpověď MSCHAPv2 => slovníkový útok na heslo
- **krádež session cookie** => útočník je přihlášený bez hesla i bez MFA; obrana = atributy cookie (níže), správné `Domain`

### Proti jakým útokům hlavičky chrání
- **bezpečnostní hlavička** = pokyn serveru *prohlížeči*, aby vynucoval další omezení => ochrana do hloubky; chyby v aplikaci neopravuje, jen omezuje škody
- **Same-Origin Policy** = skript z originu A (schéma + host + port) nesmí číst data originu B => XSS je nebezpečné, protože běží *uvnitř* originu oběti

| Útok | Co se děje | Hlavní obrana | Hlavička |
|---|---|---|---|
| **XSS** (stored, reflected, DOM) | útočníkův JavaScript běží na webu oběti => krade cookies, jedná za uživatele | escapování výstupu, validace | **CSP**, cookie `HttpOnly` |
| **Clickjacking** | web oběti v neviditelném `iframe`, uživatel kliká na skryté tlačítko | zakázat vkládání do rámu | **CSP `frame-ancestors`**, X-Frame-Options |
| **SSL stripping** | útočník udrží oběť na HTTP | vždy HTTPS | **HSTS** |
| **CSRF** | cizí web přiměje prohlížeč poslat požadavek i s cookies | anti-CSRF token, kontrola `Origin` | cookie **`SameSite`** |
| **MIME sniffing** | prohlížeč spustí nahraný soubor jako skript | správný `Content-Type` | **`X-Content-Type-Options: nosniff`** |
| **Únik URL** | tokeny v URL odejdou třetím stranám v `Referer` | – | **`Referrer-Policy`** |
| SQL injection, path traversal | chyba na serveru | parametrizované dotazy | **hlavičky nepomohou** |

**Příklady z přednášky**[[P8]]
- **CSRF:** URL pro zadání bodů v InSIS vložená na cizí web jako `<img src="…">` => prohlížeč přihlášeného učitele ji odešle i s cookies
  - `SameSite=Lax` (výchozí) => cookie se nepošle, protože `<img>` není navigace; `Strict` => cross-site nikdy
  - pozor: celé `*.vse.cz` je jedna **site** => útočník na bisxxx.vse.cz SameSite obejde => přidat **CSRF token**
- **Clickjacking:** pod tlačítkem „Další snímek“ je v neviditelném rámu „Potvrdit známku“
- **XSS stored:** skript uložený v DB => oběť si data zobrazí => skript odešle údaje útočníkovi

### Jak hlavičky technicky fungují
**HSTS** (HTTP Strict Transport Security)
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```
- prohlížeč si doménu zapamatuje na `max-age` sekund => každé `http://` přepíše na `https://` **ještě před odesláním** => nedovolí proklikat se přes chybu certifikátu
- platí jen přijatá přes HTTPS (jinak by ji vložil útočník)
- slabina: **první návštěva** (TOFU, prohlížeč hlavičku ještě nezná) => **preload list** zabudovaný v prohlížeči
- **nechrání**, když útočník má platný certifikát pro doménu, podvrhne CA na zařízení oběti, nebo pošle odkaz na podobnou doménu (insis-vse.cz)

**CSP** (Content Security Policy)
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; frame-ancestors 'none'
```
- **CSP** = seznam povolených zdrojů pro skripty, styly, obrázky, rámy (direktivy `script-src`, `img-src`…)
- vložený `<script>` bez povolení => prohlížeč ho **nespustí** => zmírnění XSS
- **nonce** = náhodná hodnota nová pro každou odpověď; spustí se jen skripty, které ji nesou (nebo mají povolený hash)
- `'unsafe-inline'` = povolí všechny inline skripty => popírá smysl CSP
- `frame-ancestors` = kdo smí stránku vložit do rámu => proti clickjackingu
- `Content-Security-Policy-Report-Only` = jen hlásí porušení => testování

**Atributy cookie** (v `Set-Cookie`)
- `Secure` = jen přes HTTPS
- `HttpOnly` = nečitelná z JavaScriptu => XSS ji neukradne (prohlížeč ji ale k požadavkům připojí dál)
- `SameSite=Strict|Lax|None` = zda se posílá při cross-site požadavku => proti CSRF
- `Domain` = bez něj jen pro daný host, s ním i pro subdomény

**Další:** `X-Frame-Options: DENY` (starší náhrada frame-ancestors), `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=()` (vypne API prohlížeče). **CORS** ochranu *uvolňuje* – chybné nastavení je zranitelnost.

**Testování na cvičení:** securityheaders.com, Mozilla Observatory (cíl B a lépe), `curl --head`; v Apache `Header always set …` (modul headers)[[C]]

### Osnova odpovědi
HTTP × HTTPS, MitM ve 2 krocích (Wi-Fi/eduroam, sslstrip/webinsis.cz), krádež session cookie → hlavička = pokyn prohlížeči, ochrana do hloubky → tabulka útok–obrana (XSS, clickjacking, CSRF, stripping; SQLi hlavičky neřeší) → HSTS (jak, první návštěva, preload, co neřeší) → CSP (direktivy, nonce) → atributy cookie.

### Pravděpodobné doplňující otázky
- *Proč HSTS nechrání první návštěvu?* Prohlížeč hlavičku ještě neviděl => preload list.
- *Může CSP nahradit escapování výstupu?* Ne, je to druhá vrstva.
- *Rozdíl XSS × CSRF?* XSS = útočníkův kód běží na webu oběti; CSRF = prohlížeč pošle podvržený požadavek, útočník odpověď nevidí.
- *Stačí SameSite=Lax proti CSRF?* Ne vždy: útočník na jiné subdoméně stejné site (bisxxx.vse.cz); přidat CSRF token.
- *Chrání MFA proti AiTM?* TOTP/SMS ne (ukradená session cookie); FIDO2/passkey ano (podpis vázaný na doménu, viz otázka 17).

---

## 2. Distribuce klíčů

> *Distribuce klíčů pro symetrickou kryptografii – hybridní šifrování, dopředná bezpečnost (forward secrecy), výměna klíčů (domlouvání klíčů, key exchange). Distribuce veřejných klíčů. Problém distribuce veřejných klíčů, modely důvěry.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **KDF** (Key Derivation Function, např. HKDF) – ze sdíleného tajemství odvodí klíče pro šifru, MAC a IV; v TLS ≤ 1.2 se jí říká PRF.
- **PAKE** – domluva klíče autentizovaná heslem.
- **Double ratchet** (Signal) – klíč se mění s každou zprávou; **MLS** – totéž efektivně pro skupiny.
- **ML-KEM** (dříve Kyber) – postkvantový mechanismus zapouzdření klíče; hybridně X25519+ML-KEM je už výchozí v prohlížečích a OpenSSH.
- **DANE** – veřejné klíče/certifikáty v DNS chráněném DNSSEC; **key transparency** – veřejné logy klíčů, do kterých lze jen přidávat.
- **lsign / nrsign** – lokální (neexportovatelný) / neodvolatelný podpis klíče v GPG.

**Zkratky:** **AES** Advanced Encryption Standard (symetrická bloková šifra) · **CA** Certification Authority (certifikační autorita) · **CAA** Certification Authority Authorization (DNS záznam, které CA smí vydat certifikát) · **CT** Certificate Transparency (veřejné logy vydaných certifikátů) · **DH** Diffie–Hellman (výměna klíčů) · **DHE** Diffie–Hellman Ephemeral (DH s jednorázovými klíči) · **EC** Elliptic Curve (eliptická křivka) · **ECDH** Elliptic Curve Diffie–Hellman (výměna klíčů na eliptických křivkách) · **ECDHE** ECDH Ephemeral (ECDH s jednorázovými klíči) · **FS** Forward Secrecy (dopředná bezpečnost) · **HTTPS** HTTP Secure (HTTP přes TLS) · **IV** Initialization Vector (inicializační vektor) · **KDC** Key Distribution Center (centrum distribuce klíčů, Kerberos) · **KDF** Key Derivation Function (funkce pro odvození klíče) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **MIME** Multipurpose Internet Mail Extensions (formát e-mailových zpráv; S/MIME) · **PGP** Pretty Good Privacy (šifrování a podpis e-mailu) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **RSA** Rivest–Shamir–Adleman (asymetrický algoritmus) · **SSH** Secure Shell · **SSHFP** SSH Fingerprint (otisk klíče SSH serveru v DNS) · **TLS** Transport Layer Security · **TOFU** Trust On First Use (důvěra při prvním použití) · **X25519** výměna klíčů ECDH na křivce Curve25519

</details>

### Distribuce klíčů pro symetrickou kryptografii
- **problém:** symetrická šifra (AES) je rychlá, ale obě strany potřebují **stejný tajný klíč** => jak ho bezpečně předat?
- párové klíče pro *n* lidí: **n(n−1)/2** (1000 lidí => cca 500 000 klíčů) => neškáluje
- **bezpečný kanál**[[P4]] = osobní setkání, jiný nezávislý kanál (SMS – ne vždy bezpečné), už existující šifrovaný kanál, odvození z dříve sdíleného tajemství, kurýr
- **KDC** (Key Distribution Center) = důvěryhodný server, který sdílí klíč s každým účastníkem (Kerberos)
  1. Alice požádá KDC o klíč pro komunikaci s Bobem
  2. KDC vrátí **relační klíč** zašifrovaný klíčem Alice + **ticket** = tentýž relační klíč zašifrovaný klíčem Boba
  3. Alice pošle ticket Bobovi => oba mají relační klíč
  - nevýhoda: jediný bod selhání i důvěry
- **asymetrická kryptografie** problém řeší (veřejný klíč lze zveřejnit), ale je pomalá a přináší nový problém => **autenticita veřejného klíče**

### Hybridní šifrování
- **hybridní šifrování** = rychlost symetrické šifry + snadná správa klíčů asymetrické
  1. odesílatel vygeneruje náhodný **relační klíč** K (např. AES-256)
  2. data zašifruje klíčem K
  3. klíč K zašifruje **veřejným klíčem příjemce** (zapouzdření klíče)
  4. pošle `E_pub(K) ‖ E_K(data)` => příjemce rozšifruje K svým soukromým klíčem, pak data
- více příjemců => K se šifruje zvlášť pro každého; použití: **PGP/GPG, S/MIME**, starší TLS s RSA přenosem klíče
- slabiny[[P4]]:
  - **nemá dopřednou bezpečnost** => únik soukromého klíče příjemce = přečtení všech minulých zpráv
  - neověřuje odesílatele => Eve zašifruje vlastní K Bobovým veřejným klíčem => řešení: Alice zprávu **podepíše**

### Výměna klíčů (domlouvání klíčů)
- **přenos klíče** (key transport) = jedna strana klíč vytvoří a pošle zašifrovaný (RSA v TLS ≤ 1.2)
- **domlouvání klíče** (key agreement) = obě strany přispějí a **klíč spočítají**; nikdy se nepřenáší

**Diffie-Hellman**
- veřejné parametry: prvočíslo **p**, generátor **g**
- Alice zvolí tajné **a**, pošle `A = gᵃ mod p`; Bob zvolí tajné **b**, pošle `B = gᵇ mod p`
- oba spočítají **`K = Bᵃ = Aᵇ = gᵃᵇ mod p`**
  - *p, g* = veřejné parametry; *a, b* = tajná čísla stran; *A, B* = veřejné hodnoty poslané sítí; *K* = sdílené tajemství
- odposlech vidí *g, p, A, B* => získat *K* by vyžadovalo spočítat **diskrétní logaritmus** => prakticky nemožné
- **ECDH** = totéž na eliptických křivkách (X25519) => kratší klíče
- samotný DH je **neautentizovaný => MitM**: Mallory udělá DH zvlášť s každou stranou
  - => DH hodnoty je nutné **podepsat** dlouhodobým klíčem (TLS: server klíčem z certifikátu; SSH: klíč serveru podepíše hash výměny)
  - stačí podpis jedné strany (v TLS serveru); klient se ověří jinak (heslo, certifikát)
- postup: (EC)DHE => sdílené tajemství => **KDF** (+ náhodné hodnoty obou stran) => klíče a IV pro každý směr + klíč pro MAC

### Dopředná bezpečnost (forward secrecy)
- **dopředná bezpečnost** = únik dlouhodobého klíče (např. soukromého klíče serveru) **neumožní rozšifrovat dříve zaznamenané relace**
- proč: útočník roky nahrává provoz („harvest now, decrypt later“) => při RSA přenosu klíče stačí později získat klíč serveru (únik, soudní příkaz) => přečte vše
- jak: **efemérní DH (DHE, ECDHE)** => pro každou relaci nový pár DH klíčů => po použití smazán => dlouhodobý klíč jen **podepisuje**, nikdy nešifruje relační klíč
- **TLS 1.3** = vždy ECDHE => vždy dopředná bezpečnost; TLS 1.2 jen se sadami `ECDHE-…`; SSH vždy

### Distribuce veřejných klíčů a její problém
- veřejný klíč nemusí být tajný, ale musí být **autentický** => jinak MitM: Mallory podstrčí svůj klíč pod jménem „Alice“
- **příklady útoků**[[P4]]:
  - **HTTPS:** MitM + vlastní CA a certifikát pro insis.vse.cz => prohlížeč CA nezná => varování
  - **SSH:** podvržené DNS => útočník pošle svůj klíč serveru => kolik studentů potvrdí nový klíč?
  - **PGP:** na keyserver se nahraje klíč se jménem vyučujícího => podepsaný podvržený e-mail
- způsoby distribuce: osobně, **otisk** (fingerprint = hash klíče) ověřený jiným kanálem, keyserver, DNS (DANE, SSHFP), certifikát

### Modely důvěry
- **model důvěry** = pravidla, podle kterých rozhodnu, zda veřejný klíč patří uvedenému subjektu[[P4]]

| Model | Jak funguje | Kde | Slabina |
|---|---|---|---|
| **TOFU** (Trust On First Use) | klíč přijmu napoprvé, zapamatuji si ho, při změně varování | SSH `known_hosts`, Signal | první kontakt; uživatelé změnu klíče odklikají |
| **PKI** (hierarchický) | CA podepíše **certifikát** (identita ↔ klíč); kořenové CA předinstalované v OS | TLS, S/MIME, eIDAS | věříte *každé* CA => CT logy, CAA (viz otázka 13) |
| **Web of Trust** | uživatelé si navzájem podepisují klíče | PGP/GPG | složité, prozradí sociální graf, špatná revokace |

**Web of Trust v GPG**[[C10]]
- **trust** = jak věřím vlastníkovi, že dobře ověřuje cizí klíče (unknown / never / marginal / full / ultimate)
- **validity** = klíč opravdu patří uvedené osobě
- klíč je platný => podepsal jsem ho sám, nebo ho podepsal **1 plně** nebo **≥ 3 částečně** důvěryhodné klíče (cesta max. 5 kroků)
- **ověření klíče při setkání:** otisk na štítku => kontrola dokladu => doma porovnat klíč se štítkem => podepsat => podpis **zašifrovat Bobovým klíčem** a poslat na e-mail z klíče => Bob tím prokáže e-mail i soukromý klíč
- podpis platí pro konkrétní **uid** => nově přidaná adresa (president@whitehouse.gov) podepsaná není

### Osnova odpovědi
Problém n² a bezpečný kanál → KDC (ticket) → hybridní šifrování (4 kroky, chybí FS a ověření odesílatele) → přenos × domlouvání → DH (vzorec, MitM, podpis) → dopředná bezpečnost (efemérní klíče, TLS 1.3) → autenticita veřejného klíče (příklady útoků) → TOFU, PKI, WoT (trust × validity).

### Pravděpodobné doplňující otázky
- *Proč nešifrujeme data přímo RSA?* Pomalé, data omezená velikostí klíče.
- *Je samotný DH odolný proti MitM?* Ne, výměnu je třeba podepsat.
- *Má PGP dopřednou bezpečnost?* Ne.
- *Rozdíl trust × validity?* Viz výše.

---

## 3. Single sign-on

> *SSO – základní vlastnosti, bezpečnost. SSO na webu – protokoly SAML, OAuth2, OpenID Connect.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **ACS** (Assertion Consumer Service) – URL u SP, kam IdP posílá SAML odpověď; **metadata** – popis IdP/SP včetně certifikátů.
- **Shibboleth** – implementace SAML v akademické sféře; **eduID.cz / eduGAIN** – česká / mezinárodní akademická federace; **ADFS** – SAML od Microsoftu.
- **Kerberos** – SSO v lokální síti pomocí tiketů (Active Directory).
- **JWT** (JSON Web Token) – `base64url(hlavička).base64url(obsah).podpis`; podepsaný, **nešifrovaný**.
- **Discovery** (`/.well-known/openid-configuration`) – popis OIDC poskytovatele; **JWKS** – jeho veřejné klíče.
- **XML Signature Wrapping** – útok, kdy SP ověří podpis jiné části XML, než kterou pak čte.

**Zkratky:** **API** Application Programming Interface (programové rozhraní) · **AS** Authorization Server (autorizační server v OAuth); Authentication Server (Kerberos) · **CAS** Central Authentication Service (webové SSO, vzniklo na univerzitách) · **CSRF** Cross-Site Request Forgery (podvržení požadavku z cizího webu) · **HTTP** Hypertext Transfer Protocol · **JSON** JavaScript Object Notation (textový formát dat) · **JWT** JSON Web Token · **LDAP** Lightweight Directory Access Protocol · **M365** Microsoft 365 · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **NIA** Národní identitní autorita (Národní bod pro identifikaci a autentizaci) · **O365** Office 365 (dnes Microsoft 365) · **OP** OpenID Provider (poskytovatel identity v OIDC); OP = občanský průkaz · **PKCE** Proof Key for Code Exchange (ochrana autorizačního kódu v OAuth) · **RP** Relying Party (spoléhající strana, aplikace v SSO) · **TLS** Transport Layer Security · **WAYF** Where Are You From (výběr domovské organizace ve federaci)

</details>

> **Pozor – „InSIS NENÍ SSO !!!“**[[P7]] InSIS je aplikace (SP) s vlastní relací v cookies. SSO je až přihlášení do InSIS přes jiného poskytovatele identity (M365, NIA).

### Základní vlastnosti
- **SSO** = uživatel se přihlásí **jednou** u **poskytovatele identity** a pak používá mnoho aplikací bez dalšího přihlašování
- **IdP** (Identity Provider) = ověřuje uživatele (Microsoft Entra ID, Shibboleth, NIA)
- **SP / RP** (Service Provider / Relying Party) = aplikace, která IdP věří (InSIS, Moodle)
- **assertion / token** = podepsané tvrzení IdP „tohle je uživatel X“ => aplikace **heslo nikdy nevidí**
- důvěra IdP ↔ SP se nastaví předem (metadata, certifikáty, registrace klienta); **federace** = mnoho IdP a SP se vzájemnou důvěrou (eduID.cz)

**Tři úrovně autentizace v aplikacích**[[P7]]
1. **vlastní účty v každé aplikaci** => mnoho hesel, rušení účtů na všech serverech, MFA obtížně
2. **centralizovaná autentizace** (LDAP, viz otázka 19) => jedno heslo, ale **každá aplikace ho vidí** => útok na jednu aplikaci prozradí hesla pro všechny; nepoužitelné pro cloud a API
3. **SSO** => heslo vidí jen IdP

**Typy SSO:** webové přes cookies v doméně (CAS, LemonLDAP::NG – nefunguje mimo organizaci ani pro API); **federované protokoly** (SAML, OIDC); **Kerberos** (lokální síť)

### Bezpečnost SSO
- **výhody:**
  - heslo jen u IdP => útok na aplikaci heslo neprozradí, méně hesel => méně jejich opakování
  - **MFA vynucená na jednom místě**
  - zablokování odcházejícího zaměstnance na jednom místě, centrální audit
- **rizika:**
  - **jediný bod selhání** => výpadek IdP = nefunguje nic
  - **jediný bod kompromitace** => ukradený účet nebo relace u IdP = přístup ke všemu
  - phishing přihlašovací stránky IdP
  - soukromí => IdP ví, kam se přihlašujete (zmírní pseudonymní identifikátory pro každou službu)
  - chyby v ověřování podpisů (XML Signature Wrapping), obtížné jednotné odhlášení

### SAML 2.0
- **SAML** = XML standard pro přenos podepsaného tvrzení o přihlášení; firmy a akademická sféra (Shibboleth, eduID.cz, NIA, ADFS)
- **assertion** obsahuje: vydavatele (Issuer), uživatele (Subject/NameID), platnost a příjemce (Conditions, Audience), **jak a kdy se uživatel přihlásil** (AuthnStatement), **atributy** (e-mail, skupiny); podepsaná XML Signature

**Tok iniciovaný SP** (nakreslit)
1. uživatel otevře SP (InSIS) => není přihlášen
2. SP vytvoří **AuthnRequest** => **přesměruje** prohlížeč na IdP (příp. přes výběr IdP – WAYF)
3. IdP uživatele ověří (heslo + MFA) – **nebo použije existující relaci u IdP** (to je to „single“)
4. IdP vytvoří **podepsanou SAML Response** => prohlížeč ji automaticky odešle formulářem (**HTTP POST**) na ACS u SP
5. SP ověří **podpis** (certifikát IdP z metadat), příjemce, platnost, odpověď na svůj požadavek => založí vlastní relaci (cookie)
- IdP a SP spolu přímo nekomunikují => vše jde **přes prohlížeč** (front channel), integritu chrání podpis
- nevýhoda: **neřeší API**

### OAuth 2.0
- **OAuth 2.0 = rámec pro AUTORIZACI (delegaci přístupu), NE autentizaci** => klasická zkoušková past
- problém: aplikace chce k vašim datům u jiné služby, **aniž by dostala vaše heslo** => dostane **access token** s omezenými **scopes** (např. `photos.read`) na omezenou dobu
- příklad z přednášky: aplikace WriteAPaper smí jménem uživatele dokumenty vypsat, otevřít a upravit, ale ne smazat ani změnit heslo[[P7]]
- role: **Resource Owner** (uživatel), **Client** (aplikace), **Authorization Server** (vydává tokeny), **Resource Server** (API s daty)

**Authorization Code + PKCE** (doporučený tok)
1. klient přesměruje uživatele na `/authorize?response_type=code&client_id=…&redirect_uri=…&scope=…&state=…&code_challenge=…`
2. uživatel se přihlásí a **udělí souhlas** se scopes
3. AS přesměruje zpět na `redirect_uri` s krátkodobým **autorizačním kódem** (+ `state` proti CSRF)
4. klient vymění kód (+ client secret nebo `code_verifier`) za **access token** (+ refresh token) **přímým voláním** (back channel)
5. klient volá API s hlavičkou `Authorization: Bearer <token>`
- **PKCE** = klient pošle hash náhodné hodnoty, při výměně kódu ukáže hodnotu samotnou => ukradený kód je k ničemu
- **bearer token** = kdo ho drží, ten ho použije => krátká platnost, jen přes TLS
- granty Implicit a Password jsou **zastaralé**; Client Credentials = stroj–stroj
- **refresh token** => Thunderbird s O365 nechce heslo měsíce[[P7]]

### OpenID Connect
- **OIDC** = **autentizační vrstva nad OAuth 2.0** (scope `openid`)
- přidává **ID token** = **JWT** podepsaný poskytovatelem (OP) s položkami (claims):
  - `iss` = vydavatel, `sub` = stálé ID uživatele, `aud` = pro kterého klienta, `exp`/`iat` = platnost, `nonce` = proti opakování, `amr`/`acr` = jak se uživatel ověřil
- klient **ověří podpis** (klíče z JWKS), `aud`, `exp`, `nonce` => uživatel přihlášen
- další údaje přes **UserInfo** endpoint s access tokenem
- „Přihlásit se přes Google/Microsoft“, Entra ID; podporuje ho i NIA

| | SAML 2.0 | OAuth 2.0 | OpenID Connect |
|---|---|---|---|
| Účel | autentizace + atributy | **autorizace** (delegace) | autentizace nad OAuth |
| Formát | XML, XML Signature | tokeny, JSON | JSON, JWT ID token |
| Použití | firemní/akademické SSO, federace | přístup aplikací k API | moderní web a mobil |

### Osnova odpovědi
Definice, IdP/SP, assertion; „InSIS není SSO“ → 3 úrovně autentizace → výhody a rizika (jediný bod selhání/kompromitace) → SAML tok v 5 krocích přes prohlížeč → OAuth = autorizace, code flow + PKCE, bearer token → OIDC = ID token (JWT, claims, ověření) → tabulka; NIA používá SAML (viz Příloha A).

### Pravděpodobné doplňující otázky
- *Je OAuth2 autentizační protokol?* Ne, autorizace; autentizaci přidává OIDC.
- *Proč SAML odpověď nese prohlížeč?* IdP a SP se nemusí vidět; integritu chrání podpis.
- *Riziko bearer tokenu?* Krádež = vydávání se za uživatele.
- *Je přihlášení přes NIA SSO?* Ano, federované, SAML 2.0.
- *Proč nestačí SSO přes cookies pro cloud?* Cookie je vázaná na doménu.

---

## 4. Proxy servery, IDS a IPS

> *Forwarding a reverse proxy servery. Rozdíl mezi proxy a NAT. IDS na síti a počítačích (HIDS), IPS. Jak pracuje antivirový program?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **SOCKS** – obecný proxy protokol (nerozlišuje aplikační protokol); `ssh -D` i Tor ho nabízejí.
- **WPAD / PAC** – automatické nastavení proxy (JavaScript s pravidly).
- **SNAT / DNAT** – přepis zdrojové adresy (mnoho počítačů za jednou IP) / cílové adresy (přesměrování portu na interní server).
- **EDR / XDR** – moderní nástupce antiviru se sběrem událostí a reakcí; **SIEM** – centrální sběr a korelace logů; **SOC** – dohledové centrum.
- **C2** (Command and Control) – řídicí server malwaru; **fileless malware** – běží jen v paměti.
- **AMSI** – rozhraní Windows, přes které antivir kontroluje skripty po deobfuskaci.
- **SPAN / TAP** – kopie síťového provozu pro sondu.

**Zkratky:** **AIDE** Advanced Intrusion Detection Environment (kontrola integrity souborů) · **CA** Certification Authority (certifikační autorita) · **CDN** Content Delivery Network (síť serverů pro doručování obsahu) · **FN** False Negative (nezachycený útok) · **FP** False Positive (falešný poplach) · **HIDS** Host-based IDS (IDS na hostiteli) · **HIPS** Host-based IPS (IPS na hostiteli) · **HTTP** Hypertext Transfer Protocol · **HTTPS** HTTP Secure (HTTP přes TLS) · **IDS** Intrusion Detection System (systém detekce průniku) · **IPS** Intrusion Prevention System (systém prevence průniku) · **L3** vrstva 3 (síťová) modelu OSI; L4 transportní, L7 aplikační · **L4** vrstva 4 (transportní) modelu OSI · **L7** vrstva 7 (aplikační) modelu OSI · **NAT** Network Address Translation (překlad adres) · **NIDS** Network-based IDS (síťové IDS) · **OSSEC** Open Source HIDS · **PHP** PHP: Hypertext Preprocessor (skriptovací jazyk webů) · **SMTP** Simple Mail Transfer Protocol (přenos pošty) · **SNI** Server Name Indication (jméno serveru v ClientHello) · **SSO** Single Sign-On (jednotné přihlášení) · **TCP** Transmission Control Protocol · **TLS** Transport Layer Security · **URL** Uniform Resource Locator (webová adresa) · **WAF** Web Application Firewall (firewall pro webové aplikace) · **XSS** Cross-Site Scripting (vložení skriptu do cizí stránky)

</details>

### Forwarding a reverse proxy
- **proxy** = prostředník, který **ukončí spojení** od klienta a jeho jménem **otevře nové** k cíli; pracuje na **aplikační vrstvě** => rozumí protokolu (HTTP, SMTP…)

**Forward proxy** (dopředná) = stojí před **klienty** a zastupuje je směrem do internetu
- jak funguje[[P]]: požadavek na proxy obsahuje **celé URL** => proxy otevře nové TCP spojení **ze své IP**
- klient ji musí znát: ručně v aplikaci/OS, nebo automaticky přes **WPAD** => kdo WPAD podvrhne, pošle provoz přes sebe (MitM)
- **transparentní** proxy = provoz na ni přesměruje router, klient nic nenastavuje
- HTTPS: `CONNECT host:443` => **TCP tunel**, TLS je mezi prohlížečem a cílem, proxy vidí jen doménu; nebo **inspekce** => MitM s firemní CA nainstalovanou na klientech
- použití: filtrování (weby, reklamy), cache, autentizace a logování uživatelů, antivirová kontrola stahování; na VŠE pro servery a IoT (povolené jen aktualizace)
- **webová proxy zdarma** => provozovatel vidí vše včetně hesel

**Reverse proxy** (reverzní) = stojí před **servery**; klient si myslí, že mluví přímo se serverem
- použití: **ukončení TLS** (certifikáty na jednom místě), **load balancing**, cache/CDN, **WAF**, více aplikací pod jedním jménem, autentizace/SSO
- ze cvičení (Apache)[[C]]: `ProxyPass /jenkins/ ajp://localhost:8009/jenkins/`, PHP přes php-fpm; **`ProxyRequests Off`** => jinak by server byl otevřená forward proxy pro kohokoli

### Rozdíl mezi proxy a NAT
- **NAT** = přepis IP adres (a portů) v hlavičkách paketů; hlavně úspora IPv4

| | Proxy | NAT |
|---|---|---|
| Vrstva | aplikační (L7) | síťová/transportní (L3/L4) |
| Spojení | **dvě** (klient–proxy, proxy–server) | **jedno**, pakety se jen přepíšou |
| Obsah | rozumí mu: filtruje, cachuje, loguje URL, ověřuje uživatele | nerozumí mu |
| Klient | často musí proxy znát | nic nenastavuje |

- **NAT není bezpečnostní mechanismus** => jen vedlejším efektem nepustí nevyžádaná příchozí spojení
- příchozí spojení na server za NATem => **přesměrování portu** (DNAT)
- **firewall** = rozhoduje, zda komunikaci povolit; NAT přepisuje; proxy spojení ukončuje a otevírá nové[[P]]

### IDS a IPS
- **IDS** (Intrusion Detection System) = **detekce a upozornění**; dostává kopii provozu (SPAN/TAP) => při výpadku síť běží, útok ale nezastaví
- **IPS** (Intrusion Prevention System) = detekce + **automatická reakce** (zahodí pakety, ukončí spojení, zablokuje IP); stojí **inline** => mírně zvyšuje latenci, falešný poplach zablokuje legitimní provoz
- čisté IDS je dnes vzácné => obvykle kombinace[[P]]
- co detekují: skenování portů, DDoS, zneužití známé zranitelnosti, komunikaci s C2, odliv dat, hromadné šifrování souborů (ransomware), Word spouštějící PowerShell, hádání hesel, SQLi/XSS

**Umístění**
- **NIDS** (síťový) = sonda nebo součást firewallu (Suricata, Snort, Zeek) => do šifrovaného provozu nevidí, jen metadata (SNI, otisk TLS)
- **HIDS / HIPS** (na hostiteli) = agent (Wazuh, OSSEC) => vidí logy, procesy, systémová volání, registry, **integritu souborů** (AIDE, Tripwire – porovnává hashe systémových souborů) a dešifrovaná data
- **WAF** = před webovou aplikací => SQLi, XSS

**Metody detekce**
1. **signatury** = vzory známých útoků (bajty, regulární výrazy) => přesné, ale **nezachytí zero-day**, nutné aktualizace
2. **anomálie** = naučí se běžné chování (baseline) => upozorní na odchylku => odhalí i neznámé útoky, ale **hodně falešných poplachů**
3. **stavová analýza protokolů** = provoz odporující specifikaci (nesmyslné TCP příznaky)
4. **reputace** = známé škodlivé IP a domény (AbuseIPDB, nerd.cesnet.cz)
- **false positive** = poplach bez útoku; **false negative** = přehlédnutý útok (horší)

**fail2ban ze cvičení**[[C]] = jednoduchý HIPS
- čte logy => regulární výraz najde neúspěšná přihlášení => po **5 pokusech za 10 min zablokuje IP na 15 min** (pravidlo ve firewallu)
- **jail** = log + filtr + akce + `maxretry`, `findtime`, `bantime`

### Jak pracuje antivirový program?
**Jak detekuje**
1. **signatury** = databáze hashů a vzorů známého malwaru => rychlé, ale bezmocné proti novému a **polymorfnímu** malwaru (mění kód při každé infekci)
2. **heuristika** = podezřelé struktury v kódu (zápis do jiných spustitelných souborů, packery, vypínání ochrany)
3. **behaviorální analýza** = sleduje běžící program (hromadné šifrování souborů => ransomware; vkládání kódu do procesů) => proces zastaví, změny vrátí
4. **sandbox / emulace** = spustí soubor v izolovaném prostředí a sleduje ho
5. **cloud** = hash souboru => reputace u výrobce, strojové učení

**Kdy:** v reálném čase (při uložení, otevření, spuštění) nebo kontrola na vyžádání (soubory, paměť)

**Co udělá:** **karanténa**, vyléčení, smazání

- omezení: zero-day, fileless malware, falešné poplachy; antivir má vysoká oprávnění => sám je útočná plocha
- antivir = v podstatě HIDS/HIPS

### Osnova odpovědi
Proxy = dvě spojení, L7 → forward (celé URL, WPAD, CONNECT × inspekce) → reverse (TLS, load balancing, WAF, ProxyRequests Off) → tabulka proxy × NAT, NAT není bezpečnost → IDS × IPS → NIDS/HIDS/WAF → metody detekce, FP/FN, fail2ban → antivir: jak / kdy / co udělá.

### Pravděpodobné doplňující otázky
- *Vidí IDS do HTTPS?* Jen metadata, pokud neběží na hostiteli nebo bez TLS inspekce.
- *Proč je falešný poplach horší u IPS?* Blokuje legitimní provoz.
- *Je NAT firewall?* Ne.
- *Jak zneužít WPAD?* Podvržená pravidla pošlou provoz přes útočníkovu proxy.
- *Je antivir HIDS?* V podstatě ano.

---

## 5. VPN

> *Základní typy VPN – Remote access, Public VPN, Site-to-Site, Mesh VPN. Protokoly pro VPN. VPN a soukromí na internetu. Tor network.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **PSK** (Pre-Shared Key) – předem sdílený klíč, alternativa k certifikátům.
- **ISP** – poskytovatel připojení k internetu.
- **NAT traversal** – jak se spojí dva uzly za NATem (STUN = zjištění veřejné adresy, TURN = přeposílání přes prostředníka).
- **Overlay** – virtuální síť postavená nad fyzickou (SD-WAN, VXLAN).
- **Fingerprinting** – rozpoznání prohlížeče podle jeho vlastností; funguje i přes VPN.
- **I2P, Freenet** – další anonymní sítě vedle Toru.

**Zkratky:** **AH** Authentication Header (protokol IPsec jen pro integritu) · **DNS** Domain Name System (překlad doménových jmen) · **ESP** Encapsulating Security Payload (protokol IPsec se šifrováním) · **HTTPS** HTTP Secure (HTTP přes TLS) · **IDS** Intrusion Detection System (systém detekce průniku) · **IKE** Internet Key Exchange (výměna klíčů v IPsec) · **IPS** Intrusion Prevention System (systém prevence průniku) · **L2TP** Layer 2 Tunneling Protocol (tunelovací protokol, obvykle s IPsec) · **PPTP** Point-to-Point Tunneling Protocol (zastaralá VPN) · **PSK** Pre-Shared Key (předem sdílený klíč) · **SA** Security Association (domluvené parametry IPsec) · **SSH** Secure Shell · **SSL** Secure Sockets Layer (předchůdce TLS) · **TCP** Transmission Control Protocol · **TLS** Transport Layer Security · **UDP** User Datagram Protocol

</details>

### Co je VPN
- **VPN** = privátní propojení (tunel) přes otevřenou síť, nezávislé na aplikaci[[P]]
- **tunelování** = zapouzdření paketů jedné sítě do paketů jiné sítě
- nové síťové rozhraní s vlastní adresou => změna **směrování** (často i DNS resolveru) => provoz do chráněné sítě jde tunelem
- obvykle i **autentizace a šifrování** => důvěrnost, integrita, ověření koncových bodů
- ≠ **SSH tunel** – ten přesměruje jen jednotlivé porty/aplikace, nové rozhraní ani adresy nevznikají

**Jak funguje remote access** (např. vpn.vse.cz)[[P]]
- připojení k VPN serveru => **pronajatá adresa** z rozsahu serveru (školní IP) => přiřazena virtuálnímu rozhraní => provoz do chráněné sítě jde tunelem
- cílový server vidí pronajatou adresu => aplikace se nemusí nijak upravovat
- **split tunnel** = tunelem jde jen provoz do chráněné sítě (tak je nastavená vpn.vse.cz)
- **full tunnel** = tunelem jde veškerý provoz

**Proč ji firmy používají**
- interní služby (např. výplatní pásky) nejsou vidět z internetu
- další překážka pro útočníka – lektor ale upozorňuje, že nazývat VPN „faktorem“ je zavádějící
- notebook se po zapnutí sám připojí => i z domova je za firemním firewallem, IDS/IPS a proxy

### Základní typy VPN
| Typ | Co propojuje | Příklad |
|---|---|---|
| **Remote access** (client-to-site) | jednotlivá zařízení → firemní síť; na zařízení běží VPN klient | vpn.vse.cz, home office |
| **Site-to-site** | celé sítě mezi routery/firewally; uživatel nic nespouští | pobočka ↔ centrála; VŠE ↔ rekreační areál |
| **Public VPN** | uživatel → server poskytovatele → internet; **nevede do žádné privátní sítě** | komerční VPN služby |
| **Mesh** | každý s každým, data jdou přímo mezi uzly; koordinační server jen rozdá klíče | Tailscale, ZeroTier (často nad WireGuardem) |

- přednáška uvádí 6 topologií: navíc **point-to-point** (A ↔ B bez směrování) a **overlay** sítě
- mesh musí vyřešit: průchod **NATem**, **roaming** (mobil střídá Wi-Fi a data), jména uzlů, a hlavně aby provozovatel **neviděl obsah ani nepodvrhl vlastní uzel** (příklad Alice a Boba z přednášky)

### Protokoly pro VPN
| Protokol | Jak funguje | Hodnocení |
|---|---|---|
| **IPsec** | síťová vrstva; IKE domluví SA, autentizace certifikátem nebo PSK; data v ESP | standard, rychlý, v routerech i OS; potíže s NATem |
| **OpenVPN / SSL VPN** | tunel přes TLS, nad TCP i UDP (i port 443) | snadno projde firewallem i NATem, větší režie; typicky remote access |
| **WireGuard** | UDP, málo kódu, pevně daná kryptografie (ChaCha20, Curve25519), klíč pro každý uzel | rychlý, zvládá roaming; správu uživatelů a adres řeší až nástroje nad ním |
| **L2TP/IPsec** | L2TP jen tuneluje, šifruje až IPsec | zastaralé |
| **PPTP** | nejstarší | prolomené → **nepoužívat** |

**Jak IPsec technicky funguje**[[P]]
1. **IKE** (UDP 500) = domluva parametrů: algoritmy, klíče (Diffie-Hellman, viz otázka 2), vzájemná autentizace certifikátem nebo PSK
2. výsledek = **SA** (Security Association) = domluvené parametry a klíče pro jeden směr provozu
3. data jdou v **ESP** (IP protokol 50) = šifrování + integrita každého paketu; **AH** = jen integrita, nesnese NAT
4. za NATem => ESP se zabalí do UDP 4500 (NAT traversal)

**Režimy IPsec**
- **transportní** = chrání jen obsah paketu mezi dvěma hostiteli => je vidět, kdo s kým komunikuje
- **tunelový** = zabalí celý původní paket, ten se rozbalí až u brány => remote access i site-to-site

### VPN a soukromí na internetu
- VPN **nepřináší anonymitu, jen přesouvá důvěru** z ISP / lokální sítě na **poskytovatele VPN** => ten vidí vaši IP i metadata provozu; tvrzení „no-logs“ mu musíte věřit
- **chrání:** před odposlechem na veřejné Wi-Fi (při HTTPS už hlavně metadata a DNS); ISP nevidí navštívené domény; web nevidí vaši IP a polohu
- **nechrání:** před cookies a fingerprintingem, přihlášenými účty (Google ví, že jste to vy), malwarem, phishingem, únikem DNS/IPv6 při chybné konfiguraci
- **public VPN podle přednášky**[[P]]: bezpečnost jen na trase k poskytovateli; soukromí sporné (zná vaši platbu, může logovat vše); obcházení firemních pravidel snadno zablokovatelné; změna lokality funguje, jen když to služba toleruje
- **anonymita** = identita osoby není známá ani dohledatelná[[P]]
- internet pro ni navržen není => IP adresa je identifikátor

### Tor network
- **Tor** = anonymizační síť relayů provozovaných dobrovolníky
- **cibulové směrování** (onion routing) = data zabalená do více vrstev šifrování, každý uzel sundá jednu
- klient vybere **okruh ze 3 relayů** (guard → middle → exit) a data zašifruje ve **3 vrstvách** => každý relay sundá svým klíčem jednu vrstvu
  - guard zná vás, ale ne cíl; exit zná cíl, ale ne vás; middle nezná nic => **žádný relay nezná obojí**
  - proč právě 3: jeden relay by znal obojí; u dvou se vstup a výstup snadno spárují
- **onion služba** (.onion) = skrytý je i server; dostupné jen v síti Tor, neexistuje jejich index
- **Tor Browser** – upravený Firefox: brání fingerprintingu a sledovacím cookies, obsahuje NoScript
- **omezení:** exit vidí **nešifrovaný provoz** (=> používat HTTPS); pomalý; **globální protivník**, který vidí oba konce, může provoz časově korelovat; chyby uživatele (např. přihlášení do osobního účtu)
- **VPN × Tor:** jeden poskytovatel, kterému musíte věřit, rychlá × důvěra rozložená mezi 3 relaye, anonymita, pomalejší

### Osnova odpovědi
Co je VPN (tunel, nové rozhraní a adresa, směrování) → remote access na vpn.vse.cz (split tunnel) → 4 typy s příklady → protokoly (IPsec a jeho režimy, OpenVPN, WireGuard, PPTP ne) → soukromí: VPN přesouvá důvěru, co chrání a co ne → Tor: 3 relaye, kdo co ví, omezení.

### Pravděpodobné doplňující otázky
- *Udělá mě VPN anonymním?* Ne, jen přesune důvěru na poskytovatele.
- *Jak se liší VPN od SSH tunelu?* VPN = nové rozhraní, adresy a směrování pro všechny aplikace; SSH tunel = přesměrování portů pro jednu aplikaci.
- *Transportní, nebo tunelový režim IPsec?* Viz výše.
- *Proč Tor používá právě 3 relaye?* Viz výše.

---


## 6. Bezpečnost informací, analýza rizik

> *Bezpečnost informací: důvěrnost, integrita a dostupnost. Hrozby, zranitelnosti, dopady, rizika, opatření, chráněná aktiva. Analýza bezpečnostních rizik.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **ISMS** (Information Security Management System) – systém řízení bezpečnosti informací v cyklu **PDCA** (Plan-Do-Check-Act).
- **ISO/IEC 27001 / 27002 / 27005** – požadavky na ISMS (certifikovatelná) / katalog opatření / řízení rizik; **NIST CSF** – americký rámec.
- **CVE / CVSS** – katalog zranitelností / jejich hodnocení 0–10.
- **BIA, RTO, RPO** – analýza dopadů na činnosti; max. doba výpadku; max. ztráta dat (od poslední zálohy).
- **SoA** (Statement of Applicability) – prohlášení, která opatření z ISO 27002 organizace používá a proč.
- **Parkerův hexagon** – CIA + autenticita, vlastnictví, užitečnost.

**Zkratky:** **ALE** Annualized Loss Expectancy (očekávaná roční ztráta) · **ARO** Annualized Rate of Occurrence (očekávaný počet událostí za rok) · **EF** Exposure Factor (podíl hodnoty aktiva ztracený při události) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **PDCA** Plan–Do–Check–Act (cyklus řízení bezpečnosti) · **SLE** Single Loss Expectancy (očekávaná škoda z jedné události)

</details>

### Bezpečnost informací: důvěrnost, integrita, dostupnost
- **bezpečnost informací** = ochrana informací **ve všech formách** (papír, řeč, elektronicky) a **po celý jejich životní cyklus**[[P: definice]]

| | Význam | Jak se zajišťuje | Narušení |
|---|---|---|---|
| **Důvěrnost** | informace jen pro oprávněné – při uložení, přenosu i zpracování | šifrování, autentizace, přístupová práva, fyzická ochrana | únik dat, odposlech |
| **Integrita** | žádné neoprávněné změny, a když už, tak **odhalené** | hashe, MAC, podpisy, audit operací | podvržení, poškození dat |
| **Dostupnost** | systém a data k dispozici, když je potřeba, s rozumným výkonem | redundance, **zálohy a obnova**, záplaty, napájení a chlazení | DDoS, ransomware, porucha |

- **incident** se zdůvodňuje **narušením CIA** => bez narušení CIA jde nanejvýš o událost (viz otázka 7)
- rozšiřující vlastnosti: **autenticita**, **nepopiratelnost**, **odpovědnost** (auditní stopa)
- × **cíle kryptografie** = důvěrnost, integrita, autentizace, nepopiratelnost (viz otázka 8) => kryptografie je jen jeden z prostředků
- **kybernetická bezpečnost** = ochrana kyberprostoru (definice ze zákona)
  - bezpečnost informací navíc chrání i **analogové informace** a i proti jiným hrozbám (požár, krádež)
  - kybernetická navíc chrání i **jiná aktiva než informace** (zařízení, např. semafory)
  - průnik = informace v kyberprostoru

### Hrozby, zranitelnosti, dopady, rizika, opatření, aktiva
- **aktivum** = cokoli, co má pro organizaci hodnotu
  - **primární** = informace, procesy a služby
  - **podpůrná** = hardware, software, sítě, lidé, budovy, dodavatelé
  - má **garanta** a hodnotu = dopad při narušení C, I, A
- **hrozba** = možná příčina nežádoucího incidentu (útočník, malware, požár, povodeň, chyba zaměstnance, výpadek proudu)
  - zdroje: přírodní, lidské (úmyslné i neúmyslné), technické; **původce hrozby** = kdo ji uskuteční
- **zranitelnost** = slabina aktiva nebo opatření, kterou hrozba **zneužije** (neaktualizovaný software, slabé heslo, chybějící záloha, budova v záplavové zóně)
- **dopad** = škoda, když se hrozba uskuteční (peníze, pověst, pokuty, újma na zdraví, výpadek provozu)
- **riziko** = možnost, že hrozba zneužije zranitelnost a způsobí dopad

```
Riziko = Pravděpodobnost × Dopad      nebo      Riziko = Aktivum × Hrozba × Zranitelnost
```
  - *pravděpodobnost* = jak často/jak snadno nastane; *dopad* = hodnota škody; *aktivum* = jeho hodnota; *hrozba* = její úroveň; *zranitelnost* = jak snadno ji lze zneužít (vše ve stupnicích, např. 1–4)
- **opatření** = snižuje pravděpodobnost nebo dopad
  - podle účelu: **preventivní**, **detekční**, **nápravná**, odstrašující, obnovovací, kompenzační
  - podle povahy: **technická** (firewall, šifrování), **organizační** (politika, školení), **fyzická** (zámek, ostraha)
- **zbytkové riziko** = co zbude po opatřeních => musí ho **akceptovat vedení**
- řetězec nahlas: *původce hrozby => zneužije zranitelnost => aktiva => dopad => riziko; opatření snižují zranitelnost, pravděpodobnost nebo dopad*

### Analýza bezpečnostních rizik
- součást **řízení rizik** (ISO 27005), opakuje se v cyklu (PDCA)
1. **kontext a rozsah** – které systémy, jaká kritéria přijatelného rizika
2. **aktiva** – seznam, garanti, **ohodnocení** dopadu na C/I/A (nízká / střední / vysoká / kritická)
3. **hrozby** pro každé aktivum (katalogy – ISO 27005, vyhláška NÚKIB)
4. **zranitelnosti** a už existující opatření
5. **úroveň rizika** = pravděpodobnost × dopad => **matice rizik**
6. **vyhodnocení** – porovnat s kritérii, seřadit podle priority
7. **zvládání rizik** – 4 možnosti:
   - **snížit** = zavést opatření
   - **přenést / sdílet** = pojištění, outsourcing, smlouva
   - **vyhnout se** = ukončit rizikovou činnost
   - **akceptovat** = vědomě přijmout (opatření by stálo víc než škoda)
8. **plán zvládání rizik**, SoA, zavedení, **pravidelné přezkoumání**

**Kvalitativní × kvantitativní analýza**
- **kvalitativní** = stupnice a expertní odhad => jednoduchá, subjektivní; nejběžnější (používá ji i česká vyhláška: riziko = dopad × hrozba × zranitelnost)
- **kvantitativní** = v penězích:
```
SLE = hodnota aktiva × EF        ALE = SLE × ARO
```
  - *SLE* = očekávaná škoda z jedné události; *EF* = jaká část hodnoty se ztratí (0–1); *ARO* = kolikrát za rok to nastane; *ALE* = očekávaná roční ztráta
  - opatření se vyplatí, když **jeho roční cena < o kolik sníží ALE**
  - **Příklad:** server za 1 mil. Kč, požár zničí 50 % (EF = 0,5) => SLE = 500 000; jednou za 10 let (ARO = 0,1) => ALE = 50 000 Kč/rok => protipožární systém za 80 000 Kč/rok se nevyplatí
  - vypadá přesně, ale data se těžko získávají

**Související:** principy **minimálních oprávnění**, **ochrany do hloubky**, **oddělení povinností**; kontinuita činností (BIA, RTO, RPO, zálohy 3-2-1)

### Osnova odpovědi
Definice (všechny formy, celý životní cyklus) → CIA v tabulce + incident = narušení CIA → vztah ke kryptografii a kybernetické bezpečnosti → aktivum, hrozba, zranitelnost, dopad, riziko (vzorec), opatření (typy), zbytkové riziko → 8 kroků analýzy → 4 způsoby zvládání → kvalitativní × kvantitativní (ALE s příkladem).

### Pravděpodobné doplňující otázky
- *Hrozba × zranitelnost?* Hrozba = co se může stát; zranitelnost = slabina, která to umožní. Bez zranitelnosti hrozba neuškodí.
- *Kdo akceptuje zbytkové riziko?* Vedení / garant aktiva.
- *Příklad narušení každé složky CIA.*
- *Bezpečnost informací × kybernetická bezpečnost?* Viz výše.
- *Kdy se opatření vyplatí?* Když stojí méně, než o kolik sníží očekávanou ztrátu.

---

## 7. Zákon o kybernetické bezpečnosti

> *Zákon o kybernetické bezpečnosti a související vyhlášky. Kybernetická bezpečnostní událost a kybernetický bezpečnostní incident.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **NIS2** – směrnice EU 2022/2555, kterou nový zákon zavádí; NIS1 = předchozí směrnice.
- **NBÚ** – Národní bezpečnostní úřad, ze kterého se NÚKIB v roce 2017 oddělil.
- **CSIRT / CERT** – tým pro reakci na incidenty; **CESNET-CERTS** – tým akademické sítě.
- **KII, VIS, OZS** – kritická informační infrastruktura, významný informační systém, provozovatel základní služby (pojmy starého zákona).
- **Stav kybernetického nebezpečí** – mimořádný stav, který může vyhlásit ředitel NÚKIB.
- **Varování NÚKIB** – např. před Huawei/ZTE nebo Kaspersky.

**Zkratky:** **IDS** Intrusion Detection System (systém detekce průniku) · **KB** kybernetická bezpečnost · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **NIC** Network Interface Card (síťová karta); u domén Network Information Center · **SIEM** Security Information and Event Management (centrální sběr a analýza logů) · **SSH** Secure Shell

</details>

> **Zákon se změnil:** starý zákon **181/2014 Sb.** nahradil nový **264/2025 Sb.** (zavádí NIS2), účinný od **1. 11. 2025**. Na zavedení opatření je přechodné období 1 rok.

### Zákon o kybernetické bezpečnosti
- **účel** = povinnosti vybraných organizací zajistit kybernetickou bezpečnost jejich sítí a systémů + pravomoci státu
- **NÚKIB** = Národní úřad pro kybernetickou a informační bezpečnost (Brno) => regulátor a dozor
  - provozuje **GovCERT.CZ**, vydává **varování**, **reaktivní** a **ochranná opatření**, kontroluje, ukládá pokuty
- **národní CERT** = **CSIRT.CZ** (provozuje CZ.NIC) => pro neregulovaný sektor

**Kdo pod nový zákon spadá**[[P]]
- organizace v **regulovaných odvětvích** (energetika, doprava, banky, zdravotnictví, vodárenství, digitální infrastruktura, veřejná správa, výroba…), většinou od **50 zaměstnanců**
- služby **kritické infrastruktury** podle krizového zákona
- služby, jejichž výpadek zasáhne život **125 000 osob**
- => tisíce organizací (dříve cca 400)

**Dva režimy**
- **režim vyšších povinností** (≈ „essential entities“) => podrobná opatření, větší rozsah hlášení
  - podskupina **strategicky významné služby** => navíc musí **prověřovat dodavatele** bezpečnostně významných dodávek
- **režim nižších povinností** (≈ „important entities“) => základní opatření

**Hlavní povinnosti a principy**
- **samoidentifikace** => organizace sama posoudí, zda pod zákon spadá => **registrace u NÚKIB**
- zavést **bezpečnostní opatření** podle vyhlášky
- **hlásit** významné incidenty a plnit opatření NÚKIB
- **odpovědnost vedení** => statutární orgán odpovídá osobně, musí se proškolit
- **bezpečnost dodavatelského řetězce** => NÚKIB může omezit rizikové dodavatele
- **hlášení významného incidentu:** **do 24 h** prvotní hlášení => **do 72 h** hlášení incidentu => **do 1 měsíce** závěrečná zpráva
- **pokuty:** až 10 mil. € / 2 % obratu (vyšší režim), 7 mil. € / 1,4 % (nižší režim)

### Související vyhlášky
| Vyhláška | O čem |
|---|---|
| **408/2025 Sb.** | regulované služby – kritéria, kdo pod zákon spadá |
| **409/2025 Sb.** | bezpečnostní opatření – **režim vyšších povinností** |
| **410/2025 Sb.** | bezpečnostní opatření – **režim nižších povinností** |
| *starý zákon:* **82/2018 Sb.** | o kybernetické bezpečnosti – opatření, hlášení, metodika analýzy rizik |

**Režim nižších povinností – 4 oblasti povinné vždy**[[P]]
1. **zajišťování kybernetické bezpečnosti** – osoba odpovědná za KB, bezpečnostní politika, přehled opatření (roční vyhodnocení), požadavky ve smlouvách s dodavateli
2. **povinnosti vrcholného vedení** – poučení, zajištění zdrojů, prokazatelný přehled o plnění
3. **bezpečnost lidských zdrojů** – pravidla bezpečného chování a **tvorby hesel**, vstupní a pravidelná školení
4. **řešení incidentů** – hlášení neobvyklého chování, posuzování událostí, hlášení NÚKIB, detekce (logy, monitoring)
- další politiky: **kontinuita činností** (zálohy, testování obnovy), **řízení přístupu** (hesla, MFA – viz otázka 16), **bezpečnost sítě** (segmentace, firewally), **aplikační bezpečnost** (aktualizace, skenování zranitelností), **evidence aktiv** včetně nepodporovaných

**Typická opatření obecně**
- **organizační:** řízení rizik (viz otázka 6), politika, role (manažer KB, garant aktiva), řízení dodavatelů, změn a přístupu, kontinuita, audit
- **technická:** segmentace sítě, MFA, správa oprávnění, ochrana proti malwaru, **logování**, **detekce událostí** (IDS), **SIEM**, kryptografie, zálohy a redundance

### Událost a incident
- **kybernetická bezpečnostní událost** = událost, která **může způsobit** narušení bezpečnosti informací, služeb nebo sítí => *potenciální*
  - **Příklad:** skenování portů, neúspěšné pokusy o přihlášení na bisXXX, zachycený a zablokovaný malware
- **kybernetický bezpečnostní incident** = **narušení** bezpečnosti (důvěrnosti, integrity nebo dostupnosti) **v důsledku události** => *skutečné*
  - **Příklad:** ransomware zašifroval data, únik dat, DDoS vyřadil službu, převzatý účet
  - NIS2 uvádí i **autenticitu**, česká implementace ji podle lektora nepřevzala => zmínit obojí
- **významný incident** = způsobil nebo může způsobit závažné narušení provozu, finanční ztrátu nebo značnou újmu jiným => **povinné hlášení**
- každý incident začíná jako událost, ne každá událost je incident
- postup: **detekce** (IDS, SIEM, logy) => **vyhodnocení** => incident? => **zvládání** (omezit šíření, odstranit, obnovit, poučit se) + **hlášení**

### Osnova odpovědi
Účel → nový zákon 264/2025 místo 181/2014 → NÚKIB, GovCERT, CSIRT.CZ → kdo spadá (odvětví/50 zaměstnanců, kritická infrastruktura, 125 000 osob) → 2 režimy + strategicky významné služby → samoidentifikace, odpovědnost vedení, hlášení 24 h / 72 h / 1 měsíc, pokuty → vyhlášky 408–410 → 4 povinné oblasti → událost × incident × významný incident s příklady.

### Pravděpodobné doplňující otázky
- *Příklad události, která není incidentem?* Zablokované pokusy o SSH přihlášení na váš server.
- *Kdo vydává varování a reaktivní opatření?* NÚKIB.
- *4 povinné oblasti v nižším režimu?* Zajišťování KB, vedení, lidské zdroje, řešení incidentů.
- *Co navíc strategicky významné služby?* Prověřování dodavatelů.
- *Je autenticita v definici incidentu?* V NIS2 ano, v české implementaci podle lektora ne.

---

## 8. Cíle kryptografie, steganografie

> *Kryptologie jako věda, její součásti. Jaké jsou základní způsoby dosažení cílů kryptografie: důvěrnosti, autentizace, integrity dat a neodmítnutelnosti? Kerckhoffsovy principy. Steganografie, problém vězňů.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Rubber-hose / purchase-key kryptoanalýza** – získání klíče násilím / úplatkem.
- **Enigma, Purple, Fialka** – elektromechanické šifrovací stroje 20. století.
- **Shannon** – zakladatel teorie informace (entropie, redundance, bit).
- **Malleability** – šifrový text lze změnit tak, aby se předvídatelně změnil otevřený text (proudové šifry, CTR).
- **Port knocking** – skrytý kanál: port se otevře po „zaklepání“ na určitou sekvenci portů.
- **Popíratelné šifrování** – skrytý oddíl ve VeraCryptu; **OTR** – popíratelná autentizace zpráv.
- **Nulová šifra** (null cipher) – zpráva v prvních písmenech slov nevinného textu.

**Zkratky:** **AEAD** Authenticated Encryption with Associated Data (šifrování s ověřením integrity) · **AES** Advanced Encryption Standard (symetrická bloková šifra) · **ASCII** American Standard Code for Information Interchange (základní kódování znaků) · **CSS** Cascading Style Sheets (styly webu); u DVD Content Scramble System · **DH** Diffie–Hellman (výměna klíčů) · **DVD** Digital Versatile Disc · **EXIF** Exchangeable Image File Format (metadata fotografií) · **GSM** Global System for Mobile Communications (mobilní síť 2G) · **LSB** Least Significant Bit (nejméně významný bit – steganografie) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **NIST** National Institute of Standards and Technology (americký standardizační úřad) · **PQC** Post-Quantum Cryptography (postkvantová kryptografie) · **RSA** Rivest–Shamir–Adleman (asymetrický algoritmus) · **SHA** Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3) · **UTF** Unicode Transformation Format (UTF-8 – kódování znaků)

</details>

### Kryptologie jako věda, její součásti
- **kryptologie** = věda o utajené komunikaci
  - **kryptografie** = návrh metod ochrany informací (šifry, hashe, podpisy, protokoly, i hardwarové implementace)
  - **kryptoanalýza** = luštění a hledání slabin
  - někdy i **steganografie** (skrývání existence zprávy) a **steganalýza**
- **modely útoků** (co útočník má):
  - jen **šifrový text** (ciphertext-only)
  - **známý otevřený text** (known-plaintext)
  - **zvolený otevřený text** = „máte šifrovací stroj“ (chosen-plaintext)
  - **zvolený šifrový text** = „máte dešifrovací stroj“ (chosen-ciphertext)
  - navíc: hrubá síla, postranní kanály (čas, spotřeba), úplatek, násilí[[P]]
- **otevřený text** (plaintext) × **šifrový text** (ciphertext); **šifra** = algoritmus × **kód** = kódová kniha nahrazuje slova („orel přistál“)
- **kódování ≠ šifrování** => ASCII, UTF-8, Base64, Morseovka nic netají

**Historické šifry** (kostra vývoje)
- **Caesar** = posun o *n* písmen (*n* = klíč)
- **Vigenère** = posun podle písmen klíče: `C = (P + K) mod 26`, `P = (C − K) mod 26`
  - *P* = písmeno otevřeného textu, *K* = písmeno klíče, *C* = písmeno šifrového textu (A = 0)
  - **Příklad:** `ATTACKATDAWN` + klíč `LEMON` => `LXFOPVEFRNHR`
- **transpozice** = písmena se nemění, jen přehází (podle permutace z klíče)
- **kódová kniha** s homofony (více čísel pro častá slova) => obrana proti frekvenční analýze
- => elektromechanické stroje (Enigma) => Shannon => moderní kryptografie (DH, RSA, AES)

### Cíle kryptografie a jak jich dosáhnout
**Příklad směnky**[[P]] – Alice podepíše směnku a pak to popírá:
- jméno na směnce = **identifikace**; je to opravdu Alice = **autentizace**; měla na to právo = **autorizace**
- není zfalšovaná = **integrita**; nemůže popřít = **nepopiratelnost** (podle lektora částečně sociálně-právní cíl)

| Cíl | Význam | Prostředky |
|---|---|---|
| **Důvěrnost** | obsah přečtou jen oprávnění | **šifrování** – symetrické (AES), asymetrické (RSA-OAEP), hybridní |
| **Integrita dat** | odhalit jakoukoli změnu | **hash** (jen proti náhodným chybám, nebo je-li hash doručen bezpečně), **MAC**, **podpis**, AEAD (AES-GCM) |
| **Autentizace** | **entity** = kdo je druhá strana; **původu dat** = kdo zprávu vytvořil | hesla, **výzva–odpověď**, MAC, **podpis**, certifikáty |
| **Neodmítnutelnost** | autor nemůže popřít autorství – prokazatelně **třetí straně** (soudci) | **jen digitální podpis** (+ časové razítko, certifikát) |

- **MAC** = integrita + autenticita **mezi dvěma stranami**, ale **ne neodmítnutelnost** => klíč mají obě strany => soudce nepozná, kdo MAC vytvořil
- **podpis** => vytvořit ho mohl jen držitel soukromého klíče => všechny tři vlastnosti
- **samotné šifrování integritu nezaručuje** => útočník může překlápět bity (malleability) => proto AEAD (viz otázka 10)

### Kerckhoffsovy principy
- holandský kryptolog, články *La cryptographie militaire*; podle přednášky 3 body[[P]]:
  1. **bezpečnost nesmí záviset na utajení algoritmu, jen na utajení klíče** => klíč lze vyměnit, algoritmus ne
  2. rozlišovat systém pro okamžitou komunikaci dvou osob a systém pro armádu na dlouhou dobu
  3. systém **nemusí být matematicky, ale musí být prakticky** nerozluštitelný
- Shannon: „nepřítel zná systém“
- opak = **security by obscurity** (bezpečnost utajením algoritmu) => špatně: algoritmus unikne (reverzní inženýrství), nikdo ho nezkontroluje, nejde snadno vyměnit
  - selhání: GSM A5/1, Mifare Classic, CSS na DVD
- důsledek => **veřejné, recenzované algoritmy** (soutěže AES, SHA-3, NIST PQC), tajný jen klíč

### Steganografie
- **steganografie** = skrytí **samotné existence** zprávy (kryptografie skrývá jen **obsah**) => **skrytý kanál v otevřeném kanálu**
- podle přednášky patří k **security by obscurity**[[P]]
- fyzikální: neviditelný inkoust, mikrotečky, text pod známkou, nulová šifra, **žluté tečky tiskáren**
- **digitální techniky:**
  - **vkládání** => soubor se zvětší
  - **nahrazování** (např. **LSB** = nejnižší bit barvy pixelu) => velikost stejná, okem neviditelné, ale omezená kapacita a mírná degradace
  - **metadata** (EXIF) => malá kapacita
  - **síť:** časování zpráv, port knocking, nepoužité bity hlaviček
- **vodoznak** = robustní (přežije úpravy => autorská práva), **křehký** (rozbije se při změně => kontrola integrity), digitální otisk (identifikace kopie)
- **nejdřív zašifrovat, pak skrýt** => šifrový text vypadá náhodně => hůř se odhalí, a i když se najde, je nečitelný
- **steganalýza** = statistické odhalování (např. chí-kvadrát test na LSB)

### Problém vězňů
- Alice a Bob jsou ve vězení, chtějí naplánovat útěk; **všechny zprávy čte dozorkyně Wendy** (Simmons)
- zašifrovaná zpráva => Wendy pojme podezření => zprávu nepředá => **šifrování problém neřeší**
- => zprávu ukrýt do nevinně vypadajícího textu => **podprahový kanál** (subliminal channel) nad krycím kanálem
- algoritmus si musí domluvit předem
- **pasivní dozorce** = jen čte a blokuje × **aktivní** = zprávy mění (překomprimuje obrázek => zničí LSB), posílá falešné
- pointa: **už samotné použití šifrování něco prozradí** => steganografie
- varianta: Wendy donutí Boba poslat zprávu => *jak dá Bob Alici vědět, že je vynucená?* => předem domluvený signál

### Osnova odpovědi
Kryptologie = kryptografie + kryptoanalýza (+ steganografie), modely útoků → šifra × kód × kódování, Caesar/Vigenère → příklad směnky → tabulka 4 cílů (MAC × podpis u neodmítnutelnosti, šifrování ≠ integrita) → Kerckhoffs (3 body) × security by obscurity → steganografie (techniky, vodoznaky, nejdřív šifrovat) → problém vězňů.

### Pravděpodobné doplňující otázky
- *Je Base64 šifrování?* Ne, kódování.
- *Proč MAC neposkytuje nepopiratelnost?* Klíč mají obě strany.
- *Je steganografie v souladu s Kerckhoffsem?* Klasicky ne; moderní by měla stát na stego-klíči.
- *Jak Bob naznačí vynucenou zprávu?* Předem domluvený signál.

---

## 9. Kryptografická primitiva, náhodná čísla

> *Kryptografická primitiva, kryptografické protokoly. Generátory náhodných čísel – typy generátorů, využití v kryptografii.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **IND-CPA / EUF-CMA** – formální definice „šifrový text nic neprozradí“ / „podpis nejde padělat“.
- **Formální verifikace protokolů** – nástroje ProVerif, Tamarin (byl jimi analyzován TLS 1.3).
- **Shamirovo sdílení tajemství** – tajemství rozdělené na části, k obnovení stačí *k* z *n*.
- **Dual_EC_DRBG** – generátor se zadními vrátky (NSA), stažený ze standardu.
- **ASLR** – náhodné rozmístění paměti procesu (ztěžuje zneužití chyb).
- **Fiat–Shamir** – výzvu ověřovatele nahradí hash => z interaktivního důkazu vznikne podpis.

**Zkratky:** **AEAD** Authenticated Encryption with Associated Data (šifrování s ověřením integrity) · **AES** Advanced Encryption Standard (symetrická bloková šifra) · **BLAKE2** kryptografická hashovací funkce (nástupce kandidáta SHA-3 BLAKE) · **CMAC** Cipher-based MAC (MAC z blokové šifry) · **CPU** Central Processing Unit (procesor) · **CSPRNG** Cryptographically Secure Pseudo-Random Number Generator (kryptograficky bezpečný generátor) · **CSRF** Cross-Site Request Forgery (podvržení požadavku z cizího webu) · **CTR** Counter mode (čítačový režim blokové šifry) · **DES** Data Encryption Standard (starší bloková šifra, 56b klíč) · **DH** Diffie–Hellman (výměna klíčů) · **ECDH** Elliptic Curve Diffie–Hellman (výměna klíčů na eliptických křivkách) · **ECDSA** Elliptic Curve DSA (podpis na eliptických křivkách) · **FIDO2** standard FIDO = WebAuthn + CTAP2 · **HKDF** HMAC-based Key Derivation Function (odvození klíčů) · **HMAC** Hash-based MAC (MAC z hashovací funkce) · **IKE** Internet Key Exchange (výměna klíčů v IPsec) · **IV** Initialization Vector (inicializační vektor) · **JS** JavaScript · **KDF** Key Derivation Function (funkce pro odvození klíče) · **KEM** Key Encapsulation Mechanism (zapouzdření klíče) · **LCG** Linear Congruential Generator (lineární kongruenční generátor, nebezpečný) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **MD5** Message Digest 5 (prolomená hashovací funkce) · **ML** Module Lattice (ML-KEM, ML-DSA – postkvantové algoritmy na mřížkách) · **PBKDF2** Password-Based Key Derivation Function 2 (odvození klíče z hesla) · **PID** Process ID (číslo procesu) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **POODLE** Padding Oracle On Downgraded Legacy Encryption (útok na SSL 3.0) · **PRNG** Pseudo-Random Number Generator (pseudonáhodný generátor) · **RC4** Rivest Cipher 4 (prolomená proudová šifra) · **RDRAND** instrukce procesoru Intel pro hardwarová náhodná čísla · **RNG** Random Number Generator (generátor náhodných čísel) · **RSA** Rivest–Shamir–Adleman (asymetrický algoritmus) · **SAML** Security Assertion Markup Language (federované SSO pomocí XML) · **SHA** Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3) · **SSH** Secure Shell · **TCP** Transmission Control Protocol · **TRNG** True Random Number Generator (skutečný generátor náhodných čísel) · **UUID** Universally Unique Identifier (náhodný jednoznačný identifikátor) · **X25519** výměna klíčů ECDH na křivce Curve25519

</details>

### Kryptografická primitiva
- **primitivum** = základní kryptografický algoritmus s **přesně definovanou bezpečnostní vlastností** => stavební kámen větších systémů

| Primitivum | Vlastnost | Příklady (✗ = prolomené) |
|---|---|---|
| **symetrická šifra** – bloková / proudová | důvěrnost | AES / ChaCha20; ✗ DES, RC4 |
| **hashovací funkce** | jednosměrnost, odolnost proti kolizím | SHA-2, SHA-3, BLAKE2; ✗ MD5, SHA-1 |
| **MAC** | integrita + původ (sdílený klíč) | HMAC, Poly1305, CMAC |
| **asymetrické šifrování / KEM** | důvěrnost bez sdíleného klíče | RSA-OAEP, ML-KEM |
| **digitální podpis** | integrita, původ, nepopiratelnost | RSA-PSS, ECDSA, Ed25519, ML-DSA |
| **domlouvání klíčů** | sdílené tajemství přes veřejný kanál | DH, ECDH (X25519) |
| **generátor náhodných čísel** | nepředvídatelnost | CSPRNG |
| **KDF / hashování hesel** | odvození klíčů / pomalé ověření hesla | HKDF; PBKDF2, Argon2 |
| **AEAD** | důvěrnost + integrita najednou | AES-GCM, ChaCha20-Poly1305 |

- další: schéma závazku (viz otázka 11), sdílení tajemství, **důkaz s nulovou znalostí**
- klasické stavební prvky: **substituce** a **transpozice** => moderní bloková šifra = mnoho kol obojího (viz otázka 10)

### Kryptografické protokoly
- **protokol** = posloupnost zpráv mezi dvěma či více stranami, která z primitiv skládá řešení reálného problému (zabezpečený kanál, přihlášení, výměna klíčů)
- příklady: **TLS, SSH, IPsec/IKE, Kerberos, Signal, WireGuard, FIDO2, OAuth/SAML, PKI, časová razítka, blockchain**
- **bezpečná primitiva ≠ bezpečný protokol** => útoky na protokol:
  - **MitM** => obrana: autentizovaná výměna klíčů
  - **replay** = opakování staré platné zprávy => obrana: **nonce, časové razítko, pořadové číslo**
  - **downgrade** = vynucení slabší verze nebo šifry (Logjam, POODLE) => obrana: podepsat celý průběh vyjednávání
  - reflection = poslat oběti její vlastní výzvu zpět
- principy návrhu: čerstvost (nonce), **hash celého průběhu** (transcript hash), explicitní identity, formální verifikace

**Důkaz s nulovou znalostí – Schnorrův protokol**[[P4]]
- Peggy chce dokázat, že zná tajné **x** k veřejnému `Y = gˣ mod p`, **aniž x prozradí**
1. Peggy zvolí náhodné **r**, pošle **`T = gʳ`** (závazek)
2. Victor pošle náhodnou **výzvu c**
3. Peggy pošle **`s = r + c·x`**
4. Victor ověří **`gˢ = T · Yᶜ`**
- *x* = tajemství, *Y* = veřejný klíč, *r* = jednorázové náhodné číslo, *c* = výzva, *s* = odpověď
- podvést nelze => Peggy **nezná c předem**; Victor se nic nedozví => **r je náhodné** a x zakryje
- kdyby Peggy výzvu znala předem => zvolí libovolné *s* a dopočítá *T* => „důkaz“ bez znalosti x
- **Schnorrův podpis** => výzvu vytvoří hash `c = H(zpráva, T)` => základ EdDSA
- Victor pozná jen „někoho, kdo zná x“ => identitu dodá až registrace klíče / certifikát; stejný princip výzva–odpověď používá SSH přihlášení klíčem

### Generátory náhodných čísel – využití v kryptografii
- náhodnost potřebujeme pro: **klíče**, **nonce a IV**, **soli**, **session ID a tokeny** (CSRF), výzvy, efemérní DH klíče, **nonce k v ECDSA**, pořadové číslo TCP, ASLR
- **slabá náhodnost = předvídatelné klíče => prolomený systém bez ohledu na algoritmus**
  - opakované *k* v ECDSA => spočítá se soukromý klíč (Sony PS3)
- požadavky[[P]]: rovnoměrné rozdělení, žádné vzory („nejde zkomprimovat“), **nepředvídatelnost dopředu i zpětně**

### Typy generátorů
**TRNG** (True RNG, hardwarový)
- **TRNG** = měří fyzikální **nedeterministické** jevy: tepelný šum, lavinová dioda, radioaktivní rozpad, jitter oscilátorů, instrukce CPU `RDRAND`
- skutečně nepředvídatelný, ale **pomalý** a může být **zkreslený** => výstup se čistí a monitoruje; těžko se audituje

**PRNG** (pseudonáhodný)
- **PRNG** = deterministický algoritmus: **seed => vnitřní stav => výstupní funkce**
- stejný seed => stejná posloupnost; je periodický
- **vnitřní stav musí být větší než výstup** => jinak počet možných posloupností omezí velikost stavu (`java.util.Random`: stav 48 b, výstup 32 b)
- Mersenne Twister, `Math.random()`, LCG => dobré pro simulace, ale **z několika výstupů lze dopočítat stav** => **v kryptografii nepoužívat**

**CSPRNG** (kryptograficky bezpečný PRNG, DRBG)
- **CSPRNG** = PRNG, u kterého navíc:
  - **nelze předpovědět další bit** (lépe než s pravděpodobností 1/2) ze znalosti předchozích
  - **dopředná bezpečnost** => z aktuálního stavu nelze spočítat minulé výstupy
  - po doplnění čerstvé entropie jsou budoucí výstupy znovu nepředvídatelné
- postavený z primitiv: **CTR_DRBG** (AES v režimu čítače), HMAC_DRBG, Hash_DRBG; Linux používá ChaCha20
  - CTR_DRBG: ze seedu => klíč a nonce => šifruje nonce+1, nonce+2… => výstup = náhodná čísla => po čase nové naseedování

**V praxi = kombinace:** OS sbírá entropii z hardwaru (přerušení, disk, síť, RDRAND) => **entropy pool** => seed pro **CSPRNG** => aplikace volá `getrandom()` / `/dev/urandom`, Python `secrets`, Java `SecureRandom`, JS `crypto.getRandomValues()`

**Selhání z praxe**[[P]]
- **Debian OpenSSL** – jedinou entropií zůstalo PID => jen 32 768 možných klíčů
- **Kaspersky Password Manager** – seed = čas v sekundách => stačí ~100 pokusů, když znáte čas vytvoření
- duplicitní **UUID v4** kvůli špatnému generátoru
- **Zajímavost:** Cloudflare používá jako zdroj entropie kameru namířenou na lávové lampy.

### Osnova odpovědi
Primitivum = algoritmus s vlastností → tabulka kategorií → protokol = posloupnost zpráv, příklady → bezpečná primitiva ≠ bezpečný protokol (MitM, replay, downgrade) → Schnorr (4 kroky, proč nelze podvádět) → k čemu náhodnost (klíče, nonce, k v ECDSA) → TRNG × PRNG (stav > výstup) × CSPRNG (vlastnosti) → OS: entropy pool + CSPRNG → selhání (Debian, Kaspersky).

### Pravděpodobné doplňující otázky
- *Proč nestačí `Math.random()` pro token?* Ze sledovaných výstupů lze dopočítat stav.
- *Proč musí být stav větší než výstup?* Jinak je počet posloupností omezen stavem.
- *Co je dopředná bezpečnost u PRNG?* Ze stavu nelze odvodit minulé výstupy.
- *Proč selhal Kaspersky Password Manager?* Seed z času.
- *Jak se brání replay útoku?* Nonce, časové razítko, pořadové číslo.

---

## 10. Šifrování se sdíleným klíčem

> *Proudové šifry, operace XOR, Vernamova šifra. Symetrické šifry blokové, substituce a permutace (transpozice). Módy blokových šifer, inicializační vektor.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **AES-NI** – instrukce CPU pro rychlé AES.
- **Crib-dragging** – získání dvou otevřených textů z P₁⊕P₂ zkoušením pravděpodobných slov.
- **Projekt Venona** – Sověti použili jednorázové tabulky opakovaně => USA zprávy rozluštily.
- **Sweet32** – útok na 64bitové bloky (3DES) po cca 32 GB dat; **BEAST, POODLE, Lucky13** – útoky na CBC v TLS.
- **XTS** – mód pro šifrování disků (BitLocker, LUKS); **CCM** – AEAD mód pro IoT a Wi-Fi.
- **Camellia, Twofish, Serpent** – další schválené blokové šifry, málo používané.

**Zkratky:** **CFB** Cipher Feedback (režim blokové šifry) · **CTR** Counter mode (čítačový režim blokové šifry) · **DES** Data Encryption Standard (starší bloková šifra, 56b klíč) · **ECB** Electronic Codebook (režim blokové šifry bez zřetězení) · **EDE** Encrypt–Decrypt–Encrypt (postup 3DES) · **GCM** Galois/Counter Mode (AEAD režim AES) · **GSM** Global System for Mobile Communications (mobilní síť 2G) · **IV** Initialization Vector (inicializační vektor) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **OFB** Output Feedback (režim blokové šifry) · **OTP** One-Time Password (jednorázové heslo); One-Time Pad (jednorázová tabulka) · **PKCS** Public-Key Cryptography Standards (standardy RSA Labs, např. PKCS#1, #11, #12) · **PRNG** Pseudo-Random Number Generator (pseudonáhodný generátor) · **RC4** Rivest Cipher 4 (prolomená proudová šifra) · **SPN** Substitution–Permutation Network (substitučně-permutační síť, AES) · **SSH** Secure Shell · **WEP** Wired Equivalent Privacy (prolomené šifrování Wi-Fi) · **XOR** exclusive or (výlučné nebo)

</details>

### Základy symetrické kryptografie
- **symetrická šifra** = stejný klíč pro šifrování i dešifrování => **rychlá**, krátké klíče (128/256 b), pro objemná data
- požadavky: **veřejný a bezpečný algoritmus** (Kerckhoffs), klíč jen pro oprávněné => problém **distribuce klíče** (viz otázka 2)
- dvě rodiny: **proudové** a **blokové** šifry
- doporučení přednášky: **používat jen AEAD** – AES-GCM, ChaCha20-Poly1305 (AES-CCM)[[P]]

### Operace XOR
- **XOR** (⊕) = sčítání bitů modulo 2: `0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0`
- **sám sobě inverzí:** `A ⊕ K ⊕ K = A` => šifrování i dešifrování je **stejná operace**: `C = P ⊕ K`, `P = C ⊕ K`
- je-li K rovnoměrně náhodný => C je rovnoměrně náhodné => o P nic neprozradí
- nebezpečí:
  - **opakovaný klíč:** `C₁ ⊕ C₂ = P₁ ⊕ P₂` => klíč se vyruší => z jazykové statistiky lze získat oba texty
  - **malleability:** překlopím bit v C => překlopí se stejný bit v P => útočník mění zprávu bez klíče => nutný **MAC/AEAD**

### Vernamova šifra
- **Vernam** = bity zprávy XOR bity klíčové pásky (dálnopis); doplněno, že klíč musí být **náhodný a použitý jednou** => **One-Time Pad (OTP)**
- **Shannon dokázal dokonalou bezpečnost** => šifrový text nedává **žádnou informaci** ani útočníkovi s neomezeným výkonem => každý otevřený text stejné délky je stejně pravděpodobný
- podmínky (**všechny**):
  - klíč **skutečně náhodný**
  - **alespoň tak dlouhý jako zpráva**
  - **nikdy znovu nepoužitý** (ani částečně)
  - utajený
- nepraktické => klíč dlouhý jako všechna data, která kdy pošlu => distribuce klíčů v nejhorší podobě (horká linka Moskva–Washington)

### Proudové šifry
- **proudová šifra** = krátký klíč + **nonce** => **generátor proudu klíče** (v principu PRNG s klíčem jako seedem) => `C = P ⊕ keystream`
- šifruje po bitech/bajtech, bez paddingu, délka C = délka P, nečeká na celý blok
- **dvojice klíč + nonce se nesmí opakovat** => stejný proud klíče => „two-time pad“ (viz XOR)
- kdo zná P i C, zná keystream => proto se nonce nesmí opakovat
- integritu je nutné doplnit (Poly1305 => **ChaCha20-Poly1305**)

| Šifra | Klíč | Stav |
|---|---|---|
| **ChaCha20** | 256 b | doporučená; TLS 1.3, SSH, WireGuard; rychlá i bez AES-NI |
| RC4 | 40–256 b | **prolomená** (WEP, staré TLS), nepoužívat |
| A5/1 | 54 b | GSM, slabá |
| **AES v režimu CTR** | 128/256 b | bloková šifra použitá jako proudová |

### Blokové šifry, substituce a permutace
- **bloková šifra** = šifruje **bloky pevné délky** (AES 128 b, DES 64 b); každý klíč vybere jednu permutaci všech možných bloků
- **každý bit výstupu musí záviset na každém bitu bloku i klíče**
- **Shannonovy principy:**
  - **konfuze** = vztah klíč ↔ šifrový text je složitý => **substituce** (S-boxy, nelineární)
  - **difuze** = jeden bit vstupu ovlivní mnoho bitů výstupu (lavinový efekt) => **permutace / transpozice**
- **substituce** = nahrazení symbolu jiným (Caesar; samotná => frekvenční analýza)
- **transpozice** = přeházení pozic bez změny symbolů (skytalé)
- každá zvlášť je slabá => **opakovaně v kolech** (rundách) s **rundovními klíči** => silné

**Dvě struktury**
- **Feistelova síť** (DES) = blok na dvě poloviny => funkce kola na jednu polovinu => XOR do druhé => prohození; dešifrování = stejná struktura s obráceným pořadím klíčů
- **SPN – substitučně-permutační síť** (AES) = v každém kole substituce + permutace + přičtení klíče

| Šifra | Blok | Klíč | Stav |
|---|---|---|---|
| **DES** | 64 b | 56 b | prolomen hrubou silou |
| **3DES** (EDE) | 64 b | 112/168 b | zastaralý; uprostřed **dešifrování** => se 3 stejnými klíči = DES (kompatibilita) |
| **AES** | 128 b | 128/192/256 b | standard; **10/12/14 kol** (SubBytes, ShiftRows, MixColumns, AddRoundKey) |

### Módy blokových šifer
- samotná bloková šifra zašifruje jen 1 blok => **mód** určuje, jak šifrovat delší zprávu

| Mód | Jak | Vlastnosti |
|---|---|---|
| **ECB** | `Cᵢ = E(Pᵢ)` – každý blok zvlášť | **stejný blok => stejný výstup** => vzory vidět (ECB tučňák); **nikdy nepoužívat** |
| **CBC** | `Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁)`, `C₀ = IV` | IV **nepředvídatelný**; šifrování jen sekvenčně; potřebuje **padding** => bez MAC padding oracle; dnes se nedoporučuje |
| **CTR** | `Cᵢ = Pᵢ ⊕ E(nonce ‖ i)` | z blokové šifry proudová; paralelní, bez paddingu; **nonce + čítač se nesmí opakovat** |
| **GCM** | CTR + autentizační tag | **AEAD** = důvěrnost + integrita; TLS 1.2/1.3; opakovaný nonce => katastrofa |
| OFB / CFB | proud klíče ze zpětné vazby | starší proudové módy |

- *Pᵢ* = i-tý blok otevřeného textu, *Cᵢ* = i-tý blok šifrového textu, *E* = šifrování blokovou šifrou s klíčem, *i* = čítač
- **padding** (PKCS#7) = doplnění posledního bloku *n* bajty s hodnotou *n*; jen ECB/CBC

### Inicializační vektor
- **IV / nonce** = další vstup módu => **stejná zpráva stejným klíčem dá pokaždé jiný šifrový text** => skryje opakované zprávy
- **není tajný** => posílá se se šifrovým textem
- požadavky podle módu:
  - **CBC** => **nepředvídatelný** (náhodný); předvídatelný IV => útok BEAST
  - **CTR / GCM / ChaCha20** => **unikátní** (nonce = „number used once“), klidně čítač
  - ECB IV nemá => proto je deterministický
- opakovaný IV => CBC prozradí shodný začátek zpráv; CTR/GCM => opakovaný proud klíče => P₁⊕P₂ (+ u GCM padělání tagů)
- **WEP** selhal i kvůli 24bitovému IV, který se rychle opakoval

### Osnova odpovědi
Symetrická kryptografie (rychlá, problém distribuce) → XOR (vlastnosti, opakovaný klíč, malleability) → Vernam/OTP (4 podmínky, dokonalá bezpečnost, nepraktičnost) → proudové šifry (keystream, nonce, ChaCha20, RC4 ✗) → blokové (konfuze/difuze = substituce/permutace, Feistel × SPN, DES/3DES/AES) → tabulka módů → IV (proč, nepředvídatelný × unikátní, co při opakování).

### Pravděpodobné doplňující otázky
- *Proč je ECB nebezpečný?* Deterministický, ukazuje vzory.
- *Zaručuje šifrování integritu?* Ne, malleability => MAC/AEAD.
- *Co při opakování nonce v GCM?* Opakovaný proud klíče + možnost padělání.
- *Proč se v 3DES uprostřed dešifruje?* Kompatibilita s DES.
- *Co dnes doporučujete?* Jen AEAD: AES-GCM, ChaCha20-Poly1305.

---

## 11. Hašovací funkce, ověřování integrity zpráv

> *Kryptografické hašovací funkce – vlastnosti, používané protokoly. Integrita přenášených zpráv. Kód ověření zprávy (MAC). Integrita zašifrovaných zpráv. AEAD.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Merkle–Damgård / sponge** – konstrukce hashovacích funkcí (SHA-2 / SHA-3).
- **SHAttered** – první veřejná kolize SHA-1 (dva PDF soubory).
- **Merkleův strom** – strom hashů (git, Certificate Transparency, blockchain).
- **CMAC, UMAC, GMAC, KMAC** – další konstrukce MAC (z blokové šifry, univerzálního hashe, GCM, SHA-3).
- **AES-GCM-SIV** – AEAD odolný proti chybnému opakování nonce; **Ascon** – lehký AEAD pro IoT.
- **hash_extender** – nástroj pro length extension útok.

**Zkratky:** **AD** Active Directory (adresářová služba Microsoftu); u AEAD Associated Data · **BLAKE2** kryptografická hashovací funkce (nástupce kandidáta SHA-3 BLAKE) · **CA** Certification Authority (certifikační autorita) · **CBC** Cipher Block Chaining (režim blokové šifry se zřetězením) · **CRC** Cyclic Redundancy Check (kontrolní součet proti náhodným chybám) · **CTR** Counter mode (čítačový režim blokové šifry) · **DNSSEC** DNS Security Extensions (podepsané záznamy DNS) · **GHASH** autentizační funkce režimu GCM · **HKDF** HMAC-based Key Derivation Function (odvození klíčů) · **HMAC** Hash-based MAC (MAC z hashovací funkce) · **HS256** HMAC-SHA256 (algoritmus podpisu JWT) · **HTTPS** HTTP Secure (HTTP přes TLS) · **JWT** JSON Web Token · **MD5** Message Digest 5 (prolomená hashovací funkce) · **PGP** Pretty Good Privacy (šifrování a podpis e-mailu) · **SSH** Secure Shell · **TLS** Transport Layer Security · **TOTP** Time-based One-Time Password (jednorázové heslo podle času) · **URL** Uniform Resource Locator (webová adresa) · **WEP** Wired Equivalent Privacy (prolomené šifrování Wi-Fi)

</details>

### Kryptografické hašovací funkce – vlastnosti
- **hashovací funkce** = `h = H(m)`: vstup **libovolné délky** => výstup **pevné délky** (otisk, digest); deterministická, rychlá, **bez klíče**
- **3 bezpečnostní vlastnosti** (znát přesně + cenu útoku):

| Vlastnost | Co nejde | Cena útoku |
|---|---|---|
| **odolnost vůči nalezení vzoru** (preimage, jednosměrnost) | k danému *h* najít jakékoli *m*, kde `H(m) = h` | ≈ **2ⁿ** |
| **odolnost vůči druhému vzoru** (second preimage) | k danému *m₁* najít *m₂ ≠ m₁* se stejným hashem | ≈ **2ⁿ** |
| **odolnost vůči kolizím** (collision) | najít **jakoukoli** dvojici *m₁ ≠ m₂* se stejným hashem | ≈ **2ⁿ⁄²** |

- *n* = délka výstupu v bitech
- kolize je levnější kvůli **narozeninovému paradoxu** => mezi N hodnotami se shoda najde už po cca √N pokusech (23 lidí => > 50 % sdílí narozeniny) => SHA-256 = 128bitová odolnost proti kolizím
- kolize **existují vždy** (nekonečně vstupů, konečně výstupů) => jde o to, že **nejdou najít**
- navíc **lavinový efekt** => změna 1 bitu („hello“ × „hellp“) změní cca polovinu výstupu

| Algoritmus | Výstup | Stav |
|---|---|---|
| MD5 | 128 b | **prolomený** – kolize za sekundy |
| SHA-1 | 160 b | **prolomený** – kolize reálně ~2⁶¹ místo 2⁸⁰ |
| **SHA-2** (256/384/512) | 256–512 b | bezpečný, nejpoužívanější; **length extension** => nepoužívat `H(klíč ‖ m)` jako MAC |
| **SHA-3** | 224–512 b | bezpečný, jiná konstrukce (sponge), bez length extension |
| BLAKE2 | proměnný | bezpečný, rychlý (WireGuard) |

**Proč jsou kolize nebezpečné**[[P]]
- útočník připraví **dvě žádosti o certifikát se stejným hashem**: `CN=bis121.vse.cz` (jeho server, CA ho ověří) a `CN=bis.vse.cz`
- => CA podepíše hash první => **podpis platí i pro druhou** => tak vznikla falešná CA díky kolizi MD5

### Používané protokoly a použití
- **TLS** (hash průběhu handshaku, HKDF, podpisy), **SSH** (exchange hash, otisky klíčů `SHA256:…`), IPsec, PGP, **X.509** (`sha256WithRSAEncryption`), DNSSEC, git (ID commitu), Bitcoin
- **podpisy** => podepisuje se hash, ne celý dokument
- **ukládání hesel** => se solí a pomalou funkcí (viz otázka 16)
- **kontrolní součty stahování** => jen když hash pochází z důvěryhodného zdroje

**Schéma závazku – mince přes internet**[[P]]
1. Alice pošle `H(sůl ‖ volba)` (závazek)
2. Bob hodí mincí, oznámí výsledek
3. Alice prozradí volbu a sůl => Bob ověří hash
- **sůl** je nutná => jinak Bob spočítá hash „orel“ i „panna“ a porovná (malý počet vstupů => vzor se najde zkoušením)
- second preimage => Alice nevytvoří jinou zprávu se stejným hashem; kolize => nepřipraví si předem dvě

### Integrita přenášených zpráv
- **CRC / kontrolní součet** => jen proti **náhodným chybám**; bez klíče => útočník změní data a součet přepočítá (WEP)
- **samotný hash proti útočníkovi nestačí** => Eve změní dokument **a přepočítá hash**
  - hash pomůže jen, když je doručen **autentickým kanálem** (web s HTTPS, podpis)
- proti úmyslné změně je potřeba **tajemství** => **MAC** (sdílený klíč) nebo **podpis** (soukromý klíč)

### Kód ověření zprávy (MAC)
- **MAC** = `tag = MAC(K, m)` => příjemce se stejným klíčem tag **přepočítá a porovná** (v konstantním čase)
- poskytuje **integritu + autentizaci původu** (tag mohl vytvořit jen držitel K)
- **neposkytuje** neodmítnutelnost (K mají obě strany => notář nepozná autora) ani důvěrnost
- **replay** samotný MAC nezastaví => přidat pořadové číslo / nonce / čas
- **HMAC:**
```
HMAC(K, m) = H( (K ⊕ opad) ‖ H( (K ⊕ ipad) ‖ m ) )
```
  - *K* = tajný klíč, *m* = zpráva, *H* = hashovací funkce, *ipad/opad* = pevné konstanty, ‖ = spojení
  - dvojité vnořené hashování => **odolné proti length extension**
  - používá se v TLS 1.2, JWT (HS256), **TOTP**, SSH, IPsec; i HMAC-SHA1 je stále v pořádku (HMAC nepotřebuje odolnost proti kolizím)
- **proč ne `H(K ‖ m)`:** u MD5/SHA-1/SHA-2 útočník ze známého hashu a délky spočítá `H(K ‖ m ‖ padding ‖ přílepek)` bez znalosti K => např. podvržené parametry v URL => **„Don't create your own crypto“**

### Integrita zašifrovaných zpráv
- šifrování ≠ integrita (malleability, padding oracle) => kombinace šifry a MAC, **vždy oddělené klíče**:

| Postup | Jak | Hodnocení |
|---|---|---|
| **Encrypt-then-MAC** | `C = E(K₁, P)`, `T = MAC(K₂, C)` | **nejlepší**: tag se ověří **před** dešifrováním; IPsec, SSH `…-etm`; jediná schválená NÚKIB |
| MAC-then-Encrypt | `C = E(P ‖ MAC(P))` | TLS ≤ 1.2 s CBC => **padding oracle** (Lucky13) |
| Encrypt-and-MAC | `E(P)` + `MAC(P)` zvlášť | MAC otevřeného textu může prozradit shodné zprávy; původně SSH |

- dnes: **nepoužívat žádnou kombinaci, ale AEAD**[[P]]

### AEAD
- **AEAD** = Authenticated Encryption with Associated Data = **důvěrnost + integrita + autenticita** v jednom, těžko se použije chybně
```
Encrypt(K, nonce, P, AD) → (C, tag)        Decrypt(K, nonce, C, AD, tag) → P  nebo  CHYBA
```
  - *K* = klíč, *P* = otevřený text, *C* = šifrový text, *tag* = autentizační značka
  - **AD** (asociovaná data) = **autentizovaná, ale nešifrovaná** data (hlavička paketu, pořadové číslo, verze) => musí je číst routery, ale změna se pozná
- jakákoli změna => dešifrování **celé selže**
- **AES-GCM:** klíč 128/256 b, **nonce 96 b** (nesmí se opakovat), CTR pro šifrování + GHASH pro tag; autentizační klíč `H = E_K(0)` => stačí jeden klíč
- **ChaCha20-Poly1305:** klíč 256 b, nonce 96 b; jednorázový klíč pro Poly1305 se vezme z prvního bloku keystreamu => rychlý v softwaru (mobily)
- **TLS 1.3 povoluje jen AEAD:** `AES_128_GCM`, `AES_256_GCM`, `CHACHA20_POLY1305`

### Osnova odpovědi
Definice hashe → 3 vlastnosti s cenami (narozeniny) → algoritmy a stav (MD5/SHA-1 ✗) → kolize a falešný certifikát → použití a protokoly, schéma závazku → integrita: CRC × hash × s klíčem → MAC (HMAC vzorec, bez neodmítnutelnosti, length extension) → EtM × MtE × E&M → AEAD (rozhraní, AD, GCM, TLS 1.3).

### Pravděpodobné doplňující otázky
- *Proč je kolize za 2ⁿ⁄²?* Narozeninový paradox.
- *MAC × podpis?* Symetrický × asymetrický; podpis dává neodmítnutelnost.
- *Co jsou AD v TLS?* Hlavička záznamu, pořadové číslo.
- *Proč nestačí hash v URL?* Length extension => HMAC.

---

## 12. Asymetrická kryptografie

> *Matematické problémy: faktorizace velkých čísel, diskrétní logaritmus, diskrétní logaritmus nad eliptickými křivkami. Základní užití asymetrické kryptografie: šifrování, digitální podpisy (včetně autentizace), výměna klíčů. Používané algoritmy a délky klíčů. Síla zabezpečení (security strength).*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **GNFS** (číselné síto) – nejlepší klasický algoritmus faktorizace, subexponenciální.
- **Pollardova rho metoda** – nejlepší obecný útok na ECDLP, cca √n kroků.
- **Bleichenbacherův útok / ROBOT** – útoky na šifrovací padding RSA PKCS#1 v1.5.
- **Logjam** – útok na slabé (512bitové „exportní“) DH skupiny.
- **libsodium** – knihovna s jednoduchým rozhraním (`crypto_sign`, `crypto_box`).
- **Shor / Grover** – kvantové algoritmy: Shor prolomí RSA/DH/ECC, Grover jen půlí sílu symetrických šifer.
- **ML-KEM / ML-DSA / SLH-DSA** – postkvantové standardy NIST (zapouzdření klíče, podpisy).

**Zkratky:** **AES** Advanced Encryption Standard (symetrická bloková šifra) · **CPU** Central Processing Unit (procesor) · **DLP** Discrete Logarithm Problem (problém diskrétního logaritmu); jinde Data Loss Prevention · **DNSSEC** DNS Security Extensions (podepsané záznamy DNS) · **DSA** Digital Signature Algorithm (podpisový algoritmus) · **EC** Elliptic Curve (eliptická křivka) · **ECDH** Elliptic Curve Diffie–Hellman (výměna klíčů na eliptických křivkách) · **ECDSA** Elliptic Curve DSA (podpis na eliptických křivkách) · **FIDO2** standard FIDO = WebAuthn + CTAP2 · **FS** Forward Secrecy (dopředná bezpečnost) · **GPU** Graphics Processing Unit (grafický procesor) · **JWT** JSON Web Token · **KEM** Key Encapsulation Mechanism (zapouzdření klíče) · **NSA** National Security Agency (americká zpravodajská služba) · **OAEP** Optimal Asymmetric Encryption Padding (bezpečné doplnění pro šifrování RSA) · **PSS** Probabilistic Signature Scheme (bezpečné doplnění pro podpis RSA) · **RNG** Random Number Generator (generátor náhodných čísel) · **SHA** Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3) · **SSH** Secure Shell · **TLS** Transport Layer Security · **USD** americký dolar · **X25519** výměna klíčů ECDH na křivce Curve25519

</details>

### Princip
- každý má **pár klíčů**: **soukromý** (tajný) a **veřejný** (zveřejněný); ze veřejného nejde spočítat soukromý
- založeno na **jednosměrných funkcích se zadními vrátky** (trapdoor) => jedním směrem snadné, zpět jen se znalostí tajemství
- **100–1000× pomalejší** než symetrická => jen klíče a podpisy, data hybridně (viz otázka 2)
- **analogie z přednášky**[[P]]:
  - symetrická šifra = trezor se dvěma klíči => nepoznám, kdo zprávu vložil
  - asymetrické šifrování = **poštovní schránka** => vhodit může kdokoli, otevřít jen vlastník
  - podpis = **královská pečeť** => ověří každý, otiskne jen král
- **„Vždy, když asymetricky zašifrujete, tak i podepište“** => Bobův veřejný klíč má kdokoli => Mallory pošle vlastní zprávu[[P]]

### Matematické problémy
**1. Faktorizace velkých čísel => RSA**
- snadné: `n = p · q`; těžké: z *n* (2048+ b) najít *p* a *q* => nejlepší útok subexponenciální => dlouhé klíče
- **RSA:**
```
n = p·q        φ(n) = (p−1)(q−1)        e·d ≡ 1 (mod φ(n))
šifrování: c = mᵉ mod n        dešifrování: m = cᵈ mod n
podpis:    s = H(m)ᵈ mod n     ověření:     sᵉ mod n = H(m) ?
```
  - *p, q* = tajná velká prvočísla; *n* = modul (veřejný); *e* = veřejný exponent (obvykle 65537); *d* = soukromý exponent; *m* = zpráva; *c* = šifrový text; *s* = podpis
  - veřejný klíč = (n, e), soukromý = d
- **učebnicové RSA je nebezpečné** (deterministické, tvárné) => **padding**: šifrování **OAEP**, podpis **PSS**

**2. Diskrétní logaritmus (DLP) => DH, DSA, ElGamal**
- snadné: `y = gˣ mod p`; těžké: z *y* najít *x* => podobné délky jako RSA
- **Diffie-Hellman** (viz otázka 2), ElGamal, DSA
- nevýhody: **každý podpis potřebuje náhodné číslo** (riziko RNG), větší šifrový text => DSA je dnes **legacy** (SSH ho už nepodporuje)

**3. Diskrétní logaritmus nad eliptickými křivkami (ECDLP) => ECDH, ECDSA, EdDSA**
- **eliptická křivka** = body `y² = x³ + ax + b (mod p)`, které lze „sčítat“
- snadné: `Q = k · G` (k-krát sečíst bod G); těžké: z Q a G najít k
  - *G* = veřejný bod křivky (generátor), *k* = soukromý klíč, *Q* = veřejný klíč
- znám jen **exponenciální útok** (√n) => **mnohem kratší klíče**: 256 b EC ≈ 3072 b RSA
- křivky: **P-256, P-384** (NIST), **Curve25519** (X25519 výměna, **Ed25519** podpis), Curve448
- **ECDSA** potřebuje tajné a jedinečné náhodné *k* (opakované => únik klíče, PS3); **Ed25519** ho odvodí deterministicky z hashe => odolnější proti chybám
- výhody: kratší klíče i podpisy, rychlé podepisování (čipové karty, mobily); nevýhoda: složitější implementace

**Kvantová hrozba:** **Shor** prolomí **všechny tři problémy** => RSA, DH i ECC; **Grover** jen půlí symetrickou sílu (AES-256 => 128 b) => **postkvantové algoritmy** (ML-KEM, ML-DSA); „harvest now, decrypt later“ => hybridní výměna klíčů už dnes (X25519 + ML-KEM v TLS a OpenSSH)

### Základní užití
1. **Šifrování** => **veřejným klíčem příjemce**, dešifruje **jeho soukromý** => v praxi jen zašifrování symetrického klíče (hybridní šifrování, KEM); RSA-OAEP, ML-KEM
2. **Digitální podpis** => **hash** zprávy podepíše **vlastní soukromý klíč**, ověří kdokoli **veřejným** => integrita, původ, nepopiratelnost; certifikáty, podepisování kódu a dokumentů, DNSSEC, JWT
   - neříkat „podpis = šifrování soukromým klíčem“ => platí jen pro učebnicové RSA
3. **Autentizace podpisem (výzva–odpověď)** – přihlášení klíčem na bis.vse.cz[[P]]:
   1. server pošle **náhodnou výzvu** (nonce) + parametry spojení
   2. klient ji **podepíše soukromým klíčem**
   3. server podpis ověří **veřejným klíčem** z `authorized_keys`
   - => klient prokáže držení klíče, **aniž ho prozradí**; pokaždé jiný nonce => **replay nefunguje**
   - SSH, TLS (CertificateVerify), **FIDO2/passkeys**, čipové karty
4. **Výměna klíčů** => DH/ECDH (X25519), **efemérní => dopředná bezpečnost**, autentizovaná podpisem; nebo přenos klíče RSA (bez FS)

### Algoritmy a délky klíčů
| Síla (b) | Symetrické | RSA / DH | ECC | Hash (kolize) | Stav |
|---|---|---|---|---|---|
| 80 | – | 1024 | 160 | SHA-1 | **zakázáno** |
| **112** | 3DES | **2048** | 224 | SHA-224 | NIST do 2030; **přednáška: legacy** |
| **128** | **AES-128** | **3072** | **256** (P-256, Ed25519) | SHA-256 | **doporučeno** |
| 192 | AES-192 | 7680 | 384 | SHA-384 | vysoká |
| 256 | AES-256 | 15360 | 521 | SHA-512 | nejvyšší |

- **rozpor:** NIST připouští 112 b do roku 2030, přednáška je označuje za **legacy** => **„Vaše servery = 128 bitů!“** => u zkoušky říct obojí[[P]]

### Síla zabezpečení
- **síla zabezpečení n bitů** = nejlepší známý útok potřebuje cca **2ⁿ operací**
  - ideální symetrická šifra => síla = délka klíče
  - RSA => mnohem méně než délka klíče (faktorizace je subexponenciální) => RSA-3072 ≈ 128 b
  - ECC => **polovina délky klíče** (√ u Pollardovy rho)
  - hash => kolize n/2, vzor n
- × **entropie** = log₂ počtu stejně pravděpodobných možností (4místný PIN ≈ 13,3 b)[[P]]
- **co zvládne útočník hrubou silou**[[P: odhad 2020]]: CPU týden **42 b**, GPU měsíc **52 b**, firma **59 b**, NSA za 1 mil. USD **74 b**, NSA za 1 mld. USD **85 b**, bitcoinová síť rok **91 b** => 128 b je daleko mimo
- **systém je silný jako nejslabší článek** => AES-256 s klíčem vyměněným přes RSA-2048 => celkem jen ~112 b

### Osnova odpovědi
Pár klíčů, zadní vrátka, analogie schránka/pečeť → 3 problémy (co je snadné/těžké, algoritmy, RSA vzorce, proč EC kratší) → kvantová hrozba → šifrování / podpis / autentizace výzva–odpověď / výměna klíčů → tabulka délek (112 legacy × NIST) → síla = 2ⁿ operací, schopnosti útočníků, nejslabší článek.

### Pravděpodobné doplňující otázky
- *Proč mohou být klíče EC kratší?* Na ECDLP není subexponenciální útok.
- *Jakým klíčem šifruji pro Boba a jakým podepisuji?* Bobovým veřejným / svým soukromým.
- *Síla RSA-2048?* 112 b.
- *Co prolomí kvantový počítač?* RSA/DH/ECC (Shor); AES jen na polovinu (Grover).

---

## 13. Certifikáty, infrastruktura veřejných klíčů (PKI)

> *Struktura certifikátu. Vydávání certifikátu (servery, osoby), revokování certifikátu. Ověřování platnosti certifikátů, důvěryhodné certifikační autority.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **DER / PEM / PKCS#12** – binární certifikát / Base64 s hlavičkami `-----BEGIN…` / soubor .p12 s certifikátem i soukromým klíčem chráněný heslem.
- **AKI / SKI** – identifikátor klíče vydavatele / subjektu (podle nich se hledá nadřízený certifikát).
- **CP / CPS** – certifikační politika / prováděcí směrnice CA.
- **CA/B Forum, CCADB** – sdružení CA a prohlížečů / společná databáze důvěryhodných CA.
- **SCEP** – automatické vydávání certifikátů ve firmách.
- **CRLite / CRLSets** – agregované seznamy revokací ve Firefoxu / Chrome.
- **DANE / TLSA** – otisky certifikátů v DNS chráněném DNSSEC (hlavně e-mail).
- **DigiNotar** – CA hacknutá v roce 2011 (falešné certifikáty pro Google), vyřazena ze všech prohlížečů.

**Zkratky:** **ACME** Automatic Certificate Management Environment (automatické vydávání certifikátů, Let's Encrypt) · **AIA** Authority Information Access (rozšíření certifikátu s odkazem na vydavatele a OCSP) · **CAA** Certification Authority Authorization (DNS záznam, které CA smí vydat certifikát) · **CESNET** české sdružení provozující akademickou síť · **CRL** Certificate Revocation List (seznam zneplatněných certifikátů) · **CSR** Certificate Signing Request (žádost o certifikát) · **CT** Certificate Transparency (veřejné logy vydaných certifikátů) · **DV** Domain Validated (certifikát s ověřením jen domény) · **EKU** Extended Key Usage (rozšířené užití klíče v certifikátu) · **EV** Extended Validation (certifikát s rozšířeným ověřením organizace) · **HSM** Hardware Security Module (hardwarový modul pro klíče) · **HSTS** HTTP Strict Transport Security (hlavička: jen HTTPS) · **HTTP** Hypertext Transfer Protocol · **KU** Key Usage (užití klíče v certifikátu) · **MIME** Multipurpose Internet Mail Extensions (formát e-mailových zpráv; S/MIME) · **OCSP** Online Certificate Status Protocol (online dotaz na revokaci certifikátu) · **OV** Organization Validated (certifikát s ověřením organizace) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **RA** Registration Authority (registrační autorita) · **SAN** Subject Alternative Name (jména v certifikátu) · **SCT** Signed Certificate Timestamp (potvrzení zápisu do CT logu) · **TLS** Transport Layer Security · **TXT** textový DNS záznam · **URL** Uniform Resource Locator (webová adresa) · **VPN** Virtual Private Network (virtuální privátní síť)

</details>

### Struktura certifikátu
- **certifikát** = identifikační údaje + doba platnosti + **veřejný klíč** + rozšíření (včetně užití) + **podpis CA**[[P5]]
  - => CA podpisem ručí, že klíč patří uvedenému subjektu => řeší autenticitu veřejného klíče (viz otázka 2)
  - je **veřejný**, soukromý klíč v něm **nikdy není**
- standard **X.509 v3**

**Pole certifikátu (nakreslit)**
- **Version** (v3), **Serial number** (jedinečné u CA => používá se při revokaci)
- **Signature algorithm** (např. `ecdsa-with-SHA256`)
- **Issuer** = jméno CA (`C=US, O=Let's Encrypt, CN=R11`)
- **Validity** = Not Before / Not After
- **Subject** = vlastník (`CN=4bis.vse.cz`)
- **Subject Public Key Info** = algoritmus + **veřejný klíč**
- **rozšíření:**
  - **SAN** (Subject Alternative Name) = DNS jména, i wildcard `*.vse.cz` => **prohlížeč kontroluje jen SAN**
  - **Key Usage** = co smí klíč dělat (9 bitů: digitalSignature, keyEncipherment, keyCertSign, cRLSign…)
  - **Extended Key Usage** = k čemu (serverAuth, clientAuth, codeSigning, emailProtection)
  - **Basic Constraints** = `CA:TRUE/FALSE` => smí podepisovat další certifikáty?
  - **CRL Distribution Points**, **AIA** (URL OCSP a certifikátu vydavatele), **SCT** (zápis do CT logu)
- + **podpis CA** nad celou částí „tbsCertificate“

**Hierarchie (PKI)**
- **kořenová CA** (self-signed, **offline** v HSM, důvěryhodná kotva v OS/prohlížeči) => **mezilehlá CA** (vydává certifikáty) => **koncový certifikát**
- mezilehlé CA => kořen zůstane offline; kompromitovanou mezilehlou lze revokovat
- **RA** (registrační autorita) = ověřuje identitu žadatele
- příklad insis.vse.cz[[P5]]: `insis.vse.cz` ← `GEANT TLS ECC 1` ← `HARICA TLS ECC Root CA 2021` (+ křížový podpis od staršího kořene => dvě cesty)

### Vydávání certifikátu – servery
1. žadatel vygeneruje **pár klíčů** (soukromý zůstává u něj)
2. vytvoří **CSR** = veřejný klíč + požadovaná identita, **podepsaný soukromým klíčem** => důkaz, že klíč drží, a žádost se cestou nezměnila
3. CA/RA **ověří** identitu nebo kontrolu nad doménou
4. CA doplní platnost a rozšíření a **podepíše svým soukromým klíčem**

**Úrovně ověření serverů**
- **DV** (Domain Validation) = jen **kontrola nad doménou**, automaticky přes **ACME** (Let's Encrypt, certbot):
  - **HTTP-01** = token na `http://domena/.well-known/acme-challenge/…`
  - **DNS-01** = TXT záznam `_acme-challenge` (nutný pro wildcard)
- **OV** (Organization) = i existence organizace; **EV** (Extended) = přísné ověření, dnes malý praktický rozdíl
- **zkracování platnosti:** 398 dní => **200 dní (2026)** => 100 (2027) => **47 dní (2029**; slide uvádí 2028) => nutná automatizace; důvod: **revokace nefunguje dobře**
- **CAA** (DNS záznam) = které CA smí pro doménu vydávat
- **Certificate Transparency** = každý veřejný TLS certifikát musí být ve veřejném logu (jen přidávání) => prohlížeč vyžaduje SCT => vlastník domény sleduje logy (crt.sh) a odhalí neoprávněné certifikáty

### Vydávání certifikátu – osoby
- identita se ověřuje **osobně s doklady** u RA (Česká pošta, pobočky I.CA) nebo vzdáleně silnou eID
- klíč se ideálně generuje **přímo na čipové kartě** => nejde exportovat
- použití: **S/MIME** (e-mail), podepisování dokumentů (viz otázka 14), přihlášení klientským certifikátem (VPN, 4bis.vse.cz:8443)
- na VŠE osobní certifikáty přes **CESNET**; české kvalifikované CA: PostSignum, I.CA, eIdentity[[P5]]

### Revokování certifikátu
- **revokace** = zneplatnění **před koncem platnosti**; důvody: **kompromitace soukromého klíče**, chybné vydání, změna údajů, odchod zaměstnance, kompromitace CA
- držitel požádá CA (i kompromitovaným klíčem); CA může revokovat i sama[[P]]

| Způsob | Jak | Problém |
|---|---|---|
| **CRL** | CA podepíše seznam **sériových čísel** revokovaných certifikátů, typicky **jednou týdně** | velké soubory, zpoždění |
| **OCSP** | klient se ptá CA na jeden certifikát => podepsaná odpověď good/revoked | **soukromí** (CA ví, kam chodíte), **soft-fail** => blokovaná odpověď = přijato |
| **OCSP stapling** | **server** stahuje odpověď a přikládá ji do handshaku | podpora na serverech není zaručená |
| **krátká platnost** | certifikát vyprší dřív, než by revokace pomohla | provozní nároky => automatizace |

- po vypršení platnosti CA o revokaci obvykle **nic neříká** => podepsaný dokument ověřovaný za rok? => do podpisu vložit CRL/OCSP z doby podpisu + **časové razítko** (viz otázka 14)

### Ověřování platnosti certifikátů
**Postup prohlížeče (6 kroků podle přednášky)**[[P]]
0. není certifikát sám důvěryhodná kotva?
1. **jméno** = adresa z řádku odpovídá **SAN**
2. **najít nadřízený** certifikát (podle AKI/SKI)
3. **integrita** = podpis ověřený veřejným klíčem nadřízeného
4. **doba platnosti**
5. **revokace** (CRL, OCSP, stapling) => **prohlížeč ji obvykle neprovádí**
6. **užití** = Basic Constraints (koncový CA:FALSE, ostatní TRUE), KU, EKU (serverAuth)
- => opakovat od kroku 2 s nadřízeným, až po **kořen v úložišti důvěry**; navíc SCT z CT
- cokoli selže => varování (s HSTS bez možnosti pokračovat)
- server posílá **koncový + všechny mezilehlé** certifikáty, kořen ne (ten má klient); chybějící mezilehlý se v prohlížeči špatně pozná => testovat `openssl s_client`, ssllabs

### Důvěryhodné certifikační autority
- **důvěryhodná CA** = věříme, že nevydá certifikát pro Alici Mallorymu a sama nebude útočit[[P]]
- OS/prohlížeč věří cca **150 kořenovým CA** (CCADB, Mozilla, Microsoft, Apple, Google) => **kterákoli může vydat certifikát pro jakoukoli doménu** => systém je silný jako nejslabší CA
- **útoky na PKI**[[P]]:
  - vydání certifikátu někomu jinému => chyba CA, podvržená DNS/IP při ověření domény => obrana **CAA, CT**
  - **podvržení CA na zařízení uživatele** (firemní CA, sociální inženýrství) => uživatel nic nevidí
  - podvržený certifikát => uživatel odklikne varování => **HSTS**
- **VŠE nemá interní CA pro servery a IoT** => self-signed => uživatelé zvyknou varování odklikávat => snadný MitM uvnitř sítě[[P5]]

### Osnova odpovědi
Definice (klíč ↔ identita, podpis CA) → pole X.509 + rozšíření (SAN, KU/EKU, Basic Constraints, AIA) → hierarchie kořen/mezilehlá/koncový, RA → vydání: CSR, DV/ACME, OV/EV, zkracování, CAA, CT; osoby: osobní ověření, čipová karta → revokace: CRL, OCSP, stapling, krátká platnost → 6 kroků ověření → důvěryhodné CA, útoky, VŠE bez interní CA.

### Pravděpodobné doplňující otázky
- *Co CA podepisuje?* Hash části tbsCertificate.
- *Proč je CSR podepsaný?* Důkaz držení soukromého klíče.
- *Proč se zkracuje platnost?* Revokace je nespolehlivá.
- *Kontroluje prohlížeč revokaci?* Obvykle ne.

---

## 14. eIDAS a elektronické podpisy, časové značky

> *eIDAS: typy elektronických podpisů. Kvalifikovaný certifikát, kvalifikovaný prostředek, kvalifikovaná pečeť. Časové značky (časová razítka) a proč se používají (jaké problémy řeší)?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **QTSP** – kvalifikovaný poskytovatel služeb vytvářejících důvěru; **EU Trusted List** – seznam QTSP (stahuje ho např. Adobe Acrobat).
- **DIA** – Digitální a informační agentura, český dozorový orgán.
- **PAdES / XAdES / CAdES / ASiC** – formáty podpisu pro PDF / XML / CMS / kontejner.
- **QWAC** – kvalifikovaný certifikát pro webové stránky.
- **EUDI Wallet** – evropská peněženka digitální identity (eIDAS 2.0, nařízení 2024/1183).
- **DSS** – knihovna EU pro validaci podpisů; **validator.eidas.cesnet.cz** – validátor, který používá VŠE.
- **ERS** (Evidence Record Syntax) – formát pro řetězení archivních razítek.

**Zkratky:** **CA** Certification Authority (certifikační autorita) · **CESNET** české sdružení provozující akademickou síť · **CRL** Certificate Revocation List (seznam zneplatněných certifikátů) · **HSM** Hardware Security Module (hardwarový modul pro klíče) · **LT** Long-Term (úroveň podpisu PAdES/XAdES s ověřovacími daty) · **LTA** Long-Term with Archive timestamps (úroveň podpisu s archivními razítky) · **OCSP** Online Certificate Status Protocol (online dotaz na revokaci certifikátu) · **QES** Qualified Electronic Signature (kvalifikovaný elektronický podpis) · **QSCD** Qualified Signature Creation Device (kvalifikovaný prostředek pro vytváření podpisu) · **RFC** Request for Comments (standardy IETF) · **TSA** Time-Stamping Authority (autorita časových razítek) · **UTC** Coordinated Universal Time (koordinovaný světový čas)

</details>

### eIDAS
- **eIDAS** = nařízení EU **910/2014** o elektronické identifikaci a **službách vytvářejících důvěru**; platí přímo ve všech státech EU
- **dva pilíře:**
  1. **vzájemné uznávání elektronické identifikace** mezi státy (úrovně záruky – viz otázka 15)
  2. **služby vytvářející důvěru:** podpisy, **pečetě**, **časová razítka**, validace, dlouhodobé uchování, doporučené doručování, certifikáty pro weby
- kvalifikované služby poskytují **QTSP** z **důvěryhodného seznamu EU**; v ČR dozor **DIA**
- český zákon **297/2016 Sb.** o službách vytvářejících důvěru
- kvalifikovaní poskytovatelé v ČR[[P]]: **PostSignum (Česká pošta), I.CA, eIdentity** (+ Komerční banka a DIA neveřejně)

### Typy elektronických podpisů
- **elektronický podpis (prostý)** = jakákoli data připojená k dokumentu a použitá k podpisu (jméno pod e-mailem, sken podpisu) => slabý důkaz
- **zaručený (AdES)** = splňuje **4 požadavky**:
  1. **jednoznačně spojen** s podepisující osobou
  2. **umožňuje ji identifikovat**
  3. vytvořen daty, která má podepisující **pod výhradní kontrolou** (soukromý klíč)
  4. **jakoukoli pozdější změnu dat lze zjistit**
  - => v praxi kryptografický podpis (soukromý klíč + certifikát)
- **uznávaný** (jen české právo) = zaručený s kvalifikovaným certifikátem, nebo kvalifikovaný => vyžaduje se při komunikaci se státem
- **kvalifikovaný (QES)** = zaručený + **kvalifikovaný certifikát** + **kvalifikovaný prostředek (QSCD)** => **stejný účinek jako vlastnoruční podpis v celé EU**

| Podpis | Certifikát | Kde je klíč | Právní účinek |
|---|---|---|---|
| **kvalifikovaný** | kvalifikovaný | **QSCD** | = vlastnoruční v celé EU |
| **uznávaný** (ČR) | kvalifikovaný | kdekoli | = vlastnoruční v ČR; vyšší riziko krádeže klíče |
| **zaručený** | jakýkoli | kdekoli | **ne automaticky**; ve sporu se zkoumá politika CA |
| **prostý** | žádný | – | slabý důkaz |

- otázka lektora: *Jaký podpis vytvoříte osobním certifikátem od CESNET?* => **zaručený** => **nikdo ho nemusí automaticky uznat**[[P]]
- **digital signature** = kryptografický („počítaný“) × **electronic signature** = i sken nebo podpis na tabletu

**Zaručený elektronický × vlastnoruční podpis**[[P]]
- unikátní je **soukromý klíč** (ne vzhled podpisu) => podpis je veřejný, nemusí se tajit
- **chrání dokument proti změně** (vlastnoruční ne)
- klíč lze **revokovat**; padělatel vlastnoručního podpisu není časově omezen
- kvalifikovaný => identita se ověřuje **už před sporem**, ne až soudním znalcem

### Kvalifikovaný certifikát, kvalifikovaný prostředek, kvalifikovaná pečeť
- **kvalifikovaný certifikát** = vydává **QTSP**, **jen fyzické osobě**, po **ověření totožnosti** (osobně nebo silnou eID); obsahuje označení „kvalifikovaný“ (**qcStatements**), jméno, veřejný klíč, platnost, odkaz na CRL/OCSP
  - poznáte ho podle **qcStatements** a Certificate Policies odkazujících na nařízení EU (rozbor certifikátu z potvrzení o studiu na cvičení)[[C]]
- **QSCD** (kvalifikovaný prostředek) = certifikovaný hardware (čipová karta, token, HSM):
  - soukromý klíč je **jedinečný, utajený, nejde vyexportovat ani odvodit**
  - použít ho může jen držitel (PIN); prostředek nemění podepisovaná data
  - **vzdálený QSCD** = klíč v HSM poskytovatele, podpis se schválí na dálku (cloudové podepisování)
- **elektronická pečeť** = „podpis“ **právnické osoby** => zaručuje **původ a integritu** (faktury, potvrzení o studiu, rozhodnutí úřadů)
  - **kvalifikovaná pečeť** = zaručená pečeť + QSCD + kvalifikovaný certifikát pro pečeť
  - technicky stejná jako podpis, jen certifikát obsahuje jméno organizace

| Podpis | Pečeť |
|---|---|
| fyzická osoba | právnická osoba |
| **projev vůle** | **vyjádření původu** |
| lze podepsat i cizí dokument | pečetí se jen vlastní dokument |
| „ručně“ | strojově, automaticky |

### Časové značky a proč se používají
- **časové razítko** = data podepsaná **autoritou časových razítek (TSA)** => dokazuje, že **data existovala v daném čase** a od té doby se nezměnila

**Jak funguje (RFC 3161)**
1. klient spočítá **hash** dokumentu (nebo podpisu) a pošle ho TSA => TSA dokument **nevidí** (důvěrnost, velikost)
2. TSA přidá **důvěryhodný čas** (synchronizovaný s UTC) a pořadové číslo => celek **podepíše** svým klíčem
3. klient uloží razítko k dokumentu
- **kvalifikované razítko** (od QTSP) => právní domněnka přesnosti času a integrity

**Jaké problémy řeší**
- **kdy byl podpis vytvořen** => podpis nese jen čas z počítače podepisujícího => lze podvrhnout
  - **Příklad:** Bob vrátí čas na počítači a tvrdí, že pojistnou smlouvu podepsal před pojistnou událostí[[P]]
- **platnost po vypršení nebo revokaci certifikátu** => razítko dokáže, že podpis vznikl, **když byl certifikát ještě platný** => podpis zůstane ověřitelný
- **stárnutí algoritmů** => opakované razítkování silnějším algoritmem dřív, než se starý prolomí => důkazní hodnota na desítky let (archivy, spisová služba)
- **důkaz existence / priority** => duševní vlastnictví, termín podání nabídky, auditní logy; podepsaný software platí i po vypršení certifikátu
- **neodmítnutelnost** => autor nemůže tvrdit, že podpis vznikl až po nahlášení ztráty klíče

### Digitální kontinuita – úrovně PAdES
- problém[[P5]]: PDF podepsané v červnu certifikátem platným do září; v listopadu chci ověřit revokaci => **CA po konci platnosti už o revokaci nic neříká**
- => **vložit CRL/OCSP z doby podpisu do podpisu** + razítko:
  - **B** = jen podpis => **T** = + časové razítko => **LT** = + certifikáty a CRL/OCSP => **LTA** = + **dokumentové (archivní) razítko**, opakovaně přidávané
- **přijímačky VŠE**[[P5]]: z elektronicky doložených dokumentů prošlo 2617, **454 skončilo „TRY_LATER“** => podpisy úrovně B, certifikát mezitím vypršel => revokaci už nešlo ověřit => **při ověření hned po nahrání by prošly** => smysl úrovní T/LT

### Osnova odpovědi
eIDAS (910/2014, 2 pilíře, QTSP, důvěryhodný seznam, 297/2016 Sb.) → 4 typy podpisů + tabulka, 4 požadavky zaručeného, CESNET = zaručený → kvalifikovaný certifikát, QSCD, pečeť (tabulka podpis × pečeť) → časové razítko: RFC 3161 ve 3 krocích → problémy, které řeší → PAdES B/T/LT/LTA, přijímačky VŠE.

### Pravděpodobné doplňující otázky
- *Podpis × pečeť?* Fyzická × právnická osoba; vůle × původ.
- *Proč TSA dostane jen hash?* Důvěrnost a velikost.
- *Co s podepsaným PDF po vypršení certifikátu?* Platí, má-li razítko a validační data (LT/LTA).
- *Uznávaný × kvalifikovaný?* U kvalifikovaného je klíč na QSCD.
- *Jak poznám kvalifikovaný podpis?* qcStatements v certifikátu.

---

## 15. Identita a identifikace

> *Fyzická a elektronická identita. Identifikátory, verifikátory a autentizace. Přiřazení identity (identifikátoru a verifikátoru), ztotožnění identit. Úrovně elektronických identit dle eIDAS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **AIFO** – agendový identifikátor fyzické osoby (pro každou agendu státu jiný); **ROB** – základní registr obyvatel.
- **NIST SP 800-63** – americký standard: **IAL** (záruka ověření identity), **AAL** (záruka autentizace), **FAL** (záruka federace).
- **ISO/IEC 29115** – úrovně 1–4 (eIDAS nízká ≈ 2, značná ≈ 3, vysoká ≈ 4).
- **IAM** – Identity and Access Management (správa identit a přístupů).
- **SIM swap** – útočník převede cizí telefonní číslo na svou SIM.
- **EUDI Wallet / eDoklady** – evropská peněženka identity / česká aplikace s občankou.

**Zkratky:** **BSI** Bundesamt für Sicherheit in der Informationstechnik (německý úřad pro kybernetickou bezpečnost) · **DN** Distinguished Name (jednoznačné jméno v X.500/LDAP) · **IAAA** Identifikace, Autentizace, Autorizace, Accounting (audit) · **IAL1/IAL2/IAL3** Identity Assurance Level (úroveň ověření identity podle NIST; IAL1–IAL3) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **NIA** Národní identitní autorita (Národní bod pro identifikaci a autentizaci) · **OIDC** OpenID Connect (autentizace nad OAuth 2.0) · **OP** OpenID Provider (poskytovatel identity v OIDC); OP = občanský průkaz · **SSH** Secure Shell · **TOTP** Time-based One-Time Password (jednorázové heslo podle času)

</details>

### Fyzická a elektronická identita
- **identita** = soubor atributů, které jednoznačně popisují subjekt (osobu, zařízení, službu) v daném kontextu
- **fyzická identita** = skutečná osoba; **jen jedna**; atributy: jméno, datum a místo narození, fotka, biometrie, adresa; prokazuje se doklady, které vydává stát
- **elektronická identita** = **identifikátor + atributy + verifikátory** v informačním systému (účet v InSIS, Google, Bank iD)
  - k jedné fyzické identitě **mnoho elektronických**
  - **ověřená** (svázaná s osobou – banka, NIA) × **pseudonymní / anonymní** (herní přezdívka)
- **úřední identifikace osoby v ČR** = jméno, příjmení, datum narození, adresa[[P]]
  - NIA předává jméno + příjmení + datum narození => **pro cca 10 000 lidí v ČR to není jednoznačné** => proto **BSI**
- **životní cyklus:** registrace (ověření identity) => vydání verifikátorů => používání => změny, obnova => zrušení

### Identifikátory, verifikátory a autentizace
- **identifikace** = subjekt **tvrdí** identitu („jsem X“) předložením identifikátoru
- **identifikátor** = hodnota **jedinečná v daném kontextu**: uživatelské jméno, e-mail, číslo studenta, DN certifikátu, MAC adresa, `sub` v OIDC
  - **není tajný**
  - **významový** (rodné číslo kóduje datum narození a pohlaví => soukromí) × **bezvýznamový** (náhodné ID)
  - **BSI** (bezvýznamový směrový identifikátor) = pro **každou službu jiný** => služby nemohou lidi propojit
- **verifikátor** (autentizátor) = důkaz tvrzené identity
  - něco **znám** (heslo, PIN), **mám** (token, telefon, soukromý klíč, čipová karta), **jsem** (biometrie)
  - na serveru je uložen údaj k porovnání: hash hesla, veřejný klíč, sdílené tajemství TOTP, biometrická šablona
- **autentizace** = **ověření**, že subjekt je tím, za koho se vydává => výsledek s určitou **úrovní záruky**
- pořadí **IAAA:** identifikace => autentizace => **autorizace** (co smí, viz otázka 18) => **accountability** (odpovědnost zajištěná auditem a logy)
- otázka lektora: *Je klíč od bytu autentizace?* => verifikátor **bez identifikace** => prokazuje oprávnění, ne identitu[[P]]

### Přiřazení identity
**Registrace – 3 kroky**
1. **ověření identity** (identity proofing) = kdo osoba opravdu je: osobně s dokladem (studijní oddělení, CzechPOINT, banka), videoidentifikace, přes jinou silnou eID (Bank iD, NIA), nebo **vůbec** (samoregistrace jen s e-mailem)
2. **přidělení identifikátoru** (jedinečné jméno nebo číslo)
3. **vydání a svázání verifikátoru**: počáteční heslo doručené bezpečně (na bisXXX v `/var/heslo` => změnit, nastavit SSH klíč), QR kód s tajemstvím TOTP, registrace passkey, čipová karta[[C1]]

**Postup podle NIST**[[P]]
- **rozlišení** = shromáždit údaje, odlišit zájemce od ostatních
- **validace** = **údaje jsou pravé** (e-mail => odkaz, telefon => SMS, jméno proti dokladu nebo registru, adresa => dopis)
- **verifikace** = **osoba je ta, které údaje patří** (fyzická přítomnost, fotka, kamera)
- **IAL1** = bez ověření; **IAL2** = ověření silnými doklady, osobně i vzdáleně; **IAL3** = fyzická přítomnost, nejsilnější doklady
- úroveň volí služba **podle analýzy rizik** (finanční ztráta, osobní údaje, pověst)

**Síla identity = nejslabší článek** z: ověření identity, síly verifikátoru, procesu vydání a **obnovy**
- slabá obnova účtu (bezpečnostní otázky, reset přes SMS) => obejde silnou autentizaci => útočníci míří právě sem (SIM swap)

### Ztotožnění identit
- **ztotožnění** = zjištění, že **dvě identity patří stejné osobě** (NIA ↔ účet v InSIS)
- **podle atributů** (jméno, datum narození, adresa…) => riziko jmenovců a nenalezení (změna příjmení, překlep, diakritika)
  - **Příklad:** Jana Nováková chce duplikát diplomu – mezitím se vdala, přestěhovala a má nový OP[[P]]
- **spárování uživatelem** => v jedné relaci se přihlásí **oběma** identitami (jménem a heslem do InSIS + přes NIA) => InSIS uloží **BSI** k účtu => příště stačí NIA (viz Příloha A)
  - prokazuje kontrolu nad oběma => bezpečnější než podle atributů
  - přínosy: obnova hesla bez starého, přihlášení i po odchodu ze školy
- přes sdílený identifikátor => rodné číslo (citlivé), převodník AIFO základních registrů
- rizika: chybné spojení = přístup k cizím datům; propojování napříč službami => **směrové / párové identifikátory**

### Úrovně elektronických identit dle eIDAS
| Úroveň | Míra důvěry | Typicky | Příklady |
|---|---|---|---|
| **nízká** | omezená; **snižuje** riziko zneužití | samoregistrace, 1 faktor (heslo – ale nesnadno uhodnutelné a bezpečně uložené) | běžné účty |
| **značná** | **podstatně snižuje** riziko | identita ověřená proti dokladům, **2 faktory**, převezme jen vlastník | **Bank iD**, Mobilní klíč eGovernmentu, NIA ID + SMS |
| **vysoká** | **zabraňuje** zneužití | ověření osobně s fotkou/biometrií, **hardware odolný proti klonování**, nelze vytvořit duplikát | **eObčanka + čtečka + PIN** |

- posuzuje se: **registrace** (ověření identity), **správa prostředku** (vydání, pozastavení, obnova), **autentizace** (odolnost proti útokům), **organizace** (audity)
- zákon **250/2017 Sb.** => online služby státu musí přijímat prostředky úrovně **značné nebo vysoké** přes **NIA**; **InSIS vyžaduje minimálně značnou**
- **decentralizovaná identita**[[P6]] => doklad v peněžence uživatele, vydavatel se nedozví o použití (eDoklady, EUDI Wallet do konce roku 2026)

### Osnova odpovědi
Identita jako atributy, fyzická (1) × elektronická (mnoho), jméno+datum nejednoznačné → identifikace × autentizace, identifikátor (netajný, významový × BSI) × verifikátor (faktory, co je na serveru), IAAA → registrace ve 3 krocích, validace × verifikace, IAL, nejslabší článek (obnova) → ztotožnění: atributy × spárování (InSIS + NIA) → tabulka nízká/značná/vysoká, 250/2017 Sb.

### Pravděpodobné doplňující otázky
- *Je jméno + příjmení + datum narození jednoznačné?* Ne => BSI.
- *Validace × verifikace?* Údaje jsou pravé × osoba je ta, které patří.
- *Proč směrové identifikátory?* Služby nemohou identity propojit.
- *Jakou úroveň má Bank iD a eObčanka?* Značná / vysoká.
- *Proč je obnova účtu slabé místo?* Obejde silnou autentizaci (SIM swap).

---

## 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Rainbow tables** – předpočítané tabulky hash ↔ heslo (nefungují proti soli).
- **hashcat, John the Ripper** – programy na offline lámání hashů.
- **HIBP** (Have I Been Pwned) – databáze uniklých hesel s dotazem přes k-anonymitu; **zxcvbn** – měřič síly hesla.
- **NCSC / NIST SP 800-63B** – britská / americká pravidla pro hesla.
- **`/etc/shadow`** – hashe hesel v Linuxu; prefix určuje algoritmus (`$6## 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

 sha512crypt, `$y## 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

 yescrypt, `$2b## 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

 bcrypt).
- **LM / NT hash** – staré Windows hashe bez soli.
- **OPAQUE / SRP** – protokoly, kde server nedostane ani nevidí heslo.

**Zkratky:** **AES** Advanced Encryption Standard (symetrická bloková šifra) · **ASIC** Application-Specific Integrated Circuit (jednoúčelový čip, např. na lámání hesel) · **DB** databáze · **FIDO2** standard FIDO = WebAuthn + CTAP2 · **GPU** Graphics Processing Unit (grafický procesor) · **HMAC** Hash-based MAC (MAC z hashovací funkce) · **HSTS** HTTP Strict Transport Security (hlavička: jen HTTPS) · **HTTPS** HTTP Secure (HTTP přes TLS) · **MD5** Message Digest 5 (prolomená hashovací funkce) · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **PBKDF2** Password-Based Key Derivation Function 2 (odvození klíče z hesla) · **PRF** Pseudo-Random Function (pseudonáhodná funkce; odvození klíčů v TLS 1.2) · **SHA** Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3) · **SIM** Subscriber Identity Module (karta mobilního operátora) · **SSH** Secure Shell · **SSID** Service Set Identifier (jméno Wi-Fi sítě) · **TOTP** Time-based One-Time Password (jednorázové heslo podle času) · **URL** Uniform Resource Locator (webová adresa) · **WPA2** Wi-Fi Protected Access 2 (zabezpečení Wi-Fi)

</details>

### Přihlašování heslem – výhody a nevýhody
- **výhody:** jednoduché, levné, bez hardwaru, funguje všude a offline, snadno se mění, nejde fyzicky ukrást
- **nevýhody:**
  - lidé volí **slabá a předvídatelná** hesla a **opakují je** => únik jinde = **credential stuffing**
  - **phishing** => heslo není svázané s webem, zadá se kamkoli
  - **server heslo při přihlášení vidí** a musí ukládat verifikátor => úniky databází
  - zapomínání => **reset hesla** (často nejslabší místo), náklady helpdesku
  - jediný faktor; lze odpozorovat nebo zachytit keyloggerem
- **entropie** náhodného hesla: `H = L · log₂ N`
  - *L* = délka, *N* = počet možných znaků; **Příklad:** 4místný PIN = 4 · log₂ 10 ≈ 13,3 b; diceware slovo ≈ 12,9 b (4 slova ≈ 52 b)[[C1]]

### Jak ukládat hesla
- **nikdy:** v čitelné podobě (v DB vzácně, ale v konfiguracích a skriptech běžně!), **vratně zašifrovaná** (klíč je na stejném serveru), **rychlým hashem** (MD5, SHA-256 => GPU miliardy pokusů/s, rainbow tables)
- **správně = sůl + pomalá (paměťově náročná) funkce:**
  - **sůl** = náhodná hodnota **pro každé heslo**, uložená vedle hashe => stejná hesla => různé hashe => **rainbow tables nefungují**, každý hash se láme zvlášť
  - sůl ale **nezpomalí zkoušení jednoho hesla** => **pomalá funkce** (iterace, ~100 ms–1 s) => útočník zvládne o řády méně pokusů
  - **paměťová náročnost** (Argon2, scrypt) => ztíží paralelní lámání na GPU/ASIC
  - **pepř** = tajný klíč mimo databázi (HMAC před hashováním) => samotný únik DB nestačí
- algoritmy: **Argon2id** (doporučený), scrypt, bcrypt, yescrypt (Linux `$y$`), **PBKDF2** (HMAC-SHA-512 ≥ 210 000 iterací)[[P]]
```
Klíč = PBKDF2(PRF, heslo, sůl, c, dkLen)
```
  - *PRF* = HMAC s hashovací funkcí, *c* = počet iterací, *dkLen* = délka výstupu
  - **Příklad:** WPA2 = PBKDF2(HMAC-SHA1, heslo, **SSID jako sůl**, 4096 iterací)
- ověření => přepočítat s uloženou solí a parametry => porovnat v konstantním čase; staré hashe při přihlášení přehashovat novým algoritmem

### Doporučení pro správce
- **NIST SP 800-63B:** min. 8 znaků (lépe 12–15), povolit **64+ a všechny znaky** (i mezery)
  - **žádná pravidla složení** (vedou k „Heslo1!“) a **žádná pravidelná změna** => jen při podezření na kompromitaci
  - **kontrola proti slovníku** uniklých a častých hesel (HIBP, zxcvbn)
  - povolit vkládání (správce hesel) a zobrazení hesla
- **omezení počtu pokusů** (InSIS: 10 pokusů za 10 min => blok IP na 15 min; fail2ban) – pozor na DoS cizího účtu[[C]]
- **MFA** (hlavně administrátoři a vzdálený přístup), jen HTTPS + HSTS
- kde to jde, heslo **vypnout** (SSH – úkol ze cvičení)

**Vyhláška o kybernetické bezpečnosti**[[P]]
- **MFA se 2 různými typy faktorů** pro uživatele, administrátory i aplikace
- **dočasně bez MFA:** hesla min. **12 znaků** (uživatelé), **17** (administrátoři), **22** (technické účty); změna nejdřív po 30 min, **povinně po 18 měsících**
- => rozpor s NIST/NCSC, které pravidelnou změnu nedoporučují => zmínit obojí

### Doporučení pro uživatele
- **pro každou službu jiné heslo** (nejdůležitější) => prakticky jen se **správcem hesel**
- to, co si musím pamatovat (hlavní heslo, přihlášení do PC) => **dlouhá passphrase** z náhodných slov
- všude **MFA**, hlavně u **e-mailu** (přes něj jde reset všeho ostatního)
- pozor na **phishing** (kontrola URL), nezadávat hesla na cizích počítačích, kontrolovat úniky (HIBP)

### Vektory útoku na hesla pro webovou aplikaci (InSIS)
- projít celou cestu **uživatel => zařízení => síť => server => databáze => obnova**:

| Útok | Jak | Opatření |
|---|---|---|
| **online hádání** | zkoušení hesel ve formuláři; **password spraying** = jedno časté heslo proti mnoha účtům | omezení pokusů, MFA, monitoring |
| **credential stuffing** | dvojice jméno+heslo uniklé jinde | jedinečná hesla, kontrola úniků, MFA |
| **phishing / AiTM** | falešná přihlašovací stránka; proxy ukradne i session cookie po TOTP | osvěta, **FIDO2/passkeys**, správce hesel |
| **malware** | keylogger, infostealer (hesla z prohlížeče, cookies) | aktualizace, antivir |
| **odposlech / MitM** | bez HTTPS, sslstrip, falešná Wi-Fi | HTTPS + HSTS |
| **únik databáze** | SQLi, záloha, insider => **offline lámání** (slovník, pravidla, hrubá síla) | sůl + pomalá funkce |
| **slabý reset** | předvídatelný token, kompromitovaný e-mail, SIM swap | náhodný token, MFA na e-mailu |

### Správce hesel
- **správce hesel** = **šifrovaný trezor** přihlašovacích údajů; klíč se odvodí z **hlavního hesla** pomalou funkcí; generuje a vyplňuje hesla
- **KeePass**[[P]]: trezor šifrovaný AES, klíč z hlavního hesla přes **Argon2** s parametry na ~1 s => offline útok na ukradený soubor je drahý

**Vlastnosti**
- silné šifrování, **zero-knowledge** => poskytovatel trezor neodemkne
- **generátor náhodných hesel**
- **vyplňování vázané na doménu** => na phishingové doméně nevyplní
- šifrovaná synchronizace, záloha, **MFA pro trezor**, automatické zamknutí, mazání schránky

**Jak používat**
- silné, **jedinečné hlavní heslo** (passphrase) + MFA
- pro každý web **náhodné heslo** (20+ znaků)
- **když automaticky nevyplní => zbystřit** (možný phishing)
- zálohovat trezor; zapomenuté hlavní heslo = data ztracena

**Proti čemu pomůže:** opakovanému použití => **credential stuffing**; slabým heslům => **hádání a offline lámání**; **phishingu** (vazba na doménu); částečně keyloggeru (nepíše se)

**Proti čemu NE:** **malware** v zařízení (čte odemčený trezor), prozrazené hlavní heslo, **AiTM** proxy, když uživatel heslo zkopíruje ručně, únos relace => trezor je **jediný bod selhání**

### Osnova odpovědi
Výhody/nevýhody, entropie → ukládání (ne čitelně/šifrovaně/rychlým hashem; sůl + pomalá funkce + pepř, Argon2/PBKDF2) → správci (NIST: délka, žádná pravidla a expirace, slovníky, omezení pokusů, MFA) × vyhláška (12/17/22, 18 měsíců) → uživatelé → tabulka vektorů útoku na InSIS → správce hesel: vlastnosti, používání, proti čemu ano/ne.

### Pravděpodobné doplňující otázky
- *Délky hesel podle vyhlášky?* 12 / 17 / 22 znaků bez MFA.
- *Proč NIST nechce pravidelnou změnu?* Lidé volí Heslo1 => Heslo2.
- *Proč nestačí sůl?* Nezpomalí zkoušení jednoho hesla.
- *Proti čemu správce hesel nepomůže?* Malware, AiTM, únos relace.

---

## 17. Vícefaktorová autentizace

> *Autentizace – faktory, metody vícefaktorové autentizace. Password-less autentizace. TOTP, autentizace veřejným klíčem (SSH, WebAuthn/FIDO2/passkey, autentizace certifikátem). Úrovně záruky systémů elektronické identifikace dle eIDAS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **SS7** – signalizační síť operátorů; její slabiny umožňují odposlech SMS.
- **CTAP2** – protokol mezi prohlížečem/OS a autentizátorem (USB, NFC, Bluetooth).
- **TPM / Secure Enclave / TrustZone** – bezpečný hardware v PC / iPhonu / Androidu, ze kterého nejde vytáhnout klíč.
- **Atestace** – autentizátor při registraci prokáže svůj model (podpisem výrobce).
- **Kerberos PKINIT** – přihlášení čipovou kartou do Windows.
- **FAR / FRR** – míra chybného přijetí / odmítnutí u biometrie.

**Zkratky:** **AAL/AAL1/AAL2/AAL3** Authenticator Assurance Level (úroveň autentizace podle NIST; AAL1–AAL3) · **API** Application Programming Interface (programové rozhraní) · **CA** Certification Authority (certifikační autorita) · **CAPTCHA** Completely Automated Public Turing test to tell Computers and Humans Apart (test „nejsem robot“) · **DB** databáze · **FIDO** Fast IDentity Online (aliance a standardy pro autentizaci bez hesla) · **FIDO2** standard FIDO = WebAuthn + CTAP2 · **HMAC** Hash-based MAC (MAC z hashovací funkce) · **HOTP** HMAC-based One-Time Password (jednorázové heslo podle čítače) · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **NIA** Národní identitní autorita (Národní bod pro identifikaci a autentizaci) · **NIST** National Institute of Standards and Technology (americký standardizační úřad) · **OTP** One-Time Password (jednorázové heslo); One-Time Pad (jednorázová tabulka) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **RP** Relying Party (spoléhající strana, aplikace v SSO) · **SIM** Subscriber Identity Module (karta mobilního operátora) · **SSH** Secure Shell · **TLS** Transport Layer Security · **TOTP** Time-based One-Time Password (jednorázové heslo podle času)

</details>

### Autentizace – faktory
- **autentizační faktory:**
  - **znalost (vím)** = heslo, PIN, gesto
  - **vlastnictví (mám)** = telefon, hardwarový token, čipová karta, soubor se soukromým klíčem => lze zcizit
  - **vlastnost (jsem)** = otisk, obličej, hlas => **nejde změnit a jde okopírovat** => **jen jako druhý faktor** nebo k lokálnímu odemčení klíče[[P]]
- poloha, čas, CAPTCHA => **nejsou faktory**, jen kontext (adaptivní autentizace)
- **MFA** = **alespoň 2 faktory z různých kategorií** => útočník musí kompromitovat nezávislé věci
  - heslo + bezpečnostní otázka = **jeden faktor** (2× znalost)
  - **2SV** (dvoukrokové ověření) = postupně (heslo, pak kód) × **2FA** = dva různé faktory, i najednou (klíč na kartě chráněný PINem)[[P]]

### Metody vícefaktorové autentizace
| Metoda | Jak technicky funguje | Slabiny |
|---|---|---|
| **SMS kód** | server pošle náhodný kód na telefonní číslo | **SIM swap**, odposlech SS7, malware čte SMS, phishing |
| **TOTP** | kód z HMAC sdíleného tajemství a času (níže) | **phishing v reálném čase**, tajemství na serveru |
| **push** | server pošle do aplikace žádost => uživatel schválí => aplikace podepíše odpověď klíčem zařízení | **push bombing** (zahlcení žádostmi) => **number matching** = opsat číslo z obrazovky |
| **čipová karta / certifikát** | podpis výzvy klíčem na kartě, odemčeno PINem | čtečka, správa PKI |
| **FIDO2 / passkey** | podpis výzvy klíčem vázaným na doménu (níže) | ztráta zařízení => záložní klíč |

- **AAL1** = jeden faktor; **AAL2** = dva faktory (heslo + TOTP); **AAL3** = hardwarový kryptografický autentizátor odolný proti phishingu
- **obnova a záložní kódy musí být stejně silné** jako hlavní metoda

### TOTP
**Registrace**
- server vygeneruje náhodné **sdílené tajemství K** (160–320 b) => zobrazí ho jako **QR kód** `otpauth://totp/VSE:xname?secret=BASE32…&period=30&digits=6` => aplikace ho uloží
- **server musí K uložit čitelně** (potřebuje z něj kód spočítat) => **na rozdíl od hesla nejde o hash**[[P]]

**Výpočet kódu**
```
T = floor((aktuální čas − T0) / 30)        kód = Truncate(HMAC-SHA1(K, T)) mod 10⁶
```
- *K* = sdílené tajemství, *T* = číslo 30sekundového okna, *T0* = počátek (obvykle 0 = unixový čas), *Truncate* = vybere 31 bitů z výsledku HMAC, *mod 10⁶* = 6 číslic
- obě strany spočítají kód **nezávisle** => telefon nepotřebuje síť, jen přesné hodiny

**Ověření**
- server spočítá kód pro **T−1, T, T+1** (tolerance posunu hodin) => porovná => **stejný kód nepřijme dvakrát**
- zachycený kód je za 30–60 s k ničemu => brání **credential stuffingu** a přehrání starých kódů
- **slabiny:** **AiTM** proxy kód předá okamžitě; **únik DB** => útočník generuje kódy; tajemství v zálohované aplikaci jde naklonovat
- **HOTP** = totéž s **čítačem** místo času

### Autentizace veřejným klíčem
- **princip výzva–odpověď:** server uloží jen **veřejný klíč** (nic tajného k úniku) => pošle **náhodnou výzvu** => klient ji **podepíše soukromým klíčem** => server ověří => soukromý klíč **nikdy neopustí klienta**

**SSH** (viz otázka 22)
- `ssh-keygen -t ed25519` => veřejný klíč do `~/.ssh/authorized_keys`
- klient podepisuje data včetně **identifikátoru relace** (exchange hash) => podpis nejde přehrát v jiné relaci
- klíč chráněný passphrase, ssh-agent; úkol: **`PasswordAuthentication no`**[[C1]]

**Autentizace certifikátem**
- v TLS (mutual TLS): server pošle **CertificateRequest** => klient pošle certifikát + **CertificateVerify** = podpis průběhu handshaku => server ověří řetězec k CA a namapuje subjekt na účet
- **nepotřebuje registraci klíče na serveru** => stačí certifikát od správné CA[[P]]

**FIDO2 = WebAuthn (API prohlížeče) + CTAP2 (prohlížeč ↔ autentizátor)**
- **registrace:**
  1. web (RP) pošle výzvu + **RP ID** (doména) + údaje o uživateli
  2. autentizátor vytvoří **nový pár klíčů jen pro tuto doménu**
  3. vrátí **veřejný klíč + ID credentialu** (+ atestaci) => server uloží veřejný klíč
- **přihlášení:**
  1. server pošle **náhodnou výzvu**
  2. prohlížeč přidá **skutečný origin** (adresu stránky) – vkládá ho sám, stránka ho nezfalšuje
  3. uživatel potvrdí **přítomnost** (dotyk) a případně se **ověří lokálně** (PIN, otisk)
  4. autentizátor **podepíše výzvu + hash RP ID + origin + čítač**
  5. server ověří podpis uloženým veřejným klíčem a origin
- **proč odolá phishingu:** klíč pro `vse.cz` se na `vse-login.cz` **vůbec nepoužije**; nic znovupoužitelného se neposílá => AiTM nemá co předat
- **přenosné** (YubiKey, USB/NFC) × **platformní** (Windows Hello, Touch ID, TPM)
- **passkey** = FIDO credential, který se najde **bez zadání jména** (discoverable); často **synchronizovaný** (iCloud, Google, Bitwarden) => řeší ztrátu zařízení, ale závisí na zabezpečení cloudového účtu; **device-bound** = klíč nejde z hardwaru vytáhnout

### Password-less autentizace
- **bez hesla** = uživatel nezadává žádné sdílené tajemství => passkeys (nejlepší), Windows Hello, čipová karta, push s number matchingem, magic link v e-mailu (slabší)
- přínosy: nic k vylákání, opakování ani zapomenutí; levnější helpdesk
- problém: **ztráta zařízení a obnova účtu** => záložní postup často vrátí slabé metody

### Úrovně záruky dle eIDAS
- **nízká** = alespoň **1 faktor** (heslo nesnadno uhodnutelné, bezpečně uložené)
- **značná** = **2 faktory z různých kategorií**, dynamická autentizace (OTP, podpis výzvy), odolá **střednímu** potenciálu útoku => **Bank iD, Mobilní klíč, NIA ID + SMS**
- **vysoká** = 2 faktory + prostředek **chráněný proti duplikaci a manipulaci** (hardware), odolá **vysokému** potenciálu útoku => **eObčanka s čipem + PIN**
- ≈ NIST AAL1 / AAL2 / AAL3; **InSIS vyžaduje přes NIA min. značnou** (viz otázka 15, Příloha A)

### Osnova odpovědi
Faktory (vím/mám/jsem, kontext není faktor) → MFA = různé kategorie, 2FA × 2SV → tabulka metod s technikou a slabinami (SMS, push + number matching) → TOTP: registrace (QR, tajemství na serveru čitelně), vzorec, okno ±1, slabiny → veřejný klíč: výzva–odpověď, SSH, certifikát (CertificateVerify), FIDO2 registrace a přihlášení po krocích, proč odolá phishingu, passkeys → bez hesla a obnova → eIDAS nízká/značná/vysoká.

### Pravděpodobné doplňující otázky
- *Proč FIDO2 odolá phishingu a TOTP ne?* Origin vkládá prohlížeč × kód opisuje uživatel.
- *Co je na serveru u TOTP a u FIDO2?* Sdílené tajemství (čitelně) × veřejný klíč.
- *Jakou AAL má heslo + TOTP?* AAL2.
- *Jak zálohovat FIDO klíč na USB tokenu?* Zaregistrovat druhý token.

---

## 18. Autorizace, modely přístupu, ACL

> *Autorizace. Bezpečnostní modely, Bell-LaPadula, Biba. Modely přístupu: DAC, MAC. ACL. Řízení přístupu na základě rolí (RBAC) a atributů (ABAC). Přístupová práva ve vybraném operačním systému.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **TCB** (Trusted Computing Base) – část HW a SW, na které závisí bezpečnost; komunikace jde přes referenční monitor.
- **Clark–Wilson** – integrita v komerčních aplikacích: k datům jen přes ověřený program (změna hesla jen přes `passwd`).
- **Chinese Wall** – střet zájmů: kdo viděl data banky A, nesmí k bance B.
- **XACML; PEP / PDP** – jazyk politik ABAC; bod vynucení / bod rozhodnutí.
- **ReBAC** – řízení podle vztahů („vlastník složky“).
- **Windows MIC / UAC** – úrovně integrity (podobné Bibě) / administrátor běží s omezeným tokenem.
- **Linux capabilities** – rozdělená práva roota (`CAP_NET_RAW` pro `ping`).

**Zkratky:** **ACE** Access Control Entry (položka ACL) · **ACL** Access Control List (seznam řízení přístupu) · **API** Application Programming Interface (programové rozhraní) · **BLP** Bell-LaPadula (bezpečnostní model pro důvěrnost) · **DAC** Discretionary Access Control (volitelné řízení přístupu) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **NTFS** New Technology File System (souborový systém Windows) · **POSIX** Portable Operating System Interface (standard unixových systémů) · **RBAC** Role-Based Access Control (řízení přístupu podle rolí) · **SGID** Set Group ID (spuštění s právy skupiny souboru) · **SSO** Single Sign-On (jednotné přihlášení) · **SUID** Set User ID (spuštění s právy vlastníka souboru) · **UID** User ID (číslo uživatele)

</details>

### Autorizace
- **autorizace** = rozhodnutí, **co smí autentizovaný subjekt dělat** (následuje po autentizaci)
- **subjekt** = aktivní entita (uživatel, proces); **objekt** = pasivní zdroj (soubor, záznam, API); **oprávnění** = operace (číst, zapsat, smazat, udělit)
- **referenční monitor** = komponenta, která zprostředkuje **každý** přístup; musí být odolná proti manipulaci, vždy volaná a malá (ověřitelná)
- **matice přístupu** = řádky subjekty, sloupce objekty, v buňkách práva

| | Zápis Anny na předmět | Známka Anny | Studijní záznam Anny |
|---|---|---|---|
| **studentka Anna** | vytvořit, zrušit | číst | číst |
| **vyučující Petr** | číst | číst, zapsat | – |
| **referentka Eva** | číst, upravit | – | číst, upravit |

- matice celého InSIS by byla **obrovská a řídká**[[P]] => ukládá se:
  - **po sloupcích = ACL** (u objektu: kdo smí co)
  - **po řádcích = capabilities** (u subjektu: k čemu smí – tikety Kerbera, OAuth tokeny)
  - nebo se zmenší **rolemi a pravidly**
- principy: **minimální oprávnění**, need to know, **oddělení povinností** (platbu nevytvoří i neschválí jeden člověk), **výchozí zákaz**
- otázka lektora: *Je klíč od dveří autorizace?* => ano, prokazuje oprávnění bez identifikace; *jízdenka u revizora* totéž

### Bezpečnostní modely – Bell-LaPadula, Biba
- **bezpečnostní model** = formální popis bezpečnostních pravidel => podle něj se navrhuje a audituje systém[[P]]
- úrovně (prověrky osob, klasifikace objektů): **Přísně tajné > Tajné > Důvěrné > (Vyhrazené / Veřejné)**

| | **Bell-LaPadula** | **Biba** |
|---|---|---|
| chrání | **důvěrnost** | **integritu** |
| čtení | **no read up** – jen do své úrovně a níž | **no read down** – nečíst méně důvěryhodná data |
| zápis | **no write down** – jen na svou úroveň a výš | **no write up** – nepsat do důvěryhodnějších dat |
| pomůcka | **čti dolů, piš nahoru** | **čti nahoru, piš dolů** |
| proč | trojský kůň s vysokou prověrkou nevynese tajné dolů | nedůvěryhodný subjekt nepoškodí důvěryhodná data |

- **BLP slabiny:** ignoruje integritu (zápis nahoru = „slepé“ přepsání tajných dat); varianta **strong star** = číst i psát jen na své úrovni
- **Biba – příklad z přednášky:** velitel čety nesmí vydat povel pro rotu (write up) a neřídí se povely zdola (read down)[[P]]

### Modely přístupu: DAC, MAC
- **DAC** (volitelné řízení) = o přístupu rozhoduje **vlastník** objektu a práva může předávat
  - Unix práva, NTFS, sdílení na OneDrive
  - pružné, jednoduché × **trojský kůň** běží s právy uživatele a data zkopíruje jinam; vlastníci sdílejí příliš široce
- **MAC** (povinné řízení) = rozhoduje **celosystémová politika** nastavená správcem podle **štítků** subjektů a objektů => **uživatel ji nezmění**
  - BLP, **SELinux** (každý proces a soubor má kontext; `httpd_t` smí číst jen `httpd_sys_content_t`), AppArmor
  - silné, omezí i kompromitovaný proces (i roota) × složité a rigidní

| | MAC | DAC |
|---|---|---|
| kdo řídí | administrátor + OS | administrátor + uživatelé |
| pružnost / správa | nízká / náročná | vysoká / snazší |
| bezpečnost | vysoká | nižší |
| příklad | **InSIS z pohledu studenta** | Unix bez SELinuxu, Office 365 |

- obvykle se **kombinují** => Linux nejdřív kontroluje DAC, pak SELinux

### ACL
- **ACL** = seznam u objektu; položky **ACE** = *subjekt (uživatel/skupina) => povolená / zakázaná práva*
- může realizovat DAC i MAC; ve Windows u souborů i registru, s **dědičností**
- Linux POSIX ACL: `setfacl -m u:alice:rw soubor`, `getfacl`; **default ACL** => práva i pro soubory, které ještě neexistují
- výhody: snadno zjistím, kdo má přístup **k objektu**; snadná revokace
- nevýhody: těžko zjistím, k čemu má přístup **uživatel X** (projít všechny objekty); pořadí vyhodnocení (Windows: deny před allow; síťové ACL: první shoda)

### RBAC a ABAC
- **RBAC** = práva se přidělují **rolím** (student, vyučující, referentka), uživatelé se přiřadí do rolí
  - role => oprávnění => operace (vazby M:N); hierarchie rolí; omezení pro oddělení povinností
  - **Příklad WordPress:** administrator, editor, author, contributor, subscriber; operace `publish_posts`, `edit_posts`… + **vlastnictví** (autor upravuje jen své)[[P]]
  - výhody: škáluje, odpovídá organizaci, nástup/odchod = změna role, snadný audit
  - nevýhody: **exploze rolí**; **nezná kontext** (čas, místo, konkrétní záznam)
- **ABAC** = rozhoduje **politika nad atributy**:
  - **subjektu** (role, oddělení), **objektu** (vlastník, klasifikace, stav), **operace**, **prostředí** (čas, IP, zařízení, použitá MFA)
  - **Příklad:** Dan smí upravovat článek, **dokud není publikován**; editace jen přes **2FA**, jinak jen čtení; jen ze školní IP[[P]]
  - rozhodnutí v samostatné části (**PDP**), vynutí ho **PEP**; atributy často z IdP (SSO)
  - výhody: jemné, dynamické => **zero trust**; nevýhody: složitý návrh a audit

### Přístupová práva v Linuxu
- soubor má **vlastníka, skupinu** a práva **u / g / o**: **r** (4), **w** (2), **x** (1)
  - `-rwxr-x--- david students file.sh` = `chmod 750`
  - `umask 022` => nové soubory 644, adresáře 755
- **adresář:** r = výpis jmen, w = vytvářet/mazat/přejmenovat (**i cizí soubory!**), x = vstoupit, otevřít soubor
  - **mazání se řídí právy k adresáři, ne k souboru**
- **speciální bity:**
  - **SUID** = program běží s právy **vlastníka** => `passwd` běží jako root a zapíše do `/etc/shadow`
  - **SGID** = u adresáře nové soubory dědí skupinu (`/var/mail`)
  - **sticky bit** = cizí soubory nelze smazat => `/tmp` = `drwxrwxrwt`
- **real UID** = kdo proces spustil × **effective UID** = s jakými právy přistupuje (u `passwd`: real = uživatel, effective = root)[[C]]
- **SELinux / AppArmor** => MAC, omezí i roota
- **Příklad:** `/var/heslo` čitelný jen jedním uživatelem, který ho nesmí zpřístupnit dál => vlastník root, skupina uživatele, práva `040`[[P]]

### Osnova odpovědi
Autorizace, subjekt/objekt/oprávnění, referenční monitor → matice InSIS, ACL × capabilities → BLP × Biba (tabulka, pomůcka) → DAC × MAC (trojský kůň, SELinux, InSIS = MAC) → ACL (výhody/nevýhody) → RBAC (WordPress, exploze rolí) → ABAC (atributy, kontext, PDP) → Linux: rwx, adresáře, SUID/SGID/sticky, real × effective UID, root a capabilities.

### Pravděpodobné doplňující otázky
- *Je InSIS DAC, nebo MAC?* Z pohledu studenta MAC.
- *Jak `passwd` zapíše do `/etc/shadow`?* SUID root.
- *Co znamená `t` u `/tmp`?* Sticky bit.
- *BLP × Biba?* Důvěrnost × integrita.

---

## 19. LDAP, centralizovaná autentizace

> *LDAP – adresářová služby X.500, struktura, schéma, operace. Centralizovaná autentizace – přínosy, nevýhody proti SSO.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **DAP / DSP** – původní protokoly X.500 pro přístup k adresáři / mezi servery (zásobník OSI).
- **ASN.1 / BER** – kódování zpráv LDAP.
- **OpenLDAP (slapd), Active Directory, FreeIPA** – implementace adresáře.
- **PAM / NSS / sssd** – přihlášení do Linuxu proti LDAPu.
- **RADIUS / TACACS+** – centrální autentizace pro Wi-Fi a VPN / síťová zařízení.
- **eduPerson** – schéma akademických federací (eduPersonAffiliation: student/faculty/staff).
- **LAM, phpLDAPadmin, Apache Directory Studio** – nástroje pro správu adresáře.

**Zkratky:** **AD** Active Directory (adresářová služba Microsoftu); u AEAD Associated Data · **API** Application Programming Interface (programové rozhraní) · **DIT** Directory Information Tree (strom adresáře LDAP) · **DN** Distinguished Name (jednoznačné jméno v X.500/LDAP) · **DNS** Domain Name System (překlad doménových jmen) · **GSSAPI** Generic Security Services API (obecné rozhraní pro Kerberos) · **LDAPS** LDAP přes TLS · **LDIF** LDAP Data Interchange Format (textový formát záznamů LDAP) · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **OID** Object Identifier (číselný identifikátor objektu, např. 2.5.4.3) · **OU** Organizational Unit (organizační jednotka v LDAP) · **RBAC** Role-Based Access Control (řízení přístupu podle rolí) · **RDN** Relative Distinguished Name (poslední část DN) · **SASL** Simple Authentication and Security Layer (rozšiřitelná autentizace, např. v LDAP) · **SSO** Single Sign-On (jednotné přihlášení) · **TCP** Transmission Control Protocol · **TLS** Transport Layer Security · **URL** Uniform Resource Locator (webová adresa)

</details>

### Adresářová služba X.500
- **adresářová služba** = databáze optimalizovaná pro **čtení a vyhledávání** (mnoho čtení, málo zápisů) s údaji o uživatelích, skupinách, počítačích, tiskárnách => „telefonní seznam“ organizace a centrální úložiště identit
- **X.500** = standardy pro globální hierarchický adresář: datový model (strom, DN, třídy objektů) + těžkopádný protokol DAP
  - vychází z něj **X.509** => proto mají certifikáty jména jako `CN=…, O=…, C=CZ`
- **LDAP** = zjednodušený přístup k adresáři **nad TCP/IP**, aktuálně **LDAPv3**
  - port **389** (bez šifrování nebo se **StartTLS**), **636** = **LDAPS** (přes TLS)[[C]]
  - implementace: OpenLDAP, **Active Directory** (LDAP + Kerberos + DNS)

### Struktura
- **DIT** (Directory Information Tree) = hierarchický strom záznamů
  - kořen => země (`c=cz`) / doména (`dc=vse,dc=cz`) => organizace => **ou** (organizační jednotky) => osoby, skupiny, tiskárny
- **záznam** (entry) = uzel stromu = sada **atributů** (jméno: jedna nebo více hodnot)
- **DN** (Distinguished Name) = jedinečná cesta od záznamu ke kořeni: `uid=novj00,ou=people,dc=vse,dc=cz`
- **RDN** (Relative DN) = komponenta nejvíce vlevo (`uid=novj00`), jedinečná mezi sourozenci
- běžné atributy: `dc`, `o`, `ou`, `c`, `cn` (celé jméno), `sn` (příjmení), `uid`, `mail`, `member`, `objectClass`, `userPassword`
- výměna dat ve formátu **LDIF**:
```
dn: uid=novj00,ou=people,dc=vse,dc=cz
objectClass: inetOrgPerson
objectClass: posixAccount
uid: novj00
cn: Jan Novák
sn: Novák
mail: jan.novak@vse.cz
uidNumber: 10001
homeDirectory: /home/novj00
```

### Schéma
- **schéma** = jaké **třídy objektů** a **typy atributů** existují a jaká mají pravidla (obdoba schématu databáze)
- **typ atributu** = jméno, **OID** (např. 2.5.4.3 = cn), syntaxe (řetězec, číslo, DN), pravidla porovnávání (bez ohledu na velikost písmen), jedno- / vícehodnotový
- **třída objektů** = atributy **MUST** (povinné) a **MAY** (volitelné)
  - **strukturální** = základní druh záznamu (`person`, `organizationalUnit`)
  - **pomocná** (auxiliary) = přidá atributy (`posixAccount` pro přihlášení do Unixu)
  - **abstraktní** = `top`
  - dědičnost: `top => person => organizationalPerson => inetOrgPerson`
- server **odmítne záznam, který schéma porušuje**

### Operace
- **Bind** = přihlášení k adresáři:
  - **anonymní**
  - **simple** = DN + heslo => **bez TLS jde heslo čitelně!**
  - **SASL** = Kerberos (GSSAPI), klientský certifikát (EXTERNAL)
- **Search** = parametry:
  - **base DN** = kde začít
  - **scope** = `base` (jen záznam), `one` (jedna úroveň), `sub` (celý podstrom)
  - **filtr** v prefixové notaci: `(&(objectClass=person)(|(uid=novj00)(mail=jan*)))` => `&` a, `|` nebo, `!` ne, `*` zástupný znak
  - které atributy vrátit
- **Compare** = má záznam atribut s hodnotou? (bez čtení hodnoty)
- **Add, Delete, Modify** (přidat / odebrat / nahradit hodnoty), **ModifyDN** (přejmenovat / přesunout)
- **Extended:** **StartTLS**, Password Modify, WhoAmI; **Unbind** = konec
- **Příklad:** `ldapsearch -x -H ldaps://ldap.vse.cz -b "dc=vse,dc=cz" "(uid=novj00)" cn mail`
- bezpečnost: přístupová pravidla v adresáři (`userPassword` jen pro autentizaci); **LDAP injection** = neescapovaný vstup ve filtru (`*)(uid=*`); anonymní bind prozradí seznam uživatelů

### Centralizovaná autentizace
- **centralizovaná autentizace** = **jedno úložiště identit** (LDAP/AD, RADIUS, Kerberos) => mnoho aplikací ověřuje proti němu => **všude stejné jméno a heslo**

**Jak aplikace ověří heslo proti LDAPu – 3 varianty**[[C]]
1. **bind servisním účtem** (bindDN + heslo aplikace) => **vyhledat** DN uživatele podle `uid` => **bind jako to DN se zadaným heslem** => úspěch = přihlášen
2. **anonymní bind** => vyhledat => bind uživatelem (adresář musí anonymně prozrazovat DN)
3. **přímý bind** s DN složeným z jména (`uid=<jméno>,ou=People,dc=vse,dc=cz`) => jen když jsou všichni ve stejné OU
- => volitelně načíst skupiny pro autorizaci

**Apache mod_authnz_ldap ze cvičení**[[C]]
```
AuthType Basic
AuthBasicProvider ldap
AuthLDAPURL ldaps://ldap3.vse.cz/ou=People,dc=vse,dc=cz?uid?base
Require ldap-group cn=ucitele,ou=teams,dc=vse,dc=cz
```
- URL = protokol, server, base DN, atribut se jménem, scope; místo skupiny i `Require valid-user` nebo `Require ldap-filter (employeeType=staff)`
- Linux přes LDAP: PAM + sssd; Wi-Fi a VPN přes **RADIUS** (eduroam)

**Přínosy**
- **jeden účet a heslo** => méně hesel, méně jejich opakování
- **centrální správa** => zakládání, změny a hlavně **zablokování** na jednom místě (odchod zaměstnance)
- centrální politika hesel, konzistentní data, skupiny pro RBAC, **centrální audit**

**Nevýhody proti SSO**
- **každá aplikace vidí heslo** (uživatel ho zadá do aplikace, ta ho pošle LDAPu) => **útok na jednu aplikaci = údaje pro všechny**; uživatelé zvyklí dávat heslo všude => phishing
- **přihlášení do každé aplikace zvlášť** => žádné „jednou“
- **MFA se přidává těžko** => LDAP bind zná jen heslo; SSO vynutí MFA na jednom místě u IdP
- aplikace musí na adresář vidět po síti => **nepoužitelné pro cloud a API**, mezi organizacemi ani pro veřejnost (e-shopy)
- útok hádáním na jednu aplikaci může zablokovat účet všude
- společné obema: centrální bod selhání (=> replikace) a cíl útočníků
- **LDAP autentizace ≠ SSO**; SSO ale za IdP často LDAP **používá** => doplňují se (viz otázka 3)

### Osnova odpovědi
Adresářová služba → X.500 (vztah k X.509) → LDAP (v3, 389/636, StartTLS, AD) → struktura (DIT, záznam, DN/RDN, LDIF) → schéma (atribut s OID, třídy MUST/MAY, strukturální/pomocné) → operace (bind 3 typy, search base/scope/filtr, modify…) → bezpečnost (simple bind bez TLS, injection) → 3 způsoby ověření hesla, Apache → přínosy × nevýhody proti SSO.

### Pravděpodobné doplňující otázky
- *Tři způsoby ověření hesla proti LDAPu?* Servisní bind + hledání + bind; anonymní + hledání + bind; přímý bind.
- *Proč ne simple bind bez TLS?* Heslo jde čitelně.
- *Čím je LDAP horší než SSO?* Heslo vidí každá aplikace, MFA obtížně, nejde pro cloud.
- *DN × RDN?* Celá cesta × komponenta vlevo.
- *Jak pustit do adresáře Apache jen učitele?* `Require ldap-group …`.

---

## 20. Firewally, zero trust network

> *Firewally dle funkcí – bezstavové, stavové, aplikační, firewally nové generace. Firewally dle umístění – rozdělení, výhody a nevýhody. Zero trust network.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **netfilter, iptables, nftables, ufw, firewalld** – firewall v Linuxu; hooky prerouting, input, forward, output, postrouting.
- **UTM** – „vše v jednom“ bezpečnostní zařízení pro menší firmy.
- **SASE / SSE / FWaaS** – bezpečnostní funkce (firewall, ZTNA) jako cloudová služba.
- **BeyondCorp** – zero trust model Googlu; **Jericho Forum** – skupina, která začala mluvit o „de-perimetrizaci“.
- **MDM / EDR** – správa zařízení / detekce na koncových stanicích (zdroje stavu zařízení pro zero trust).
- **mTLS, service mesh** – vzájemně ověřené šifrování i uvnitř sítě.
- **nerd.cesnet.cz, AbuseIPDB** – databáze reputace IP, kam VŠE hlásí útoky.

**Zkratky:** **ABAC** Attribute-Based Access Control (řízení přístupu podle atributů) · **ACK** Acknowledgement (příznak potvrzení v TCP) · **AD** Active Directory (adresářová služba Microsoftu); u AEAD Associated Data · **CA** Certification Authority (certifikační autorita) · **DMZ** Demilitarized Zone (demilitarizovaná zóna pro veřejné servery) · **DNS** Domain Name System (překlad doménových jmen) · **DPI** Deep Packet Inspection (hloubková inspekce paketů) · **FIN** Finish (příznak ukončení spojení v TCP) · **FTP** File Transfer Protocol (přenos souborů) · **HTTP** Hypertext Transfer Protocol · **HTTPS** HTTP Secure (HTTP přes TLS) · **ICMP** Internet Control Message Protocol (řídicí zprávy IP, ping) · **IPS** Intrusion Prevention System (systém prevence průniku) · **L3** vrstva 3 (síťová) modelu OSI; L4 transportní, L7 aplikační · **L4** vrstva 4 (transportní) modelu OSI · **L7** vrstva 7 (aplikační) modelu OSI · **LAN** Local Area Network (lokální síť) · **LDAP** Lightweight Directory Access Protocol · **M365** Microsoft 365 · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **NGFW** Next-Generation Firewall (firewall nové generace) · **NIST** National Institute of Standards and Technology (americký standardizační úřad) · **NTP** Network Time Protocol (synchronizace času) · **PDP** Policy Decision Point (bod rozhodnutí o přístupu) · **PEP** Policy Enforcement Point (bod vynucení přístupu) · **RST** Reset (příznak ukončení spojení resetem v TCP) · **SIP** Session Initiation Protocol (signalizace IP telefonie) · **SMTP** Simple Mail Transfer Protocol (přenos pošty) · **SP** Service Provider (poskytovatel služby v SAML); NIST SP = Special Publication · **SSH** Secure Shell · **SYN** Synchronize (příznak navázání spojení v TCP) · **TCP** Transmission Control Protocol · **TLS** Transport Layer Security · **UDP** User Datagram Protocol · **URL** Uniform Resource Locator (webová adresa) · **VPN** Virtual Private Network (virtuální privátní síť) · **WAF** Web Application Firewall (firewall pro webové aplikace) · **XSS** Cross-Site Scripting (vložení skriptu do cizí stránky)

</details>

### Firewall
- **firewall** = blokuje nebo povoluje navazovanou komunikaci podle pravidel a politik => chrání zařízení za sebou[[P]]
- reakce: **drop** (potichu zahodit), **reject** (odmítnout s ICMP), **TCP RST**; dobrá praxe = **výchozí zákaz**, filtrovat i odchozí provoz

### Firewally dle funkcí
**Bezstavový paketový filtr** (L3/L4)
- každý paket **zvlášť** podle hlavičky: IP adresy, protokol, porty, TCP příznaky (SYN/ACK/RST), rozhraní
- **Příklad z přednášky (síť kamer, Cisco):**[[P]]
```
ip access-list extended kamery
 permit tcp any any established
 permit ip 146.102.42.32 0.0.0.15 any
 permit udp host 146.102.41.10 eq 123 any
```
  - `established` = pakety s ACK/RST („odpovědi“); druhý řádek = správci kamer; třetí = NTP server
- **problém DNS:** odpovědi je nutné pustit pravidlem `permit udp any eq 53 any` => projde **i nevyžádaný paket**, kterému útočník nastaví zdrojový port 53
- rychlý, levný, v hardwaru (routery, switche) × **nemá kontext** => zpětný provoz se povoluje široce, nezvládá dynamické protokoly

**Stavový firewall** (+ sledování spojení)
- udržuje **tabulku spojení** => pravidlo určí, kdo smí spojení **navázat** (NEW); pakety patřící ke spojení (**ESTABLISHED/RELATED**) projdou automaticky zpět
- **Příklad DNS:**[[P]]
  - klient => 8.8.8.8, zdrojový port 42288, cíl 53 => **NEW**, povoleno => záznam do tabulky
  - odpověď 8.8.8.8:53 => 42288 => **ESTABLISHED** => projde
  - nevyžádaný paket z 192.0.2.10 se zdrojovým portem 53 => **NEW** => **drop**
- záznam zmizí po TCP FIN nebo po čase (UDP); potřebuje paměť => tabulku lze zahltit (SYN flood)
- **nerozumí obsahu** => povolí cokoli na portu 443

**Aplikační firewall / aplikační brána** (L7)
- **rozumí protokolu** (HTTP, SMTP, FTP, SIP), často jako **proxy** => filtruje URL, metody, příkazy, soubory
- **FTP aktivní režim:** klient v řídicím kanálu (port 21) pošle `PORT 4243` => server se připojí ze svého portu 20 na port 4243 klienta => firewall musí **číst řídicí kanál** a spojení dočasně povolit[[P]]
- **WAF** = pro webové aplikace (SQLi, XSS; ModSecurity)
- **nerozumí šifrované komunikaci** => bez TLS inspekce nevidí dovnitř; pomalejší

**NGFW (firewall nové generace)**
- = stavový firewall + **hloubková inspekce** (DPI) + v jednom zařízení:
  - **rozpoznání aplikací** bez ohledu na port (Teams, BitTorrent i na 443)
  - **pravidla podle uživatelů** (napojení na AD/LDAP) místo IP
  - **IPS**, antivirus, sandbox, filtrování URL, **reputace IP a domén**
  - **TLS inspekce** => před servery má soukromé klíče serverů, před klienty firemní CA na klientech
- drahé, pomalejší se vším zapnutým, jediný bod selhání, otázky soukromí

### Firewally dle umístění
- **rozdělení podle přednášky:** na **hranici sítě**, **mezi subnety** (segmentace), **v OS** (hostitelský), **v aplikaci** (Apache povolí přístup jen ze školních IP; WAF před aplikací nebo v ní)[[P]]

| Umístění | Výhody | Nevýhody |
|---|---|---|
| **perimetr** (hranice sítě, DMZ) | centrální správa a log, chrání i zařízení bez vlastního firewallu (tiskárny, IoT), výkon | **nechrání proti útočníkovi uvnitř** (laterální pohyb), perimetr mizí (notebooky, cloud), úzké hrdlo |
| **interní / segmentace** | omezí šíření útoku, kompromitace jednoho prvku ≠ celé sítě | víc pravidel a správy |
| **hostitelský** (v OS) | chrání **kdekoli** (kavárna), i proti sousedům v LAN, **zná proces** (naslouchat smí jen sshd) | decentralizovaná správa, malware s právy admina ho vypne, nekonzistence |
| **v aplikaci / WAF** | rozumí aplikaci | jen pro tu aplikaci |

- **DMZ** = samostatný segment pro veřejné servery (web, pošta) => firewall se 3 rozhraními nebo 2 firewally
- **segmentace VŠE:** ~120 subnetů, ~30–40 segmentů; uživatelé podle oprávnění (zaměstnanci, učebny, eduroam, koleje), servery podle služeb, **IoT zvlášť** (kamery, IP telefony, kotelny)[[P]]
- **problém perimetru:** je M365 tenant součást sítě? studenti cizích škol na eduroamu? zařízení na kolejích? => nelze definovat důvěryhodné „uvnitř“ => zero trust

### Zero trust network
- tradiční model **„hrad s příkopem“** = uvnitř důvěryhodné, venku ne => útočník za perimetrem (phishing, ukradená VPN) se pohybuje **laterálně** bez omezení
- **zero trust** = **„nikdy nedůvěřuj, vždy ověřuj“** => žádná důvěra jen kvůli umístění v síti; každý požadavek se ověří, autorizuje a šifruje
- podle přednášky „módní pojem s mnoha výklady“; myšlenka **de-perimetrizace** (Jericho Forum), pojem Forrester, rozšíření od cca 2016[[P]]

**Principy (NIST SP 800-207)**
1. všechna data a služby jsou **zdroje**
2. **veškerá komunikace zabezpečená bez ohledu na síť** (šifruje se i interní provoz)
3. přístup **pro každou relaci zvlášť** a s **minimálním oprávněním**
4. rozhoduje **dynamická politika**: identita, **stav zařízení** (spravované, aktualizované, běží EDR, šifrovaný disk), místo, čas, riziko
5. průběžné **sledování stavu** všech aktiv
6. autentizace a autorizace **před každým přístupem**, silné MFA, průběžné přehodnocení
7. sbírat informace (logy) a zlepšovat
- + **předpokládej narušení** (assume breach), **mikrosegmentace**

**Architektura**
- **PDP** (Policy Decision Point = Policy Engine + Policy Administrator) => rozhodne
- **PEP** (Policy Enforcement Point) = brána / proxy před každým zdrojem => vynutí
- vstupy PDP: žádost, databáze subjektů (role, minulé chování), databáze zařízení, politika zdroje, **threat intelligence** (IP láme SSH hesla, je to veřejná VPN)
- technologie: **ZTNA** místo VPN (přístup ke konkrétní aplikaci, ne k celé síti), MFA, podmíněný přístup, mikrosegmentace, ABAC (viz otázka 18)

### Osnova odpovědi
Definice, drop/reject, výchozí zákaz → bezstavový (hlavičky, Cisco kamery, problém DNS) → stavový (tabulka, NEW/ESTABLISHED, DNS příklad) → aplikační (FTP PORT, WAF, šifrování) → NGFW (aplikace, uživatelé, IPS, TLS inspekce; VŠE) → tabulka podle umístění, DMZ, segmentace VŠE, problém perimetru → zero trust: proč, 7 principů, PDP/PEP, ZTNA × VPN.

### Pravděpodobné doplňující otázky
- *Proč bezstavový filtr neochrání DNS klienta?* Musí povolit vše se zdrojovým portem 53.
- *Jak stavový firewall pozná odpověď?* Tabulka spojení, ESTABLISHED.
- *Proč musí firewall rozumět FTP?* Datové spojení se domlouvá příkazem PORT.
- *Jak NGFW kontroluje HTTPS?* MitM s firemní CA / klíči serverů.

---

## 21. TLS

> *TLS – historie, použití, handshake protokol, autentizace serveru, autentizace klienta. Rozšíření SNI, STARTTLS. Testování nastavení TLS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **DTLS / QUIC** – TLS nad UDP / transport pro HTTP/3 s vestavěným TLS 1.3.
- **ALPN** – vyjednání aplikačního protokolu v handshaku (h2, http/1.1).
- **HKDF** – odvození klíčů ze sdíleného tajemství (v TLS 1.2 PRF).
- **ECH** (Encrypted Client Hello) – šifrované ClientHello včetně SNI, klíč zveřejněný v DNS.
- **MTA-STS / DANE / TLS-RPT** – vynucení TLS pro poštu přes HTTPS politiku / DNSSEC / hlášení chyb.
- **Útoky:** POODLE (SSL 3.0), BEAST (CBC IV), Heartbleed (chyba OpenSSL, únik paměti), FREAK/Logjam (downgrade na exportní šifry), ROBOT (RSA padding).

**Zkratky:** **AEAD** Authenticated Encryption with Associated Data (šifrování s ověřením integrity) · **AES** Advanced Encryption Standard (symetrická bloková šifra) · **API** Application Programming Interface (programové rozhraní) · **CA** Certification Authority (certifikační autorita) · **CBC** Cipher Block Chaining (režim blokové šifry se zřetězením) · **CT** Certificate Transparency (veřejné logy vydaných certifikátů) · **DH** Diffie–Hellman (výměna klíčů) · **DHE** Diffie–Hellman Ephemeral (DH s jednorázovými klíči) · **DN** Distinguished Name (jednoznačné jméno v X.500/LDAP) · **DNS** Domain Name System (překlad doménových jmen) · **EAP** Extensible Authentication Protocol (autentizace ve Wi-Fi a VPN) · **EC** Elliptic Curve (eliptická křivka) · **ECDHE** ECDH Ephemeral (ECDH s jednorázovými klíči) · **ECH** Encrypted Client Hello (šifrované ClientHello v TLS) · **EKU** Extended Key Usage (rozšířené užití klíče v certifikátu) · **HMAC** Hash-based MAC (MAC z hashovací funkce) · **HSTS** HTTP Strict Transport Security (hlavička: jen HTTPS) · **IMAP** Internet Message Access Protocol (přístup k poště) · **IMAPS** IMAP přes TLS · **ISP** Internet Service Provider (poskytovatel internetu) · **IV** Initialization Vector (inicializační vektor) · **LDAP** Lightweight Directory Access Protocol · **LDAPS** LDAP přes TLS · **NGFW** Next-Generation Firewall (firewall nové generace) · **OCSP** Online Certificate Status Protocol (online dotaz na revokaci certifikátu) · **PEAP** Protected EAP (EAP uvnitř TLS tunelu) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **POODLE** Padding Oracle On Downgraded Legacy Encryption (útok na SSL 3.0) · **POP3** Post Office Protocol 3 (stahování pošty) · **PSK** Pre-Shared Key (předem sdílený klíč) · **RC4** Rivest Cipher 4 (prolomená proudová šifra) · **RDP** Remote Desktop Protocol (vzdálená plocha) · **RSA** Rivest–Shamir–Adleman (asymetrický algoritmus) · **RTT** Round-Trip Time (doba cesty tam a zpět) · **SAN** Subject Alternative Name (jména v certifikátu) · **SCT** Signed Certificate Timestamp (potvrzení zápisu do CT logu) · **SHA** Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3) · **SMTP** Simple Mail Transfer Protocol (přenos pošty) · **SMTPS** SMTP přes TLS · **SNI** Server Name Indication (jméno serveru v ClientHello) · **SSL** Secure Sockets Layer (předchůdce TLS) · **TCP** Transmission Control Protocol · **VPN** Virtual Private Network (virtuální privátní síť) · **X25519** výměna klíčů ECDH na křivce Curve25519

</details>

### Historie
| Verze | Stav |
|---|---|
| SSL 2.0 (1994/95) | prolomené, zakázané |
| SSL 3.0 (1995/96) | prolomené (**POODLE**), zakázané |
| TLS 1.0 / 1.1 | **zastaralé** (od 2021) |
| **TLS 1.2** (2008) | bezpečné **při správném nastavení** (ECDHE + AEAD) |
| **TLS 1.3** (2018) | přepracované: **1-RTT** handshake, **jen (EC)DHE => povinná dopředná bezpečnost**, **jen AEAD**, odstraněn RSA přenos klíče, CBC, RC4, SHA-1, komprese; **certifikát se posílá šifrovaně** |

- na VŠE žádný server nepodporuje QUIC, www a InSIS ani HTTP/2[[P]]

### Použití
- **TLS** = zabezpečený kanál nad TCP => **důvěrnost** (symetrická šifra), **integrita** (AEAD), **autentizace serveru** (certifikát), volitelně **klienta**
- HTTP => **HTTPS** (443), IMAP => **IMAPS** (993), LDAP => **LDAPS** (636), SMTP (465 / STARTTLS 587, 25), DNS over TLS (853), **eduroam** (EAP-TLS/PEAP), databáze, RDP, VPN (OpenVPN)
- vrstva mezi TCP a aplikací: **Handshake protocol** (domluva) + **Record protocol** (šifrování dat) + Alert

### Handshake protokol
**Cíle**[[P]]: domluvit parametry, ověřit server (+ klienta), dohodnout **sdílené tajemství**, **odhalit změnu zpráv třetí stranou**, umožnit obnovení spojení

**TLS 1.3 krok za krokem (nakreslit)**
```
Klient                                         Server
 |--- TCP SYN / SYN-ACK / ACK ------------------|
 |--- ClientHello (verze, šifry, skupiny,  ---->|
 |     key_share, random, SNI, ALPN)            |
 |<-- ServerHello (šifra, key_share, random) ---|
 |<-- {EncryptedExtensions, Certificate, -------|
 |     CertificateVerify, Finished}             |
 |--- {Finished} + HTTP GET ------------------->|
 |<-- HTTP odpověď, NewSessionTicket -----------|
```
1. **ClientHello** – podporované verze, **šifrovací sady** (`TLS_AES_128_GCM_SHA256`), skupiny (X25519, P-256, X25519MLKEM768), algoritmy podpisu, náhodná hodnota, **key_share** = efemérní veřejný DH klíč (klient skupinu **spekulativně** zvolí předem => ušetří 1 RTT), **SNI**, ALPN
2. **ServerHello** – zvolená šifra, **key_share** serveru => **obě strany spočítají (EC)DHE tajemství** => **HKDF** odvodí klíče pro handshake => **vše další je šifrované**
3. **EncryptedExtensions** (ALPN…), případně **CertificateRequest** (autentizace klienta)
4. **Certificate** = řetězec certifikátů serveru
5. **CertificateVerify** = **podpis hashe celého dosavadního průběhu** soukromým klíčem serveru => prokáže držení klíče z certifikátu a **sváže DH výměnu s certifikátem** => brání MitM
6. **Finished** = HMAC nad celým průběhem => odhalí jakoukoli změnu (downgrade)
7. klient ověří certifikát (viz otázka 13), CertificateVerify a Finished => pošle svůj **Finished** (+ případně certifikát klienta)
8. aplikační data šifrovaná klíči odvozenými z tajemství
- **odvození klíčů:** sdílené tajemství + hash zpráv => master secret => klíče a IV zvlášť pro směr klient→server a server→klient
- **obnovení relace:** **session ticket** (PSK) => zkrácený handshake; **0-RTT** = data už v prvním letu => **lze přehrát** => jen pro idempotentní požadavky

**TLS 1.2 pro srovnání (2-RTT)**
- ClientHello => ServerHello, **Certificate** (čitelně), ServerKeyExchange (podepsané ECDHE parametry) => ClientKeyExchange => ChangeCipherSpec, Finished (obě strany)
- s RSA přenosem klíče klient zašifruje tajemství veřejným klíčem serveru => **bez dopředné bezpečnosti**
- název sady: `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` = výměna ECDHE, autentizace RSA, šifra AES-128-GCM, hash SHA-256

### Autentizace serveru
- server pošle **certifikát X.509** (+ mezilehlé) pro svou doménu
- klient ověří: řetězec k důvěryhodnému kořeni, podpisy, platnost, **shodu jména se SAN**, EKU serverAuth, SCT z CT, (revokaci)
- držení soukromého klíče prokáže: TLS 1.3 **CertificateVerify**; TLS 1.2 podpis v ServerKeyExchange (nebo nepřímo rozšifrováním tajemství u RSA výměny)
- odkliknuté varování nebo `curl -k` => **MitM možný**; HSTS odkliknutí zakáže

### Autentizace klienta
- server pošle **CertificateRequest** (se seznamem přijatelných CA) => klient pošle **Certificate** + **CertificateVerify** (podpis průběhu svým klíčem) => server ověří certifikát a namapuje identitu (DN, e-mail) na účet => **mTLS**
- použití: přihlášení osobním certifikátem na **4bis.vse.cz:8443**, VPN, čipové karty, API mezi službami (zero trust), IoT
- výhody: silná, bez hesla, odolná proti phishingu × nevýhody: správa PKI, špatné rozhraní prohlížečů, v TLS 1.2 se certifikát posílá čitelně

### Rozšíření SNI
- **SNI** = klient pošle **jméno serveru už v ClientHello**
- proč: **virtuální hosting** => mnoho HTTPS webů na jedné IP => server musí vybrat certifikát **dřív**, než přijde hlavička Host (ta je až v šifrovaném HTTP)
- problém: SNI jde **čitelně** => ISP, firewall i cenzor vidí, který web navštěvujete (NGFW podle něj filtruje)
- řešení: **ECH** => vnitřní ClientHello zašifrované klíčem z DNS

### STARTTLS
- **STARTTLS** = **povýšení nešifrovaného spojení na TLS na stejném portu** příkazem protokolu
  - SMTP: `EHLO` => server nabídne `250-STARTTLS` => klient pošle `STARTTLS` => TLS handshake => SMTP znovu od začátku
  - IMAP `STARTTLS`, POP3 `STLS`, LDAP StartTLS
- × **implicitní TLS** = TLS hned od začátku na vlastním portu (443, 465, 993, 636) => pro poštu doporučené
- slabina: **STARTTLS stripping** => aktivní MitM odstraní `STARTTLS` z nešifrované odpovědi serveru => klient pokračuje bez šifrování => obrana: vyžadovat TLS, **MTA-STS**, **DANE**

### Testování nastavení TLS
- **SSL Labs** (ssllabs.com, cíl **A/A+**), **testssl.sh** (i pro interní servery a `--starttls smtp`), internet.nl, hardenize, badssl.com (reakce prohlížeče)[[C]]
- **openssl s_client:** `-connect host:port`, `-servername` (SNI, nutné při zadání IP), `-starttls smtp`, `-showcerts` (celý řetězec), `-tls1_2`/`-tls1_3`, `-status` (OCSP stapling)
  - **Příklad:** `openssl s_client -starttls smtp -connect vse.vse.cz:25`
- **co kontrolovat:** jen TLS 1.2 + 1.3; žádné SSL, TLS 1.0/1.1, RC4, 3DES, exportní a NULL šifry; **ECDHE** (dopředná bezpečnost) + **AEAD**; platný certifikát s **úplným řetězcem** a správným SAN; RSA ≥ 2048 / P-256; OCSP stapling; HSTS; automatická obnova certifikátu

### Osnova odpovědi
Historie (SSL → TLS 1.3, co 1.3 odstranilo) → použití, porty, podprotokoly → handshake 1.3 nakreslit: ClientHello s key_share → ServerHello → ECDHE + HKDF → Certificate, **CertificateVerify**, Finished; 0-RTT; srovnání s 1.2 a název sady → autentizace serveru → klienta (mTLS) → SNI (proč, čitelné, ECH) → STARTTLS (× implicitní, stripping) → testování (ssllabs, testssl, s_client) a dobrá konfigurace.

### Pravděpodobné doplňující otázky
- *Co se podepisuje v CertificateVerify a proč?* Hash průběhu => sváže výměnu klíčů s certifikátem.
- *Proč TLS 1.3 odstranilo RSA výměnu klíčů?* Žádná dopředná bezpečnost, útoky na padding.
- *Jak firewall blokuje weby pod HTTPS?* Podle SNI (dokud není ECH), DNS, IP.
- *STARTTLS × SMTPS?* Povýšení na stejném portu × TLS od začátku; STARTTLS jde odstranit.

---

## 22. SSH

> *SSH – historie, použití, struktura protokolu. Autentizace serveru (model důvěry). Autentizace uživatele pomocí hesla a klíče, porovnání, výhody a nevýhody.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **OpenSSH, PuTTY (.ppk klíče, Pageant), Dropbear** – implementace SSH.
- **SSHFP** – otisk klíče serveru v DNS (s DNSSEC); **SSH certifikáty** – klíče podepsané interní SSH CA.
- **Terrapin** – útok na začátek SSH spojení (opraveno režimem „strict kex“).
- **keyboard-interactive / GSSAPI** – metody autentizace přes PAM (např. TOTP) / Kerberos.
- **ed25519-sk** – SSH klíč na bezpečnostním klíči FIDO (soukromý klíč nejde vytáhnout, chce dotyk).
- **ssh-audit** – nástroj na kontrolu algoritmů SSH serveru.

**Zkratky:** **CRC** Cyclic Redundancy Check (kontrolní součet proti náhodným chybám) · **DH** Diffie–Hellman (výměna klíčů) · **EC** Elliptic Curve (eliptická křivka) · **ECDH** Elliptic Curve Diffie–Hellman (výměna klíčů na eliptických křivkách) · **FTP** File Transfer Protocol (přenos souborů) · **HTTPS** HTTP Secure (HTTP přes TLS) · **IETF** Internet Engineering Task Force (vydává standardy RFC) · **MAC** Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa · **MFA** Multi-Factor Authentication (vícefaktorová autentizace) · **OTP** One-Time Password (jednorázové heslo); One-Time Pad (jednorázová tabulka) · **PKI** Public Key Infrastructure (infrastruktura veřejných klíčů) · **PQ** post-quantum (postkvantový) · **SCP** Secure Copy (kopírování souborů přes SSH) · **SFTP** SSH File Transfer Protocol · **SOCKS** Socket Secure (obecný protokol proxy) · **TCP** Transmission Control Protocol · **TLS** Transport Layer Security · **TOFU** Trust On First Use (důvěra při prvním použití)

</details>

### Historie
- **SSH-1** (1995, Tatu Ylönen) po útoku, kdy se v univerzitní síti **odposlouchávala hesla**
  - nahradilo **telnet, rlogin, rsh, FTP** => posílaly hesla čitelně, rsh věřil IP adresám
- SSH-1 = „zranitelné by design“ (integrita jen přes CRC) => **SSH-2** (standard IETF, nekompatibilní)[[C]]
- **OpenSSH** (projekt OpenBSD) = dnes dominantní, vestavěný i ve Windows

### Použití
- **vzdálený shell** a příkazy: `ssh user@bisXXX.vse.cz`, `ssh host 'uptime'`
- **přenos souborů:** SCP, **SFTP**, rsync přes SSH
- **tunely** (ze cvičení)[[C]]:
  - **lokální** `ssh -L 7000:localhost:11371 user@4bis.vse.cz` => můj port 7000 vede na keyserver na 4bis (zvenku nedostupný)
  - **vzdálený** `ssh -R 8000:telehack.com:23 user@bisXXX` => na serveru bez internetu se na portu 8000 otevře služba z mé strany
  - **dynamický** `ssh -D 1080` => SOCKS proxy
- **jump host:** `ssh -J 4bis.vse.cz bisXXX.vse.cz` => spojení jde přes 4bis, **klíč zůstává u mě**
  - × **agent forwarding** (`-A`) => můj agent je dostupný na mezilehlém serveru => root tam ho může použít => **ProxyJump je bezpečnější**

### Struktura protokolu
- SSH-2 = **3 vrstvy nad TCP (port 22)**:

**1. Transport Layer Protocol**
1. výměna verzí (`SSH-2.0-OpenSSH_9.6`)
2. **vyjednání algoritmů** (KEXINIT): výměna klíčů (curve25519, mlkem768x25519), klíč serveru (ssh-ed25519, rsa-sha2-512), šifry (chacha20-poly1305, aes256-gcm), MAC (`hmac-sha2-256-etm`)
3. **výměna klíčů** = efemérní **(EC)DH** => sdílené tajemství **K** + **exchange hash H** (hash všech vyměněných hodnot) => **H = identifikátor relace**
4. **server podepíše H soukromým klíčem serveru** => **autentizace serveru** + dopředná bezpečnost
5. z K a H se odvodí klíče => veškerý provoz šifrovaný a s MAC (paket: délka, padding, data, MAC, pořadové číslo)
6. pravidelná **obnova klíčů** (po čase nebo objemu dat)

**2. User Authentication Protocol** (už v šifrovaném kanálu)
- metody **publickey**, **password**, **keyboard-interactive** (OTP přes PAM), **GSSAPI** (Kerberos), certifikáty
- server řekne, kterými metodami lze pokračovat; `AuthenticationMethods publickey,keyboard-interactive` => **MFA**

**3. Connection Protocol**
- jedno spojení => mnoho **kanálů**: **session** (shell, příkaz, SFTP), **direct-tcpip** (lokální tunel), **forwarded-tcpip** (vzdálený tunel), x11, agent

### Autentizace serveru (model důvěry)
- server má **pár klíčů serveru** (`/etc/ssh/ssh_host_ed25519_key`, vznikne při instalaci)
- podpis H ověří, že server drží soukromý klíč => **ale je to opravdu klíč bisXXX.vse.cz?** => model důvěry
- **TOFU** (Trust On First Use, výchozí):
  1. při prvním připojení klient ukáže **otisk**: `ED25519 key fingerprint is SHA256:abc… Are you sure you want to continue connecting?`
  2. uživatel by měl otisk **ověřit jiným kanálem** (správce, web přes HTTPS, `ssh-keygen -lf` na konzoli)
  3. po „yes“ se klíč uloží do **`~/.ssh/known_hosts`**
  4. další připojení se porovnávají => **změna klíče** => `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` => spojení odmítnuto
- slabina: **první připojení** => MitM; lidé píšou „yes“ bez ověření a varování „vyřeší“ smazáním řádku
- **lepší alternativy:** centrálně spravovaný `/etc/ssh/ssh_known_hosts`; **SSHFP** v DNS + DNSSEC (`VerifyHostKeyDNS yes`); **SSH certifikáty** (`@cert-authority *.vse.cz …` => hierarchická důvěra jako PKI, ale bez X.509)
- **× TLS:** SSH ve výchozím stavu **nemá globální CA** => TOFU místo PKI (viz otázka 2)

### Autentizace uživatele heslem
- heslo jde **šifrovaným kanálem** na server => ověří ho proti `/etc/shadow` (PAM)
- výhody: nic se nenastavuje, funguje odkudkoli, srozumitelné
- nevýhody:
  - **hádání hesel** z internetu (tisíce pokusů denně v `/var/log/auth.log`) => fail2ban
  - **server dostane heslo čitelně** => falešný server (MitM po přijetí špatného klíče) ho ukradne a útočník ho použije jinde
  - slabá a opakovaná hesla, keylogger; automatizace = hesla ve skriptech

### Autentizace uživatele klíčem
1. klient: `ssh-keygen -t ed25519` => `~/.ssh/id_ed25519` (soukromý, chráněný **passphrase** => na disku zašifrovaný) + `id_ed25519.pub`
2. veřejný klíč na server do **`~/.ssh/authorized_keys`** (`ssh-copy-id`; práva 700/600, jinak sshd klíč odmítne)
3. při přihlášení klient nabídne veřejný klíč => server ověří, že je v authorized_keys
4. klient **podepíše data obsahující identifikátor relace H** (+ jméno, službu) **soukromým klíčem**
5. server podpis ověří uloženým veřejným klíčem
- podpis je **vázaný na relaci** => nejde přehrát ani použít jinde; soukromý klíč **nikdy neopustí klienta**
- **ssh-agent** drží odemčené klíče; klíč může být i na **FIDO tokenu** (`ed25519-sk`)

### Porovnání, výhody a nevýhody
| | Heslo | Klíč |
|---|---|---|
| posílá se na server | **ano** (šifrovaně, ale server ho vidí) | **ne**, jen podpis |
| hrubá síla | zranitelné | prakticky nemožné |
| falešný server | heslo ukradeno a znovu použitelné | podpis je jinde k ničemu |
| krádež | uhodnout, odpozorovat, keylogger | ukrást soubor s klíčem (+ passphrase) |
| použitelnost | kdekoli bez přípravy | klíč musí být v zařízení |
| automatizace | špatná | dobrá (git, Ansible) |
| server ukládá | hash hesla | veřejný klíč (není tajný) |

- **klíč + passphrase** = dva faktory (mám + vím)
- otázka lektora: *Ed25519 má 128 b síly – stejně jako náhodné 128bitové heslo. Je klíč stále lepší?* => **ano**, heslo se posílá na server, klíč ne a podpis je vázaný na relaci[[P]]

**Zabezpečení serveru – úkol ze cvičení**[[C1]]
- `/etc/ssh/sshd_config`: `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin prohibit-password`, `PubkeyAuthentication yes`
- `sshd -t` (kontrola) => `systemctl restart ssh` => **přihlášení klíčem otestovat v novém okně, než zavřu současné**

### Osnova odpovědi
Historie (1995 odposlech hesel, telnet/rsh, SSH-2, OpenSSH, PQ výměna klíčů) → použití (shell, SFTP, tunely -L/-R/-D, ProxyJump × agent forwarding) → 3 vrstvy: transport (vyjednání, ECDH, H = ID relace, podpis klíčem serveru), autentizace uživatele (metody, MFA), spojení (kanály) → server: TOFU ve 4 krocích, known_hosts, varování, SSHFP/SSH CA × PKI v TLS → heslo × klíč (5 kroků, podpis nad H) → tabulka → nastavení ze cvičení.

### Pravděpodobné doplňující otázky
- *Co klient při přihlášení klíčem podepisuje?* Data s identifikátorem relace H, jméno, službu, veřejný klíč.
- *Proč klíč neunikne falešnému serveru?* Posílá se jen podpis vázaný na relaci.
- *Co když se změní klíč serveru?* Varování a odmítnutí; před úpravou known_hosts ověřit.
- *Jak jste ověřili, že heslo je vypnuté?* Bez klíče v agentovi: „Permission denied (publickey)“, heslo nenabídne; `ssh -v`.

---

## Příloha A – Přihlášení přes NIA (Identita občana) – otázky ze stránky přednášek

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

**2a. Model NIA podle přednášky (znát 8 kroků):** NIA = *Národní bod pro identifikaci a autentizaci*; základem je SAML. ČR používá **nepřímý model**: **IdP neví, k jaké službě se uživatel hlásí; SeP (poskytovatel služby) neví, jak se uživatel autentizoval.**
1. Uživatel žádá službu (SeP).
2. SeP požaduje ověření (u NIA).
3. NIA nabídne poskytovatele identity (IdP).
4. Uživatel se ověří u IdP.
5. IdP sdělí NIA: osoba ověřena.
6. NIA získá atributy ze základních registrů.
7. NIA předá atributy SeP.
8. Uživatel dostane přístup.
- Chybí výslovný **souhlas uživatele** s předáním údajů (user consent). Přeshraniční propojení: **eIDAS uzly** (dříve projekt STORK 2.0, založené na SAML 2.0) – národní uzel ČR podle přednášky provozuje **CZ.NIC** (*ověřte – NIA jinak spravuje DIA*). Příklad: italský občan studující v zahraničí se přihlásí svou národní eID; úkol: přihlaste se na europass.eu pomocí eID.
- eIDAS úrovně se týkají vlastností prostředku, způsobu vydání/doručení/aktivace a ověření identity před vydáním.

**4. Úrovně záruky eIDAS a úroveň vyžadovaná pro InSIS**
- **Nízká, značná, vysoká** (viz otázky 15/17).
- České veřejné online služby, které vyžadují identifikaci, musí přijímat prostředky úrovně **značné nebo vysoké** (zákon 250/2017 Sb.) – **InSIS vyžaduje minimálně úroveň „značná“**. Bank iD, Mobilní klíč, NIA ID s SMS = značná; eObčanka s čipem = vysoká.

**5. Úroveň záruky se netýká jen autentizace, ale i ověření identity**
- Úroveň záruky zahrnuje (a) **ověření identity před vydáním prostředku** (a při **obnově po ztrátě**) – např. osobní kontrola občanského průkazu v bance / na CzechPOINTu, vzdálené ověření přes jiný prostředek úrovně značné; (b) **vlastnosti autentizačního prostředku** – počet faktorů, odolnost proti útokům, ochrana proti duplikaci; (c) vydávání, správu, zneplatnění.
- Mapování podle schématu (methics.fi): eIDAS nízká ≈ ISO 29115 LoA2 ≈ NIST IAL1/AAL1-2; značná ≈ LoA3 ≈ IAL2/AAL2; vysoká ≈ LoA4 ≈ IAL3/AAL3.
- Upřesnění vyučujícího: na úrovni eIDAS **nízká** (ISO LoA 2) je **přihlášení pouze jménem a heslem možné**, ale hesla nesmí být snadno prolomitelná (složitost, délka, kontrola proti slovníku) a musí být **bezpečně uložena** (správné hashování se solí).

**Specifika Bank iD (z poznámek k přednášce):** lze se jí přihlásit do státních systémů; do soukromých systémů (placená služba); **nelze** ji použít v zahraničí; **nelze** se jí přihlásit do veřejnoprávních systémů jako **InSIS** (pokud škola neplatí za každé přihlášení – proto NIA v InSIS nabízí jiné možnosti); lze ji použít k aktivaci Mobilního klíče eGovernmentu. Doporučení: nastavte si dva prostředky NIA (např. Bank iD + Mobilní klíč/mojeID/eObčanka) – zvažte, aby nezávisely oba na telefonu.

**Úkol ze cvičení č. 1 (vypnout přihlašování heslem přes SSH)** → souvisí s otázkami 16, 17, 22.

---

## Příloha B – Tahák: čísla a fakta

- **Síla zabezpečení**: RSA-2048 = 112 b; RSA-3072 = 128 b; P-256/X25519/Ed25519 = 128 b; AES-128 = 128 b (reálně 126,1); kolize SHA-256 = 128 b. 112 b: NIST do roku 2030, **přednáška – legacy**; „Vaše servery = 128 bitů!“
- **Útočníci[[P: stav 2020]]**: CPU/týden 42 b; GPU/měsíc 52 b; firma 59 b; NSA 1 mil. USD 74 b; NSA 1 mld. USD 85 b; bitcoin rok 91 b.
- **SHA-1 reálně**: preimage ~150 b, second preimage 105–110 b, kolize 61 b (zvolený prefix 63 b).
- **PBKDF2-HMAC-SHA512** ≥ 210 000 iterací; WPA2 = PBKDF2(HMAC-SHA1, heslo, SSID, 4096).
- **Hesla podle vyhlášky** (bez MFA): uživatelé 12, administrátoři 17, technická aktiva 22 znaků; změna min. po 30 min, povinně po 18 měsících.
- **ZoKB**: 50 zaměstnanců, 125 000 osob; 4 povinné kategorie opatření v nižším režimu.
- **eIDAS 2022**: vysoká úroveň – 18 z 26 řešení čipové karty. **EUDI Wallet** do 24. 12. 2026.
- **VŠE**: ~120 subnetů / ~30–40 segmentů; přijímačky 2022 – 2617 PASSED, 481 INDETERMINATE (454 TRY_LATER), 6 FAILED.
- **Útok na kolizi hashe** ≈ 2ⁿ⁄² (narozeniny); vzor ≈ 2ⁿ.
- **AES**: blok 128 b; klíče 128/192/256; kola 10/12/14. **DES**: blok 64, klíč 56. **3DES**: efektivně 112 bitů.
- **TOTP**: krok 30 s, 6 číslic, HMAC-SHA1 (RFC 6238); HOTP RFC 4226.
- **Porty**: SSH 22, HTTPS 443, LDAP 389, LDAPS 636, SMTP 25, submission 587 (STARTTLS), SMTPS 465, IMAPS 993, POP3S 995, DoT 853, IPsec IKE UDP 500 / NAT-T 4500, OpenVPN 1194, WireGuard 51820 (výchozí).
- **Data**: DH 1976, RSA 1977, DES 1977, Kerckhoffs 1883, Vernam 1917, Shannon 1949, BLP 1973, Biba 1977, SSH 1995 / SSH-2 2006, SSL 2.0 1994/95, SSL 3.0 1995/96, TLS 1.0 1999, TLS 1.2 2008, TLS 1.3 2018, QUIC 2021, zero trust 2004/2010/2016, AES 2001, SHA-3 2015, eIDAS 910/2014 účinné od 1. 7. 2016, eIDAS 2.0 2024/1183, ZKB 181/2014 → nový ZKB (NIS2) 264/2025 Sb. účinný od 1. 11. 2025, český zákon o službách vytvářejících důvěru 297/2016 Sb., zákon o elektronické identifikaci 250/2017 Sb., standardy NIST PQC srpen 2024 (FIPS 203/204/205), NIST SP 800-207 zero trust 2020, SAML 2.0 2005, OAuth 2.0 2012, OIDC 2014.
- **Hlášení incidentů (NIS2)**: prvotní hlášení do 24 h, hlášení do 72 h, závěrečná zpráva do 1 měsíce.
- **Maximální platnost certifikátů**: 60 měsíců (2012) → 39 měs. (2015) → 825 dní (2018) → 398 dní (2020) → 200 (2026) → 100 (2027) → 47 dní (2029; slide přednášky: 2028).
- **Rate limiting InSIS[[C]]**: 10 pokusů / 10 min → blok IP 15 min; fail2ban výchozí 5 pokusů / 10 min → 15 min.
- **BLP**: no read up, no write down (důvěrnost); prověrky Přísně tajné / Tajné / Důvěrné / žádná (+ Veřejné u objektů). **Biba**: no read down, no write up (integrita).
- **Úrovně záruky eIDAS**: nízká / značná / vysoká. **NIST**: IAL/AAL/FAL 1–3.



### Zkratky

Všechny zkratky z průvodce na jednom místě (u každé otázky jsou ty její v bloku Vysvětlivky).

<div class="abbr-list">

- **AAL** – Authenticator Assurance Level (úroveň autentizace podle NIST; AAL1–AAL3)
- **ABAC** – Attribute-Based Access Control (řízení přístupu podle atributů)
- **ACE** – Access Control Entry (položka ACL)
- **ACK** – Acknowledgement (příznak potvrzení v TCP)
- **ACL** – Access Control List (seznam řízení přístupu)
- **ACME** – Automatic Certificate Management Environment (automatické vydávání certifikátů, Let's Encrypt)
- **ACS** – Assertion Consumer Service (adresa SP, kam IdP posílá SAML odpověď)
- **AD** – Active Directory (adresářová služba Microsoftu); u AEAD Associated Data
- **ADFS** – Active Directory Federation Services (federační služba Microsoftu)
- **AEAD** – Authenticated Encryption with Associated Data (šifrování s ověřením integrity)
- **AES** – Advanced Encryption Standard (symetrická bloková šifra)
- **AH** – Authentication Header (protokol IPsec jen pro integritu)
- **AIA** – Authority Information Access (rozšíření certifikátu s odkazem na vydavatele a OCSP)
- **AIDE** – Advanced Intrusion Detection Environment (kontrola integrity souborů)
- **AIFO** – agendový identifikátor fyzické osoby
- **AKI** – Authority Key Identifier (identifikátor klíče vydavatele v certifikátu)
- **ALE** – Annualized Loss Expectancy (očekávaná roční ztráta)
- **ALPN** – Application-Layer Protocol Negotiation (výběr aplikačního protokolu v TLS)
- **AMSI** – Antimalware Scan Interface (rozhraní Windows pro antivirovou kontrolu skriptů)
- **AP** – Access Point (přístupový bod Wi-Fi)
- **API** – Application Programming Interface (programové rozhraní)
- **ARO** – Annualized Rate of Occurrence (očekávaný počet událostí za rok)
- **ARP** – Address Resolution Protocol (převod IP na MAC adresu)
- **AS** – Authorization Server (autorizační server v OAuth); Authentication Server (Kerberos)
- **ASCII** – American Standard Code for Information Interchange (základní kódování znaků)
- **ASIC** – Application-Specific Integrated Circuit (jednoúčelový čip, např. na lámání hesel)
- **ASLR** – Address Space Layout Randomization (náhodné rozmístění paměti procesu)
- **ASN** – Abstract Syntax Notation (ASN.1 – zápis datových struktur, např. certifikátů)
- **BEAST** – Browser Exploit Against SSL/TLS (útok na CBC v TLS 1.0)
- **BER** – Basic Encoding Rules (kódování ASN.1, např. ve zprávách LDAP)
- **BIA** – Business Impact Analysis (analýza dopadů na činnost organizace)
- **BLAKE2** – kryptografická hashovací funkce (nástupce kandidáta SHA-3 BLAKE)
- **BLP** – Bell-LaPadula (bezpečnostní model pro důvěrnost)
- **BSI** – Bundesamt für Sicherheit in der Informationstechnik (německý úřad pro kybernetickou bezpečnost)
- **C2** – Command and Control (řídicí server malwaru)
- **CA** – Certification Authority (certifikační autorita)
- **CAA** – Certification Authority Authorization (DNS záznam, které CA smí vydat certifikát)
- **CAPTCHA** – Completely Automated Public Turing test to tell Computers and Humans Apart (test „nejsem robot“)
- **CAS** – Central Authentication Service (webové SSO, vzniklo na univerzitách)
- **CBC** – Cipher Block Chaining (režim blokové šifry se zřetězením)
- **CCADB** – Common CA Database (společná databáze CA prohlížečů)
- **CCM** – Counter with CBC-MAC (AEAD režim AES)
- **CDN** – Content Delivery Network (síť serverů pro doručování obsahu)
- **CERT** – Computer Emergency Response Team (tým pro řešení incidentů)
- **CESNET** – české sdružení provozující akademickou síť
- **CFB** – Cipher Feedback (režim blokové šifry)
- **CIA** – Confidentiality, Integrity, Availability (důvěrnost, integrita, dostupnost)
- **CMAC** – Cipher-based MAC (MAC z blokové šifry)
- **CMS** – Cryptographic Message Syntax (formát podepsaných a šifrovaných zpráv); jinde Content Management System
- **COEP** – Cross-Origin-Embedder-Policy (bezpečnostní hlavička HTTP)
- **COOP** – Cross-Origin-Opener-Policy (bezpečnostní hlavička HTTP)
- **CORP** – Cross-Origin-Resource-Policy (bezpečnostní hlavička HTTP)
- **CORS** – Cross-Origin Resource Sharing (povolení přístupu z jiného originu)
- **CP** – Certificate Policy (certifikační politika)
- **CPS** – Certification Practice Statement (certifikační prováděcí pravidla)
- **CPU** – Central Processing Unit (procesor)
- **CRC** – Cyclic Redundancy Check (kontrolní součet proti náhodným chybám)
- **CRL** – Certificate Revocation List (seznam zneplatněných certifikátů)
- **CSF** – Cybersecurity Framework (rámec kybernetické bezpečnosti NIST)
- **CSIRT** – Computer Security Incident Response Team (tým pro řešení incidentů)
- **CSP** – Content Security Policy (hlavička HTTP proti XSS)
- **CSPRNG** – Cryptographically Secure Pseudo-Random Number Generator (kryptograficky bezpečný generátor)
- **CSR** – Certificate Signing Request (žádost o certifikát)
- **CSRF** – Cross-Site Request Forgery (podvržení požadavku z cizího webu)
- **CSS** – Cascading Style Sheets (styly webu); u DVD Content Scramble System
- **CT** – Certificate Transparency (veřejné logy vydaných certifikátů)
- **CTAP2** – Client to Authenticator Protocol (komunikace prohlížeče s klíčem FIDO2)
- **CTR** – Counter mode (čítačový režim blokové šifry)
- **CVE** – Common Vulnerabilities and Exposures (katalog zranitelností)
- **CVSS** – Common Vulnerability Scoring System (bodování závažnosti zranitelností)
- **DAC** – Discretionary Access Control (volitelné řízení přístupu)
- **DANE** – DNS-Based Authentication of Named Entities (otisk certifikátu v DNSSEC)
- **DAP** – Directory Access Protocol (přístupový protokol X.500)
- **DB** – databáze
- **DER** – Distinguished Encoding Rules (binární kódování ASN.1, např. certifikátů)
- **DES** – Data Encryption Standard (starší bloková šifra, 56b klíč)
- **DH** – Diffie–Hellman (výměna klíčů)
- **DHCP** – Dynamic Host Configuration Protocol (automatické přidělení IP adresy)
- **DHE** – Diffie–Hellman Ephemeral (DH s jednorázovými klíči)
- **DIA** – Digitální a informační agentura
- **DIT** – Directory Information Tree (strom adresáře LDAP)
- **DLP** – Discrete Logarithm Problem (problém diskrétního logaritmu); jinde Data Loss Prevention
- **DMZ** – Demilitarized Zone (demilitarizovaná zóna pro veřejné servery)
- **DN** – Distinguished Name (jednoznačné jméno v X.500/LDAP)
- **DNAT** – Destination NAT (překlad cílové adresy)
- **DNS** – Domain Name System (překlad doménových jmen)
- **DNSSEC** – DNS Security Extensions (podepsané záznamy DNS)
- **DOM** – Document Object Model (stromová reprezentace webové stránky)
- **DPI** – Deep Packet Inspection (hloubková inspekce paketů)
- **DRBG** – Deterministic Random Bit Generator (deterministický generátor náhodných bitů)
- **DSA** – Digital Signature Algorithm (podpisový algoritmus)
- **DSP** – Directory System Protocol (komunikace mezi servery X.500)
- **DSS** – Digital Signature Standard (standard podpisů NIST)
- **DTLS** – Datagram TLS (TLS nad UDP)
- **DV** – Domain Validated (certifikát s ověřením jen domény)
- **DVD** – Digital Versatile Disc
- **EAP** – Extensible Authentication Protocol (autentizace ve Wi-Fi a VPN)
- **EC** – Elliptic Curve (eliptická křivka)
- **ECB** – Electronic Codebook (režim blokové šifry bez zřetězení)
- **ECC** – Elliptic Curve Cryptography (kryptografie na eliptických křivkách)
- **ECDH** – Elliptic Curve Diffie–Hellman (výměna klíčů na eliptických křivkách)
- **ECDHE** – ECDH Ephemeral (ECDH s jednorázovými klíči)
- **ECDLP** – Elliptic Curve Discrete Logarithm Problem (diskrétní logaritmus na eliptické křivce)
- **ECDSA** – Elliptic Curve DSA (podpis na eliptických křivkách)
- **EDE** – Encrypt–Decrypt–Encrypt (postup 3DES)
- **EDR** – Endpoint Detection and Response (detekce útoků na koncových stanicích)
- **EF** – Exposure Factor (podíl hodnoty aktiva ztracený při události)
- **ECH** – Encrypted Client Hello (šifrované ClientHello v TLS)
- **EKU** – Extended Key Usage (rozšířené užití klíče v certifikátu)
- **ERS** – Evidence Record Syntax (formát archivních časových razítek)
- **ESP** – Encapsulating Security Payload (protokol IPsec se šifrováním)
- **EUDI** – European Digital Identity (evropská peněženka digitální identity)
- **EUF** – Existential Unforgeability (EUF-CMA – formální definice bezpečnosti podpisu)
- **EV** – Extended Validation (certifikát s rozšířeným ověřením organizace)
- **EXIF** – Exchangeable Image File Format (metadata fotografií)
- **FAL** – Federation Assurance Level (úroveň federace podle NIST)
- **FAR** – False Acceptance Rate (míra chybného přijetí v biometrii)
- **FIDO** – Fast IDentity Online (aliance a standardy pro autentizaci bez hesla)
- **FIDO2** – standard FIDO = WebAuthn + CTAP2
- **FIN** – Finish (příznak ukončení spojení v TCP)
- **FIPS** – Federal Information Processing Standards (americké federální standardy, např. FIPS 140)
- **FN** – False Negative (nezachycený útok)
- **FP** – False Positive (falešný poplach)
- **FREAK** – Factoring RSA Export Keys (downgrade útok na exportní RSA)
- **FRR** – False Rejection Rate (míra chybného odmítnutí v biometrii)
- **FS** – Forward Secrecy (dopředná bezpečnost)
- **FTP** – File Transfer Protocol (přenos souborů)
- **GB** – gigabajt
- **GCM** – Galois/Counter Mode (AEAD režim AES)
- **GHASH** – autentizační funkce režimu GCM
- **GMAC** – Galois MAC (MAC z režimu GCM)
- **GNFS** – General Number Field Sieve (obecné číselné síto, faktorizace)
- **GPG** – GNU Privacy Guard (implementace OpenPGP)
- **GPU** – Graphics Processing Unit (grafický procesor)
- **GSM** – Global System for Mobile Communications (mobilní síť 2G)
- **GSSAPI** – Generic Security Services API (obecné rozhraní pro Kerberos)
- **HIBP** – Have I Been Pwned (služba pro kontrolu uniklých hesel)
- **HIDS** – Host-based IDS (IDS na hostiteli)
- **HIPS** – Host-based IPS (IPS na hostiteli)
- **HKDF** – HMAC-based Key Derivation Function (odvození klíčů)
- **HMAC** – Hash-based MAC (MAC z hashovací funkce)
- **HOTP** – HMAC-based One-Time Password (jednorázové heslo podle čítače)
- **HPKP** – HTTP Public Key Pinning (zrušená hlavička pro připnutí klíče)
- **HS256** – HMAC-SHA256 (algoritmus podpisu JWT)
- **HSM** – Hardware Security Module (hardwarový modul pro klíče)
- **HSTS** – HTTP Strict Transport Security (hlavička: jen HTTPS)
- **HTTP** – Hypertext Transfer Protocol
- **HTTPS** – HTTP Secure (HTTP přes TLS)
- **I2P** – Invisible Internet Project (anonymizační síť)
- **IAAA** – Identifikace, Autentizace, Autorizace, Accounting (audit)
- **IAL** – Identity Assurance Level (úroveň ověření identity podle NIST; IAL1–IAL3)
- **IAM** – Identity and Access Management (správa identit a přístupů)
- **ICMP** – Internet Control Message Protocol (řídicí zprávy IP, ping)
- **IDS** – Intrusion Detection System (systém detekce průniku)
- **IEC** – International Electrotechnical Commission (normalizační organizace)
- **IETF** – Internet Engineering Task Force (vydává standardy RFC)
- **IKE** – Internet Key Exchange (výměna klíčů v IPsec)
- **IMAP** – Internet Message Access Protocol (přístup k poště)
- **IMAPS** – IMAP přes TLS
- **IND** – Indistinguishability (IND-CPA – formální definice bezpečnosti šifry)
- **IPS** – Intrusion Prevention System (systém prevence průniku)
- **ISMS** – Information Security Management System (systém řízení bezpečnosti informací)
- **ISO** – International Organization for Standardization (normalizační organizace)
- **ISP** – Internet Service Provider (poskytovatel internetu)
- **IV** – Initialization Vector (inicializační vektor)
- **JS** – JavaScript
- **JSON** – JavaScript Object Notation (textový formát dat)
- **JWKS** – JSON Web Key Set (zveřejněné klíče pro ověření JWT)
- **JWT** – JSON Web Token
- **KB** – kybernetická bezpečnost
- **KDC** – Key Distribution Center (centrum distribuce klíčů, Kerberos)
- **KDF** – Key Derivation Function (funkce pro odvození klíče)
- **KEM** – Key Encapsulation Mechanism (zapouzdření klíče)
- **KII** – kritická informační infrastruktura
- **KMAC** – Keccak MAC (MAC postavený na SHA-3)
- **KU** – Key Usage (užití klíče v certifikátu)
- **L2TP** – Layer 2 Tunneling Protocol (tunelovací protokol, obvykle s IPsec)
- **L3** – vrstva 3 (síťová) modelu OSI; L4 transportní, L7 aplikační
- **L4** – vrstva 4 (transportní) modelu OSI
- **L7** – vrstva 7 (aplikační) modelu OSI
- **LAM** – LDAP Account Manager (webová správa účtů v LDAP)
- **LAN** – Local Area Network (lokální síť)
- **LCG** – Linear Congruential Generator (lineární kongruenční generátor, nebezpečný)
- **LDAP** – Lightweight Directory Access Protocol
- **LDAPS** – LDAP přes TLS
- **LDIF** – LDAP Data Interchange Format (textový formát záznamů LDAP)
- **LM** – LAN Manager (starý hash hesel Windows)
- **LSB** – Least Significant Bit (nejméně významný bit – steganografie)
- **LT** – Long-Term (úroveň podpisu PAdES/XAdES s ověřovacími daty)
- **LTA** – Long-Term with Archive timestamps (úroveň podpisu s archivními razítky)
- **LUKS** – Linux Unified Key Setup (šifrování disku v Linuxu)
- **M365** – Microsoft 365
- **MAC** – Message Authentication Code (kód pro ověření integrity); Mandatory Access Control (povinné řízení přístupu); MAC adresa
- **MD5** – Message Digest 5 (prolomená hashovací funkce)
- **MDM** – Mobile Device Management (správa zařízení)
- **MFA** – Multi-Factor Authentication (vícefaktorová autentizace)
- **MIC** – Mandatory Integrity Control (úrovně integrity ve Windows)
- **MIME** – Multipurpose Internet Mail Extensions (formát e-mailových zpráv; S/MIME)
- **ML** – Module Lattice (ML-KEM, ML-DSA – postkvantové algoritmy na mřížkách)
- **MLS** – Messaging Layer Security (end-to-end šifrování skupinových zpráv)
- **MTA** – Mail Transfer Agent (poštovní server; MTA-STS)
- **NAT** – Network Address Translation (překlad adres)
- **NCSC** – National Cyber Security Centre (britský úřad pro kybernetickou bezpečnost)
- **NFC** – Near Field Communication (bezkontaktní komunikace)
- **NGFW** – Next-Generation Firewall (firewall nové generace)
- **NIA** – Národní identitní autorita (Národní bod pro identifikaci a autentizaci)
- **NIC** – Network Interface Card (síťová karta); u domén Network Information Center
- **NIDS** – Network-based IDS (síťové IDS)
- **NIS1** – první směrnice EU o bezpečnosti sítí a informací (2016)
- **NIS2** – směrnice EU 2022/2555 o kybernetické bezpečnosti
- **NIST** – National Institute of Standards and Technology (americký standardizační úřad)
- **NSA** – National Security Agency (americká zpravodajská služba)
- **NSS** – Name Service Switch (zdroje uživatelů v Linuxu); jinde Network Security Services (knihovna Mozilly)
- **NT** – NT hash (hash hesel Windows, MD4)
- **NTFS** – New Technology File System (souborový systém Windows)
- **NTP** – Network Time Protocol (synchronizace času)
- **O365** – Office 365 (dnes Microsoft 365)
- **OAEP** – Optimal Asymmetric Encryption Padding (bezpečné doplnění pro šifrování RSA)
- **OCSP** – Online Certificate Status Protocol (online dotaz na revokaci certifikátu)
- **OFB** – Output Feedback (režim blokové šifry)
- **OID** – Object Identifier (číselný identifikátor objektu, např. 2.5.4.3)
- **OIDC** – OpenID Connect (autentizace nad OAuth 2.0)
- **OP** – OpenID Provider (poskytovatel identity v OIDC); OP = občanský průkaz
- **OPAQUE** – asymetrický PAKE protokol (server nevidí heslo)
- **OSI** – Open Systems Interconnection (referenční síťový model)
- **OSSEC** – Open Source HIDS
- **OTP** – One-Time Password (jednorázové heslo); One-Time Pad (jednorázová tabulka)
- **OTR** – Off-the-Record Messaging (šifrování chatu s dopřednou bezpečností)
- **OU** – Organizational Unit (organizační jednotka v LDAP)
- **OV** – Organization Validated (certifikát s ověřením organizace)
- **OWASP** – Open Worldwide Application Security Project (projekt webové bezpečnosti, Top 10)
- **OZS** – orgán a osoba podle zákona o kybernetické bezpečnosti (dřívější kategorie povinných osob)
- **PAC** – Proxy Auto-Config (skript pro automatické nastavení proxy)
- **PAKE** – Password-Authenticated Key Exchange (výměna klíčů ověřená heslem)
- **PAM** – Pluggable Authentication Modules (modulární autentizace v Linuxu)
- **PBKDF2** – Password-Based Key Derivation Function 2 (odvození klíče z hesla)
- **PDCA** – Plan–Do–Check–Act (cyklus řízení bezpečnosti)
- **PDP** – Policy Decision Point (bod rozhodnutí o přístupu)
- **PEAP** – Protected EAP (EAP uvnitř TLS tunelu)
- **PEM** – Privacy-Enhanced Mail (textový formát certifikátů a klíčů v Base64)
- **PEP** – Policy Enforcement Point (bod vynucení přístupu)
- **PGP** – Pretty Good Privacy (šifrování a podpis e-mailu)
- **PHP** – PHP: Hypertext Preprocessor (skriptovací jazyk webů)
- **PID** – Process ID (číslo procesu)
- **PKCE** – Proof Key for Code Exchange (ochrana autorizačního kódu v OAuth)
- **PKCS** – Public-Key Cryptography Standards (standardy RSA Labs, např. PKCS#1, #11, #12)
- **PKI** – Public Key Infrastructure (infrastruktura veřejných klíčů)
- **PKINIT** – Public Key Initial Authentication (přihlášení do Kerbera certifikátem)
- **POODLE** – Padding Oracle On Downgraded Legacy Encryption (útok na SSL 3.0)
- **POP3** – Post Office Protocol 3 (stahování pošty)
- **POP3S** – POP3 přes TLS
- **POSIX** – Portable Operating System Interface (standard unixových systémů)
- **PPTP** – Point-to-Point Tunneling Protocol (zastaralá VPN)
- **PQ** – post-quantum (postkvantový)
- **PQC** – Post-Quantum Cryptography (postkvantová kryptografie)
- **PRF** – Pseudo-Random Function (pseudonáhodná funkce; odvození klíčů v TLS 1.2)
- **PRNG** – Pseudo-Random Number Generator (pseudonáhodný generátor)
- **PSK** – Pre-Shared Key (předem sdílený klíč)
- **PSS** – Probabilistic Signature Scheme (bezpečné doplnění pro podpis RSA)
- **QES** – Qualified Electronic Signature (kvalifikovaný elektronický podpis)
- **QSCD** – Qualified Signature Creation Device (kvalifikovaný prostředek pro vytváření podpisu)
- **QTSP** – Qualified Trust Service Provider (kvalifikovaný poskytovatel služeb vytvářejících důvěru)
- **QUIC** – transportní protokol nad UDP pro HTTP/3 (původně Quick UDP Internet Connections)
- **QWAC** – Qualified Website Authentication Certificate (kvalifikovaný certifikát webu)
- **RA** – Registration Authority (registrační autorita)
- **RADIUS** – Remote Authentication Dial-In User Service (centrální autentizace pro Wi-Fi a VPN)
- **RBAC** – Role-Based Access Control (řízení přístupu podle rolí)
- **RC4** – Rivest Cipher 4 (prolomená proudová šifra)
- **RDN** – Relative Distinguished Name (poslední část DN)
- **RDP** – Remote Desktop Protocol (vzdálená plocha)
- **RDRAND** – instrukce procesoru Intel pro hardwarová náhodná čísla
- **RFC** – Request for Comments (standardy IETF)
- **RNG** – Random Number Generator (generátor náhodných čísel)
- **ROB** – základní registr obyvatel
- **ROBOT** – Return Of Bleichenbacher's Oracle Threat (útok na RSA padding v TLS)
- **RP** – Relying Party (spoléhající strana, aplikace v SSO)
- **RPO** – Recovery Point Objective (kolik dat smí být ztraceno)
- **RSA** – Rivest–Shamir–Adleman (asymetrický algoritmus)
- **RST** – Reset (příznak ukončení spojení resetem v TCP)
- **RTO** – Recovery Time Objective (do kdy musí být služba obnovena)
- **RTT** – Round-Trip Time (doba cesty tam a zpět)
- **SA** – Security Association (domluvené parametry IPsec)
- **SAML** – Security Assertion Markup Language (federované SSO pomocí XML)
- **SAN** – Subject Alternative Name (jména v certifikátu)
- **SASE** – Secure Access Service Edge (síťová bezpečnost jako cloudová služba)
- **SASL** – Simple Authentication and Security Layer (rozšiřitelná autentizace, např. v LDAP)
- **SCEP** – Simple Certificate Enrollment Protocol (automatické vydávání certifikátů zařízením)
- **SCP** – Secure Copy (kopírování souborů přes SSH)
- **SCT** – Signed Certificate Timestamp (potvrzení zápisu do CT logu)
- **SD** – Software-Defined (SD-WAN – softwarově řízená WAN)
- **SFTP** – SSH File Transfer Protocol
- **SGID** – Set Group ID (spuštění s právy skupiny souboru)
- **SHA** – Secure Hash Algorithm (hashovací funkce SHA-1, SHA-2, SHA-3)
- **SIEM** – Security Information and Event Management (centrální sběr a analýza logů)
- **SIM** – Subscriber Identity Module (karta mobilního operátora)
- **SIP** – Session Initiation Protocol (signalizace IP telefonie)
- **SKI** – Subject Key Identifier (identifikátor klíče subjektu v certifikátu)
- **SLE** – Single Loss Expectancy (očekávaná škoda z jedné události)
- **SLH** – Stateless Hash-based (SLH-DSA – postkvantový podpis z hashů)
- **SMTP** – Simple Mail Transfer Protocol (přenos pošty)
- **SMTPS** – SMTP přes TLS
- **SNAT** – Source NAT (překlad zdrojové adresy)
- **SNI** – Server Name Indication (jméno serveru v ClientHello)
- **SOC** – Security Operations Center (bezpečnostní dohledové centrum)
- **SOCKS** – Socket Secure (obecný protokol proxy)
- **SP** – Service Provider (poskytovatel služby v SAML); NIST SP = Special Publication
- **SPAN** – Switched Port Analyzer (zrcadlení portu přepínače)
- **SPN** – Substitution–Permutation Network (substitučně-permutační síť, AES)
- **SQL** – Structured Query Language (dotazovací jazyk databází)
- **SRP** – Secure Remote Password (PAKE protokol)
- **SS7** – Signalling System No. 7 (signalizační síť operátorů)
- **SSE** – Security Service Edge (bezpečnostní část SASE)
- **SSH** – Secure Shell
- **SSHFP** – SSH Fingerprint (otisk klíče SSH serveru v DNS)
- **SSID** – Service Set Identifier (jméno Wi-Fi sítě)
- **SSL** – Secure Sockets Layer (předchůdce TLS)
- **SSO** – Single Sign-On (jednotné přihlášení)
- **STORK** – Secure idenTity acrOss boRders linKed (projekt EU propojení identit)
- **STUN** – Session Traversal Utilities for NAT (zjištění veřejné adresy za NATem)
- **SUID** – Set User ID (spuštění s právy vlastníka souboru)
- **SYN** – Synchronize (příznak navázání spojení v TCP)
- **TACACS** – Terminal Access Controller Access-Control System (centrální autentizace síťových zařízení)
- **TAP** – Test Access Point (odbočka pro kopii síťového provozu)
- **TCB** – Trusted Computing Base (důvěryhodná výpočetní základna)
- **TCP** – Transmission Control Protocol
- **TLS** – Transport Layer Security
- **TLSA** – DNS záznam s otiskem certifikátu pro DANE
- **TOFU** – Trust On First Use (důvěra při prvním použití)
- **TOTP** – Time-based One-Time Password (jednorázové heslo podle času)
- **TPM** – Trusted Platform Module (bezpečnostní čip počítače)
- **TRNG** – True Random Number Generator (skutečný generátor náhodných čísel)
- **TSA** – Time-Stamping Authority (autorita časových razítek)
- **TURN** – Traversal Using Relays around NAT (přenos přes relay za NATem)
- **TXT** – textový DNS záznam
- **UAC** – User Account Control (omezení práv administrátora ve Windows)
- **UDP** – User Datagram Protocol
- **UID** – User ID (číslo uživatele)
- **UMAC** – Universal hashing MAC
- **URL** – Uniform Resource Locator (webová adresa)
- **USA** – Spojené státy americké
- **USD** – americký dolar
- **UTC** – Coordinated Universal Time (koordinovaný světový čas)
- **UTF** – Unicode Transformation Format (UTF-8 – kódování znaků)
- **UTM** – Unified Threat Management (bezpečnostní zařízení „vše v jednom“)
- **UUID** – Universally Unique Identifier (náhodný jednoznačný identifikátor)
- **VIS** – významný informační systém
- **VPN** – Virtual Private Network (virtuální privátní síť)
- **VXLAN** – Virtual Extensible LAN (virtuální síť L2 nad IP)
- **WAF** – Web Application Firewall (firewall pro webové aplikace)
- **WAYF** – Where Are You From (výběr domovské organizace ve federaci)
- **WEP** – Wired Equivalent Privacy (prolomené šifrování Wi-Fi)
- **WPA2** – Wi-Fi Protected Access 2 (zabezpečení Wi-Fi)
- **WPAD** – Web Proxy Auto-Discovery (automatické nalezení proxy)
- **X25519** – výměna klíčů ECDH na křivce Curve25519
- **XACML** – eXtensible Access Control Markup Language (jazyk politik ABAC)
- **XDR** – Extended Detection and Response (detekce útoků napříč zdroji)
- **XML** – eXtensible Markup Language
- **XOR** – exclusive or (výlučné nebo)
- **XSS** – Cross-Site Scripting (vložení skriptu do cizí stránky)
- **XTS** – XEX-based Tweaked-codebook with ciphertext Stealing (režim šifrování disků)
- **ZKB** – zákon o kybernetické bezpečnosti
- **ZTNA** – Zero Trust Network Access (přístup k aplikacím podle zero trust)

</div>

*Hodně štěstí u zkoušky!*
