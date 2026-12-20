# 4BIS – Bezpečnost informačních systémů: příprava na ústní zkoušku

*Zdroj otázek: https://4bis.vse.cz/dokuwiki/doku.php/zkouska (verze z LS 2025/26).*
*Zkouška: ústní, vylosujete si 1 otázku, cca 15 min příprava, cca 15 min odpověď + diskuse. Minimum 10/30 bodů. Vychází hlavně z přednášek, s odkazy na praktickou práci ze cvičení (váš server bisXXX.vse.cz, SSH klíče, certifikáty, přihlášení přes NIA…).*

> **Upozornění:** jde o neoficiální studijní materiál sestavený studentem, nikoli vyučujícími. Může obsahovat chyby nebo zastaralé informace – v případě rozporu mají vždy přednost přednášky a oficiální materiály předmětu.

**Jak tento materiál používat:** každá otázka obsahuje (1) oficiální znění, (2) podrobné vysvětlení, (3) krátkou „osnovu odpovědi“, kterou si můžete napsat během 15 minut přípravy, a (4) pravděpodobné doplňující otázky. Anglické termíny jsou uvedeny *kurzívou / v závorkách*, protože se s nimi setkáte v literatuře i v praxi.

**Novinky (prosinec 2026):** na začátku každé otázky je rozbalovací blok **Vysvětlivky** se zkratkami a pojmy; obsah je doplněn podle všech přednášek, zadání a řešení cvičení (místa označená „přednáška“ / „cvičení“); zavedené odborné termíny ponechávám v původní podobě (*hash*, *frame*, *cookie*…). Kliknutím na nadpis otázky se vrátíte na obsah. Výpočty ze cvičení najdete na samostatné stránce **Řešené příklady ze cvičení**.

**Obecné tipy pro přísného zkoušejícího**
- Začněte *definicemi*, pak *jak to funguje*, pak *proč / proti jakému útoku to chrání*, nakonec *praktický příklad* (ideálně ze cvičení).
- Vždy umějte říct, **jaký problém daný mechanismus řeší** a **co NEŘEŠÍ**.
- Nezaměňujte: šifrování vs. hashování vs. MAC vs. podpis; autentizace vs. autorizace; identifikace vs. autentizace; integrita vs. autenticita.
- Kreslete schémata (handshaky, toky SSO, řetězec PKI) – ukazuje to porozumění.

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
> Pozn.: v přednášce 8 je otázka citována jako *„HTTPS a HTTP, bezpečnostní hlavičky HTTP protokolu (HSTS, CSP, …) a proti jakým útokům chrání“* → umějte i rozdíl HTTP/HTTPS a útoky MitM (oddíl 1.0).

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **HTTP / HTTPS** – HyperText Transfer Protocol; HTTPS = HTTP uvnitř TLS (port 443), HTTP běží v čitelné podobě (port 80).
- **MitM / AiTM** – Man-in-the-Middle / Adversary-in-the-Middle: útočník stojí mezi klientem a serverem, čte nebo mění provoz; AiTM = varianta s reverse proxy, která ukradne session cookie i po MFA.
- **Origin** – schéma + host + port (`https://insis.vse.cz:443`); **site** – registrovatelná doména (`vse.cz`, viz publicsuffix.org). **SOP** (Same-Origin Policy) – skript z jednoho originu nesmí číst data jiného.
- **XSS** (Cross-Site Scripting) – vložení JavaScriptu do stránky; **CSRF** (Cross-Site Request Forgery) – podvržený požadavek odeslaný prohlížečem přihlášené oběti; **clickjacking** – neviditelný `iframe`, oběť kliká na cizí stránku.
- **sslstrip** – útok, který udrží oběť na HTTP (nebo na podobné doméně) a sám komunikuje se serverem přes HTTPS.
- **HSTS** (HTTP Strict Transport Security), **CSP** (Content Security Policy), **nonce** – náhodná jednorázová hodnota.
- **TOFU** (Trust On First Use) – důvěra při prvním použití; **preload list** – seznam HSTS domén zabudovaný v prohlížeči.
- **Session cookie** – cookie s identifikátorem přihlášené relace; **session hijacking** – její krádež.
- **WAF** (Web Application Firewall), **OWASP** (Open Worldwide Application Security Project), **iframe** – vložený rámec (frame) s jinou stránkou.
- **RADIUS** – autentizační server Wi-Fi/VPN; **MSCHAPv2** – autentizační metoda uvnitř eduroam tunelu.

</details>

### 1.0 HTTP vs. HTTPS a útoky MitM (přednáška 8)
- **HTTP** – vše v čitelné podobě: kdokoli na trase (Wi-Fi, LAN, ISP) čte hesla i cookies a může obsah měnit. **HTTPS** = HTTP nad **TLS** → důvěrnost, integrita a autentizace serveru certifikátem (otázka 21). Dnes je šifrováno cca 95 % webového provozu.
- Lektorův úvod: útočník neláme kryptografii, nemá ukradené údaje ani malware – a přesto se k účtům dostane přes **MitM**. Skutečný případ z VŠE: falešná Wi-Fi + doména **webinsis.cz**.
- **MitM má 2 části:**
  1. **Dostat provoz přes sebe** – sdílené médium (Wi-Fi, LAN), útok na infrastrukturu (kabeláž, switche, routery), úprava DNS, úprava konfigurace zařízení (proxy, WPAD), podvržené soubory na sdílených úložištích. MITRE ATT&CK T1557: LLMNR/NBT-NS poisoning + SMB relay, ARP cache poisoning, DHCP spoofing, **Evil Twin** (falešný AP se stejným SSID).
  2. **Dostat se do obsahu šifrované komunikace.**
- **Wi-Fi:** AP vysílá jedno či více SSID, klienti se připojují ke známým SSID a vybírají podle síly signálu. Typy: open, WPA2/3-Personal (sdílené heslo), WPA2/3-Enterprise (jméno + heslo či certifikát – **eduroam**), ad-hoc / Wi-Fi Direct.
- **eduroam:** TLS tunel k RADIUS serveru `radius.vse.cz` (certifikát od USERTrust / HARICA). Uvnitř **MSCHAPv2** – heslo se neposílá, z hesla se spočítá NT hash a jím se (DES) zašifruje výzva serveru. Pokud klient **nekontroluje jméno serveru a CA**, útočník vysílá „eduroam“ s falešným RADIUSem, získá výzvu a odpověď → online vyzkouší ~100 tis. nejčastějších hesel nebo je louská offline. Další varianty použité na VŠE: zařízení vysílá seznam známých sítí → útočník vysílá ty, které jsou Open; otevřené sítě „eduroamVSE“, „eduroamOPEN“.
- **Jak se dostat k heslu v InSIS přes TLS:** (a) podvržený certifikát → prohlížeč varuje (kolik uživatelů pokračuje? u IMAPS klient často varování ani nezobrazí); (b) **sslstrip** – oběť dostane `http://` nebo podobnou doménu (`webinsis.cz` místo `insis.vse.cz`, klidně i s platným certifikátem pro webinsis.cz) – „kolik uživatelů si všimne?“; (c) TLS inspekce na firewallu – musí mít privátní klíč webu nebo firemní CA na klientovi.
- **Obrana proti sslstrip:** vždy HTTPS (Firefox HTTPS-only, Chrome zkouší HTTPS nejdřív), **HSTS** – prohlížeč převádí http→https **pro všechny porty** a nedovolí obejít neplatný certifikát; DNS záznam typu **HTTPS** (oznámí, že web jede jen po HTTPS a jaké verze HTTP).
- **HSTS NEBRÁNÍ**, když útočník: získá platný certifikát pro doménu (obrana: CAA záznam, monitoring CT logů); podvrhne CA na zařízení oběti (dělají to některé antiviry a vlády); podvrhne odkaz na podobnou doménu (e-mail „přepsal jste se v bodech…“ s odkazem `https://insis-vse.cz/auth/ukoly?…`).
- **AiTM** (phishing přes reverse proxy, např. Evilginx): oběť se přihlásí na falešné stránce → proxy vše předává skutečnému serveru → po MFA ukradne **session cookie** → útočník ji použije ve svém prohlížeči. MFA v M365 přesto zastaví 99,2 % útoků na účty; proti AiTM pomáhá FIDO2/passkey (otázka 17).
- **Krádež session cookie:** malware (AV, opatrnost); přesměrování na HTTP (atribut **Secure**); jiný server v doméně – cookie nastavená pro `insis.vse.cz` s `Domain` jde i na `www.insis.vse.cz` → správně nastavit Domain a bezpečně spravovat DNS (lektorova otázka: *„Je lepší adm-bis001.vse.cz, nebo adm.bis001.vse.cz?“* → první, protože cookie pro bis001.vse.cz s Domain by šla i na adm.bis001.vse.cz); JavaScript přes XSS → **HttpOnly**.

### 1.1 Běžné útoky na webové aplikace (kontext)
Bezpečnostní hlavičky jsou vrstvou **ochrany do hloubky** (*defence in depth*): server přikazuje *prohlížeči*, aby vynucoval dodatečná omezení. Neopravují chyby v aplikaci, pouze omezují škody.

| Útok | Co se děje | Hlavní obrana | Hlavička, která pomáhá |
|---|---|---|---|
| **XSS – Cross-Site Scripting** (stored, reflected, DOM-based) | Útočník vloží do stránky JavaScript; ten běží v prohlížeči oběti v originu webu → krade session cookies, provádí akce jménem uživatele, keylogging, phishingové formuláře | Kódování/escapování výstupu, validace vstupu, šablonovací systémy | **CSP**, příznak cookie `HttpOnly`, `X-Content-Type-Options` |
| **Clickjacking (UI redressing)** | Útočníkova stránka načte web oběti v neviditelném `<iframe>` a přiměje uživatele kliknout (např. „Potvrdit platbu“) | Zakázat vkládání do rámů | **CSP `frame-ancestors`**, `X-Frame-Options` |
| **SSL stripping / downgrade / MITM** | Útočník v síti (veřejná Wi-Fi) zachytí první požadavek přes čisté HTTP a udrží uživatele na HTTP, takže čte vše | Vždy používat HTTPS | **HSTS** (+ HSTS preload list) |
| **CSRF – Cross-Site Request Forgery** | Oběť je přihlášena do bank.cz; škodlivý web přiměje prohlížeč poslat požadavek na bank.cz (cookies se přiloží automaticky) | Anti-CSRF tokeny, kontrola `Origin` | Atribut cookie **`SameSite`** (Lax/Strict) |
| **MIME sniffing** | Prohlížeč „odhadne“, že nahraný .txt/.jpg je HTML/JS, a spustí ho | Správný `Content-Type` | **`X-Content-Type-Options: nosniff`** |
| **Únik informací přes Referer** | Celá URL (s tokeny, ID) unikne třetím stranám | – | **`Referrer-Policy`** |
| **Zneužití funkcí prohlížeče** | Vložený obsah třetích stran používá kameru, mikrofon, geolokaci | – | **`Permissions-Policy`** |
| **Cross-origin útoky (typu Spectre, reference na okna)** | – | Izolace | `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`, `Cross-Origin-Resource-Policy` |
| SQL injection, command injection, path traversal | Chyby na straně serveru | Parametrizované dotazy, validace, minimální oprávnění, WAF | *hlavičky NEPOMOHOU* – řekněte to výslovně! |

**Příklady z přednášky (zapamatujte si je – lektor se na ně ptá):**
- **CSRF:** InSIS by měl URL pro zadání bodů `https://insis.vse.cz/auth/ukoly?predmet=4SA313;cviceni=02;test=abc;student=271032;body=10`. Útočník ji vloží na example.cz jako `<img width=1 height=1 src="…">` → prohlížeč přihlášeného učitele požadavek odešle i s cookies. `SameSite=None` – cookie se pošle; `Lax` – nepošle (uživatel neklikl, `<img>` není navigace); `Strict` – nepošle nikdy cross-site. **Pozor: celé `*.vse.cz` je jedna *site*** → útočník na `bisxxx.vse.cz` SameSite obejde → kombinovat s **CSRF tokenem**. Výchozí Lax vyřeší cca 80 % případů; clickjacking obchází Lax (klik je skutečný).
- **Clickjacking:** atraktivní stránka pro učitele, v neviditelném `iframe` formulář pro zadání známky; pod tlačítkem „Další snímek“ je ve skutečnosti „Potvrdit známku“. Obrana: **CSP `frame-ancestors 'none' | 'self' | <host>`** (+ X-Frame-Options).
- **XSS:** typy **stored** (útočník uloží skript do DB → oběť si data zobrazí → skript stáhne další skripty → pošle údaje útočníkovi), **reflected** (oběť klikne na URL s podvrženými parametry), **DOM-based**. Nástroj BeEF (ovládání prohlížeče oběti). Obrana: oprava kódu, testování (Burp Suite, OWASP ZAP), WAF (filtrování vstupu), **CSP**.

Zmiňte také **OWASP Top 10** (Broken access control, Cryptographic failures, Injection, Insecure design, Security misconfiguration, Vulnerable components, Identification & authentication failures, Software & data integrity failures, Logging & monitoring failures, SSRF) a **WAF** (Web Application Firewall, např. ModSecurity) jako ochranu na úrovni sítě.

### 1.2 Hlavičky podrobně

**HTTP Strict Transport Security (HSTS)**
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```
- Říká prohlížeči: po dobu `max-age` sekund komunikuj s touto doménou **pouze přes HTTPS**; automaticky přepiš `http://` na `https://` *ještě před* odesláním čehokoli; a **nedovol uživateli proklikat se přes chyby certifikátu**.
- Chrání proti **SSL strippingu** (sslstrip od Moxie Marlinspika), downgradu na HTTP, krádeži cookies přes HTTP a ignorování varování o certifikátu.
- Hlavička se respektuje jen tehdy, je-li přijata přes HTTPS (jinak by ji mohl vložit útočník).
- Slabina: **TOFU – první návštěva** není chráněna (prohlížeč o hlavičce ještě neví). Řešení: **HSTS preload list** (hstspreload.org) natvrdo zabudovaný v prohlížečích; vyžaduje `includeSubDomains`, `preload`, max-age ≥ 1 rok.
- `includeSubDomains` – platí pro všechny subdomény (chrání proti podvržení cookies ze subdomény).

**Content Security Policy (CSP)**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; upgrade-insecure-requests; report-to csp-endpoint
```
- Whitelist toho, **odkud smí stránka načítat zdroje** (skripty, styly, obrázky, fonty, rámy, spojení) – direktivy `default-src`, `script-src`, `style-src`, `img-src`, `connect-src`, `frame-src`, `object-src`…
- Hlavní účel: **zmírnit XSS** – i když útočník vloží `<script>`, prohlížeč odmítne spustit inline skripty a skripty z cizích domén. Inline skripty jsou blokovány, pokud není uvedeno `'unsafe-inline'` (což popírá smysl), nebo pokud nejsou povoleny pomocí **nonce** (`'nonce-…'`, náhodná hodnota pro každou odpověď) či **hashe** (`'sha256-…'`). `'strict-dynamic'` – důvěra se přenáší na skripty načtené důvěryhodnými skripty.
- `frame-ancestors` – kdo smí stránku vložit do rámu → ochrana proti **clickjackingu** (moderní náhrada X-Frame-Options).
- `upgrade-insecure-requests` – přepíše http podzdroje na https (mixed content).
- `Content-Security-Policy-Report-Only` – testovací režim, pouze hlásí porušení (`report-uri` / `report-to`).

**X-Frame-Options** – `DENY` nebo `SAMEORIGIN`; starší hlavička proti clickjackingu (nahrazena CSP frame-ancestors, ale stále se posílá kvůli starým prohlížečům).

**X-Content-Type-Options: nosniff** – prohlížeč musí respektovat deklarovaný `Content-Type`, žádný MIME sniffing; blokuje skripty/styly se špatným typem. Chrání proti XSS přes nahrané soubory.

**Referrer-Policy** – např. `strict-origin-when-cross-origin` nebo `no-referrer`; omezuje, co se posílá v hlavičce `Referer` → brání úniku citlivých částí URL (session ID, tokeny pro reset hesla, vyhledávací dotazy).

**Permissions-Policy** (dříve Feature-Policy) – např. `camera=(), microphone=(), geolocation=()`; vypíná mocná API prohlížeče pro stránku i vložené iframy.

**Atributy cookies** (v `Set-Cookie`, nejde o samostatnou hlavičku, ale vždy se na ně ptají):
- `Secure` – cookie se posílá jen přes HTTPS.
- `HttpOnly` – není přístupná z JavaScriptu (`document.cookie`) → XSS nemůže ukrást session cookie.
- `SameSite=Strict|Lax|None` – zda se cookie posílá při cross-site požadavcích → ochrana proti **CSRF**. Lax je dnes výchozí hodnota prohlížečů.
- `Expires`/`Max-Age` – bez nich platí cookie do zavření prohlížeče (prohlížeč ale umí obnovit relaci i se session cookies → platnost kontrolovat i na serveru); `Domain` – bez něj jen pro daný host, s ním i pro subdomény; `Path`. `HttpOnly` brání čtení z JS, ale prohlížeč cookie k požadavkům z JS stejně připojí.
- Prefixy `__Host-` / `__Secure-`.

**Cross-Origin-*-Policy (COOP/COEP/CORP)** – izolace procesů, ochrana proti cross-origin únikům a postranním kanálům typu Spectre.

**CORS (Access-Control-Allow-Origin …)** – *uvolňuje* Same-Origin Policy; chybná konfigurace (`*` spolu s credentials, zrcadlení hlavičky Origin) je zranitelnost. Nejde o ochrannou hlavičku – zmiňte ji, abyste ukázali porozumění.

**Odstraněné/zastaralé:** `X-XSS-Protection` (XSS auditor byl z prohlížečů odstraněn, nastavuje se na `0`), `Public-Key-Pins` (HPKP – zastaralé, riziko „zazdění“ webu), `Expect-CT` (zastaralé, CT je nyní povinné).

**Same-Origin Policy** (základní koncept): skripty z originu A (schéma + host + port) nemohou číst data originu B. XSS je tak nebezpečné proto, že SOP obchází – kód běží *uvnitř* originu oběti.

### 1.3 Testování
- **securityheaders.com**, **Mozilla Observatory** (observatory.mozilla.org) – na cvičení cíl hodnocení **B a lepší**; webbkoll.dataskydd.net; vývojářské nástroje prohlížeče (záložka Network), `curl --head --verbose https://bis.vse.cz/`.
- TLS: **ssllabs.com** (cíl A/A+), testssl.sh, internet.nl, badssl.com (test reakcí prohlížeče na chybné certifikáty).
- Konfigurace serveru: Apache – modul `headers` (`a2enmod headers`), `Header always set Strict-Transport-Security "max-age=…"`; nginx `add_header … always;`. Pozor: aplikace jako adminer nebo LAM generují vlastní hlavičky. Přesměrování http→https s výjimkou `/.well-known/` (kvůli obnově certifikátu přes ACME): `RedirectMatch 301 ^/((?!\.well-known/).*)$ https://bisxxx.vse.cz/$1`.

### Osnova odpovědi
0. HTTP vs. HTTPS, MitM ve 2 krocích (dostat provoz přes sebe – Wi-Fi/eduroam; dostat se do TLS – podvržený certifikát, sslstrip/webinsis.cz), AiTM, krádež session cookie.
1. Přehled webových útoků (XSS, clickjacking, MITM/SSL stripping, CSRF, MIME sniffing; injection na straně serveru) – s příklady z InSIS.
2. Hlavičky = server dává pokyny prohlížeči, ochrana do hloubky.
3. HSTS – co, jak, problém první návštěvy, preload.
4. CSP – direktivy, nonce/hash, XSS, frame-ancestors.
5. X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, příznaky cookies.
6. Nástroje pro testování; co hlavičky nevyřeší (SQLi).

### Pravděpodobné doplňující otázky
- *Proč HSTS nechrání úplně první návštěvu?* → prohlížeč hlavičku ještě neviděl; preload list.
- *Může CSP nahradit escapování výstupu?* → Ne, je to druhá vrstva.
- *Rozdíl mezi XSS a CSRF?* → XSS: útočníkův kód běží na webu oběti; CSRF: prohlížeč oběti pošle na web podvržený požadavek, útočník ale nemůže číst odpověď.
- *Co je nonce v CSP?* → náhodná hodnota pro každou odpověď, spustí se jen skripty, které ji nesou.
- *Proti čemu HSTS nechrání?* → platný certifikát pro doménu, podvržená CA na zařízení, odkaz na podobnou doménu (insis-vse.cz).
- *Stačí SameSite=Lax proti CSRF?* → Ne vždy: útočník na jiné subdoméně stejné *site* (bisxxx.vse.cz) ho obejde; clickjacking; přidat CSRF token.
- *Jak se dá ukrást heslo do eduroam?* → falešný AP + RADIUS, klient nekontroluje jméno serveru a CA, MSCHAPv2 výzva/odpověď → slovníkový útok.
- *Chrání MFA proti AiTM?* → TOTP/SMS ne (útočník ukradne session cookie po MFA); FIDO2/passkey ano (podpis vázaný na doménu).

---

## 2. Distribuce klíčů

> *Distribuce klíčů pro symetrickou kryptografii – hybridní šifrování, dopředná bezpečnost (forward secrecy), výměna klíčů (domlouvání klíčů, key exchange). Distribuce veřejných klíčů. Problém distribuce veřejných klíčů, modely důvěry.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Session key** (relační klíč, klíč sezení) – náhodný symetrický klíč pro jednu relaci/zprávu.
- **KDC** (Key Distribution Center) – důvěryhodný server, který sdílí klíč s každým účastníkem a vydává relační klíče (Kerberos, Active Directory).
- **Key transport** (přenos klíče) vs. **key agreement / key exchange** (domlouvání klíče – obě strany klíč spočítají, nepřenáší se).
- **DH / DHE / ECDHE** – Diffie–Hellman; „E“ na konci = ephemeral (dočasné klíče pro každé spojení); EC = nad eliptickými křivkami.
- **Pre-master / master secret** – sdílené tajemství z výměny klíčů; z něj **KDF** (Key Derivation Function, např. HKDF) odvodí klíče pro šifru, MAC a IV.
- **FS / PFS** (Forward Secrecy / Perfect Forward Secrecy) – únik dlouhodobého klíče neodhalí minulé relace.
- **MitM** – útočník mezi stranami; **fingerprint** (otisk) – hash veřejného klíče pro ruční porovnání.
- **TOFU** (Trust On First Use), **WoT** (Web of Trust), **PKI** (Public Key Infrastructure), **CA** (certifikační autorita).
- **Trust** (důvěra ve vlastníka klíče, že dobře ověřuje cizí klíče) vs. **validity** (platnost – klíč opravdu patří uvedené osobě).
- **KEM** (Key Encapsulation Mechanism), **ML-KEM** – postkvantový KEM (dříve Kyber).

</details>

### 2.1 Problém distribuce klíčů
- **Symetrická kryptografie** (AES, ChaCha20) je rychlá, ale obě strany potřebují **stejný tajný klíč** – jak ho bezpečně získají? Při *n* účastnících je pro párové klíče potřeba **n(n−1)/2** klíčů (1000 uživatelů → cca 500 000 klíčů).
- Klasická řešení: fyzické doručení (kurýr, diplomatické zavazadlo), předem sdílené klíče, **důvěryhodná třetí strana / KDC** (*Key Distribution Center* – např. **Kerberos**: každý uživatel sdílí klíč jen s KDC, KDC vydává relační klíče/tikety; jediný bod selhání i důvěry).
- „Bezpečný kanál“ podle přednášky: jiný nezávislý kanál (heslo k souboru přes SMS – ne vždy bezpečné), osobní setkání, existující zašifrovaný kanál, odvození z dříve sdíleného tajemství (KDF), důvěryhodný prostředník (kurýr), KDC.
- **KDC podle Needhama–Schroedera** (základ Kerbera): KDC sdílí klíč s každým; Alice požádá KDC o relační klíč pro komunikaci s Bobem → dostane ho zašifrovaný svým klíčem + **ticket** (relační klíč zašifrovaný Bobovým klíčem) → ticket pošle Bobovi.
- **Asymetrická kryptografie** problém řeší: každý má pár klíčů; veřejný klíč lze zveřejnit. Asymetrická kryptografie je ale pomalá a vytváří nový problém: **autenticitu veřejného klíče** (je to opravdu Alicin klíč?).

### 2.2 Hybridní šifrování (*hybrid encryption*)
Kombinuje rychlost symetrické kryptografie s výhodami správy klíčů u asymetrické:
1. Odesílatel vygeneruje náhodný **relační klíč** (*session key*) K (např. AES-256).
2. Data zašifruje klíčem K (symetricky, rychle, libovolná velikost).
3. Klíč K zašifruje **veřejným klíčem** příjemce (RSA-OAEP) – „zapouzdření klíče“ (*key encapsulation*, KEM).
4. Odešle `E_pub(K) || E_K(data)`. Příjemce dešifruje K svým soukromým klíčem a poté data.
- Používá se v **OpenPGP / GPG, S/MIME** (pro více příjemců: K se šifruje zvlášť veřejným klíčem každého příjemce), ve starém TLS s RSA přenosem klíče, v JWE, age, HPKE.
- Moderní podoba: **KEM/DEM** (*Key Encapsulation Mechanism* + *Data Encapsulation Mechanism*), HPKE (RFC 9180).
- Slabiny podle přednášky: **hybridní šifrování nesplňuje dopřednou bezpečnost** (únik privátního klíče příjemce = dešifrování všech minulých zpráv) a samo neřeší **podvržení odesílatele** – Eve vytvoří vlastní relační klíč a zašifruje ho Bobovým veřejným klíčem → řešení: Alice zprávu **podepíše**. Pro každé šifrování nový klíč; pro více příjemců se relační klíč šifruje zvlášť pro každého.

### 2.3 Výměna klíčů / domlouvání klíčů (*key exchange / key agreement*)
- **Přenos klíče** (*key transport*): jedna strana klíč vytvoří a pošle ho zašifrovaný (RSA key transport v TLS ≤ 1.2).
- **Domlouvání klíče** (*key agreement*): obě strany přispějí a **odvodí** stejný klíč; samotný klíč se nikdy nepřenáší. **Diffie–Hellman (1976)**:
  - Veřejné parametry: velké prvočíslo *p*, generátor *g*.
  - Alice zvolí tajné *a*, pošle A = gᵃ mod p. Bob zvolí tajné *b*, pošle B = gᵇ mod p.
  - Oba spočítají K = Bᵃ = Aᵇ = gᵃᵇ mod p. Odposlouchávající vidí g, p, A, B, ale výpočet gᵃᵇ vyžaduje vyřešit **problém diskrétního logaritmu** (Diffie–Hellmanův problém).
  - **ECDH** – totéž na eliptických křivkách (X25519, P-256); menší klíče.
  - Samotný DH je **neautentizovaný → zranitelný vůči MITM** (Mallory provede DH s oběma stranami). Řešení: výměnu autentizovat – podepsat DH hodnoty (TLS: server podepisuje klíčem z certifikátu; SSH: klíč hostitele podepisuje hash výměny), nebo použít předsdílené klíče / hesla (PAKE).
- Odvozené tajemství prochází **KDF** (HKDF), která z něj vytvoří skutečné klíče pro šifrování/MAC. Postup: DHE/ECDHE → (pre-)master secret → KDF (+ nonce/random obou stran) → klíče a IV pro šifru (zvlášť klient→server a server→klient) a klíč pro MAC. V TLS se místo KDF říká PRF.
- Doporučení přednášky: zprávy DH podepsat dlouhodobými klíči; klíče **často obnovovat** (menší škoda, méně šifrového textu pro kryptoanalýzu); po skončení komunikace dočasné klíče **smazat** (v TLS je konec snadno poznat).
- Domácí úkol z přednášky: *stačí, aby podepisovala jen jedna strana?* → v TLS stačí server (klient je pak jistý, s kým mluví), klient se autentizuje jinak (heslem v aplikaci, certifikátem).
- Kde je FS obtížná: **offline komunikace** (e-mail – rozšířené řešení není); **messengery** – kdy končí komunikace? Signal řeší **double ratchet** (klíč se mění s každou zprávou); **skupiny** – nový člen nemá číst staré zprávy, odešlý nové: Signal O(N), **MLS** (RFC 9420) O(log N) a podporuje offline členy; Matrix E2EE prakticky do ~40 členů.
- Postkvantová kryptografie: **ML-KEM (Kyber, FIPS 203)**, hybridní X25519+ML-KEM-768 je již výchozí v TLS 1.3 v Chrome/Firefoxu a v OpenSSH (sntrup761x25519, mlkem768x25519).

### 2.4 Dopředná bezpečnost (*forward secrecy*, PFS)
- Vlastnost: **kompromitace dlouhodobých klíčů (např. soukromého RSA klíče serveru) neumožní dešifrovat dříve zaznamenané relace.**
- Problém, který řeší: při RSA přenosu klíče útočník roky nahrává provoz („harvest now, decrypt later“); jakmile klíč serveru unikne (Heartbleed, soudní příkaz, ukradená záloha), dešifruje všechny minulé relace.
- Dosahuje se jí pomocí **efemérního Diffie–Hellmana (DHE, ECDHE)**: nový náhodný DH pár klíčů pro každou relaci, po použití smazán. Dlouhodobý klíč se používá **pouze k podpisu/autentizaci**, nikdy k šifrování relačního klíče.
- TLS 1.3 (EC)DHE **vyžaduje** → vždy dopředně bezpečné (kromě obnovení relace jen s PSK). V TLS 1.2 sady `ECDHE-RSA-…` PFS poskytují, `RSA-…` (statická RSA výměna) ne. SSH používá vždy efemérní DH.
- Související pojem: **post-compromise security / future secrecy** (double ratchet v Signalu se po kompromitaci „zahojí“).

### 2.5 Distribuce veřejných klíčů – problém
Veřejné klíče jsou veřejné, ale **příjemce si musí být jistý, že klíč patří deklarovanému vlastníkovi** – jinak hrozí MITM: Mallory vám dá svůj klíč označený jako „Alice“. Důvěrnost není potřeba, potřeba je **autenticita a integrita**.

**Příklady útoků na distribuci veřejných klíčů (přednáška 4):**
1. **S/MIME:** Mallory si založí soukromou CA, vydá certifikát s `alice@example.com`, upraví e-mail a podepíše ho. Jednodušší varianta: pošle e-mail bez podpisu – Bob si nemůže nastavit „vše od Alice musí být podepsané“ a Alice nemůže nikde zveřejnit, že podepisuje vše.
2. **HTTPS:** MitM (podvržená brána, DNS, falešná Wi-Fi) + vlastní CA a certifikát pro `insis.vse.cz` – podpisy sedí, ale prohlížeč CA nezná → varování; downgrade na HTTP dnes většinou nefunguje (HSTS); platný certifikát pro jiné jméno; obrana CT logy.
3. **SSH:** podvržený DNS / provoz přes útočníka → útočník pošle svůj veřejný klíč → klient zobrazí upozornění („kolik % studentů potvrdí nový klíč pro bis.vse.cz?“).
4. **PGP:** útočník nahraje na keyserver klíč se jménem „Luboš Pavlíček <pavlicek@vse.cz>“ a podepíše e-mail s podvrženým odesílatelem.

Způsoby distribuce: osobní předání, ověření otisku (*fingerprint*) jiným kanálem (telefon, vizitka, QR kód), keyservery (keys.openpgp.org, vlastní keyserver předmětu), DNS (DANE/TLSA, SSHFP, OPENPGPKEY), WKD (Web Key Directory), certifikáty.

### 2.6 Modely důvěry (*trust models*)
1. **Přímá důvěra / ruční ověření** – otisk ověříte osobně. Neškáluje.
2. **TOFU – Trust On First Use** – klíč přijmete napoprvé, zapamatujete si ho a při změně dostanete varování. **SSH** `known_hosts`, bezpečnostní čísla v Signalu. Slabé při prvním kontaktu. Přednáška: problémy TOFU – jak ověřit klíč při 1. přihlášení? a na změnu klíče uživatelé obvykle reagují tak, že ji bez ověření přijmou. TOFU v OpenPGP e-mailu: uloží se pár klíč–e-mail (zatím neplatný), s počtem vyměněných e-mailů roste důvěra; jiný klíč pro stejnou adresu → budovat od začátku nebo odmítnout jako MitM. Analogie: seznámíte se s Alicí – který účet na Facebooku je ten její?

*Model důvěry* (definice z přednášky) = skupina pravidel pro rozhodnutí, zda veřejný klíč je platný a patří uvedenému subjektu. Přednáška uvádí tři: TOFU (SSH), Web of Trust (PGP), certifikáty a PKI.
3. **Hierarchický model – PKI s certifikačními autoritami** – důvěryhodná třetí strana (CA) podepíše **certifikát** svazující identitu ↔ veřejný klíč; kotvy důvěry (*trust anchors*) = kořenové CA předinstalované v OS/prohlížeči. Škáluje, ale důvěřujete *každé* CA (kterákoli CA může vydat certifikát pro jakoukoli doménu → zmírňuje **Certificate Transparency**, DNS záznamy CAA). X.509, TLS, eIDAS.
4. **Síť důvěry** (*Web of Trust*) – **PGP**: uživatelé si navzájem podepisují klíče (key signing parties); důvěra je tranzitivní a má úrovně (owner trust: full/marginal; klíč je platný, je-li podepsán 1 plně nebo 3 částečně důvěryhodnými). Decentralizované, bez jediné autority, ale pro běžné uživatele obtížné, prozrazuje sociální graf, špatná revokace.
   - **Detail OpenPGP (cvičení 10):** u každého klíče se rozlišuje **trust** (důvěra ve vlastníka při ověřování dalších klíčů): unknown / never / marginal / full / ultimate (ultimate jen vlastní klíč) a **validity** (platnost klíče): klíč je platný, pokud ho podepíšete sami, nebo je podepsán **1 plně** nebo **≥ 3 částečně** důvěryhodnými klíči a cesta není delší než **5 kroků** (výchozí trust-model, lze měnit). `gpg --check-trustdb` vypíše úrovně depth 0, 1, 2… Podpis klíče má úroveň ověření 0–3 (jen podpůrný význam) a varianty `lsign` (lokální, neexportovatelný) a `nrsign` (neodvolatelný).
   - **Kontaktní ověření (key signing) v 8 krocích:** Bob vytiskne štítek s údaji klíče (fingerprint) → setkání, Alice převezme štítek → ověří jméno proti úřednímu dokladu → doma získá Bobův klíč (e-mail, keyserver) a porovná ho se štítkem → klíč podepíše, podpis **zašifruje Bobovým klíčem** a pošle na e-mail uvedený v klíči → Bob podpis dešifruje (dokáže, že má e-mail i privátní klíč), uloží ho do klíčenky a pošle Alici / na keyserver → Alice ho uloží. Ověří se tak jméno, e-mailová adresa i držení privátního klíče.
   - Útok z poznámek lektora: uživatel si nechá podepsat klíč a pak k němu přidá další uid `president@whitehouse.gov` → podpisy se vztahují **ke konkrétnímu uid**, nové uid podepsané není.
   - Model WoT podle lektora „vede k CA“ – v praxi lidé důvěřují několika uzlům, které ověřují mnoho klíčů.
5. Další: **bridge CA / křížová certifikace**, **DANE** (DNSSEC jako kotva důvěry), **key transparency** (logy, do kterých lze jen přidávat – WhatsApp, CONIKS), řešení na bázi blockchainu.

### Osnova odpovědi
Problém (n²) → KDC → asymetrická kryptografie → hybridní šifrování (kroky, PGP) → přenos klíče vs. domlouvání klíče → DH (matematika, MITM, autentizace) → dopředná bezpečnost (efemérní klíče, TLS 1.3) → problém autenticity veřejného klíče → modely důvěry (přímá, TOFU, PKI, WoT, DANE).

### Pravděpodobné doplňující otázky
- *Proč nešifrujeme data přímo pomocí RSA?* Pomalé, omezená velikost (< velikost klíče), bez paddingu deterministické.
- *Je samotný DH bezpečný proti MITM?* Ne – potřebuje autentizaci.
- *Má TLS 1.2 dopřednou bezpečnost?* Jen se sadami ECDHE/DHE.
- *Splňuje hybridní šifrování (PGP) dopřednou bezpečnost?* Ne.
- *Jaký je rozdíl mezi trust a validity v PGP?* Viz 2.6.
- *Jak se do PGP klíče podepsaného jinými dá podvrhnout nová e-mailová adresa?* Přidá se nové uid – to ale podepsané není.
- *Zašifruji e-mail PGP pro abc@vse.cz, příjemce si ho přepošle na gmail – půjde dešifrovat?* Ano, šifruje se pro klíč, ne pro adresu.

---

## 3. Single sign-on

> *SSO – základní vlastnosti, bezpečnost. SSO na webu – protokoly SAML, OAuth2, OpenID Connect.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **SSO** (Single Sign-On) – jedno přihlášení pro více nezávislých, ale souvisejících systémů.
- **IdP** (Identity Provider) – poskytovatel identity, ověřuje uživatele; **SP** (Service Provider) / **RP** (Relying Party) – aplikace, která IdP důvěřuje; **OP** (OpenID Provider) – IdP v OIDC.
- **SAML** (Security Assertion Markup Language) – XML standard; **assertion** – podepsané tvrzení IdP o uživateli; **ACS** (Assertion Consumer Service) – URL u SP, kam se assertion posílá; **metadata** – popis IdP/SP včetně certifikátů.
- **OAuth 2.0** – rámec pro delegaci oprávnění (autorizace); **access token**, **refresh token**, **scope** (rozsah oprávnění), **PKCE** (Proof Key for Code Exchange).
- **OIDC** (OpenID Connect) – autentizace nad OAuth 2.0; **ID token** – **JWT** (JSON Web Token) s údaji o přihlášení; **claims** – položky tokenu.
- **Front channel** (přes prohlížeč, přesměrováním) vs. **back channel** (přímé volání server–server).
- **Federace** – skupina IdP a SP se vzájemnou důvěrou (eduID.cz, eduGAIN); **Shibboleth** – implementace SAML v akademické sféře; **ADFS** – SAML/WS-Fed od Microsoftu; **Kerberos** – SSO v lokální síti (tikety).
- **NIA** – Národní bod pro identifikaci a autentizaci (Identita občana).
- **Bearer token** – kdo token drží, ten ho může použít.

</details>

> **Pozor – „InSIS NENÍ SSO !!!“** (slide přednášky). InSIS je aplikace (SP) s vlastní relací v cookies. SSO je až přihlášení do InSIS přes jiného poskytovatele identity (M365, NIA).

### 3.1 Základní vlastnosti
- **SSO** = uživatel se autentizuje **jednou** u **poskytovatele identity** (*Identity Provider, IdP*) a poté přistupuje k mnoha **poskytovatelům služeb** (*Service Providers, SP / Relying Parties, RP*) bez opětovného zadávání údajů. Aplikace **nikdy nevidí heslo**; dostávají podepsané **tvrzení/token** (*assertion/token*) o identitě uživatele.
- Odlište od **centralizované autentizace** (LDAP/RADIUS bez Kerbera): všude stejné heslo, ale každá aplikace si ho vyžádá a ověří proti centrálnímu adresáři → aplikace heslo *vidí* (viz otázka 19).
- Role: **uživatel/subjekt**, **user agent (prohlížeč)**, **IdP** (např. Shibboleth/ADFS na VŠE, Microsoft Entra ID, Google, NIA), **SP/RP** (InSIS, Moodle…). Důvěra mezi IdP a SP se nastavuje předem (výměna metadat, certifikáty, registrace klienta). **Federace** = mnoho IdP a SP, kteří si navzájem důvěřují (eduID.cz, eduGAIN, eduroam).

**Výhody:** jedno silné přihlášení (MFA lze vynutit centrálně), méně hesel → méně jejich opakovaného používání, heslo vidí jen IdP (menší plocha pro phishing, aplikace ho nemohou vyzradit), centrální správa účtů a jejich rušení (odcházejícímu zaměstnanci se účet zablokuje na jednom místě), audit, pohodlí uživatele.

**Nevýhody / rizika:** **jediný bod selhání** (výpadek IdP = nic nefunguje), **jediný bod kompromitace** („klíče od království“ – ukradená relace nebo účet u IdP dává přístup ke všemu), phishing přihlašovací stránky IdP, soukromí (IdP ví, kam se přihlašujete – sledování; zmírňují párové pseudonymní identifikátory), složitost implementace (chyby ve validaci podpisů, XML signature wrapping), jednotné odhlášení (*single logout*) je obtížné.

**Výhody podle přednášky:** oddělení provozu aplikace od správy autentizace; útok na jednu aplikaci neprozradí hesla; méně jmen a hesel; úspora času; méně podpory (reset hesel); v některých řešeních i cloud a autorizace API.

### 3.1a Tři úrovně autentizace v aplikacích (přednáška 7)
1. **Každá aplikace má vlastní účty** – snadno se programuje a instaluje; ale mnoho jmen/hesel, rušení účtů (na kterém serveru všude?), obtížně se doplňuje MFA nebo certifikáty.
2. **Centralizovaná autentizace** (LDAP, viz otázka 19) – stejná identita i verifikátor, jednodušší zakládání a rušení; ale uživatel musí **důvěřovat tvůrcům všech aplikací** (vidí heslo), útok na jednu aplikaci kompromituje údaje pro všechny, obtížně použitelné mimo organizaci, **nepoužitelné pro cloud a API** ani pro služby pro veřejnost (e-shopy).
3. **SSO.**
- Jak aplikace drží přihlášení: IMAP – login po navázání spojení, odhlášení koncem TCP/TLS spojení (problémy: rozhraní pro automatizované hádání hesel, jak přidat MFA?, aplikace má uložené heslo → řeší OAuth2). Web: spojení po celou dobu relace neexistuje → HTTP autentizace (jméno + heslo s každým požadavkem) nebo **session cookie** (InSIS).
- **Typy SSO:** (a) „webové“ přes cookies v rámci domény – LemonLDAP::NG, CAS (handler zachytí požadavek → přesměruje na portál → autentizace → SSO cookie s klíčem relace → handler ji ověří a předá aplikaci údaje v HTTP hlavičkách); výhody: heslo neunikne v aplikacích, snadno MFA; nevýhody: nefunguje mimo organizaci (cookies jsou vázané na doménu), ne pro API, ne pro veřejnost, není standardizované. (b) **federované protokoly** – SAML, OpenID Connect. (c) **Kerberos** – lokální sítě (Unix, Active Directory).

**Historie (tabulka přednášky):**

| Protokol | Rok | Poznámka |
|---|---|---|
| SAML 2.0 | 2002–2005 | Komplexní, firmy, cloud; neřeší API |
| WS-Federation | 2009 | WS-*, zjednodušený SAML (Microsoft) |
| OpenID (2.0) | 2005 (2006) | Pro zákazníky; AOL 2007, Yahoo/Google 2008; dnes téměř nepoužívaný |
| OAuth 1.0 | 2007 | Autorizace API |
| OAuth 2.0 | 2012 | Google, Facebook |
| OpenID Connect | 2014 | Autentizace nad OAuth 2.0 |

### 3.2 SAML 2.0 (Security Assertion Markup Language)
- Standard OASIS (2005), **založený na XML**, typický ve firmách a akademické sféře (Shibboleth, eduID.cz, NIA, ADFS).
- **Assertion** = XML dokument podepsaný IdP (XML Signature) obsahující: Issuer, Subject (NameID), Conditions (NotBefore/NotOnOrAfter, Audience), **AuthnStatement** (kdy a jak se uživatel autentizoval – AuthnContextClassRef), **AttributeStatement** (e-mail, jméno, příslušnost…). Může být šifrovaný (XML Encryption).
- Bindings: HTTP-Redirect, **HTTP-POST**, Artifact. Profily: Web Browser SSO.
- **Tok iniciovaný SP:**
  1. Uživatel otevře SP (InSIS) → není přihlášen.
  2. SP vytvoří `AuthnRequest` a **přesměruje** prohlížeč na IdP (případně přes discovery service / WAYF – „where are you from“).
  3. IdP uživatele autentizuje (heslo + MFA) – nebo využije existující relaci u IdP (to je ta část „SSO“).
  4. IdP vytvoří **podepsanou SAML Response s Assertion** a pošle ji přes prohlížeč (automaticky odesílaný HTML formulář, HTTP POST) na URL **Assertion Consumer Service** u SP.
  5. SP ověří podpis (certifikát IdP z metadat), audience, platnost, InResponseTo a poté vytvoří vlastní lokální relaci.
- Komunikace mezi IdP a SP probíhá **přes prohlížeč** (*front channel*) – přímé spojení není potřeba.
- Bezpečnostní problémy: útoky XML Signature Wrapping, replay (používat ID, krátkou platnost), podpisy je nutné správně validovat.

### 3.3 OAuth 2.0
- RFC 6749 (2012). **Jde o rámec pro AUTORIZACI (delegaci), NIKOLI o autentizační protokol!** Klasická zkoušková past.
- Problém: aplikace (např. služba pro tisk fotek) chce přistupovat k vašim fotkám u Googlu, **aniž by dostala vaše heslo ke Googlu**. OAuth jí dá omezený **přístupový token** (*access token*) s **rozsahy** (*scopes*, např. `photos.read`) na omezenou dobu.
- Role: **Resource Owner** (uživatel), **Client** (aplikace), **Authorization Server** (vydává tokeny), **Resource Server** (API, které drží data).
- **Authorization Code Grant (+ PKCE)** – doporučený tok:
  1. Klient přesměruje uživatele na autorizační server `/authorize?response_type=code&client_id=…&redirect_uri=…&scope=…&state=…&code_challenge=…`.
  2. Uživatel se přihlásí a **udělí souhlas** s rozsahy.
  3. AS přesměruje zpět na `redirect_uri` s krátkodobým **autorizačním kódem** (+ `state` jako ochrana proti CSRF).
  4. Klient vymění kód (+ client secret / `code_verifier` u PKCE) za **access token** (+ refresh token) na `/token` přímým voláním po zadním kanálu (*back channel*).
  5. Klient volá API s `Authorization: Bearer <access_token>`.
- Další granty: Client Credentials (stroj–stroj), Device Code (televize), Refresh Token; **granty Implicit a Password (ROPC) jsou zastaralé** (OAuth 2.1 / Security BCP).
- Tokeny: **bearer tokeny** – kdokoli je drží, může je použít (je nutné je chránit, TLS, krátká životnost); mohou být neprůhledné (*opaque*) nebo **JWT**. Tokeny vázané na odesílatele: DPoP, mTLS.
- **PKCE** (*Proof Key for Code Exchange*) brání zachycení autorizačního kódu (mobilní aplikace, SPA).
- **Příklad z přednášky – WriteAPaper.com:** aplikace pro psaní článků volá (a) famousquotes.com – volání na základě registrace aplikace, bez souhlasu uživatele; (b) documents.com – volání **jménem uživatele**, který povolí jen některé operace (vypsat, otevřít, vytvořit, aktualizovat dokument), ale ne smazat, změnit heslo či zrušit účet; mobilní verze aplikace může mít jiná oprávnění. Špatná řešení: dát aplikaci heslo; univerzální klíč; obtížně spravovatelné: zvláštní heslo/token pro každou aplikaci. Reálné příklady: diagrams.net, coggle.it.
- **Thunderbird + Office 365:** klient si token pamatuje (např. 3 měsíce, prodlužuje se) – „Čtete poštu na mobilu? Kdy jste naposledy zadali heslo?“ Klient je jednoduchý, složitost je na AS a RS; AS klasifikuje aplikace (whitelist / greylist / blacklist). Nevýhoda OAuth 2: mnoho volitelných částí → nesrozumitelnost a nekompatibilita implementací.

### 3.4 OpenID Connect (OIDC)
- 2014, **autentizační vrstva nad OAuth 2.0**. Přidává **ID Token** – **JWT** (JSON Web Token, podepsaný JWS) vydaný **OpenID Providerem**, obsahující tvrzení (*claims*) o autentizaci: `iss` (vydavatel), `sub` (stabilní ID uživatele), `aud` (client_id), `exp`, `iat`, `nonce`, `auth_time`, `acr`/`amr` (úroveň záruky / použité metody), volitelně e-mail, jméno.
- Scope `openid` spouští OIDC; standardní scopes `profile`, `email`; **UserInfo endpoint**; **Discovery** (`/.well-known/openid-configuration`) a **JWKS** (veřejné klíče pro ověření podpisu); dynamická registrace klientů.
- Používá ho „Přihlásit se přes Google/Microsoft/Apple“, Entra ID, Keycloak a podporuje ho i NIA.
- Struktura JWT: `base64url(header).base64url(payload).base64url(signature)` – podepsaný, **nešifrovaný** (přečíst ho může kdokoli!).
- Tok podle přednášky: klient (RP) → OP; OP uživatele autentizuje; vrátí **ID token** a obvykle i **access token**; klient s access tokenem požádá o další údaje (UserInfo). Konfigurace VŠE: `https://login.microsoftonline.com/vse.onmicrosoft.com/.well-known/openid-configuration`.

### 3.4a SAML a federace na VŠE (příklady z přednášky)
- SAML přes HTTP POST, XML, předává atributy (e-mail, skupiny), podnikové prostředí; volba IdP – Shibboleth (CESNET), M365, NIA; souhlas s předáním údajů. SP musí mít certifikát IdP a IdP certifikát SP; podepisují (a mohou šifrovat) požadavky i odpovědi. Nevýhoda: **neřeší API**.
- **Shibboleth** = SAML 2.0 + definované atributy + výběr IdP (discovery service); akademická federace **eduID.cz**; mezi každým IdP a SP se domlouvá autentizace a atributy; **eduGAIN** – nadstavba mezi federacemi, základní atributy se nemusí domlouvat. **ADFS** = SAML od Microsoftu (cvičení: přihlášení na adobe.com školním účtem a sledování přesměrování v DevTools).
- Služby VŠE přes SAML: tcs.cesnet.cz (osobní certifikáty), owncloud, filesender (CESNET), eduroam.vse.cz/heslo (nastavení hesla), M365, NIA.
- SAMLRequest v URL = base64 + deflate `AuthnRequest`; odpověď = XHTML formulář s `SAMLResponse`, který JavaScript odešle metodou POST na ACS.

### 3.5 Srovnání

| | SAML 2.0 | OAuth 2.0 | OpenID Connect |
|---|---|---|---|
| Účel | Autentizace (+ atributy) | **Autorizace / delegovaný přístup** | Autentizace nad OAuth |
| Formát | XML, XML Signature | Tokeny (často JWT), JSON | JSON, JWT ID token |
| Typické použití | Firemní/akademické webové SSO, federace | Přístup aplikací třetích stran k API | Moderní přihlašování na webu a v mobilu |
| Vhodnost pro mobil/SPA | Slabá | Dobrá | Dobrá |

Další SSO: **Kerberos** (doména Windows/AD – tikety, TGT, SSO v intranetu), CAS, WS-Federation.

### Osnova odpovědi
Definice + role (IdP/SP, assertion) → výhody/nevýhody + bezpečnost (SPOF, MFA, phishing) → 3 úrovně (vlastní účty / centralizovaná / SSO), „InSIS není SSO“ → typy SSO (cookies, federace, Kerberos) → tok SAML (nakreslit) → OAuth2 (autorizace! role, code flow, tokeny, scopes, PKCE) → OIDC (ID token, claims v JWT) → srovnání → praxe: přihlášení na VŠE, NIA používá SAML.

### Pravděpodobné doplňující otázky
- *Je OAuth2 autentizační protokol?* Ne – delegace autorizace; autentizaci přidává OIDC.
- *Proč SAML assertion nese prohlížeč, a ne přímé volání mezi servery?* SP a IdP se nemusí navzájem vidět; front channel; integritu chrání podpis.
- *Jaké je riziko bearer tokenu?* Krádež = vydávání se za uživatele.
- *Je přihlášení přes NIA SSO?* Ano – federované SSO, SAML 2.0 (viz Příloha A).
- *Je InSIS SSO?* Ne – je to aplikace; SSO je přihlášení do ní přes M365/NIA.
- *Proč nestačí SSO přes cookies (LemonLDAP, CAS) pro cloud?* Cookies jsou vázané na doménu, nefunguje mimo organizaci ani pro API.
- *Proč Thunderbird po přihlášení k O365 nepotřebuje heslo?* Má uložený OAuth 2 refresh token.

---

## 4. Proxy servery, IDS a IPS

> *Forwarding a reverse proxy servery. Rozdíl mezi proxy a NAT. IDS na síti a počítačích (HIDS), IPS. Jak pracuje antivirový program?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Forward proxy** (dopředná, klientská) – zastupuje klienty směrem do internetu; **reverse proxy** (reverzní) – stojí před servery a zastupuje je.
- **SOCKS** – obecný proxy protokol (nerozlišuje aplikační protokol); **HTTP CONNECT** – vytvoření TCP tunelu přes HTTP proxy; **WPAD / PAC** – automatické nastavení proxy (JavaScript s pravidly).
- **NAT** (Network Address Translation) – přepis adres (a portů – PAT) v hlavičkách paketů; **SNAT/masquerade**, **DNAT/port forwarding**.
- **IDS / IPS** (Intrusion Detection / Prevention System) – detekce / detekce + automatická reakce; **NIDS** (síťový), **HIDS/HIPS** (na hostiteli).
- **WAF** (Web Application Firewall); **RASP** (Runtime Application Self-Protection) – ochrana uvnitř běžící aplikace.
- **FIM** (File Integrity Monitoring) – kontrola hashů souborů; **EDR/XDR** (Endpoint / Extended Detection and Response); **SIEM** (Security Information and Event Management) – sběr a korelace logů; **SOC** – bezpečnostní dohledové centrum.
- **Signatura** – vzor známého útoku; **anomálie** – odchylka od běžného chování (baseline); **threat intelligence** – informace o hrozbách (reputace IP, C2 servery).
- **C2** (Command and Control) – řídicí server malwaru; **exfiltrace** – vynášení dat; **fileless malware** – běží jen v paměti; **process injection** – vložení kódu do jiného procesu.
- **False positive** (falešný poplach) / **false negative** (přehlédnutý útok); **SPAN/mirror port, TAP** – kopie provozu pro sondu.
- **Karanténa** – izolace podezřelého souboru antivirem.

</details>

### 4.1 Proxy server
Prostředník, který **ukončí spojení** od klienta a jeho jménem **otevře nové spojení** k cíli; pracuje na **aplikační vrstvě** (L7) – rozumí protokolu (HTTP, SMTP, DNS…).

**Dopředná proxy** (*forward proxy*) – stojí před **klienty** (firemní/školní síť), klienti se přes ni připojují do internetu.
- Použití: filtrování obsahu (blokování kategorií, webů s malwarem), **cachování** (Squid), řízení přístupu a autentizace uživatelů, logování/audit, **skrytí interních adres**, řízení šířky pásma, DLP, antivirová kontrola stahovaných souborů.
- Explicitní (nastavená v prohlížeči/PAC/WPAD) vs. **transparentní** (provoz přesměruje router/firewall).
- HTTPS: proxy vidí jen `CONNECT host:443` (doménu přes SNI), pokud neprovádí **TLS interception** (MITM s firemní kořenovou CA nainstalovanou na klientech) – kompromis mezi soukromím a bezpečností.
- Anonymizační proxy (skrývají IP klienta před serverem).
- **Podle přednášky:** požadavek na forward proxy obsahuje **celé URL** (ne jen cestu), proxy otevře **nové TCP spojení ze své IP adresy**. Klient musí mít nastavený protokol a adresu proxy – ručně (aplikace, OS) nebo přes **WPAD** (stáhne JavaScript s pravidly → lze zneužít k MitM: kdo podvrhne WPAD, směruje provoz přes sebe).
- **HTTP proxy protokol** (porty 3128/8080, odvozený z HTTP; pro HTTP i HTTPS) vs. **SOCKS** (obecný, nerozlišuje protokoly, aplikace ho musí podporovat; `ssh -D` vytvoří SOCKS proxy; **Tor** poskytuje SOCKS rozhraní).
- HTTPS přes forward proxy: **TCP tunel** (`CONNECT` – TLS spojení je mezi prohlížečem a cílem, proxy do obsahu nevidí) nebo **inspekce obsahu** (MitM s firemní CA).
- Kdy forward proxy (přednáška): filtrování přístupu, filtrování obsahu (reklamy – Privoxy, sociální sítě), urychlení (někdy), prokázání souladu, skrytí interní sítě (částečně, obvykle to dělá NAT), anonymizace (vhodnější je VPN). **Na VŠE** forward proxy pro některé servery a IoT – povolené jen aktualizace, zbytek blokován.
- **Webové proxy** (proxyium, croxyproxy, kproxy…) – anonymní procházení, test přístupu „ze světa“; stránky se mohou rozbít; **provozovatel vidí vše včetně hesel** – „kdo provozuje free proxy a z čeho to financuje?“

**Reverzní proxy** (*reverse proxy*) – stojí před **servery**, klienti z internetu si myslí, že komunikují přímo se serverem.
- Použití: **ukončení TLS** (certifikáty na jednom místě), **rozkládání zátěže** (*load balancing*), cachování/CDN (Cloudflare, Akamai), **WAF** (web application firewall – ModSecurity), skrytí topologie backendu, komprese, zmírnění DDoS, jediný vstupní bod pro mnoho backendových aplikací (směrování podle cesty/hostitele), autentizační brána.
- Příklady: nginx, HAProxy, Apache mod_proxy, Traefik, Cloudflare.
- Přednáška: load balancing (TCP multiplexing), TLS (SSL offload / acceleration), caching, **sloučení obsahu více aplikací** pod jedno jméno, aplikační firewall, autentizace/SSO. Součástí proxy bývá cache.
- **Ze cvičení (Apache):** `ProxyPass /sks/ http://localhost:11371/` (keyserver pod cestou webu), `ProxyPass /jenkins/ ajp://localhost:8009/jenkins/` (Java), PHP přes **php-fpm** (`proxy_fcgi`), `ProxyPassReverse` přepisuje hlavičky (Location). **`ProxyRequests Off`** – jinak by server fungoval jako otevřená forward proxy pro kohokoli.

### 4.2 Proxy vs. NAT
| | Proxy | NAT |
|---|---|---|
| Vrstva | Aplikační (L7) (SOCKS ≈ relační L5) | Síťová/transportní (L3/L4) |
| Spojení | **Dvě samostatná spojení** (klient–proxy, proxy–server); proxy ukončuje TCP | **Jedno spojení**, pakety se jen přepisují (IP adresy/porty v hlavičkách) |
| Znalost protokolu | Rozumí protokolu, může zkoumat/měnit obsah, cachovat, autentizovat uživatele, logovat URL | Obsahu nerozumí (kromě pomocníků ALG, např. pro FTP) |
| Konfigurace klienta | Často explicitní konfigurace | Pro klienty transparentní |
| Účel | Bezpečnost, filtrování, cachování | Hlavně šetření adres (nedostatek IPv4), vedlejším efektem je skrytí interních hostitelů |
| Výkon | Náročnější | Velmi rychlý |

Typy NAT: SNAT/maškaráda (mnoho interních → jedna veřejná IP, PAT), DNAT/přesměrování portů (zpřístupnění interního serveru). **NAT není ze své podstaty bezpečnostní mechanismus**, i když vedlejším efektem blokuje nevyžádaná příchozí spojení (stavové sledování).

**NAT podle přednášky:** primárně úspora IPv4; server vidí jen externí adresu; obvykle se mění i zdrojový port; částečná anonymizace/skrytí; částečně filtruje příchozí provoz; NAT lze detekovat. Otázky lektora: *Jak povolit příchozí spojení na server za NATem?* (statické/dynamické přesměrování portu – DNAT, UPnP). *Jak spolu komunikují dva počítače v různých privátních sítích?* (prostupování NATem – STUN/TURN, prostředník). *Pozná ulozto.cz s limitem 1 stahování na PC počítače za jedním NATem?* (ne podle IP, jen podle cookies/účtu). *Jak se liší NAT, proxy a firewall?* – NAT přepisuje adresy (jedno spojení), proxy ukončuje spojení a otevírá nové (rozumí protokolu), firewall rozhoduje, zda komunikaci povolit.

### 4.3 IDS / IPS
- **IDS – Intrusion Detection System**: *monitoruje* a **upozorňuje** (pasivní). Dostává kopii provozu (SPAN/mirror port, TAP) → při jeho selhání nemá dopad na síť, ale útok zastavit nedokáže.
- **IPS – Intrusion Prevention System**: **inline**, může **blokovat/zahazovat** pakety, resetovat spojení, blokovat IP. Riziko: falešné poplachy blokují legitimní provoz, latence, musí být vysoce dostupný (fail-open vs. fail-closed).
- Přednáška: IDS = detekce a notifikace („alarm“, sonda, obvykle nezpomaluje provoz); IPS = detekce + **automatická reakce** (zahodí pakety, ukončí komunikaci, zablokuje IP, restartuje proces), trochu zvyšuje latenci, může blokovat legitimní provoz. **Čisté IDS je dnes vzácné – obvykle kombinace.**

**Co se detekuje (výčet z přednášky):** skenování portů, DDoS / neobvyklé množství požadavků, zneužití známé zranitelnosti, komunikace s podezřelým serverem (malware, phishing, **C2**), neobvyklý odliv dat (exfiltrace), hromadné šifrování souborů (ransomware), spuštění příkazového řádku z aplikace, vkládání kódu do jiného procesu, neoprávněná úprava systémových souborů, krádež přihlašovacích údajů z paměti, eskalace oprávnění, XSS, SQL injection, hádání hesel.

**Umístění (tabulka přednášky):**

| Kde | Jak | Co vidí / příklady |
|---|---|---|
| Síť – firewall | Hraniční firewally, routery | Fortinet, Cisco FirePower (NGFW s IPS) |
| Síť – sonda | Průchozí (inline) nebo mirroring portu | Suricata, Snort, Zeek |
| Operační systém – HIDS/HIPS | Agent na hostiteli | Systémová volání, registry, soubory, procesy, lokální spojení – Wazuh, OSSEC |
| Aplikace – WAF | Reverse proxy nebo modul v aplikaci | SQLi, XSS, API – ModSecurity, Cloudflare WAF |

**Podle umístění:**
- **NIDS** (síťový) – analyzuje síťový provoz v segmentu (Snort, **Suricata**, Zeek/Bro). Do šifrovaného provozu nevidí (jen metadata, otisky TLS JA3/JA4, SNI).
- **HIDS** (hostitelský) – běží na hostiteli: sleduje logy, **integritu souborů** (hashe systémových souborů – AIDE, Tripwire, OSSEC/Wazuh), systémová volání, procesy, registry, pokusy o přihlášení. Vidí dešifrovaná data a lokální události. Příklad ze cvičení: **fail2ban** (čte autentizační logy, banuje IP s mnoha neúspěšnými SSH přihlášeními – vlastně jednoduchý HIPS).
- Moderní: **EDR/XDR** (Endpoint Detection & Response), **SIEM** (centrální korelace logů – Splunk, Elastic, Wazuh), SOC.

**Metody detekce:**
1. **Na základě signatur** (*misuse detection*) – vzory známých útoků (sekvence bajtů, regulární výrazy, pravidla Snortu). Přesné, málo falešných poplachů, ale nedetekuje **zero-day** / upravené útoky; vyžaduje aktualizace.
2. **Na základě anomálií** (behaviorální) – naučí se základní úroveň normálního chování (objemy provozu, protokoly, časy) a upozorní na odchylky (statistika, ML). Odhalí neznámé útoky, ale **mnoho falešných poplachů**, období učení, útočník může základní úroveň pomalu „otrávit“.
3. **Stavová analýza protokolů / na základě specifikace** – kontroluje soulad se specifikacemi protokolů.
4. **Na základě reputace** – blocklisty IP/domén (přednáška: reputace IP, AbuseIPDB, Spamhaus).
- Chyby: **false positive** (poplach bez útoku), **false negative** (přehlédnutý útok – horší). Obcházení detekce: fragmentace, šifrování, obfuskace, „low-and-slow“.

**Metody detekce podle typu (přednáška):**
- **Síťové (NIDS/NIPS):** signatury (pattern matching – sekvence bajtů, hlavičky, řetězce), stavová analýza protokolů (soulad s RFC, nesmyslné kombinace TCP příznaků, chyby HTTP/DNS/SMB), statistická detekce anomálií (baseline → DDoS, skeny, exfiltrace), threat intelligence (reputace IP, známé C2).
- **HIDS/HIPS:** signatury, **FIM** (hashe kritických souborů, konfigurací, registrů), analýza systémových volání a procesů (Word spustí PowerShell), heuristika a chování v paměti (fileless malware, process injection), analýza logů (korelační pravidla).
- **WAF:** syntaktická/lexikální analýza vstupů, **pozitivní model** (whitelisting povolených vstupů), behaviorální analýza a ochrana proti botům (fingerprinting, credential stuffing), kontextová analýza za běhu (**RASP**).

**Nástroje:**
- HIDS: **OSSEC** (logy, integrita, registry, rootkity; centrální server + agenti), Wazuh; integrita **AIDE, Tripwire, Samhain**; audit **Lynis**; rootkity **chkrootkit, rkhunter**. Otázka lektora: *Je antivir HIDS/HIPS?* (v podstatě ano – hostitelská detekce s reakcí).
- **fail2ban:** analyzuje logy a např. po **5 neúspěšných pokusech za 10 minut zablokuje IP na 15 minut** (úprava iptables/nftables). *Jail* = log + filtr (regulární výraz) + akce + parametry `maxretry`, `findtime`, `bantime`. Architektura: fail2ban-server, jaily, filtry, FailTicket → BanTicket → akce.
- NIDS: **Zeek** (dříve Bro; analýza provozu, skriptovatelný), **Suricata** (signatury, IPS), **Snort** (i ukládání provozu, aktivní detekce OS/portů), Sagan (anomálie z logů). Ukázkový stack (rocknsm.io): Stenographer + Docket (záznam paketů), Zeek, Suricata, FSF (analýza souborů), Kafka, Logstash, Elasticsearch, Kibana.
- **Reputace IP:** skóre podle minulého chování; použití – blokování na firewallu, detekce spamu, vynucení MFA. Zdroje: VirusTotal, multirbl.valli.org, AbuseIPDB, blocklist.de (sbírá data z fail2ban), **nerd.cesnet.cz**.
- **VŠE:** hraniční NGFW má IPS – denně 200–500 zdrojových IP a 20–40 typů útoků na vstupu, 2–10 podezřelých stanic na výstupu (botnety, hlavně eduroam a koleje); události se hlásí do nerd.cesnet.cz a AbuseIPDB (viz otázka 20).

### 4.4 Jak pracuje antivirový program?
1. **Detekce signatur** – databáze hashů/bajtových vzorů známého malwaru; kontrola souborů při přístupu (on-access/real-time), na vyžádání, plánovaně; rychlé a spolehlivé u známých vzorků, bezmocné proti novému nebo **polymorfnímu/metamorfnímu** malwaru (při každé infekci mění svůj kód; zašifrované tělo s měnícím se dešifrátorem).
2. **Heuristická analýza** – statická: hledá podezřelé struktury kódu, instrukce, packery, importy (např. kód, který zapisuje do jiných spustitelných souborů, vypíná zabezpečení); generické signatury pro rodiny malwaru.
3. **Behaviorální / dynamická analýza** – sleduje běžící programy (volání API: hromadné šifrování souborů → ransomware, vkládání kódu do procesů, změny klíčů autorun v registrech, keyloggerové hooky); může proces zastavit a změny vrátit.
4. **Sandboxing / emulace** – spustí podezřelý soubor v izolovaném virtuálním prostředí a před povolením sleduje jeho chování.
5. **Cloudová reputace a ML** – hash souboru se pošle do cloudu výrobce, reputace podle rozšířenosti/stáří, klasifikátory strojového učení; **AMSI** kontroluje skripty (PowerShell) po deobfuskaci.
6. Akce: karanténa, léčení/dezinfekce, smazání; kontroluje také e-maily, webový provoz, výměnná média, paměť, boot sektory.
- Omezení: zero-day útoky, bezsouborový (*fileless*) malware, falešné poplachy, samotný AV má vysoká oprávnění → útočná plocha; malware se ho snaží vypnout. Moderní nástupce = **EDR**.
- **Struktura podle přednášky (dobré jako kostra odpovědi):** *jak detekuje* – skenování (databáze virů), heuristika (podezřelé struktury), behaviorální analýza (chování za běhu); *kdy* – v reálném čase (při ukládání, otevírání, spouštění) nebo jednorázová kontrola (soubory, paměť); *co udělá* – izoluje (karanténa), odstraní, opraví; komerční AV navíc přidávají firewall, reputaci IP/webů, VPN, správce hesel.

### Osnova odpovědi
Definice proxy (L7, dvě spojení) → dopředná (použití, transparentní, TLS interception) → reverzní (ukončení TLS, LB, WAF) → tabulka proxy vs. NAT → IDS vs. IPS (pasivní/inline) → NIDS/HIDS (+ příklady, fail2ban) → metody detekce + FP/FN → metody antiviru.

### Pravděpodobné doplňující otázky
- *Dokáže IDS analyzovat HTTPS?* Jen metadata, pokud se TLS nezachytává / IDS neběží na hostiteli.
- *Proč je falešný poplach u IPS horší než u IDS?* Blokuje legitimní provoz.
- *Je NAT firewall?* Ne, ale poskytuje implicitní filtrování příchozího provozu.
- *Jak můžete zneužít WPAD?* Podvržený soubor s pravidly pošle provoz přes útočníkovu proxy.
- *Je antivir HIDS/HIPS?* V podstatě ano.
- *Co dělá fail2ban a jaké parametry má jail?* Viz 4.3.
- *Proč provozovatel webové proxy zdarma?* Vidí veškerý provoz včetně hesel – data jsou platidlem.

---

## 5. VPN

> *Základní typy VPN – Remote access, Public VPN, Site-to-Site, Mesh VPN. Protokoly pro VPN. VPN a soukromí na internetu. Tor network.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **VPN** (Virtual Private Network) – tunel přes otevřenou síť s vlastním adresováním; **tunelování** – zapouzdření paketů do jiných paketů.
- **Remote access / client-to-site** – připojení jednotlivých zařízení; **site-to-site** – propojení sítí; **mesh** – každý s každým; **overlay** – virtuální logická topologie nad fyzickou sítí (SD-WAN, VXLAN).
- **Split tunnel** – tunelem jde jen provoz do chráněné sítě; **full tunnel** – veškerý provoz.
- **IPsec** – šifrování na síťové vrstvě; **IKE/IKEv2** (domluva klíčů a parametrů, UDP 500), **SA** (Security Association – domluvené parametry), **ESP** (Encapsulating Security Payload, IP protokol 50), **AH** (Authentication Header), **PSK** (Pre-Shared Key).
- **L2TP** (Layer 2 Tunneling Protocol), **PPTP** (Point-to-Point Tunneling Protocol – zastaralý), **OpenVPN / SSL VPN** (tunel přes TLS), **WireGuard** (moderní, UDP).
- **NAT traversal** – průchod přes NAT; **STUN / TURN** – protokoly pro zjištění veřejné adresy / přeposílání přes prostředníka.
- **Tor** (The Onion Router) – anonymizační síť; **relay / guard / exit** – uzly okruhu; **.onion** – služby dostupné jen v síti Tor; **I2P, Freenet** – jiné anonymní sítě.
- **Fingerprinting** – identifikace prohlížeče podle jeho vlastností; **tracker** – sledovací skript/cookie třetí strany.

</details>

### 5.1 Co je VPN
**Virtual Private Network** – šifrovaný (a autentizovaný) **tunel** přes nedůvěryhodnou síť (internet), díky kterému se vzdálená zařízení/sítě chovají, jako by byla připojena do stejné privátní sítě. Poskytuje **důvěrnost, integritu, autentizaci koncových bodů** a přístup k interním zdrojům. Tunelování = zapouzdření paketů jedné sítě do paketů jiné sítě.
- **Definice přednášky:** privátní propojení (tunel) přes otevřenou síť; **nezávislé na aplikaci**; vznikne **nové síťové spojení se samostatným adresováním** (obvykle IPv4/IPv6, ale může být i MAC); obvykle zahrnuje autentizaci, šifrování a **úpravu směrování**. VPN server je v principu specializovaný router (může mít integrovaný NAT). Otázka lektora: *jak se liší od SSH tunelu?* (SSH tunel přesměrovává jednotlivé porty/aplikace a nevytváří nové síťové rozhraní ani adresy.)

**Topologie podle přednášky (6):**
1. **Point to Point** – přímé propojení A ↔ B bez dalšího směrování (přístup administrátora k jednomu systému).
2. **Site to Site** – point-to-point doplněné o směrování na obou stranách (pobočky, obchodní partneři).
3. **Hub and Spoke / Client to Site / Remote Access** – stanice se připojují k jednomu VPN serveru, který směruje pakety (firemní či domácí síť).
4. **Multiple VPN servers / Public VPN** – výběr serveru, obvykle podle lokality (veřejní poskytovatelé).
5. **Mesh** – úplný (každý s každým) nebo částečný.
6. **Overlay networks** – virtuální logická topologie (SD-WAN, DMVPN, VXLAN, 6to4) – „pokročilý kurz sítí“.

**Jak funguje remote access VPN (přednáška):** VPN server má svou IP (např. 192.0.2.1) a skupinu adres, které **pronajímá klientům** (192.0.2.100–200); v internetu se provoz na tyto adresy směruje na VPN server. Klient (veřejná IP 203.0.113.10) se připojí (tcp/443, UDP, ESP, GRE…), dostane dočasnou IP (192.0.2.101), přiřadí ji **novému virtuálnímu síťovému rozhraní** a **upraví směrování** – provoz do chráněné sítě (např. na 198.51.100.1) jde z pronajaté adresy tunelem na VPN server a odtud dál. Aplikace se nemusí upravovat, cílový server vidí pronajatou adresu, často se změní i DNS resolver. Mezi VPN serverem a internetem může být NAT – pak server přiděluje privátní adresy.

**vpn.vse.cz** (146.102.41.131): získáte školní IP (např. 146.102.75.11), změní se směrování – přes tunel jde jen část provozu (*Secured Routes*), provoz do internetu tunelem nejde (**split tunnel**; slide používá výraz „split horizont“), nastaví se školní DNS resolvery (lze překládat interní jména). VPN na VŠE používají i dodavatelé (InSIS, kotelny, EPS, kamerový systém).

**Proč remote access VPN:** ochrana podnikové sítě (služby jen pro zaměstnance – např. výplatní pásky – nejsou dostupné z internetu), **další úroveň/překážka** při autentizaci a autorizaci (lektor upozorňuje: označovat to jako „faktor“ je zavádějící!), ochrana notebooků (po zapnutí se samy připojí do firemní sítě, provoz jde přes firemní firewally, IDS/IPS, proxy). Alternativy: SSH tunel, forward proxy s `CONNECT`.

**Site to Site na VŠE:** rekreační areály (Dobronice…) – tunelem jde i veškerý provoz do internetu; některé dodavatele – tunelem jde jen přístup ke spravovaným IS.

**Mesh VPN – problém z přednášky:** Alice a Bob chtějí bezpečnou síť mezi a1, a2, b1, b2 (např. „LAN multiplayer“) a koupí veřejnou VPN. Uvidí a1 soubory na b2? Budou fungovat jména a1…b2? Bude to fungovat, když a2 je mobil střídající Wi-Fi a data (roaming)? Je to bezpečné – provozovatel nesmí vidět obsah ani u nešifrovaných protokolů (MS Network) a nesmí do sítě podvrhnout počítač. Řešení mesh VPN musí řešit: full mesh je při větším počtu nepraktický; **průchod NATem** (uzly na veřejných adresách, STUN/TURN); výpadky tras a redundanci (komunikace přes jiný uzel); správu jmen (DNS) a mapy sítě; autentizaci a autorizaci; logování; centrální správu. Produkty: Hamachi, Wippien, Nebula, freelan, SoftEther, ZeroTier, **Tailscale**, NetBird, Netmaker, Innernet, Pangolin.

### 5.2 Typy
1. **Remote access VPN** – jednotliví uživatelé (notebook, telefon) se připojují do firemní/školní sítě (VPN VŠE, home office). VPN klient na zařízení ↔ VPN koncentrátor/brána. Full tunnel (veškerý provoz přes firmu) vs. **split tunnel** (jen firemní podsítě). Autentizace uživatele (heslo + MFA, certifikát).
2. **Site-to-site VPN** – propojuje celé sítě (pobočka ↔ centrála) mezi routery/firewally; uživatelé nespouštějí žádného klienta. Typicky IPsec. Topologie hub-and-spoke.
3. **Veřejná / komerční VPN (spotřebitelská)** – služby jako NordVPN, ProtonVPN, Mullvad: provoz uživatele jde přes server poskytovatele do internetu. Účel: skrýt provoz před lokální sítí/ISP, změnit zdánlivou IP/polohu (geo-blocking), ochrana na veřejné Wi-Fi. *Neslouží* k přístupu do privátní sítě.
4. **Mesh VPN (peer-to-peer overlay)** – každý uzel může komunikovat přímo s každým; koordinační server distribuuje klíče a řeší průchod přes NAT, data jdou přímo peer-to-peer. Příklady: **Tailscale**, ZeroTier, Nebula, Netmaker (často nad WireGuardem). Vhodné pro sítě ve stylu zero trust, žádné centrální úzké hrdlo.

### 5.3 Protokoly pro VPN
| Protokol | Vrstva | Poznámky |
|---|---|---|
| **IPsec** | L3 (síťová) | Standard IETF. **IKEv2** (výměna klíčů, autentizace certifikáty/PSK/EAP), **ESP** (šifrování + integrita), AH (jen integrita, nekompatibilní s NAT). Režimy: **transportní** (chrání payload mezi dvěma hostiteli) a **tunelový** (zapouzdřen celý původní IP paket – site-to-site). Složitý, průchod NAT přes UDP 4500. Zabudovaný v OS. |
| **OpenVPN** | uživatelský prostor, nad TLS | Používá TLS pro výměnu klíčů/autentizaci (certifikáty), vlastní datový kanál; UDP nebo TCP (může běžet na portu 443 kvůli průchodu firewally); tun (L3) / tap (L2). Vyzrálý, flexibilní, pomalejší. |
| **WireGuard** | L3, UDP | Moderní, cca 4000 řádků kódu, v jádře Linuxu; pevně daná kryptografie (Curve25519, ChaCha20-Poly1305, BLAKE2s, Noise protocol framework); klíče jako u SSH (veřejný klíč pro každého peera); rychlý, jednoduchý; navenek bezstavový, bez vestavěné autentizace uživatelů / dynamického přidělování IP. |
| **SSL/TLS VPN** | | Cisco AnyConnect/OpenConnect, Fortinet, GlobalProtect – přes HTTPS, také bez klienta (webový portál). |
| **L2TP/IPsec** | L2 tunel + IPsec | Samotné L2TP nešifruje. Zastaralé. |
| **PPTP** | | **Prolomené** (MS-CHAPv2) – nikdy nepoužívat. |
| **SSH tunely** | | `ssh -L/-R/-D` přesměrování portů, SOCKS proxy; „VPN pro chudé“. |
| GRE, VXLAN | | Tunely bez šifrování (často kombinované s IPsec). |

**Protokoly stručně podle přednášky:** PPTP – nejstarší, slabé zabezpečení, rychlý (nepoužívat); **IPsec** – standard 1995, bezpečný, rychlý, problémy s NATem, tunelovací varianty IKEv2 a L2TP/IPsec, remote access i site-to-site, podpora v routerech/firewallech; **OpenVPN / SSL VPN** – tunel přes TLS (nad TCP či UDP), větší režie, lépe prochází firewally a NATem, obvykle remote access; **WireGuard** – rychlý, málo kódu, UDP, **podpora roamingu**, ChaCha20 + Curve25519, správu (směrování, autentizaci uživatelů) je nutné řešit mimo něj.

**IPsec podrobněji:** *transportní mód* – šifruje a autentizuje jen obsah; point-to-point; je vidět, kdo s kým komunikuje; komunikace každý s každým = problém autentizace jednotlivých uzlů; ve Windows se doplňuje tunelováním L2TP. *Tunelovací mód* – zabalí celý původní paket, ten se dešifruje na novém cíli → remote access i site-to-site. Navázání: domluva parametrů (**Security Association**) přes **UDP 500** (IKE), autentizace **certifikáty nebo PSK**, data v **ESP = IP protokol č. 50**.

### 5.4 VPN a soukromí na internetu
- VPN **přesouvá důvěru** z vašeho ISP / lokální sítě na **poskytovatele VPN** – ten vidí metadata veškerého vašeho (nešifrovaného) provozu i vaši skutečnou IP. Tvrzením „no-logs“ je nutné věřit (audity, jurisdikce).
- Chrání proti: odposlechu na lokální Wi-Fi, ISP vidícímu navštívené domény, geolokaci podle IP ze strany webů.
- **Nechrání** proti: sledování pomocí cookies, fingerprintingu prohlížeče, přihlášeným účtům (Google ví, že jste to vy), malwaru, phishingu; únikům DNS/WebRTC/IPv6 při chybné konfiguraci; samotnému poskytovateli VPN. **VPN ≠ anonymita.**
- Při všudypřítomném HTTPS je přidaná hodnota VPN na veřejné Wi-Fi menší (jen metadata/DNS).
- **Public VPN podle přednášky:** zvýšení bezpečnosti **jen částečně** (jen na trase k poskytovateli); ochrana soukromí **sporná** (poskytovatel může logovat vše, má údaje o platbě, reklamní systémy vás trasují cookies a dalšími technikami, s trochou úsilí může sledovat provoz i serverhousing poskytovatele); obcházení firemních pravidel (veřejnou VPN lze snadno zablokovat); **změna lokality** pro audiovizuální služby (musí to být v obchodním zájmu poskytovatele služby, jinak to snadno detekuje podle cookies, platby, účtu). Odkazy: článek „Don’t use VPN services“, EFF **Surveillance Self-Defense** (ssd.eff.org).
- **Anonymita** (přednáška) = situace, kdy není známá identita osoby, osoba je nedostupná či nedohledatelná; střet ochrany soukromí a svobody vs. ochrany před porušováním zákonů. Internet není navržen pro anonymitu – IP adresa je identifikátor. Anonymní sítě: Tor, **I2P**, **Freenet**; anonymní služby: remailery; ochrana oznamovatelů (whistleblowers).

### 5.5 Tor (The Onion Router)
- Anonymizační síť, relaye provozované dobrovolníky (cca 7000). **Cibulové směrování** (*onion routing*): klient zvolí **okruh ze 3 relayů** – **guard (vstupní)**, **middle (prostřední)**, **exit (výstupní)** – a data zašifruje ve 3 vrstvách (cibule), každý relay odstraní jednu vrstvu svým klíčem (dojednaným pomocí DH handshaku ntor pro každý skok).
  - Guard zná vaši IP, ale ne cíl; exit zná cíl, ale ne vás; middle nezná ani jedno. **Žádný jednotlivý relay nezná obojí.**
  - Okruhy se mění zhruba každých 10 minut; adresářové autority zveřejňují konsenzus relayů.
- **Onion služby** (.onion, v3 – adresa = veřejný klíč ed25519): skrytý je i server; rendezvous bod, šifrování end-to-end, samoautentizující adresy.
- **Tor Browser** – zabezpečený Firefox: jednotný otisk, žádné pluginy, NoScript, izoluje okruhy pro jednotlivé weby, maže data. Přednáška: blokuje sledovací cookies třetích stran, pokusy o fingerprinting, obsahuje NoScript; Tor nabízí i **SOCKS proxy** pro další aplikace (Pidgin, BitTorrent – pozor na úniky), aplikace s integrovanou podporou, OS **Tails**; .onion služby jsou dostupné jen v Tor síti, mohou vzájemně komunikovat a **neexistuje jejich index**.
- **Bridges / pluggable transports** (obfs4, Snowflake, meek) – obcházení cenzury Toru.
- Omezení: **výstupní uzel vidí nešifrovaný provoz** (používejte HTTPS); pomalé; **korelace provozu globálním protivníkem**, který vidí oba konce (časová analýza); chyby uživatelů (přihlášení do osobních účtů, stažené dokumenty otevřené mimo Tor); výstupní IP jsou často blokované / CAPTCHA; škodlivé relaye.
- VPN vs. Tor: VPN = jeden důvěryhodný poskytovatel, rychlá, soukromí vůči lokální síti; Tor = rozložená důvěra, anonymita, pomalejší.

### Osnova odpovědi
Definice (tunel, nové adresování, směrování) → topologie (6 dle přednášky; 4 ze znění otázky) s příklady z VŠE (vpn.vse.cz split tunnel, Dobronice) → jak funguje remote access (pronajatá IP, virtuální rozhraní) → mesh a NAT traversal → protokoly (IPsec režimy/IKE/ESP, OpenVPN, WireGuard, zastaralé PPTP) → soukromí: přesouvá důvěru, co chrání / nechrání → Tor: 3 relaye, cibulové šifrování, kdo co ví, onion služby, omezení.

### Pravděpodobné doplňující otázky
- *Rozdíl mezi transportním a tunelovým režimem IPsec?*
- *Proč Tor používá 3 skoky, a ne 1 nebo 2?* 1 = relay zná obojí; 2 = guard a exit lze snadno korelovat / exit se dozví guard; 3 je kompromis mezi anonymitou a latencí.
- *Udělá mě VPN anonymním?* Ne.
- *Jak se liší VPN od SSH tunelu?* VPN = nové síťové rozhraní, adresy, směrování, nezávislá na aplikaci; SSH tunel = přesměrování portů pro konkrétní aplikaci.
- *Je VPN další autentizační faktor?* Lektor: je to další překážka, ale „faktor“ je zavádějící pojem.
- *Co je split tunnel a jak je nastavená vpn.vse.cz?*
- *Co musí řešit mesh VPN pro Alici a Boba?* NAT, roaming, jména, aby provozovatel neviděl obsah a nepodvrhl uzel.

---

## 6. Bezpečnost informací, analýza rizik

> *Bezpečnost informací: důvěrnost, integrita a dostupnost. Hrozby, zranitelnosti, dopady, rizika, opatření, chráněná aktiva. Analýza bezpečnostních rizik.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **CIA** – Confidentiality, Integrity, Availability (důvěrnost, integrita, dostupnost); **bezpečnostní triáda**.
- **Aktivum** (asset), **hrozba** (threat), **zranitelnost** (vulnerability), **dopad** (impact), **riziko** (risk), **opatření** (control), **zbytkové riziko** (residual risk).
- **ISMS** (Information Security Management System) – systém řízení bezpečnosti informací; **PDCA** – Plan-Do-Check-Act.
- **ISO/IEC 27001/27002/27005** – normy pro ISMS / opatření / řízení rizik; **NIST CSF** – Cybersecurity Framework.
- **CVE** (Common Vulnerabilities and Exposures) – katalog zranitelností; **CVSS** – jejich hodnocení.
- **SLE / ARO / ALE** – Single Loss Expectancy / Annualized Rate of Occurrence / Annualized Loss Expectancy.
- **BIA** (Business Impact Analysis), **BCP / DRP** (Business Continuity / Disaster Recovery Plan), **RTO / RPO** (Recovery Time / Point Objective).
- **SoA** (Statement of Applicability) – prohlášení o aplikovatelnosti opatření.
- **Kybernetická bezpečnost** (cybersecurity) vs. **bezpečnost informací** (information security) – viz 6.1.

</details>

### 6.1 Triáda CIA
**Definice přednášky:** *Bezpečnost informací* (information security) = ochrana informací ve všech jejich formách a po celý jejich životní cyklus.
- **Důvěrnost** – informace přístupné jen oprávněným; ochrana před neautorizovaným přístupem, užitím či vyzrazením – v systému, při přenosu i při zpracování. Metody: fyzická bezpečnost (dveře, ochranka, kamery), šifrování, autentizace, autorizace (přístupová práva).
- **Integrita** – zabránit neautorizovaným změnám systému a informací; detekce nežádoucích změn při uložení, přenosu a zpracování. Metody: digitální podpisy, hashe, auditování operací, odolnost k chybám uživatele.
- **Dostupnost** – zajištění dostupnosti systému, služeb a informací; akceptovatelná výkonnost; prevence ztráty a zničení. Metody: redundance uložení, zpracování či přístupových tras; zálohování a obnova; plány obnovy; aktualizace a záplatování; řízení prostředí (elektřina, chlazení, požární čidla).
- Bezpečnostní incident se obvykle zdůvodňuje **narušením CIA** – pokud k narušení CIA nedošlo, nejde o bezpečnostní incident. NIS2 přidala **autenticitu**, česká implementace ji ale podle lektora nepřevzala (viz 7.5).
- **Bezpečnost informací vs. kryptografie:** cíle kryptografie = důvěrnost, integrita dat, autentizace (subjektu i původu dat), nepopiratelnost (otázka 8); cíle bezpečnosti informací = CIA. Kryptografie = matematické metody k dosažení části těchto cílů.
- **Bezpečnost informací vs. kybernetická bezpečnost:** *kybernetická bezpečnost* = souhrn právních, organizačních, technických a vzdělávacích prostředků směřujících k zajištění ochrany kybernetického prostoru (definice ze zákona; NIST: *ability to protect or defend the use of cyberspace from cyber attacks*). Překrývají se a často se používají jako synonyma; **bezpečnost informací** chrání i analogové informace a i proti jiným hrozbám (požár, krádež zařízení); **kybernetická bezpečnost** chrání i jiná aktiva než informace (soukromí, zařízení – např. semafory). Průnik = informace v kyberprostoru.

**Podrobněji:**
- **Důvěrnost** (*confidentiality*) – informace je přístupná pouze oprávněným subjektům. Prostředky: šifrování, řízení přístupu, klasifikace. Narušení: únik dat, odposlech.
- **Integrita** (*integrity*) – informace je přesná a úplná, nebyla neoprávněně / nepozorovaně změněna. Prostředky: hashe, MAC, digitální podpisy, řízení přístupu, verzování, validace vstupů. Narušení: podvržení, neoprávněné změny, poškození.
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
Definice bezpečnosti informací (všechny formy, celý životní cyklus) → CIA + příklady narušení a opatření → vztah ke kryptografii a ke kybernetické bezpečnosti → rozšiřující atributy → pojmy: aktivum, hrozba, zranitelnost, dopad, riziko (vzorec), typy opatření, zbytkové riziko → kroky analýzy rizik → kvalitativní vs. kvantitativní (ALE) → možnosti zvládání → normy (ISO 27001/27005, česká vyhláška).

### Pravděpodobné doplňující otázky
- *Rozdíl mezi hrozbou a zranitelností?* Hrozba = co se může stát; zranitelnost = slabina, která to umožňuje. Bez zranitelnosti hrozba škodu způsobit nemůže.
- *Kdo akceptuje zbytkové riziko?* Vedení / vlastník (garant) aktiva.
- *Příklad narušení každé složky CIA.*
- *Čím se liší bezpečnost informací od kybernetické bezpečnosti?* Viz 6.1 (analogové informace / jiná aktiva než informace).
- *Je to incident, když nedošlo k narušení CIA?* Ne – jde nanejvýš o událost.

---

## 7. Zákon o kybernetické bezpečnosti

> *Zákon o kybernetické bezpečnosti a související vyhlášky. Kybernetická bezpečnostní událost a kybernetický bezpečnostní incident.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **ZoKB** – zákon o kybernetické bezpečnosti (nový **264/2025 Sb.**, starý 181/2014 Sb.).
- **NIS2** – směrnice EU 2022/2555 o opatřeních k zajištění vysoké úrovně kybernetické bezpečnosti; NIS1 = 2016/1148.
- **NÚKIB** – Národní úřad pro kybernetickou a informační bezpečnost; **NBÚ** – Národní bezpečnostní úřad.
- **CERT / CSIRT** – tým pro reakci na incidenty; **GovCERT.CZ** (vládní, NÚKIB), **CSIRT.CZ** (národní, CZ.NIC), **CESNET-CERTS** (akademická síť).
- **Regulovaná služba**, **režim vyšších / nižších povinností**, **strategicky významná služba**.
- **KII** (kritická informační infrastruktura), **VIS** (významný informační systém), **OZS** (provozovatel základní služby) – pojmy starého zákona.
- **Kybernetická bezpečnostní událost** (potenciální narušení) vs. **incident** (skutečné narušení); **významný incident** – povinně hlášený.
- **Reaktivní / ochranné opatření, varování** – nástroje NÚKIB.

</details>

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

**Kdo spadá pod zákon – podle přednášky (11):**
- organizace v **regulovaných odvětvích** – oproti NIS2 rozšířeno; v zákoně nejasně, upřesňují vyhlášky NÚKIB; většinou s podmínkou **50 zaměstnanců**;
- **služby kritické infrastruktury** podle krizového zákona;
- služby, jejichž výpadek může způsobit závažný zásah do života **125 000 osob**.

**Povinnosti:** ohlásit se u NÚKIB; zavést bezpečnostní opatření podle vyhlášky; hlásit kybernetické bezpečnostní incidenty; provádět protiopatření určená NÚKIB (organizaci nebo obecně). Režim **vyšších povinností** má podskupinu **strategicky významné služby** – ty musí navíc **prověřovat dodavatele bezpečnostně významných dodávek**. Ve vyšším režimu je více povinných opatření a větší rozsah hlášení.

**Opatření v režimu nižších povinností (vyhláška 410/2025 Sb.) – 4 kategorie povinné vždy (z celkem 13):**
1. **Zajišťování kybernetické bezpečnosti** – přehled bezpečnostních opatření (roční vyhodnocení účinnosti, uchovat 4 roky), osoba odpovědná za KB, bezpečnostní politika a dokumentace a jejich dodržování, pravidla ochrany a přípustného užití aktiv, bezpečnostní požadavky v dodavatelských smlouvách.
2. **Povinnosti vrcholného vedení** – je poučeno o povinnostech a odpovědnosti, zajistí zdroje, prokazatelně se seznamuje s plněním opatření.
3. **Bezpečnost lidských zdrojů** – politika bezpečného chování uživatelů, pravidla bezpečnostního povědomí a **tvorby hesel**, vstupní a pravidelná školení, školení administrátorů a odpovědných osob, kontrola dodržování, řešení porušení.
4. **Řešení incidentů** – hlášení neobvyklého chování aktiv a podezření na zranitelnosti, metodika posuzování událostí a incidentů, proces řešení, hlášení významných incidentů NÚKIB, závěrečná zpráva, detekce událostí (analýza logů, monitorování).

Dalších 5 politik v nižším režimu: **kontinuita činností a plán obnovy** (zálohování, testování obnovy, informování uživatelů a zákazníků, smluvní zajištění dodávek při obnově; § 6: priorita aktiv, pořadí a postupy obnovy, odpovědnosti osob, pravidelné zálohy dat i konfigurací), **řízení přístupu** (pravidla autentizace – hesla, MFA; řízení identit; přidělování a odebírání práv – viz otázka 16), **bezpečnost komunikační sítě** (segmentace, firewally, bezpečné protokoly, VPN), **aplikační bezpečnost** (aktualizace, pravidelné skenování zranitelností), **evidence aktiv a evidence nepodporovaných aktiv** („větší část analýzy rizik“).
- Prováděcí vyhlášky (nové, 2025): vyhláška o **regulovaných službách** (kritéria, které služby jsou regulované), vyhláška o **bezpečnostních opatřeních pro režim vyšších povinností**, vyhláška o **bezpečnostních opatřeních pro režim nižších povinností** (poslední dvě nahrazují 82/2018) – postupně **408/2025, 409/2025 a 410/2025 Sb.**; dále 411/2025 Sb. (bezpečnostní úrovně informačních systémů veřejné správy) a 412/2025 Sb. (cloud computing ve veřejné správě).

### 7.4 Požadovaná bezpečnostní opatření (obecně, ve starém i novém zákoně)
**Organizační:** ISMS, řízení rizik (hodnocení aktiv, analýza rizik), bezpečnostní politika a dokumentace, organizační bezpečnost (role – *manažer kybernetické bezpečnosti, architekt, auditor, garant aktiva*, výbor), řízení dodavatelů, bezpečnost lidských zdrojů a školení, řízení změn, řízení přístupu, akvizice/vývoj/údržba, zvládání incidentů, kontinuita činností, audity.
**Technická:** fyzická bezpečnost, bezpečnost sítě (segmentace), ochrana komunikace mezi sítěmi, ověřování identity (MFA), správa přístupových oprávnění, ochrana před malwarem, zaznamenávání činností (logování), detekce kybernetických bezpečnostních událostí (IDS), sběr a vyhodnocování událostí (SIEM), bezpečnost aplikací, kryptografické prostředky, zajištění dostupnosti (zálohy, redundance), bezpečnost průmyslových a řídicích systémů.

### 7.5 Událost vs. incident (definice – naučte se zpaměti!)
- **Kybernetická bezpečnostní událost** (*cyber security event*) – událost, která **může způsobit** narušení bezpečnosti informací v informačních systémech nebo narušení bezpečnosti služeb anebo bezpečnosti a integrity sítí elektronických komunikací. → *potenciální* (např. skenování portů, neúspěšné pokusy o přihlášení, zachycený a zablokovaný malware, podezřelý záznam v logu).
- **Kybernetický bezpečnostní incident** (*cyber security incident*) – **narušení** bezpečnosti informací v informačních systémech nebo bezpečnosti služeb či sítí **v důsledku kybernetické bezpečnostní události** → *skutečná* kompromitace C, I nebo A (např. úspěšné zašifrování ransomwarem, únik dat, úspěšný DDoS, který vyřadí službu, převzetí účtu).
- Nový zákon: **incident** = událost, která **narušila** bezpečnost (dostupnost, integritu nebo důvěrnost) dat nebo služeb. Pozor: směrnice NIS2 uvádí i **autenticitu**, ale podle poznámek lektora ji NÚKIB do české implementace **nepřevzal** – zmiňte obojí; **významný incident** = způsobil nebo může způsobit závažné narušení provozu či finanční ztrátu, nebo zasáhl jiné osoby se značnou hmotnou či nehmotnou újmou → povinné hlášení.
- Každý incident začíná jako událost; ne každá událost je incident. **Detekce** událostí (IDS, SIEM, logy) → **vyhodnocení** → pokud jde o incident → **zvládání** (klasifikace, omezení šíření, odstranění, obnova, poučení) a **hlášení**.
- Typy incidentů podle starého zákona (vyhláška 82/2018): neoprávněný přístup, škodlivý kód, DoS/DDoS, získávání informací, narušení bezpečnosti informací (únik), podvod, nedostupnost způsobená neúmyslnými faktory atd.

### Osnova odpovědi
Účel zákona → NÚKIB + CERTy (GovCERT, národní CERT CZ.NIC) → starý zákon 181/2014 (povinné osoby, vyhláška 82/2018) → nový zákon NIS2 (264/2025, kdo – odvětví/50 zaměstnanců/kritická infrastruktura/125 000 osob, režimy + strategicky významné služby, samoidentifikace, odpovědnost vedení, hlášení 24 h / 72 h / 1 měsíc, pokuty) → 4 povinné kategorie opatření v nižším režimu + politiky → požadovaná opatření (organizační/technická) → definice události vs. incidentu s příklady → reaktivní opatření / varování.

### Pravděpodobné doplňující otázky
- *Příklad události, která není incidentem.* Zablokované brute-force pokusy o SSH přihlášení na váš server bisXXX.
- *Kdo vydává varování a reaktivní opatření?* NÚKIB (např. varování před Huawei/ZTE v roce 2018, Kaspersky 2022).
- *Spadá VŠE pod zákon?* Vysoké školy mohou (výzkum/vysoké školství je v nějaké podobě v působnosti NIS2) – odpovídejte opatrně.
- *Jaké 4 kategorie opatření jsou povinné v režimu nižších povinností?* Zajišťování KB, povinnosti vedení, bezpečnost lidských zdrojů, řešení incidentů.
- *Co navíc musí strategicky významné služby?* Prověřovat dodavatele bezpečnostně významných dodávek.
- *Je autenticita součástí definice incidentu?* V NIS2 ano, v české implementaci podle lektora ne.

---

## 8. Cíle kryptografie, steganografie

> *Kryptologie jako věda, její součásti. Jaké jsou základní způsoby dosažení cílů kryptografie: důvěrnosti, autentizace, integrity dat a neodmítnutelnosti? Kerckhoffsovy principy. Steganografie, problém vězňů.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Kryptologie** = kryptografie (návrh) + kryptoanalýza (luštění); **steganografie** – ukrytí samotné existence zprávy; **steganalýza** – její odhalování.
- **Plaintext / ciphertext** – otevřený / šifrový text; **šifra** (cipher, algoritmus) vs. **kód** (code, kódová kniha) vs. **kódování** (encoding – ASCII, UTF-8, Base64; nic netají).
- **Substituce** – nahrazení znaků; **transpozice** – přeházení pořadí; **homofony** – více symbolů pro jedno časté slovo/písmeno.
- **Known-plaintext / chosen-plaintext / chosen-ciphertext** – modely útoků (útočník zná / volí otevřený / šifrový text).
- **Rubber-hose** („pendreková“) a **purchase-key** („agenturní/korupční“) kryptoanalýza – získání klíče násilím / úplatkem.
- **MAC** (Message Authentication Code), **digitální podpis**, **AEAD** – viz otázky 11 a 12.
- **Non-repudiation** – neodmítnutelnost/nepopiratelnost.
- **Security by obscurity** – bezpečnost založená na utajení algoritmu.
- **Covert / subliminal channel** – skrytý / podprahový kanál; **LSB** – nejnižší bit (least significant bit); **vodoznak** (watermark).
- **Deniable encryption** – popíratelné šifrování.

</details>

> Úvodní citáty přednášky: Bruce Schneier – *„Bezpečnost není produkt, ale proces.“* a *„Pokud se domníváte, že technologie vyřeší vaše bezpečnostní problémy, pak nerozumíte problémům a nerozumíte technologii.“*

### 8.1 Kryptologie jako věda
- **Kryptologie** (*cryptology*) = věda o utajené komunikaci; skládá se z:
  - **Kryptografie** (*cryptography*) – návrh metod/algoritmů na ochranu informací (šifrování, podpisy, hashe, protokoly).
  - **Kryptoanalýzy** (*cryptanalysis*) – prolamování/analýza kryptografických systémů (hledání slabin, získání klíčů/otevřeného textu). Modely útoků: pouze se znalostí šifrového textu (*ciphertext-only*), se znalostí otevřeného textu (*known-plaintext*), s volbou otevřeného textu (*chosen-plaintext*), s volbou šifrového textu (*chosen-ciphertext*); hrubá síla, postranní kanály (čas, spotřeba, elektromagnetické vyzařování), sociální inženýrství („rubber-hose“).
  - Někdy se vedle nich uvádí i **steganografie** (skrývání samotné existence zprávy) a **steganalýza**.
- Základní pojmy: **otevřený text** (*plaintext*), **šifrový text** (*ciphertext*), **klíč**, **šifrování/dešifrování**, **šifra** (*cipher* – algoritmus) vs. **kód** (*code* – nahrazuje slova/fráze pomocí kódové knihy, např. „orel přistál“).
- Historie: klasická (Caesar, substituce, Vigenère, transpozice), mechanická (Enigma), moderní (DES 1977, Diffie–Hellman 1976, RSA 1977, AES 2001), postkvantová (NIST 2024).
- **Z přednášky 1:**
  - Kryptografie studuje i hardwarové implementace a kryptografické protokoly. Kryptoanalýza: kromě technických útoků i „agenturní/korupční“ (koupit klíč) a „pendreková“ (rubber-hose). *Chosen-plaintext* = „získali jste šifrovací stroj“, *chosen-ciphertext* = „získali jste dešifrovací stroj“.
  - **Kódování ≠ šifrování** – ASCII, UTF-8, Morseovka jen upravují zprávu pro zpracování/přenos.
  - **Caesar** – posun o n (n = klíč). **Vigenère** (16. st.) – sčítání pozic (A = 0): `ATTACKATDAWN` + klíč `LEMON` → `LXFOPVEFRNHR`; C = (P + K) mod 26, P = (C − K) mod 26. **Transpozice** – klíč `NEPRECTES` → permutace 526731948, čtení po sloupcích. **Kódová kniha** – cca 1500 slov, reakce na frekvenční analýzu; Francie 1676 „Velká šifra“; pro častá slova více čísel (homofony).
  - Elektromechanické stroje: **Enigma** (1919/1933), Purple (Japonsko), TypeX (UK), SIGABA a M-209 (USA), Fialka M-125 (ČSSR / Varšavská smlouva).
  - **Shannon** – 1948 *Matematická teorie komunikace*, 1949 *Teorie komunikace v šifrových systémech*; redundance (po „q“ následuje „u“), komprese, entropie, bit.
  - **Příklad směnky** (ukazuje všechny cíle najednou): Alice podepíše směnku a pak to popírá. Jméno na směnce = **identifikace**; patří Alice k tomu jménu = **autentizace**; měla na to právo = **autorizace**; není zfalšovaná = **integrita**; je k dispozici = **dostupnost**; nemůže popřít = **nepopiratelnost** – podle lektora „částečně sociálně-právní cíl“.
  - Autentizace = prokázání totožnosti (ověření subjektu) **a** prokázání původu dat.

### 8.2 Cíle kryptografie a jak jich dosáhnout
| Cíl | Význam | Prostředky |
|---|---|---|
| **Důvěrnost** (*confidentiality*) | Obsah mohou číst jen oprávněné strany | **Šifrování** – symetrické (AES, ChaCha20), asymetrické (RSA-OAEP, ECIES), hybridní |
| **Integrita dat** (*data integrity*) | Odhalit jakoukoli neoprávněnou změnu | **Hashovací funkce** (jen proti náhodným změnám, nebo je-li hash doručen bezpečně), **MAC** (HMAC, Poly1305), **digitální podpisy**, **AEAD** (AES-GCM) |
| **Autentizace** (*authentication*) | **Autentizace entity** – ověření identity komunikující strany; **autentizace původu dat** – ověření, kdo zprávu vytvořil | Hesla, protokoly výzva–odpověď (*challenge–response*), MAC (sdílený klíč → prokazuje původ druhé straně), **digitální podpisy**, certifikáty |
| **Neodmítnutelnost, nepopiratelnost** (*non-repudiation*) | Autor nemůže později popřít, že zprávu vytvořil/odeslal; prokazatelné **třetí straně** (soudci) | **Digitální podpis** (asymetrický) – vytvořit ho mohl jen držitel soukromého klíče. **MAC neodmítnutelnost poskytnout nemůže** (obě strany sdílejí klíč, vytvořit ho mohla kterákoli). Navíc **časová razítka** a certifikáty/PKI k prokázání *kdy* a *kdo*. |

Klíčový bod: **MAC poskytuje integritu + autenticitu mezi dvěma stranami, ale ne neodmítnutelnost; digitální podpis poskytuje všechny tři.** Samotné šifrování integritu **nezaručuje** (*malleability* – např. překlápění bitů u proudových šifer / CTR).

### 8.3 Kerckhoffsovy principy (Auguste Kerckhoffs, 1883, „La cryptographie militaire“)
Šest původních principů:
1. Systém musí být prakticky, ne-li matematicky, **nerozluštitelný**.
2. **Nesmí vyžadovat utajení a musí být schopen padnout do rukou nepřítele bez újmy** ← ten slavný: *bezpečnost musí záviset pouze na utajení klíče, nikoli na utajení algoritmu*.
3. Klíč musí být sdělitelný a zapamatovatelný bez písemných poznámek a libovolně měnitelný.
4. Musí být použitelný pro telegrafickou korespondenci.
5. Musí být přenosný a ovladatelný jedinou osobou.
6. Musí být snadno použitelný, bez duševního vypětí či znalosti mnoha pravidel.

**Verze z přednášky (3 body, takto je umějte říct):** Kerckhoffs – holandský kryptolog, 1883, dva články v časopise o vojenské kryptografii (*La cryptographie militaire*):
1. **Bezpečnost nesmí záviset na utajení algoritmu, ale jen na utajení klíče**; klíče lze měnit.
2. Je potřeba rozlišovat systém pro okamžitou výměnu zpráv mezi dvěma osobami a systém pro armády na dlouhou dobu.
3. Systém **nemusí být matematicky bezpečný, musí být prakticky bezpečný**.

- **Shannonova maxima**: „nepřítel zná systém“.
- Opak: **security through obscurity** (bezpečnost utajením) – skrývání algoritmu; špatné, protože algoritmy uniknou (reverzní inženýrství), nemohou projít veřejnou revizí a nelze je snadno změnit (klíč ano). Příklady selhání: GSM A5/1, Mifare Classic Crypto1, CSS na DVD.
- Moderní důsledek: používat **veřejné, standardizované, recenzované algoritmy** (soutěž AES, soutěž SHA-3, soutěž NIST PQC), tajné držet jen klíče.

### 8.4 Steganografie
- **Skrývání samotné existence** zprávy (oproti kryptografii, která skrývá *obsah*, ale komunikace je viditelná). Řecky *steganos* = zakrytý.
- Historie: tetování na oholené hlavě (Hérodotos), neviditelný inkoust, mikrotečky (2. světová válka), nulové šifry (první písmena slov).
- Digitální: **vkládání do LSB** (*least significant bit*) v obrázcích (změna nejnižšího bitu barev pixelů – okem neviditelné), zvuk, video, nevyužitá pole síťových protokolů (skryté kanály, *covert channels*), bílé znaky v textu, metadata dokumentů; **vodoznaky** (*watermarking*; autorská práva, dohledání úniků – žluté tečky tiskáren).
- **Steganalýza** – odhalování skrytých dat (statistická analýza, chí-kvadrát útok na LSB).
- Dobrá praxe: **nejdřív zašifrovat, pak skrýt** (šifrový text vypadá náhodně, hůř se odhaluje; i když se najde, je nečitelný). I steganografie se řídí Kerckhoffsem – bezpečnost má záviset na stego-klíči.
- Použití: obcházení cenzury, malware skrývající C2 data v obrázcích, exfiltrace.
- **Podle přednášky:** steganografie patří k *security by obscurity* (bezpečnost stojí na utajení postupu); vzniká **skrytý kanál v otevřeném kanálu**. Fyzikální: neviditelný inkoust, text pod poštovní známkou, mikrotečky, otevřený kód (null cipher), **žluté tečky tiskáren** (přestávají se používat). Digitální techniky: **vkládání** (soubor se zvětší), **nahrazování** (velikost stejná, degradace kvality, jaká kapacita?), **úprava metadat** (EXIF, malá kapacita). Nástroj **Outguess** (1999 – zašifruje a vloží do JPEG). Skryté kanály v sítích: časování zpráv, **port knocking**, data za koncem TCP / nepoužité bity hlaviček.
- **Vodoznaky:** robustní (přežije transformace – autorská práva), **křehký** (rozbije se při změně → kontrola integrity), digitální otisk (identifikace konkrétní kopie), skrytý, viditelný. Patří do širší oblasti *information hiding* (spolu s anonymitou).
- **Popíratelné šifrování** (deniable encryption): dva různé otevřené texty podle zadaného klíče, skrytý oddíl (VeraCrypt), Vanish (při špatném klíči data přepíše); **popíratelná autentizace** (OTR – Mallory nemůže třetí straně prokázat, kdo zprávu napsal).

### 8.5 Problém vězňů (Gustavus Simmons, 1983)
- Alice a Bob jsou ve vězení a chtějí naplánovat útěk. Mohou si vyměňovat zprávy, ale **všechny zprávy procházejí přes dozorkyni Wendy**, která je čte.
- Pokud Wendy uvidí **zašifrované** zprávy, pojme podezření a komunikaci zastaví (nebo je dá na samotku). Musí proto komunikaci skrýt do **nevinně vypadajících zpráv** → **podprahový kanál** (*subliminal channel*) / **steganografie**.
- Pasivní dozorce (jen čte a blokuje podezřelé zprávy) vs. **aktivní dozorce** (může zprávy i měnit, aby zničil skrytý obsah, např. překomprimováním obrázků).
- Pointa: v některých kontextech už samotný **fakt, že se používá šifrování, něco prozrazuje** (analýza provozu, autoritářské režimy) → je potřeba steganografie.
- Přednáška: každý vězeň je v jiné cele, dozorce nepředá podezřelou zprávu; algoritmus si musí domluvit předem; klasická kryptografie problém neřeší; nad krycím (cover) kanálem vzniká **podprahový kanál**. **Varianty:** dozorce přestane předávat zprávy už po první podezřelé; upravuje zprávy beze změny jejich významu; posílá falešné zprávy; donutí Boba poslat zprávu – *jak dá Bob Alici vědět, že je vynucená?*

### Osnova odpovědi
Kryptologie = kryptografie + kryptoanalýza (+ steganografie) → základní pojmy, šifra vs. kód vs. kódování → historie (Caesar, Vigenère, transpozice, Enigma, Shannon) → 4 cíle v tabulce s prostředky (příklad směnky; zdůraznit MAC vs. podpis u neodmítnutelnosti) → Kerckhoffsovy principy (3 body přednášky) + security by obscurity → steganografie (techniky, vodoznaky, nejdřív šifrovat, pak skrýt) → problém vězňů a jeho varianty.

### Pravděpodobné doplňující otázky
- *Je Base64 šifrování?* Ne, kódování – nic netají.
- *Proč MAC neposkytuje nepopiratelnost?* Klíč mají obě strany, notář/soudce nepozná, kdo MAC vytvořil.
- *Je steganografie v souladu s Kerckhoffsovým principem?* Klasicky ne (security by obscurity); moderní stego by mělo stát na stego-klíči.
- *Jak Bob ve vězení naznačí vynucenou zprávu?* Předem domluvený signál (určité slovo, chyba, tíseňový klíč).
- *Co je popíratelné šifrování a kde se používá?* VeraCrypt skrytý oddíl, OTR.

---

## 9. Kryptografická primitiva, náhodná čísla

> *Kryptografická primitiva, kryptografické protokoly. Generátory náhodných čísel – typy generátorů, využití v kryptografii.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Primitivum** – základní kryptografický algoritmus s definovanou vlastností (šifra, hash, MAC, podpis…); **protokol** – posloupnost zpráv mezi stranami, která z primitiv skládá řešení reálného problému.
- **RNG / TRNG / PRNG / CSPRNG** – (True / Pseudo / Cryptographically Secure Pseudo) Random Number Generator; **DRBG** – Deterministic Random Bit Generator (NIST název pro CSPRNG).
- **Seed** (semínko) – počáteční hodnota PRNG; **interní stav**; **entropy pool** – zásobník entropie v OS.
- **Nonce** – number used once; **IV** – inicializační vektor; **salt** (sůl).
- **LCG** – lineární kongruenční generátor; **Mersenne Twister** – nekryptografický PRNG.
- **CTR_DRBG / HMAC_DRBG / Hash_DRBG** – DRBG podle NIST SP 800-90A; **Dual_EC_DRBG** – generátor se zadními vrátky.
- **ZKP** (Zero-Knowledge Proof) – důkaz s nulovou znalostí; **Schnorrův protokol**; **prover / verifier** (Peggy / Victor).
- **Commitment scheme** – schéma závazku (viz otázka 11).
- **Replay** – opakování staré zprávy; **downgrade** – vynucení slabší verze.
- **ASLR** (Address Space Layout Randomization) – náhodné rozmístění paměti procesu.

</details>

### 9.1 Kryptografická primitiva (*cryptographic primitives*)
Základní, přesně definované nízkoúrovňové algoritmy používané jako **stavební kameny** kryptografických systémů. Každé má přesně definovanou bezpečnostní vlastnost; kombinují se do schémat a protokolů.
- **Symetrické šifry** – blokové šifry (AES, 3DES, Camellia), proudové šifry (ChaCha20, RC4 – prolomená).
- **Hashovací funkce** – SHA-2 (SHA-256/512), SHA-3, BLAKE2/3; (MD5, SHA-1 prolomené).
- **MAC** – HMAC, CMAC, Poly1305, GMAC.
- **Asymetrické šifrování / KEM** – RSA-OAEP, ECIES, ML-KEM.
- **Digitální podpisy** – RSA-PSS / PKCS#1 v1.5, ECDSA, EdDSA (Ed25519), ML-DSA.
- **Domlouvání klíčů** – DH, ECDH (X25519).
- **Generátory náhodných čísel** (CSPRNG).
- **KDF** – HKDF; hashování hesel (PBKDF2, bcrypt, scrypt, Argon2).
- **AEAD** – AES-GCM, ChaCha20-Poly1305 (často se považuje za primitivum/schéma).
- Další: commitment schémata, sdílení tajemství (Shamir), důkazy s nulovou znalostí (*zero-knowledge proofs*), oblivious transfer.

Vlastnosti primitiv: jednosměrnost, odolnost proti kolizím, pseudonáhodnost, nerozlišitelnost (IND-CPA/IND-CCA), nepadělatelnost (EUF-CMA).

Přednáška zmiňuje i klasické stavební prvky: **substituce** (nahrazování symbolů – Caesar, monoalfabetická, polyalfabetická Vigenèrova), **transpozice/permutace** (přeskupení symbolů – skytalé, sloupcová), **kódová kniha** (*codebook*). Moderní blokové šifry = opakovaná kola substituce (S-boxy, konfuze) a permutace (P-boxy, difuze) – Shannon.

### 9.2 Kryptografické protokoly (*cryptographic protocols*)
- **Protokol** = distribuovaný algoritmus: definovaná posloupnost zpráv vyměňovaných mezi dvěma či více stranami s využitím primitiv za účelem dosažení bezpečnostního cíle (autentizovaná výměna klíčů, autentizace entity, zabezpečený kanál, e-volby atd.).
- Příklady: **TLS**, **SSH**, **IPsec/IKE**, **Kerberos**, **Signal protocol**, **WireGuard (Noise)**, autentizace výzva–odpověď, **OAuth/OIDC/SAML**, **FIDO2/WebAuthn**, **Diffie–Hellman**, protokoly s nulovou znalostí, sdílení tajemství.
- **Bezpečná primitiva nezaručují bezpečný protokol!** Útoky na úrovni protokolu: **MITM**, **replay** (opětovné odeslání staré platné zprávy – brání se mu nonce, časová razítka, pořadová čísla), **reflection**, **downgrade** (vynucení slabší verze/šifry – např. FREAK, Logjam, POODLE), padding oracle, interleaving útoky, unknown key share.
- Principy návrhu: používat nonce/čerstvost, svázat všechny zprávy (hash přepisu komunikace, *transcript hash*), autentizovat výměnu klíčů, explicitní identity, formální verifikace (ProVerif, Tamarin – TLS 1.3 byl formálně analyzován).
- **Kryptografická agilita** – schopnost měnit algoritmy (verze, vyjednávání šifrovacích sad) – vyjednávání ale umožňuje downgrade útoky.
- Přednáška: protokoly řeší složitější / reálné problémy, skládají se z více primitiv („kryptosystém“); příklady: **TLS, SSH, Kerberos, blockchain, PKI, časová razítka**.

### 9.2a Důkaz s nulovou znalostí – Schnorrův protokol (přednáška 4)
Peggy (*prover*) chce Victorovi (*verifier*) dokázat, že zná tajné **x**, kde veřejný klíč **Y = gˣ mod p**, aniž by x prozradila.
- **Naivně:** pošle x → Victor ověří, ale x se dozví (jen *proof of knowledge*).
- **Neinteraktivně a špatně:** Peggy zvolí náhodné r, pošle T = gʳ a s = r + x; Victor ověří gˢ = T·Y. Peggy ale může podvádět – zvolí libovolné s a dopočítá T = gˢ / Y, aniž zná x.
- **Schnorrův identifikační protokol (interaktivní):**
  1. Peggy zvolí náhodné r a pošle **T = gʳ** (závazek).
  2. Victor pošle náhodnou **výzvu c**.
  3. Peggy pošle **s = r + c·x**.
  4. Victor ověří **gˢ = T·Yᶜ**. Podvést nelze, protože Peggy nezná c předem (předpoklad: Victor generuje c opravdu náhodně); Victor se o x nic nedozví, protože r je náhodné.
- **Schnorrův podpis:** výzvu místo Victora vytvoří hashovací funkce: c = H(zpráva, T) (Fiat–Shamir) → základ EdDSA.
- Otázky lektora: *Pozná Victor, že je to Peggy, nebo jen „někdo, kdo zná x“?* (jen držitele x – identitu dodává certifikát/registrace klíče). *Jak server 4bis.vse.cz pozná uživatele přes SSH?* (podpis výzvy/relace privátním klíčem – stejný princip výzva–odpověď).

### 9.3 Generátory náhodných čísel
Náhodnost je v kryptografii zásadní: **klíče** (symetrické, soukromé), **nonce**, **IV**, **soli** (*salts*), **ID relací, tokeny, CSRF tokeny**, výzvy (*challenges*), padding, efemérní DH klíče, **nonce k v ECDSA** (opakované nebo předvídatelné k prozradí soukromý klíč – **hack Sony PS3 2010**), generování hesel. Slabá náhodnost = předvídatelné klíče = prolomený systém bez ohledu na algoritmus.

**Typy:**
1. **TRNG – True (hardwarový/fyzikální) Random Number Generator** – založený na fyzikálních **nedeterministických** jevech: tepelný/elektronický šum, radioaktivní rozpad, jitter oscilátorů, lavinový šum, chování fotonů (kvantový RNG), časování vstupů uživatele, Lavarand (lávové lampy Cloudflare). Instrukce CPU **Intel RDRAND/RDSEED**, TPM, HSM. Vlastnosti: skutečně nepředvídatelný, ale **pomalý**, může být **zkreslený** (*biased*; potřebuje post-processing/whitening, testy zdraví), může tiše selhat, obtížně se audituje (důvěra ve výrobce hardwaru).
2. **PRNG – Pseudo-Random Number Generator** – **deterministický algoritmus**: z počáteční hodnoty (**seed**, semínko) generuje dlouhou posloupnost, která vypadá náhodně; stejné semínko → stejná posloupnost; periodický. Příklady: lineární kongruenční generátor, **Mersenne Twister** (`rand()`, Python `random`, JS `Math.random`) – rychlý a statisticky dobrý pro simulace, ale **předvídatelný** – pozorování dostatku výstupů odhalí vnitřní stav → **v kryptografii se NESMÍ používat**.
3. **CSPRNG – Cryptographically Secure PRNG** (také DRBG – *Deterministic Random Bit Generator*) – PRNG s dalšími vlastnostmi:
   - **next-bit test / nepředvídatelnost**: při znalosti předchozích výstupů nelze další bit předpovědět s pravděpodobností lepší než 1/2;
   - **odolnost proti zpětnému dohledání** (*backtracking resistance*, forward secrecy): kompromitace aktuálního stavu neprozradí minulé výstupy;
   - **odolnost proti predikci** (*prediction resistance*): po opětovném naseedování čerstvou entropií jsou budoucí výstupy nepředvídatelné, i když byl stav kompromitován.
   - Sestavené z primitiv: **Hash_DRBG, HMAC_DRBG, CTR_DRBG** (NIST SP 800-90A), založené na ChaCha20 (Linux), Fortuna, Yarrow. **Dual_EC_DRBG** – zadní vrátka NSA (Snowden 2013) – slavný příklad, proč používat důvěryhodné návrhy.
   - Seedovaný ze **zdroje entropie** (TRNG, časování přerušení, události disku/sítě); pravidelně se přeseedovává.
- **Hybridní řešení v praxi (správná odpověď):** OS sbírá entropii z hardwaru do **entropy poolu** → ten seeduje CSPRNG → aplikace si žádají náhodné bajty.
  - Linux: `/dev/random`, `/dev/urandom`, systémové volání `getrandom()` (od verze 5.6 oba používají stejný CSPRNG na bázi ChaCha20; `/dev/random` blokuje jen do prvotního naseedování).
  - Windows: `BCryptGenRandom` / CryptGenRandom. Jazyky: Python `secrets`/`os.urandom`, Java `SecureRandom`, JS `crypto.getRandomValues()`.
- **Entropie** – míra nepředvídatelnosti v bitech; 128bitový klíč potřebuje ≥ 128 bitů entropie (Shannonova entropie H = −Σ p log₂ p).
- Testování: sady statistických testů (NIST SP 800-22, Dieharder, TestU01) – úspěšné absolvování kryptografickou bezpečnost nedokazuje.

- Slavná selhání: **Debian OpenSSL 2006–2008** (odstraněný řádek → jen 32 768 možných klíčů, všechny SSH/TLS klíče předvídatelné), Netscape SSL 1995 (seed z času a PID), PS3 ECDSA, slabé RSA klíče se sdílenými prvočísly na vestavěných zařízeních (málo entropie při startu → „Mining your Ps and Qs“ 2012), bitcoinové peněženky na Androidu 2013.

**Doplnění z přednášky 1:**
- **Použití RNG:** pořadové číslo TCP, ASLR, klíče a IV, tajemství pro MAC, asymetrické klíče, podepisování, domlouvání klíčů.
- **Požadavky:** rovnoměrné rozdělení; bez opakujících se vzorů (pragmatický test: posloupnost „nelze zkomprimovat“); **nepredikovatelnost dopředu i zpětně** (z n čísel nelze spočítat následující ani předchozí).
- **TRNG příklady:** kostka, ruleta, losování Sazky, radioaktivní rozpad, tepelný šum, lavinová dioda, atmosférický šum, RDRAND; výstup je nutné upravovat (čistit) a monitorovat.
- **PRNG zevnitř:** seed → interní stav → výstupní funkce (např. modulo). **Interní stav musí být větší než výstup** (stav 256 b → výstup 128 b → 2¹²⁸ možností). `java.util.Random` má stav 48 b a výstup 32 b; LCG v jazyce C používá konstanty 1 103 515 245 a 12 345, seed 2³²; periodicita – obrázek „Random vs. SecureRandom“ ukazuje viditelné vzory.
- **CSPRNG:** bezpečné zdroje entropie pro seed + **průběžné doplňování** náhody; NIST SP 800-90A definuje 4 algoritmy, z toho 2 se nedoporučují (Dual_EC); Linux používá ChaCha20; *forward secrecy u PRNG* = ze stavu nelze spočítat dřívější čísla. **CTR_DRBG:** z klíče a seedu se šifrováním bloků a XORem s entropií vytvoří klíč a nonce → v CTR módu se šifrují nonce+1, nonce+2… → výstupem jsou náhodná čísla (max. 2⁴⁸ bloků na jedno naseedování).
- **Chyby z praxe (přednáška):** 1978 `crypt()` – počáteční hesla studentů z generátoru s vnitřním stavem jen 2¹⁶; **Kaspersky Password Manager** – seed = čas v sekundách (~2²⁵ s za rok; při znalosti času založení stačí ~100 pokusů; opraveno 2019/20); **Debian 2006–2008** – jako entropie zůstal jen PID (1–32 768); **UUID v4** duplicity (~1 milion denně, po roce provozu) kvůli špatnému generátoru.

### Osnova odpovědi
Definice primitiva + výčet podle kategorií → definice protokolu, příklady, útoky na protokoly (MITM, replay, downgrade), bezpečná primitiva ≠ bezpečný protokol → proč na náhodnosti záleží (klíče, nonce, IV, sůl, k v ECDSA) → TRNG vs. PRNG vs. CSPRNG (vlastnosti) → implementace v OS (/dev/urandom) → selhání (Debian, Dual_EC, PS3).

### Pravděpodobné doplňující otázky
- *Proč nestačí `Math.random()` / `java.util.Random` pro generování tokenu?* Je předvídatelný – ze sledovaných výstupů lze dopočítat stav.
- *Proč musí být interní stav větší než výstup?* Jinak je počet možných posloupností omezen velikostí stavu.
- *Co je forward secrecy u PRNG?* Ze současného stavu nelze odvodit minulé výstupy.
- *Jak funguje důkaz s nulovou znalostí?* Schnorr – závazek, výzva, odpověď.
- *Proč selhal Kaspersky Password Manager?* Seed z času.

---

## 10. Šifrování se sdíleným klíčem

> *Proudové šifry, operace XOR, Vernamova šifra. Symetrické šifry blokové, substituce a permutace (transpozice). Módy blokových šifer, inicializační vektor.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Symetrický / sdílený / tajný klíč**, **session key** (klíč sezení).
- **XOR** (⊕, exclusive OR) – sčítání bitů modulo 2.
- **OTP** (One-Time Pad) – jednorázová tabulka; **Vernamova šifra**; **perfect secrecy** – dokonalá (informačně-teoretická) bezpečnost.
- **Keystream** – proud klíče; **proudová šifra** (stream cipher) vs. **bloková šifra** (block cipher).
- **Konfuze / difuze** (Shannon), **S-box / P-box**, **runda** (kolo), **rundovní klíč** (round key), **Feistelova síť**, **SPN** (substitučně-permutační síť).
- **DES / 3DES / AES** – Data / Triple Data / Advanced Encryption Standard; **AES-NI** – instrukce CPU pro AES.
- **Mód** (mode of operation): **ECB, CBC, CFB, OFB, CTR, GCM, CCM, XTS**.
- **IV** (inicializační vektor), **nonce**, **padding** (výplň, PKCS#7).
- **AEAD** – Authenticated Encryption with Associated Data (šifrování + integrita).
- **Malleability** (tvárnost) – změnu šifrového textu lze předvídatelně promítnout do otevřeného textu.

</details>

### 10.1 Základy symetrické kryptografie
Stejný klíč pro šifrování i dešifrování (sdílené tajemství). **Rychlá** (hardwarové AES-NI: GB/s), malé klíče (128/256 bitů), používá se pro objemná data. Problém: distribuce klíčů (otázka 2). Dvě rodiny: **proudové** a **blokové** šifry.
- Přednáška: požadavky – **bezpečný a veřejný algoritmus**, klíč známý jen oprávněným → potřeba **tajného kanálu pro distribuci klíče**. **Doporučení dnes: používat JEN AEAD** – `AES_128_GCM`, `AES_256_GCM`, `CHACHA20_POLY1305`, `AES_128_CCM`.
- Úvodní příklad přednášky 2: e-mail Microsoftu (září 2025) – od 20. 10. 2025 přijímá M365 jen TLS 1.3 (AES_256/128_GCM) a TLS 1.2 ECDHE_RSA s AES GCM/CBC a SHA256/384. Umějte ho „přečíst“: hash SHA-256/384, symetrická šifra AES-128/256 v GCM/CBC, asymetrická kryptografie pro autentizaci a výměnu klíčů. *„O kolik je 256 bezpečnější než 128?“* (o 2¹²⁸×, ale 128 už je za hranicí hrubé síly – viz 12.4).

### 10.2 XOR
- Výlučné NEBO (*exclusive OR*): `0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0` (bitové sčítání modulo 2).
- Vlastnosti: **sám sobě inverzí** (A⊕K⊕K = A), komutativní, asociativní, A⊕0 = A, A⊕A = 0.
- Proč se používá: šifrování a dešifrování je **stejná operace** (C = P⊕K, P = C⊕K); je-li K rovnoměrně náhodný, je i C rovnoměrně náhodné a o P nic neprozrazuje (každý výstupní bit je stejně pravděpodobný bez ohledu na vstup).
- Nebezpečí: **opakované použití klíče**: C₁⊕C₂ = P₁⊕P₂ → klíč se vyruší, otevřené texty lze získat metodou crib-dragging (statistika jazyka). Také **malleability** (tvárnost): překlopení bitu v C překlopí stejný bit v P → útočník může otevřený text předvídatelně změnit bez znalosti klíče → je potřeba MAC/AEAD.

### 10.3 Vernamova šifra a jednorázová tabulka (*One-Time Pad*)
- **Gilbert Vernam (1917)** – šifra pro dálnopis: bity otevřeného textu se XORují s bity klíčové pásky. **Joseph Mauborgne** doplnil: klíč musí být **náhodný** a **použitý jen jednou** → **One-Time Pad (OTP)**.
- **Claude Shannon (1949)** dokázal, že OTP má **dokonalou bezpečnost** (*perfect secrecy*, informačně-teoretická bezpečnost): šifrový text neposkytuje o otevřeném textu žádnou informaci ani útočníkovi s neomezeným výpočetním výkonem – každý otevřený text stejné délky je stejně pravděpodobný.
- Podmínky (musí platit všechny!): klíč je **skutečně náhodný**, **alespoň tak dlouhý jako zpráva**, **nikdy znovu nepoužitý** (ani částečně), utajený.
- Nepraktické: distribuovat klíč dlouhý jako všechna data, která kdy pošlete – problém distribuce klíčů v nejčistší podobě. Historicky použito pro horkou linku Moskva–Washington, u špionů (číselné stanice). **Projekt Venona** – Sověti tabulky použili opakovaně → USA zprávy dešifrovaly.
- Shannon také ukázal, že dokonalá bezpečnost vyžaduje entropii klíče ≥ entropii zprávy.

### 10.4 Proudové šifry (*stream ciphers*)
- Praktická aproximace OTP: krátký klíč (+ **nonce/IV**) seeduje **generátor proudu klíče** (*keystream generator*, CSPRNG), který produkuje pseudonáhodný proud klíče; **C = P ⊕ keystream**. Šifruje bit po bitu / bajt po bajtu; bez paddingu, délka šifrového textu = délka otevřeného textu, nízká latence, chyba v jednom bitu ovlivní jen tento bit.
- **Synchronní** (proud klíče nezávisí na otevřeném textu – ChaCha20, AES-CTR) vs. samosynchronizující (CFB).
- **Nikdy znovu nepoužívejte dvojici klíč + nonce** (stejný proud klíče → „two-time pad“). Integritu je nutné doplnit zvlášť (Poly1305 → ChaCha20-Poly1305).
- Příklady: **ChaCha20** (Bernstein, návrh ARX, 256bitový klíč, používá se v TLS 1.3, WireGuardu, SSH, linuxovém RNG) – aktuálně doporučená; Salsa20; **RC4** (WEP, rané TLS) – zkreslený proud klíče, **prolomená, zakázaná** (RFC 7465); A5/1 (GSM) prolomená; **bloková šifra v režimu CTR** funguje jako proudová šifra.
- LFSR (lineární posuvné registry se zpětnou vazbou) – staré hardwarové proudové šifry, lineární → samy o sobě nebezpečné.
- Přednáška: proudová šifra je v principu **PRNG s klíčem jako seedem**; kdo zná P i C, zná keystream → **klíč (s nonce) se nesmí opakovat**; keystream se po čase opakuje → klíč měnit (ChaCha20 standardně po 256 GB). Výhody: jednodušší SW/HW, nečeká na celý blok, rychlejší na procesorech bez AES-NI/SIMD.

| Šifra | Rok | Klíč | Použití / stav |
|---|---|---|---|
| A5/1 | 1989 | 54 b | GSM, slabá (útoky od 2003) |
| A5/2 | – | – | exportní verze, zrušena 2006 |
| RC4 | 1987 | 40–256 b | SSL/TLS, WEP/WPA – od 2015 nepoužívat |
| Salsa20 | 2005 | 256 b | předchůdce ChaCha |
| **ChaCha20** | 2008 | 256 b | TLS 1.2/1.3, SSH; 20 rund; XChaCha20 – delší nonce |
| SNOW 3G | 2006 | 128 b | 3GPP (UMTS, LTE); v LTE i ZUC (Čína, NÚKIB ho neschvaluje), v UMTS Kasumi |

### 10.5 Blokové šifry (*block ciphers*)
- Šifrují **bloky** pevné velikosti (AES: 128 bitů, DES/3DES: 64 bitů) pomocí klíče; bloková šifra je **pseudonáhodná permutace s klíčem** – každý klíč vybírá jednu permutaci z 2¹²⁸ možných bloků.
- **Shannonovy principy**: **konfuze** (vztah mezi klíčem a šifrovým textem je složitý – dosahuje se **substitucí**, S-boxy, nelineární) a **difuze** (jeden bit otevřeného textu ovlivní mnoho bitů šifrového textu – lavinový efekt – dosahuje se **permutací/transpozicí** a lineárním mícháním).
- **Substituce** – nahrazení každého symbolu/skupiny bitů jiným (Caesarův posun, monoalfabetická substituce – prolomí ji frekvenční analýza; S-boxy v AES/DES).
- **Permutace / transpozice** – přeskupení pozic symbolů bez jejich změny (skytalé, sloupcová transpozice; P-boxy, ShiftRows/MixColumns v AES). Každá zvlášť je slabá; zkombinované v mnoha **kolech** jsou silné (**součinová šifra**, *product cipher*).
- Struktury:
  - **Feistelova síť** (DES, 3DES, Blowfish, Camellia) – blok rozdělený na poloviny, funkce kola se aplikuje na jednu polovinu a XORuje se do druhé; dešifrování = stejná struktura s obráceným pořadím podklíčů; funkce kola nemusí být invertibilní.
  - **SPN – substitučně-permutační síť** (AES) – každé kolo: substituční vrstva + permutační vrstva + přičtení klíče.
- **DES** (1977, IBM/NSA): 64bitový blok, **56bitový klíč** → prolomen hrubou silou (EFF Deep Crack 1998, 56 h). **3DES** (EDE, efektivní bezpečnost 112 bitů, 64bitový blok → útok Sweet32) – zastaralý (NIST zakázal po roce 2023).
- **AES** (Rijndael, Daemen a Rijmen, soutěž NIST 1997–2001): 128bitový blok, klíče **128/192/256** bitů, **10/12/14 kol** (slide přednášky to uvádí jako 9/11/13 rund + závěrečná runda, která vynechává MixColumns); kolo = SubBytes, ShiftRows, MixColumns, AddRoundKey. Žádné praktické útoky; hardwarová akcelerace (AES-NI). Další: Camellia, Twofish, Serpent – schválené NÚKIB, ale minimálně používané.
- Přednáška k DES/3DES: DES – návrh IBM na počátku 70. let, standard 1977, blok 64 b, klíč 56 b, 1999 úspěšně prolomen veřejně. 3DES (1995) – 2 klíče = 112 b, 3 klíče = 168 b; prostřední krok je dešifrování (**EDE**, kvůli zpětné kompatibilitě s DES) → *legacy*.
- Obecně podle přednášky: blok se šifruje samostatně (ne nezávisle – závislost řeší mód); zašifrování a dešifrování jsou obecně odlišné operace (volí se algoritmy, kde je HW stejný); **každý bit výstupu závisí na každém bitu bloku**; SP síť: blok rozdělit na části 8–16 b, substituce podle klíče, permutace mezi skupinami, opakovat v rundách; **rundovní klíče** (složitost se přesouvá do přípravy klíčů).
- Na velikosti bloku záleží: u 64bitových bloků vznikají kolize po cca 2³² blocích (32 GB) – narozeninová mez.

### 10.6 Módy blokových šifer (*modes of operation*)
Samotná bloková šifra zašifruje jen jeden blok; **mód** určuje, jak šifrovat zprávy libovolné délky.

| Mód | Jak | Vlastnosti |
|---|---|---|
| **ECB** (Electronic Codebook) | Každý blok šifrován nezávisle: Cᵢ = E(Pᵢ) | **Stejný blok otevřeného textu → stejný blok šifrového textu** → vzory jsou vidět (slavný **ECB tučňák** – obrázek linuxového Tuxe). Deterministický, bez IV. Pro data **nikdy nepoužívat**. |
| **CBC** (Cipher Block Chaining) | Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁), C₀ = **IV** | IV musí být **náhodný a nepředvídatelný** (útok BEAST na předvídatelný IV v TLS 1.0). Sekvenční šifrování, paralelní dešifrování, potřebuje **padding** (PKCS#7) → bez autentizace **padding oracle útoky** (Vaudenay, POODLE, Lucky13). Chyba bitu poškodí 1 blok + 1 bit v následujícím. |
| **CFB** (Cipher Feedback) | Cᵢ = Pᵢ ⊕ E(Cᵢ₋₁) | Samosynchronizující proudový mód, bez paddingu. |
| **OFB** (Output Feedback) | Proud klíče Oᵢ = E(Oᵢ₋₁), Cᵢ = Pᵢ ⊕ Oᵢ | Synchronní proudová šifra; IV se nesmí nikdy opakovat. |
| **CTR** (Counter) | Proud klíče = E(nonce ‖ čítač), Cᵢ = Pᵢ ⊕ E(nonce‖i) | Mění blokovou šifru na **proudovou**; **paralelizovatelný**, náhodný přístup, bez paddingu; **nonce + čítač se pod stejným klíčem nesmí nikdy opakovat**. Základ GCM. |
| **GCM** (Galois/Counter Mode) | Šifrování CTR + autentizační tag GHASH | **AEAD** – důvěrnost + integrita + autenticita; standard v TLS 1.2/1.3; 96bitový nonce musí být unikátní (opakování nonce je katastrofa – prozradí autentizační klíč). |
| Další | CCM (CTR + CBC-MAC, AEAD, IoT/Wi-Fi WPA2), **XTS** (šifrování disků – BitLocker, LUKS, FileVault; „tweakable“, bez prodloužení dat), OCB, SIV (odolný vůči chybnému použití nonce) | |

**Hodnocení módů podle přednášky:** ECB – **nikdy nedoporučován** (útok opakováním, vzory uvnitř zprávy i mezi zprávami); CBC – dlouho používaný, šifrování jen v 1 vlákně, **nyní se nedoporučuje** (jen AEAD); OFB – šifrování i dešifrování je stejná operace, kombinaci klíč + IV použít jen jednou; CTR („čítačový mód“) – základ GCM i generátoru CTR_DRBG. Z blokové šifry lze postavit i další primitiva: proudovou šifru (CTR), MAC (CMAC), PRNG (CTR_DRBG), šifrování disků (XTS-AES, EME).

### 10.7 Inicializační vektor (IV) / nonce
- Doplňkový vstup módu, který zajistí, že **dvojí zašifrování stejného otevřeného textu stejným klíčem dá různé šifrové texty** (sémantická bezpečnost, IND-CPA) – skrývá opakované zprávy.
- **Není tajný** – posílá se spolu se šifrovým textem (obvykle na jeho začátku).
- Požadavky závisí na módu: **CBC → nepředvídatelný (náhodný)**; **CTR/GCM/ChaCha20 → unikátní (nonce = „number used once“)**, může to být čítač, pro stejný klíč se nesmí nikdy opakovat; ECB nemá IV (proto je deterministický).
- Důsledky opakovaného IV: CBC → prozradí, zda zprávy sdílejí společný začátek; CTR/GCM/proudové → opakovaný proud klíče → únik P₁⊕P₂ (+ u GCM získání autentizačního klíče). **WEP** selhal mimo jiné kvůli 24bitovému IV, který se rychle opakuje, + slabinám RC4.

### 10.8 Padding
Blokové módy ECB/CBC potřebují doplnit poslední blok: **PKCS#7** (připojí se n bajtů, každý s hodnotou n). Padding + neautentizované CBC → padding oracle. Proudové módy / CTR / GCM padding nepotřebují.

### Osnova odpovědi
Základy symetrické kryptografie → vlastnosti XOR (+ opakované použití klíče, malleability) → Vernam/OTP, dokonalá bezpečnost, podmínky, Venona → proudové šifry (proud klíče, ChaCha20, prolomená RC4, nonce) → blokové šifry (konfuze/difuze pomocí substituce/permutace, Feistel vs. SPN, DES→3DES→AES) → tabulka módů (ECB tučňák, CBC + IV, CTR, GCM AEAD) → požadavky na IV a co se stane při jeho opakování.

### Pravděpodobné doplňující otázky
- *Proč je ECB nebezpečný?* Je deterministický, prozrazuje vzory.
- *Zaručuje šifrování integritu?* Ne – překlápění bitů u CTR/proudových šifer; je potřeba MAC/AEAD.
- *Co se stane při opakování nonce v GCM?* Opakovaný proud klíče + možnost padělání.
- *Proč se v 3DES uprostřed dešifruje?* EDE – se třemi stejnými klíči odpovídá obyčejnému DES (zpětná kompatibilita).
- *Které symetrické algoritmy dnes doporučujete?* Jen AEAD – AES-GCM, ChaCha20-Poly1305 (AES-CCM).
- *Je CBC bezpečný?* S náhodným IV a MAC (EtM) ano, ale dnes se nedoporučuje.

---

## 11. Hašovací funkce, ověřování integrity zpráv

> *Kryptografické hašovací funkce – vlastnosti, používané protokoly. Integrita přenášených zpráv. Kód ověření zprávy (MAC). Integrita zašifrovaných zpráv. AEAD.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Hash** (otisk, digest) – výstup hashovací funkce pevné délky; **kryptografická hashovací funkce** – navíc jednosměrná a odolná proti kolizím.
- **Preimage / second preimage / collision resistance** – odolnost proti nalezení vzoru / druhého vzoru / kolize.
- **Narozeninový paradox** – kolize se najde už po cca √N pokusech.
- **MD5, SHA-1, SHA-2, SHA-3, BLAKE2, SHAKE** – hashovací funkce; **Merkle–Damgård / sponge** – konstrukce.
- **Length extension** – útok na `H(tajemství‖zpráva)`: útočník připojí data bez znalosti tajemství.
- **MAC** (Message Authentication Code) – kontrolní kód s tajným klíčem; **HMAC** (hash-based MAC), **CMAC** (z blokové šifry), **UMAC**, **Poly1305**, **GMAC**.
- **EtM / MtE / E&M** – Encrypt-then-MAC / MAC-then-Encrypt / Encrypt-and-MAC.
- **AEAD**, **AD** (associated data – autentizovaná, ale nešifrovaná data), **tag** (autentizační značka).
- **Commitment scheme** – schéma závazku (zavážu se k hodnotě, prozradím ji později).
- **SRI** (Subresource Integrity) – atribut `integrity` v HTML; **CRC** – kontrolní součet proti náhodným chybám.

</details>

### 11.1 Kryptografické hashovací funkce
Funkce **h = H(m)**, která zobrazuje vstup **libovolné délky** na výstup **pevné délky** (*digest*, otisk, hash); deterministická, rychle spočitatelná, **bez klíče**.

**Bezpečnostní vlastnosti** (znejte přesně všechny tři + cenu útoku):
1. **Odolnost vůči nalezení vzoru** (*preimage resistance*, jednosměrnost) – pro dané h je výpočetně nemožné najít jakékoli m takové, že H(m) = h. Cena obecného útoku ≈ **2ⁿ**.
2. **Odolnost vůči nalezení druhého vzoru** (*second preimage resistance*, slabá bezkoliznost) – pro dané m₁ je nemožné najít m₂ ≠ m₁ takové, že H(m₁) = H(m₂). ≈ **2ⁿ**.
3. **Odolnost vůči kolizím** (*collision resistance*, silná bezkoliznost) – je nemožné najít **jakoukoli** dvojici m₁ ≠ m₂ takovou, že H(m₁) = H(m₂). Kvůli **narozeninovému paradoxu** stojí obecný útok jen ≈ **2ⁿ⁄²** → SHA-256 dává 128bitovou bezpečnost proti kolizím.
- Navíc: **lavinový efekt** (změna 1 bitu → změní se cca 50 % výstupních bitů), pseudonáhodnost, pevná délka výstupu.
- Kolize vždy *existují* (Dirichletův princip – nekonečně mnoho vstupů, konečně mnoho výstupů); jde o to, že je nelze *najít*.

**Narozeninový paradox**: ve skupině 23 lidí je P(dva mají narozeniny ve stejný den) > 50 %. Obecně stačí cca √N vzorků k nalezení kolize mezi N hodnotami.

**Algoritmy:**
| Algoritmus | Výstup | Stav |
|---|---|---|
| MD5 | 128 b | **Prolomený** – kolize za sekundy (malware Flame podvrhl certifikát Microsoftu 2012, falešná CA 2008). Nepoužívat. |
| SHA-1 | 160 b | **Prolomený** – SHAttered (Google 2017, první kolize – dva PDF soubory), kolize s volitelným prefixem 2020 („SHA-1 is a Shambles“). Zastaralý (git stále přechází jinam). |
| **SHA-2** (SHA-224/256/384/512) | 224–512 b | Bezpečný, nejpoužívanější (TLS certifikáty, Bitcoin, podepisování kódu). Konstrukce Merkle–Damgård → **length extension útok** (proto nepoužívat `H(klíč‖zpráva)` jako MAC). |
| **SHA-3** (Keccak, 2015) | 224–512 b, + SHAKE XOF | Bezpečný; **houbová konstrukce** (*sponge*), odlišný návrh → záloha za SHA-2, bez length extension. |
| BLAKE2/BLAKE3 | proměnný | Bezpečné, rychlé (WireGuard, Argon2). |

**Tabulka podle přednášky:** MD5 – 128 b, 1992, nedoporučuje se od 1996; SHA-1 – 160 b, 1995, nedoporučuje se od 2011; SHA-2 – 256/384/512 b, 2001, NIST; SHA-3 – 2015, NIST; SHAKE (volitelná délka výstupu) a cSHAKE (+ dodatečný vstup) – 2015; BLAKE2 – 256/512 b, 2012 (WireGuard); Whirlpool – 512 b, 2004, ISO (TrueCrypt). **NÚKIB doporučuje SHA-2, SHA-3, BLAKE2, Whirlpool.**

**Skutečná síla SHA-1 (přednáška):** preimage ideálně 160 b, reálně ~150 b; second preimage reálně **105–110 b** (minimálně jako kolize, ideálně jako preimage); kolize ideálně 80 b, reálně **61 b** (*SHA-1 is a Shambles*, 2^61,2), kolize se zvoleným prefixem 63 b (2^63,4).

**Proč jsou kolize nebezpečné (přednáška):** útočník připraví **dvě žádosti o certifikát (CSR)** se stejným hashem, ale různým jménem – např. `CN=bis121.vse.cz` (svůj server, CA ho ověří) a `CN=bis.vse.cz` → podpis CA na první platí i pro druhou. Tak vznikla v roce 2008 **falešná CA** díky kolizi MD5.

**Použití:** kontrola integrity (kontrolní součty stahovaných souborů – jen pokud hash pochází z důvěryhodného zdroje!), **digitální podpisy** (nejdřív hashovat, pak podepsat), **HMAC**, **ukládání hesel** (se solí + pomalou KDF – otázka 16), **KDF**, commitmenty, **Merkleovy stromy** (git, blockchain, Certificate Transparency), proof-of-work, deduplikace, otisky klíčů/certifikátů (SSH fingerprint SHA256:…), digitální forenzní analýza, PRNG, **časová razítka** (TSA razítkuje hash), integrita souborů v HIDS.

Další použití z přednášky: zjišťování změn souborů při zálohování; **ID commitu** v gitu a Mercurialu; BitTorrent magnet link; **UUID typu 5** (SHA-1 ze jména); rychlé vyhledávání (Java `hashCode()` – ta ale **není** kryptografická). Ukázka: `openssl dgst -sha256` pro „hello“ a „hellp“ – úplně jiné výstupy (lavinový/„motýlí“ efekt), výstup vypadá náhodně. SRI v HTML: `<script src="…" integrity="sha256-…">`.

### 11.1a Schéma závazku (*commitment scheme*) – přednáška 2
**Házení mincí přes internet:** (1) Alice se zaváže – pošle Bobovi **hash své volby** („orel“); (2) Bob hodí mincí a oznámí výsledek; (3) Alice odhalí volbu, Bob ověří hash.
- Bob může podvádět: spočítá hash „orel“ i „panna“ a porovná → Alice proto přidá **náhodnou sůl** a pošle ji až ve 3. kroku: H(sůl ‖ volba).
- Vazba na vlastnosti hashe: (1) **preimage** – u krátkého vstupu (2 možnosti) je nutná sůl, jinak se vzor najde zkoušením; (2) **second preimage** – Alice nemůže ve 3. kroku vytvořit jinou zprávu se stejným hashem; (3) **kolize** – Alice si nemůže předem připravit dvě zprávy (různé volby i soli) se stejným hashem.
- Další použití: kostky, karty, sázky, tajné hlasování, aukce. Otázka lektora: *Je přihlašování heslem schéma závazku?* (Uložený hash hesla se solí je vlastně „závazek“ k heslu – ověřuje se při odhalení; rozdíl je, že heslo se odhaluje opakovaně a serveru.)

**Protokoly využívající hashe:** TLS (hash přepisu handshaku, HKDF, podpisy, HMAC v ≤ 1.2), SSH (exchange hash, HMAC), IPsec, PGP, certifikáty X.509 (algoritmus podpisu sha256WithRSAEncryption), DNSSEC, Bitcoin, git, SRI (Subresource Integrity v HTML).

### 11.2 Integrita přenášených zpráv
- **Náhodné chyby** (šum) – kontrolní součty, **CRC**, parita – ty jsou ale lineární a **bez klíče**, útočník může data změnit a součet přepočítat (WEP používal CRC-32 – triviálně padělatelné).
- **Samotný hash proti aktivnímu útočníkovi nestačí**: když Mallory zprávu změní, prostě hash přepočítá. Hash chrání integritu jen tehdy, je-li sám doručen **autentickým kanálem** (např. zveřejněn na webu s HTTPS, podepsán).
- Proti úmyslné změně je potřeba **tajemství** (MAC – symetrický klíč) nebo **soukromý klíč** (digitální podpis).
- Obrázky z přednášky: Alice pošle Bobovi dokument + hash; Eve dokument změní a hash přepočítá → „též se rovnají!“. MAC se sdíleným tajemstvím = integrita + autenticita; jinak digitální podpis; u šifrování AEAD. **Notář nedokáže rozhodnout, který z držitelů sdíleného klíče je autor** → MAC bez nepopiratelnosti.
- Otázky, na které musí odpovědět příjemce zašifrované zprávy (přednáška): nepřepsala se část? nepromíchaly se bloky? přenesla se celá? nebyla zaměněna za jinou? dešifroval jsem správným klíčem (u binárních dat to nepoznám)? poslala ji oprávněná osoba? → řeší **MAC / AEAD**.

### 11.3 MAC – kód ověření zprávy (*Message Authentication Code*)
- **tag = MAC(K, m)**; příjemce se stejným klíčem tag přepočítá a porovná (**v konstantním čase** – kvůli časovým útokům).
- Poskytuje **integritu + autentizaci původu dat** (tag mohl vytvořit jen někdo, kdo zná K).
- **Neposkytuje** **neodmítnutelnost** (K mají obě strany) ani důvěrnost.
- Bezpečnostní vlastnost: **nepadělatelnost** (EUF-CMA) – bez K je nemožné vytvořit platný tag pro novou zprávu, ani po zhlédnutí mnoha dvojic zpráva–tag.
- Replay: samotný MAC opakovanému přehrání nebrání → přidat pořadová čísla / časová razítka / nonce.
- Konstrukce:
  - **HMAC** (RFC 2104): `HMAC(K,m) = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ m))` – vnořené hashování, odolné proti length extension; HMAC-SHA256 se používá v TLS 1.2, JWT (HS256), TOTP (dokonce HMAC-SHA1 je stále v pořádku – HMAC nepotřebuje odolnost vůči kolizím), IPsec, SSH.
  - **CMAC / CBC-MAC** – založené na blokové šifře (AES-CMAC).
  - **GMAC** (z GCM), **Poly1305** (jednorázový MAC spolu s ChaCha20), KMAC (SHA-3).
- Proč ne `H(K‖m)`? Length extension u hashů typu Merkle–Damgård umožní útočníkovi připojit data a spočítat platný tag. Přednáška: týká se MD5, SHA-1, SHA-2; útočník zná H(secret ‖ m) a délku → spočítá H(secret ‖ m ‖ padding ‖ přílepek) – např. hash v URL nebo v session cookie; nástroj *hash_extender*. Obrana: schválené MAC (HMAC). „Don't create your own crypto.“
- **MAC algoritmy podle přednášky:** HMAC; **CMAC** (z výstupů blokové šifry); **UMAC** (RFC 4418, univerzální hash); **Poly1305** (RFC 7905, 8439 – v TLS 1.2 i 1.3); AEAD módy.

### 11.4 Integrita zašifrovaných zpráv
Šifrování ≠ integrita (malleability, padding oracle). Kombinace šifrování + MAC – tři přístupy:
1. **Encrypt-then-MAC (EtM)**: C = E(K₁, P), T = MAC(K₂, C). Příjemce ověří tag **před** dešifrováním → upravený šifrový text odmítne, aniž by se ho dotkl. **Prokazatelně bezpečné, doporučené** (IPsec ESP, RFC 7366 pro TLS).
2. **MAC-then-Encrypt (MtE)**: T = MAC(P), C = E(P ‖ T). Používáno v TLS ≤ 1.2 (sady s CBC) → umožnilo **padding oracle útoky** (Lucky13, POODLE).
3. **Encrypt-and-MAC (E&M)**: C = E(P), T = MAC(P) posílané zvlášť – MAC otevřeného textu může prozradit informace (deterministický MAC prozradí shodné zprávy). Původně používáno v SSH.
- Pro šifrování a MAC používejte **oddělené klíče**.
- **Podle přednášky:** MtE = SSL/TLS < 1.3, lze zneužít i k DoS (+ padding oracle); **EtM = IPsec, SSH (MAC `…-etm`) – jediná varianta schválená NÚKIB**; E&M = SSH (původně). **Současné doporučení: nepoužívat žádnou z kombinací, ale AEAD.**

### 11.5 AEAD – Authenticated Encryption with Associated Data
- Jediné primitivum/mód poskytující **důvěrnost + integritu + autenticitu**, navržené tak, aby se těžko používalo chybně.
- Rozhraní: `Encrypt(K, nonce, plaintext, AD) → (ciphertext, tag)`; `Decrypt(K, nonce, ciphertext, AD, tag) → plaintext nebo ⊥ (FAIL)`. Dešifrování **celé selže**, pokud bylo cokoli změněno.
- **Asociovaná data (AD)** – data, která musí být **autentizována, ale ne šifrována** – např. hlavičky paketů, pořadová čísla, verze protokolu, směrovací informace (musí je umět číst routery, ale manipulace s nimi musí být odhalena).
- Algoritmy: **AES-GCM** (nejrozšířenější, HW akcelerace), **ChaCha20-Poly1305** (rychlý softwarově, mobily; TLS 1.3, WireGuard, SSH), AES-CCM (IoT, WPA2), AES-OCB, AES-GCM-SIV (odolný vůči chybnému použití nonce), AEGIS, Ascon (standard NIST pro lehkou kryptografii 2023).
- **TLS 1.3 povoluje jen AEAD šifry**: TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256.
- Úskalí: **unikátnost nonce** je kritická.
- **GCM detailně (přednáška):** vstupy – klíč K (128/256 b), **nonce 96 b** (nesmí se opakovat), otevřený text, autentizovaná data; 32bitový čítač; autentizační klíč **H = E_K(0¹²⁸)** → není nutné přenášet dva klíče; výstup – šifrové bloky + **authTag**. **CCM** – IPsec, TLS 1.2. **ChaCha20-Poly1305:** klíč 256 b, nonce 96 b, čítač 32 b; jednorázový klíč pro Poly1305 se vezme z bloku keystreamu s čítačem 0; AD se předávají otevřeně.

### Osnova odpovědi
Definice hashe → 3 vlastnosti (s cenami 2ⁿ / 2ⁿ⁄², narozeninový paradox) → algoritmy a jejich stav (MD5/SHA-1 prolomené, SHA-2, SHA-3) → použití a protokoly → integrita: CRC vs. hash vs. s klíčem → MAC (definice, vzorec HMAC, vlastnosti, žádná neodmítnutelnost) → kombinace se šifrováním (EtM nejlepší, MtE padding oracle) → AEAD (rozhraní, význam AD, GCM, ChaCha20-Poly1305, TLS 1.3).

### Pravděpodobné doplňující otázky
- *Proč je cena nalezení kolize 2ⁿ⁄²?* Narozeninový paradox.
- *Rozdíl mezi MAC a podpisem?* Symetrický vs. asymetrický; podpis = neodmítnutelnost, ověřit ho může kdokoli s veřejným klíčem.
- *Co jsou asociovaná data v TLS?* Hlavička záznamu (typ, verze, délka) / pořadové číslo.
- *Jak si zahrát „panna nebo orel“ přes internet?* Schéma závazku s náhodnou solí.
- *Proč nestačí hash v URL jako ochrana parametrů?* Length extension → HMAC.
- *Která kombinace šifrování a MAC je správná?* EtM (jediná schválená NÚKIB), ale dnes AEAD.
- *Jak lze zneužít kolizi hashe u certifikátů?* Dvě CSR se stejným hashem (falešná CA 2008, MD5).

---

## 12. Asymetrická kryptografie

> *Matematické problémy: faktorizace velkých čísel, diskrétní logaritmus, diskrétní logaritmus nad eliptickými křivkami. Základní užití asymetrické kryptografie: šifrování, digitální podpisy (včetně autentizace), výměna klíčů. Používané algoritmy a délky klíčů. Síla zabezpečení (security strength).*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Veřejný / soukromý (privátní) klíč**, **pár klíčů** (key pair); **trapdoor** – jednosměrná funkce se zadními vrátky.
- **RSA** (Rivest–Shamir–Adleman), **DH** (Diffie–Hellman), **DLP** (Discrete Logarithm Problem), **ECDLP** (nad eliptickými křivkami), **ECC** (Elliptic Curve Cryptography).
- **ECDH / ECDHE** – (efemérní) DH na eliptických křivkách; **X25519 / X448** – výměna klíčů na Curve25519/448.
- **DSA / ECDSA / EdDSA (Ed25519, Ed448)** – algoritmy digitálního podpisu.
- **OAEP / PSS / PKCS#1 v1.5** – paddingy RSA pro šifrování / podpis.
- **KEM** (Key Encapsulation Mechanism), **ECIES** – asymetrické šifrování na EC.
- **PQC** (Post-Quantum Cryptography), **ML-KEM / ML-DSA / SLH-DSA** – postkvantové standardy NIST; **Shor / Grover** – kvantové algoritmy.
- **Security strength** (síla zabezpečení) – log₂ počtu operací nejlepšího útoku; **entropie** – log₂ počtu možností.
- **Legacy** – „jen pro zpětnou kompatibilitu“ (ověřit staré, nové nevytvářet).
- **libsodium** – kryptografická knihovna s jednoduchým rozhraním (`crypto_sign`, `crypto_box`).

</details>

### 12.1 Princip
- Každý účastník má **pár klíčů**: **soukromý klíč** (*private key*, tajný) a **veřejný klíč** (*public key*, zveřejněný). Vypočítat soukromý klíč z veřejného musí být výpočetně nemožné.
- Založeno na **jednosměrných funkcích se zadními vrátky** (*trapdoor one-way functions*) – snadno spočitatelné jedním směrem, obtížně invertovatelné, pokud neznáte tajemství (zadní vrátka).
- Veřejně vynalezeno **Diffiem a Hellmanem (1976)** („New Directions in Cryptography“), **RSA (Rivest, Shamir, Adleman 1977)**; tajně dříve v GCHQ (Ellis, Cocks, Williamson cca 1970–74).
- Pomalá (100–1000× pomalejší než symetrická) → používá se pro klíče a podpisy, ne pro objemná data (hybridní schéma).
- **Analogie z přednášky:** symetrická šifra = **trezor se dvěma klíči** (Alice i Bob vkládají i vybírají; nevýhoda – bezpečný kanál pro předání klíče a nepoznáte, zda zprávu vložila Alice, nebo Bob → notář nerozhodne). Asymetrické šifrování = **poštovní schránka** (vhodit může kdokoli, otevřít jen vlastník); podpis = **královská pečeť** (ověří kdokoli, otisknout ji může jen král).
- **Rozhraní knihoven (libsodium):** `signature = crypto_sign(plaintext, secret_key)`, `crypto_sign_verify(plaintext, signature, public_key)`; `crypto_box(plaintext, bob_public, alice_secret)` / `crypto_box_open` = šifrování + autentizace odesílatele. Hash u podpisu je „obvyklá optimalizace“; programátor nemá hash volit sám.
- **Pravidlo přednášky: „Vždy, když zašifrujete asymetricky soubor, tak ho i podepište.“** Bobův veřejný klíč má kdokoli → Mallory zašifruje vlastní zprávu a Bob nepozná, že není od Alice.

### 12.2 Těžké matematické problémy
**1. Faktorizace velkých čísel** (*integer factorization*) – RSA
- Snadné: vynásobit dvě velká prvočísla p·q = n. Těžké: pro dané n (2048+ bitů) najít p a q.
- Nejlepší klasický algoritmus: obecné číselné síto (*General Number Field Sieve*, subexponenciální). Rekord: RSA-250 (829 bitů) faktorizováno v roce 2020. 1024 bitů je považováno za dosažitelné pro státní aktéry → zastaralé.
- **RSA:** zvolit prvočísla p, q; n = p·q; φ(n) = (p−1)(q−1); veřejný exponent e (obvykle 65537) nesoudělný s φ(n); soukromý d = e⁻¹ mod φ(n). Veřejný klíč (n, e), soukromý klíč d.
  - Šifrování: c = mᵉ mod n; dešifrování: m = cᵈ mod n.
  - Podpis: s = H(m)ᵈ mod n; ověření: sᵉ mod n = H(m)?
  - Přednáška: 1977; použití – šifrování (obvykle tajného klíče) a podpisy; výhody – prověřený, **stejný pár pro šifrování i podpis**; nevýhody – nevhodné pro výměnu klíčů (nepodporuje efemérní klíče), dlouhé klíče a podpisy. p, q z RNG + testy prvočíselnosti; RSA 2048 = n má 2048 bitů (1024 b ≈ 300 dekadických číslic, 2048 ≈ 600). Kvantové počítače reálně faktorizovaly zatím jen ~48bitová čísla (2022/23); NSA má podle lektora asi 5 let náskok před akademickou sférou.
  - **Výkon (openssl speed, přednáška):** RSA 2048 – 909 podpisů/s, 29 730 ověření/s; 3072 – 288 / 13 979; 4096 – 125 / 7 850; 7680 – 14,6 / 2 335; 15360 – 2,5 / 577. Zdvojnásobení klíče ≈ 7× pomalejší dešifrování/podpis → zneužitelné k DoS na TLS; volit nejnižší vyhovující délku, přecházet na EC. Šifrování/ověření je rychlé, dešifrování/podpis pomalé.
  - **Učebnicové RSA je nebezpečné** (deterministické, tvárné) → je nutné použít **padding**: pro šifrování **OAEP** (šifrovací padding PKCS#1 v1.5 → Bleichenbacherův útok, ROBOT); pro podpisy **PSS** (nebo podpisový PKCS#1 v1.5, stále v pořádku).

**2. Problém diskrétního logaritmu – DLP** – DH, DSA, ElGamal
- V multiplikativní grupě modulo prvočíslo p s generátorem g: pro dané y = gˣ mod p najít x. Snadné: modulární umocňování (square-and-multiply). Těžké: inverze (nejlepší: číselné síto, subexponenciální) → podobné délky klíčů jako u RSA (p o 2048+ bitech).
- Algoritmy: výměna klíčů **Diffie–Hellman**, šifrování/podpisy **ElGamal**, **DSA** (Digital Signature Algorithm, ve FIPS 186-5 zastaralý).
- Logjam (2015) – slabý 512bitový „exportní“ DH, předvýpočet nad běžnými 1024bitovými prvočísly.
- Přednáška: DH 1976 (před RSA), ElGamal šifrování (PGP), ElGamal podpis (v praxi ne), DSA 1991. Nevýhody DL: veřejný klíč i šifrový text 2× větší než u RSA, **každý podpis potřebuje náhodné číslo** (riziko RNG), podepisování rychlejší a ověřování pomalejší než RSA, jiné klíče pro podpis a šifrování. V SSH už DSA není podporován a podle lektora DL v TLS 1.3 chybí → **legacy**. (Přesněji: TLS 1.3 má ještě skupiny ffdhe2048…, ale DSA i statické DH zmizely – formulujte opatrně.)

**3. Problém diskrétního logaritmu nad eliptickými křivkami – ECDLP** – ECDH, ECDSA, EdDSA
- Eliptická křivka nad konečným tělesem: y² = x³ + ax + b (mod p); body tvoří grupu se „sčítáním bodů“. Skalární násobení Q = k·G je snadné (double-and-add); pro dané Q a G najít k = ECDLP – **známé jsou jen exponenciální útoky (obecné √n, Pollardova rho metoda)** → **mnohem kratší klíče**: 256bitová EC ≈ 3072bitové RSA.
- Křivky: **NIST P-256, P-384, P-521** (secp256r1…), **Curve25519 / X25519** (výměna klíčů), **Ed25519 / Ed448** (podpisy EdDSA – deterministická nonce, rychlé, odolné proti chybnému použití), secp256k1 (Bitcoin), Brainpool (EU).
- **Křivky podle přednášky:** EC navrženy 1985, standard 2005. P-256 (secp256r1 = prime256v1) – 128 b síly, P-384 – 192, P-521 – 256 (NIST, návrh NSA); **Curve25519** – 128 b, Bernstein 2005, NIST 2019, „bezpečnostní prvky návrhu“ (minimalizace chyb implementace); **Curve448** – 224 b, M. Hamburg 2015, NIST 2019. Užití: ECDH/ECDHE, X25519, X448; ECDSA (hash volitelný, potřebuje nonce); **Ed25519** (2011, SHA-512 + Curve25519, nonce odvozen z hashe zprávy a části klíče); Ed448 (SHAKE256 + Curve448); ECIES – minimální užití.
- **Výkon EC (podpisů/s / ověření/s):** nistp256 30 506 / 10 207; ed25519 18 194 / 6 679; nistp384 842 / 1 032; ed448 2 476 / 1 331; nistp521 356 / 459. Podpis ≈ stejně rychlý jako ověření; podpis výrazně rychlejší než u RSA, ověření pomalejší.
- **RSA vs. ECC (přednáška):** RSA – jednoduchý, standardy PKCS, zpomaluje se s délkou klíče, rychlé šifrování/ověření, pomalé dešifrování/podpis, bez efemérní výměny klíčů. ECC – náročnější implementace (EdDSA proti chybám), kratší klíče i podpisy, rychlejší generování klíče, asi zranitelnější kvantovými počítači (menší klíč). Všechny 3 skupiny jsou vůči kvantům málo odolné. V PGP se používají zvláštní páry pro podpis a šifrování.
- Výhody: kratší klíče i podpisy, rychlejší, menší nároky na přenos/energii (čipové karty, mobily). Úskalí ECDSA: nonce k musí být tajné a unikátní (hack PS3); EdDSA ho odvozuje deterministicky.

**Kvantová hrozba:** **Shorův algoritmus** na velkém kvantovém počítači řeší faktorizaci i oba diskrétní logaritmy v polynomiálním čase → RSA, DH i ECC jsou prolomené. **Groverův algoritmus** symetrickou bezpečnost jen půlí (AES-256 → 128 bitů) → symetrická kryptografie s delšími klíči přežije. **Postkvantová kryptografie (PQC)**, standardy NIST ze srpna 2024: **ML-KEM** (Kyber, FIPS 203 – zapouzdření klíče, mřížky), **ML-DSA** (Dilithium, FIPS 204 – podpisy, mřížky), **SLH-DSA** (SPHINCS+, FIPS 205 – podpisy založené na hashování), připravuje se FN-DSA (Falcon); HQC vybrán v roce 2025 jako záložní KEM. **„Harvest now, decrypt later“** → hybridní výměna klíčů se nasazuje už nyní (X25519MLKEM768 v TLS, mlkem768x25519 jako výchozí v OpenSSH 10).

### 12.3 Použití
1. **Šifrování (důvěrnost)** – šifruje se **veřejným klíčem** příjemce, dešifruje **soukromým klíčem**. V praxi jen k zašifrování symetrického klíče (**hybridní šifrování**, KEM). RSA-OAEP, ECIES, ElGamal, ML-KEM.
2. **Digitální podpisy (integrita, autenticita, neodmítnutelnost)** – **hash** zprávy se podepíše **soukromým klíčem**; ověřit ho může kdokoli **veřejným klíčem**. RSA-PSS/PKCS#1 v1.5, ECDSA, Ed25519, ML-DSA. Používají se v certifikátech, při podepisování kódu, dokumentů (eIDAS), aktualizací softwaru, v DNSSEC, JWT (RS256/ES256).
   - Příklad přednášky: Alice se hlásí na bis.vse.cz klíčem; Bob (server) pošle velké náhodné číslo (nonce) + parametry spojení; Alice je podepíše; Bob ověří. Pokaždé jiný nonce → obrana proti replay.
   - **Autentizace pomocí podpisu (výzva–odpověď)**: ověřovatel pošle náhodnou **výzvu** (*challenge*, nonce); dokazovatel ji podepíše soukromým klíčem; ověřovatel ji zkontroluje veřejným klíčem → prokáže držení soukromého klíče, aniž by ho prozradil. Používá se v **autentizaci veřejným klíčem v SSH**, v **TLS** (server podepisuje přepis handshaku v CertificateVerify; klientské certifikáty), ve **FIDO2/WebAuthn/passkeys**, u čipových karet.
3. **Výměna klíčů / domlouvání klíčů** – **DH, ECDH (X25519)**, efemérní → dopředná bezpečnost; autentizováno podpisy. KEM (ML-KEM). Také přenos klíče (zašifrování relačního klíče pomocí RSA – bez PFS).

Podpis vs. šifrování: **šifruje se veřejným klíčem příjemce**; **podepisuje se vlastním soukromým klíčem**. (Neříkejte „podepisování = šifrování soukromým klíčem“ – platí jen pro učebnicové RSA a je to zavádějící.)

### 12.4 Algoritmy a délky klíčů

| Síla zabezpečení (bity) | Symetrické | RSA / DH (modul) | ECC (velikost klíče) | Hash (kolize) | Stav |
|---|---|---|---|---|---|
| 80 | 2TDEA | 1024 | 160 | SHA-1 | **Zakázáno** |
| **112** | 3TDEA | **2048** | 224 | SHA-224 | NIST: minimum přijatelné do roku **2030**; **přednáška: „legacy“** |
| **128** | **AES-128** | **3072** | **256** (P-256, X25519, Ed25519) | SHA-256 | Doporučeno, dlouhodobě |
| 192 | AES-192 | 7680 | 384 (P-384) | SHA-384 | Vysoká |
| 256 | AES-256 | 15360 | 512+ (P-521) | SHA-512 | Nejvyšší |

(NIST SP 800-57 Part 1; podobná doporučení vydávají ENISA, BSI, NÚKIB; srovnání najdete na keylength.com.)
- **Pozor na rozpor:** NIST SP 800-131A připouští 112 bitů do roku 2030, **přednáška je označuje za legacy** (slide dokonce „max do 2023“) a říká **„Vaše servery = 128 bitů!“** U zkoušky uveďte obojí a doporučte 128.
- **Doporučení podle přednášky:** NÚKIB *Minimální požadavky na kryptografické algoritmy* (2025) – schválené a kvantově odolné algoritmy; ENISA (2018) – legacy / near term (do 2028) / long term (50 let); NIST (2020) – 80 legacy, 112, 128, 192, 256 + plánovat změny (symetrické klíče obnovovat, algoritmus měnit po ~5 letech).
- Plán NIST (IR 8547): po roce 2030 označit 112bitové RSA/ECC za zastaralé a **po roce 2035 zakázat všechny algoritmy zranitelné kvantovými počítači (RSA, ECDSA, ECDH)**.

### 12.5 Síla zabezpečení (*security strength*)
- **Entropie vs. síla zabezpečení (přednáška):** entropie (Shannon) = log₂ počtu stejně pravděpodobných možností (náhodný 4místný PIN = log₂ 10⁴ ≈ 13,3 b); síla = log₂ počtu operací/pokusů nutných k prolomení. AES-128 má reálně **126,1 b** (slabiny algoritmu), kvantově ~64 b; sílu dále snižuje klíč odvozený z hesla, kvalita generátoru a postranní kanály (nešifrovaná kopie na disku, uložený klíč, podvržený RNG).
- **Kolik dokáže útočník – hrubá síla (odhad přednášky, 2020):** jednotlivec CPU/týden **42 b**; GPU/měsíc **52 b**; firma, půl roku, 20 000 USD **59 b**; NSA, rok, 1 mil. USD **74 b**; NSA, rok, 1 mld. USD **85 b**; bitcoinová síť hodina **78 b**, rok **91 b** (tyto hodnoty se používají i v řešených příkladech ze cvičení).
- **Fyzikální mez:** termodynamická mez ≈ 4,4·10⁻¹⁶ J na změnu bitu; veškerá energie ČR za rok 2019 (62 TWh) by teoreticky stačila na ~2¹⁹² operací; pro 128bitový klíč (kvantově 64 b) stačí ~10 kWh. Narozeninové útoky kvantovým počítačem → cca třetina bitů.
- **Počet operací (jako mocnina dvou) potřebný k prolomení algoritmu nejlepším známým útokem**: „síla zabezpečení *n* bitů“ = cca **2ⁿ** operací. Definováno v NIST SP 800-57.
- U ideální symetrické šifry je síla = délka klíče (hrubá síla přes 2ᵏ klíčů). U asymetrických je kvůli struktuře mnohem nižší než délka klíče (faktorizace je subexponenciální) → RSA 3072 ≈ 128 bitů. U ECC ≈ polovina velikosti klíče (Pollardova rho, √). U hashů: kolize n/2, vzor n.
- **Systém je jen tak silný jako jeho nejslabší součást**: relační klíč AES-256 vyměněný pomocí RSA-2048 → celkem cca 112 bitů. Volte součásti odpovídající síly (např. sada TLS s X25519 + AES-128-GCM + SHA-256 = 128 bitů).
- Síla závisí i na **entropii klíčů** (256bitový klíč odvozený ze 6znakového hesla má cca 30 bitů bezpečnosti!) – otázka 16 / entropie hesel, zxcvbn.
- Pro představu: 2¹²⁸ operací je daleko za hranicí jakéhokoli proveditelného výpočtu (i se všemi počítači na Zemi po dobu stáří vesmíru); 2⁸⁰ je na hranici možností států (bitcoinová síť ≈ 2⁹⁵ hashů ročně).
- Zvažte také **dobu, po kterou musí být data chráněna** (data, která musí zůstat chráněná do roku 2040, by měla už dnes používat 128+ bitů a PQC).

### Osnova odpovědi
Princip (pár klíčů, zadní vrátka, historie) → 3 těžké problémy (u každého: co je snadné/těžké, algoritmus, velikosti; vzorce RSA; kratší klíče u ECC) → kvantová hrozba a PQC → 3 použití (šifrování/hybridní, podpisy + autentizace výzva–odpověď, výměna klíčů/PFS) → tabulka délek klíčů → definice síly zabezpečení, nejslabší článek, entropie.

### Pravděpodobné doplňující otázky
- *Proč mohou být klíče EC kratší?* Pro ECDLP neexistuje subexponenciální algoritmus.
- *Jakým klíčem šifruji zprávu pro Boba? Jakým podepisuji?*
- *Jakou sílu zabezpečení má RSA-2048?* 112 bitů.
- *Co prolomí kvantový počítač?* RSA/DH/ECC (Shor); AES na polovinu (Grover).
- *Proč šifrovanou zprávu i podepsat?* Šifrovat Bobovým veřejným klíčem může kdokoli – podpis prokazuje odesílatele.
- *Kolik bitů zvládne útočník s 1 mil. USD?* Cca 74 b → 80 b je hraniční, 128 b bezpečné.
- *Proč se nedoporučuje RSA 15360?* Extrémně pomalé (2,5 podpisu/s) → DoS; pro takovou sílu použít EC.
- *Je 112 bitů v pořádku?* NIST do 2030 ano, lektor: legacy, servery 128.

---

## 13. Certifikáty, infrastruktura veřejných klíčů (PKI)

> *Struktura certifikátu. Vydávání certifikátu (servery, osoby), revokování certifikátu. Ověřování platnosti certifikátů, důvěryhodné certifikační autority.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **CA** (Certification Authority) – certifikační autorita; **RA** (Registration Authority) – registrační autorita; **TSA** – autorita časových razítek.
- **PKI** (Public Key Infrastructure) – infrastruktura veřejných klíčů; **X.509** – formát certifikátu; **DN** (Distinguished Name) – jméno z X.500 (C, O, OU, CN).
- **CSR** (Certificate Signing Request, PKCS#10) – žádost o certifikát; **ACME** – protokol automatického vydávání (Let's Encrypt); **SCEP** – vydávání ve firemním prostředí.
- **SAN** (Subject Alternative Name), **KU / EKU** (Key Usage / Extended Key Usage), **AKI / SKI** (Authority / Subject Key Identifier), **AIA** (Authority Information Access), **Basic Constraints**.
- **DV / OV / EV** – Domain / Organization / Extended Validation.
- **CRL** (Certificate Revocation List), **OCSP** (Online Certificate Status Protocol), **OCSP stapling**.
- **CT** (Certificate Transparency), **SCT** – razítko zápisu do CT logu; **CAA** – DNS záznam povolených CA.
- **Trust anchor** (důvěryhodná kotva), **root / intermediate / leaf** (kořenový / mezilehlý / koncový certifikát), **křížová certifikace**.
- **CA/B Forum** – sdružení CA a prohlížečů; **CCADB** – společná databáze CA.
- **DER / PEM / PKCS#7 / PKCS#8 / PKCS#12** – formáty souborů (viz 13.1).
- **DANE / TLSA** – otisky certifikátů v DNS zabezpečeném DNSSEC; **HPKP** – zrušené připínání klíčů.

</details>

### 13.1 Co je certifikát
- **Certifikát veřejného klíče** = datová struktura **svazující veřejný klíč s identitou** (doménové jméno, osoba, organizace), **digitálně podepsaná certifikační autoritou (CA)**. Řeší problém distribuce/autenticity veřejných klíčů (otázka 2) – důvěřujete CA a CA ručí za klíč.
- Standard: **X.509 v3** (ITU-T, profil pro internet v **RFC 5280**), kódovaný v **ASN.1 / DER** (binárně) nebo **PEM** (Base64 mezi `-----BEGIN CERTIFICATE-----`). Kontejnery: PKCS#12 (.pfx/.p12 – certifikát + soukromý klíč, chráněno heslem), PKCS#7 (.p7b – řetězec).
- Certifikát je **veřejný**; **soukromý klíč v certifikátu nikdy není**.
- **Formáty souborů (cvičení):** **DER** – binární ASN.1 (.cer/.der); **PEM** – Base64 DER s hlavičkami `-----BEGIN …-----` (certifikát, klíč, CSR); **PKCS#7** (.p7b) – kontejner pro certifikáty/řetězec bez klíče; **PKCS#8** – formát soukromého klíče (volitelně šifrovaný heslem); **PKCS#12** (.p12/.pfx) – certifikát + soukromý klíč (+ řetězec), chráněný heslem – pro přenos/import do prohlížeče.
- **Definice přednášky:** certifikát = identifikační údaje + doba platnosti + veřejný klíč + rozšiřující údaje včetně užití + **podpis CA**. CA podpisem garantuje správnost identifikace a přiřazení k veřejnému klíči; **platnost se odvozuje od důvěry v CA** (různé CA → různá důvěra a užití). Příklady DN: `CN=4bis.vse.cz`; `C=US, O=Let's Encrypt, CN=R3`; `C=CZ, O=Vysoka skola ekonomicka v Praze, OU=Oddeleni sitove infrastruktury, CN=pavlicek@vse.cz`.
- **Self-signed certifikát:** platnost nelze odvodit od CA. Použití: kořenové CA (Issuer == Subject, mělo by mít jedinečné jméno), pošta mezi servery (DANE – důvěra z DNSSEC), BitLocker, autentizace uživatelů/API (obdoba SSH klíčů), síťové prvky, IoT.

### 13.2 Struktura certifikátu X.509 v3
**tbsCertificate (To Be Signed):**
- **Version** (v3)
- **Serial number** – unikátní v rámci CA (používá se při revokaci)
- **Signature algorithm** – např. sha256WithRSAEncryption, ecdsa-with-SHA256
- **Issuer** (vydavatel) – Distinguished Name (DN) CA, např. `C=US, O=Let's Encrypt, CN=R11`
- **Validity** (platnost) – **Not Before**, **Not After**
- **Subject** (subjekt) – DN vlastníka, např. `CN=4bis.vse.cz` (u osob: CN=Jan Novák, O=…, serialNumber, e-mail)
- **Subject Public Key Info** – algoritmus (RSA 2048 / EC P-256) + **veřejný klíč**
- **Rozšíření (v3)**:
  - **Subject Alternative Name (SAN)** – DNS jména (vč. wildcardů `*.vse.cz`), IP adresy, e-maily; prohlížeče kontrolují *pouze SAN*, ne CN.
  - **Key Usage** – **9 bitů**: digitalSignature (digitální podpis), nonRepudiation/contentCommitment (neodvolatelnost), keyEncipherment (šifrování klíče), dataEncipherment (šifrování dat), keyAgreement (domlouvání klíčů), keyCertSign (podepisování certifikátů), cRLSign (podepisování CRL), encipherOnly, decipherOnly.
  - **Extended Key Usage** – serverAuth (TLS server), clientAuth (TLS klient), codeSigning, emailProtection (S/MIME), IPsec user, timeStamping.
  - **Basic Constraints** – CA:TRUE/FALSE, pathLenConstraint.
  - **Authority Key Identifier / Subject Key Identifier** – odkaz na klíč vydavatele.
  - **CRL Distribution Points** – URL seznamu CRL.
  - **Authority Information Access (AIA)** – URL **OCSP** respondéru a certifikátu vydavatele (caIssuers).
  - **Certificate Policies** – OID (DV/OV/EV, politika kvalifikovaného certifikátu), **Name Constraints**.
  - **SCT** (Signed Certificate Timestamps) – důkaz zapsání do Certificate Transparency.
  - **QC Statements** – označuje kvalifikovaný certifikát (eIDAS).
**signatureAlgorithm + signatureValue** – podpis CA nad tbsCertificate.

**Příklad insis.vse.cz (přednáška):** AIA → CA Issuers `http://GEANT.crt.sectigo.com/GEANTOVECCCA4.crt`, OCSP `http://GEANT.ocsp.sectigo.com`. Nadřízený certifikát se hledá přes **AKI/SKI** (preferováno), jinak podle jmen → CA potřebuje jedinečné jméno. Rozšíření se liší podle účelu (CA, web server, S/MIME, kvalifikovaný osobní, podepisování kódu, šifrování disku); pravidla pro weby stanoví CA/B Forum, pro kvalifikované certifikáty eIDAS. Chyby certifikátů si můžete vyzkoušet na **badssl.com**.

Jak si ho prohlédnout: zámek v prohlížeči → certifikát; `openssl x509 -in cert.pem -text -noout`; `openssl s_client -connect host:443 -showcerts`.

### 13.3 Součásti PKI
- **CA (certifikační autorita)** – vydává a podepisuje certifikáty, revokuje je, zveřejňuje CRL/OCSP. **Kořenová CA** (*root CA*; certifikát podepsaný sám sebou, uchovávaná **offline** v HSM, kotva důvěry) → **zprostředkující (podřízené) CA** (*intermediate*; vydávají koncové certifikáty; omezují škody při kompromitaci) → **koncové certifikáty** (*end-entity, leaf*). Tím vzniká **řetězec certifikátů** (řetězec důvěry).
- **RA (registrační autorita)** – ověřuje identitu žadatele (osobní kontrola průkazu u osobních certifikátů – např. na České poště / CzechPOINT pro PostSignum, pobočky I.CA).
- **Repozitář/adresář** – zveřejňuje certifikáty a CRL.
- **Spoléhající se strana** (*relying party*) – kdokoli, kdo certifikát ověřuje (prohlížeč).
- **Certifikační politika (CP)** a **Certifikační prováděcí směrnice (CPS)** – dokumenty popisující pravidla.
- Úložiště důvěry (*trust store*) – seznam důvěryhodných kořenových CA v OS (Windows, macOS), prohlížeči (**Mozilla NSS**), Javě; řídí se Baseline Requirements **CA/Browser Fora** a kořenovými programy (Mozilla, Apple, Microsoft, Google Chrome Root Program).

**Certifikáty na VŠE (přednáška 5):**
- **Hierarchie insis.vse.cz:** leaf `insis.vse.cz` ← `GEANT TLS ECC 1` ← `HARICA TLS ECC Root CA 2021` ← `HARICA ECC RootCA 2015` (self-signed) – dvě cesty díky **křížovému podpisu**.
- Veřejné CA pro servery: UserTrust (Sectigo, GEANT) OV včetně wildcard, **HARICA** (nová CA sdružení GEANT), Let's Encrypt DV; nastavený **CAA** záznam.
- Self-signed: neveřejná zařízení, síťové prvky, IoT (IP telefony, kamery), RDP do Windows → **VŠE nemá interní CA pro servery/IoT** → snazší MitM pro útočníka uvnitř sítě. Interní CA se používá pro Wi-Fi zařízení a VPN externistů.
- Osobní (zaručené) certifikáty přes **CESNET** (UserTrust, HARICA): S/MIME, VPN (vpn.vse.cz), výjimečně dokumenty. Kvalifikované: podepisování a pečetění dokumentů.
- Autentizace služeb (skripty M365, ISIC, eduroam, základní registry, NIA): self-signed (jen nahraný certifikát – obdoba SSH klíčů) nebo od CA.

### 13.4 Vydávání
**Obecný postup (obrázek přednášky):** žadatel připraví identifikační údaje + veřejný klíč a **žádost podepíše soukromým klíčem** (→ žádá vlastník klíče a žádost se cestou nezměnila) → **RA** ověří → **CA** doplní údaje (platnost, rozšíření) a podepíše svým soukromým klíčem → předá certifikát. Ověření žadatele: osobně (kvalifikované podle eIDAS, podepisování kódu), servery automaticky (ACME), smlouva/objednávka + validace domény, webové rozhraní, API; ve firmách **SCEP**. ACME CA: Let's Encrypt, ZeroSSL, BuyPass, SSL.com.

Podrobněji: žadatel vygeneruje **pár klíčů** (soukromý klíč zůstává u něj) → vytvoří **CSR (Certificate Signing Request, PKCS#10)** obsahující veřejný klíč + požadovanou identitu, **podepsaný soukromým klíčem** (důkaz držení) → CA/RA **ověří identitu / kontrolu nad doménou** → CA podepíše a vydá certifikát.

**Serverové (TLS) certifikáty – úrovně ověření:**
- **DV – Domain Validation** – prokazuje jen **kontrolu nad doménou**; automatizované. **Protokol ACME (RFC 8555), Let's Encrypt** (zdarma, certbot, platnost 90 dní, směřuje ke kratší). Výzvy: **HTTP-01** (umístit token na `http://domena/.well-known/acme-challenge/…`), **DNS-01** (TXT záznam `_acme-challenge` – nutné pro wildcardy), TLS-ALPN-01. (Na cvičeních jste pravděpodobně získali certifikát Let's Encrypt pro svůj bisXXX.vse.cz.)
- **OV – Organization Validation** – ověřuje i existenci organizace (dokumenty, rejstřík).
- **EV – Extended Validation** – přísné ověření právnické osoby; zelený pruh byl z prohlížečů odstraněn (2019) – dnes jen malý praktický rozdíl.
- **Maximální platnost**: historie – 2012 60 měsíců, 2015 39 měsíců, 2018 825 dní, 2020 398 dní; CA/B Forum (ballot SC-081) schválilo postupné zkracování → **200 dní (od 15. 3. 2026), 100 dní (2027), 47 dní (od 15. 3. 2029)** – *slide přednášky uvádí 47 dní už pro 2028, platí ballot (2029); zmiňte obojí*. Let's Encrypt nabízí **6denní** certifikáty (nemá smysl je revokovat). Krátkodobé certifikáty i pro podpisy s autentizací (BankID) a přístupové certifikáty (týdenní od interní CA); zkracuje se i doba, po kterou lze znovu použít ověření domény. Důvod: revokace nefunguje dobře, rychlejší kryptografická agilita → nutnost automatizace.
- **DNS záznam CAA** – vlastník domény určuje, které CA smějí pro doménu vydávat certifikáty.
- **Certificate Transparency (CT)** – všechny veřejně důvěryhodné TLS certifikáty musí být zapsány do veřejných logů (Merkleovy stromy, lze jen přidávat); prohlížeče vyžadují SCT. Vlastníci domén logy sledují (crt.sh), aby odhalili neoprávněně vydané certifikáty.

**Osobní certifikáty (osoby):**
- Identita se ověřuje **osobně** s doklady u RA (nebo vzdáleně pomocí silné eID – bankovní identita / NIA).
- Použití: podepisování/šifrování e-mailů (**S/MIME**), podepisování dokumentů (PDF, eIDAS), autentizace klienta (klientské TLS certifikáty – přihlášení certifikátem na 4bis.vse.cz:8443 v rámci předmětu), čipové karty / eObčanka.
- České kvalifikované CA: **PostSignum (Česká pošta), I.CA (První certifikační autorita), eIdentity**; **kvalifikované certifikáty** na **QSCD** pro kvalifikované podpisy (otázka 14).
- Generování klíčů přímo na čipové kartě/tokenu, aby soukromý klíč nešel exportovat.

### 13.5 Revokace (*zneplatnění*)
Důvody: **kompromitace soukromého klíče**, kompromitace CA, změna údajů (jméno, ukončení pracovního poměru), nahrazení certifikátu, ukončení činnosti, chybné vydání. Certifikát se zneplatní **před** uplynutím jeho platnosti.
- **CRL – Certificate Revocation List** – seznam **sériových čísel** revokovaných certifikátů + datum revokace + důvod, **podepsaný CA**, zveřejňovaný pravidelně (nextUpdate). Nevýhody: velké soubory, zpoždění mezi revokací a zveřejněním, klienti je musí stahovat. Delta CRL. Prohlížeče používají agregované seznamy (**CRLite** ve Firefoxu, CRLSets v Chrome).
- **OCSP – Online Certificate Status Protocol** (RFC 6960) – klient se ptá OCSP respondéru CA na jeden certifikát; odpověď *good/revoked/unknown*, podepsaná. Nevýhody: **soukromí** (CA se dozví, které weby navštěvujete), latence, dostupnost – prohlížeče dělají **soft-fail** (když odpověď nepřijde, certifikát přijmou) → útočník, který OCSP zablokuje, ochranu obejde.
- **OCSP stapling** – **server** pravidelně stahuje podepsanou OCSP odpověď a posílá ji v TLS handshaku → žádný únik soukromí, rychlejší. Rozšíření **Must-Staple**.
- **Postup revokace (přednáška):** co když je soukromý klíč zcizen nebo certifikát vydán neoprávněné osobě? Držitel požádá CA (žádost lze podepsat i kompromitovaným klíčem); CA může revokovat i z vlastní iniciativy; CRL podepsaný CA se vydává obvykle **jednou týdně (platnost 7 dní)**. Osobní certifikáty kontroluje VPN server (stahuje CRL), e-mailový klient, Acrobat. **Po skončení platnosti certifikátu CA obvykle informace o revokaci nedává** → příklad: maturitní vysvědčení podepsané v červnu, v lednu přiložené k přihlášce – jak ověřit? → do podpisu se vloží CRL/OCSP z doby podpisu + časové razítko (otázka 14).
- **Srovnání v prohlížečích (přednáška):** CRL – URL je ve webových certifikátech povinné, 7 dní; OCSP – volitelné, problém soukromí; stapling – podpora na serverech není garantována; zkrácení platnosti – provozní problémy.
- **Trend:** **Let's Encrypt ukončil podporu OCSP (2025)** a vrátil se k CRL; CA/B Forum učinilo OCSP volitelným; **krátkodobé certifikáty** (dny) snižují potřebu revokace.
- Revokace je nejslabší částí PKI.

### 13.6 Ověřování platnosti certifikátu (co kontroluje klient – **validace cesty**, RFC 5280)
1. **Sestavení řetězce** od koncového certifikátu → zprostředkující CA → **důvěryhodná kořenová CA** v úložišti důvěry (server musí poslat zprostředkující certifikáty; chybějící zprostředkující certifikát = častá chyba; dotahování přes AIA).
2. **Ověření podpisů** v řetězci (každý certifikát je podepsán veřejným klíčem následujícího; kořen je podepsán sám sebou a důvěřuje se mu a priori).
3. **Doba platnosti** – aktuální čas leží mezi Not Before a Not After u všech certifikátů.
4. **Stav revokace** – CRL/OCSP/stapling.
5. **Shoda jména** – požadovaný hostname odpovídá **SAN** (wildcard jen o jednu úroveň).
6. **Omezení a použití** – Basic Constraints (zprostředkující CA mají CA:TRUE), Key Usage/EKU (serverAuth), name constraints, délka cesty, politiky.
7. Specifické pro prohlížeče: **přítomnost SCT z CT**, síla algoritmů (žádné SHA-1, RSA ≥ 2048), maximální platnost.
→ Pokud cokoli selže: varovná stránka (s HSTS bez možnosti proklikat se).

**Verze přednášky (6 kroků, takto ji umějte říct):** prohlížeč nejdřív zjistí, zda certifikát není sám důvěryhodná kotva; pak 1) **jméno** vs. adresní řádek (SAN; Subject je pro to deprecated); 2) **najít nadřízený** certifikát (ne u kotev); 3) **integrita** – platný podpis; 4) **doba platnosti**; 5) **revokace** (CRL, OCSP, stapling) – volitelně, **prohlížeč ji obvykle neprovádí!**; 6) **užití** – Basic Constraints (koncový CA:false, ostatní true), KU, EKU; a znovu od bodu 2 s nadřízeným.
- **Důvěryhodné kotvy:** kořenové CA; mezilehlé (do konce platnosti / do ukončení aplikace); koncové – odsouhlasené self-signed, dočasně dříve navštívené servery.
- **Mezilehlé CA:** server má posílat **všechny mezilehlé** (ne kořen – ten má klient). Prohlížeč je umí dotáhnout přes AIA (Chrome, Edge, Safari; Windows úložiště „Zprostředkující certifikační autority“), z cache, Firefox stahuje seznam ověřených mezilehlých CA (1. 10. 2025: 1918, z CCADB) → funguje to „náhodou“, neposílat je je chyba a v prohlížeči se špatně testuje (použijte ssllabs / openssl s_client). Ověřené certifikáty se cachují (~5 min).

### 13.7 Důvěryhodné CA – problémy modelu důvěry
- Váš OS/prohlížeč důvěřuje cca **150 kořenovým CA**; **kterákoli z nich může vydat certifikát pro jakoukoli doménu** → systém je jen tak silný jako nejslabší CA.
- Incidenty: **DigiNotar 2011** (hacknutá, falešné certifikáty *.google.com použité v Íránu → CA odstraněna ze všech úložišť důvěry, zbankrotovala), Comodo 2011, TÜRKTRUST 2013, **odebrání důvěry Symantecu 2017–18** (chybně vydané certifikáty), WoSign/StartCom, odebrání důvěry Entrustu 2024.
- Zmírnění: **Certificate Transparency**, **CAA**, odebrání důvěry kořenovými programy, HPKP (zastaralé), DANE/TLSA s DNSSEC, krátká platnost.
- **Privátní/firemní CA** – interní CA firmy (AD CS); kořeny nainstalované na firemních zařízeních (používá se i pro TLS interception).
- Certifikáty podepsané sami sebou (*self-signed*) – žádná důvěra třetí strany; je nutné je ověřit ručně (TOFU).
- **Důvěryhodná CA (přednáška)** = důvěřujeme, že nevydá certifikát pro Alici Mallorymu a že sama nebude útočit. Otázky lektora: *Kterým CA důvěřujete? Potvrzovali jste někdy důvěru? Jak zjistit, jak CA ověřuje? Používá se stejná CA pro více účelů?*
- **Distribuce kořenů:** každý si ověří sám (nepraktické) → **Certificate Trust List** (důvěřuji Microsoftu/Mozille/Googlu/Applu/Adobe, že CA ověřili); **CCADB** (Linux Foundation; Mozilla, Microsoft, Google, Cisco) – cca **152 kořenových CA**; **EU seznam kvalifikovaných CA** pro dokumenty (stahuje Acrobat); křížová certifikace; zvláštní seznamy pro e-mail a code signing. **Aplikace nesmí důvěřovat kořenům získaným z webu, e-mailu či dokumentu.**
- **Útoky na PKI (přednáška):** I. vydání certifikátu někomu jinému – chyba CA (vzácné, spíš u interních CA; obrana CAA, CT), podvržení žadatele (útočník na serveru požádá o certifikát; úprava DNS; přesměrování IP). II. MitM – **podvržení CA na počítači uživatele** (interní CA – neplatí pro ni CT ani max. platnost; sociální inženýrství; uživateli se nic nezobrazí); podvržení certifikátu na stejné jméno (varování, uživatel klikne „pokračovat“) → HSTS, HPKP (zrušeno), DANE (otisky v DNS, hlavně pro e-mail).

### Osnova odpovědi
Definice (svázání klíč↔identita, CA podepisuje) → pole X.509 (nakreslit) a rozšíření (SAN, KU/EKU, BasicConstraints, CRL DP, AIA) → hierarchie PKI (kořen offline, zprostředkující, koncový, RA) → vydávání: CSR, DV/OV/EV, ACME/Let's Encrypt, zkracování platnosti, CT, CAA; osobní certifikáty s osobním ověřením totožnosti → revokace: důvody, CRL, OCSP, stapling, soft-fail, trend → kroky validace → problém důvěryhodných CA (DigiNotar) a jeho zmírnění.

### Pravděpodobné doplňující otázky
- *Co přesně CA podepisuje?* tbsCertificate (jeho hash).
- *Proč zprostředkující CA?* Kořen zůstává offline; kompromitovanou zprostředkující CA lze revokovat.
- *Co je v CSR a proč je podepsaný?* Důkaz držení soukromého klíče.
- *Proč se zkracuje doba platnosti certifikátů?* Revokace je nespolehlivá; automatizace; agilita.
- *Má server posílat kořenový certifikát?* Ne – posílá koncový + mezilehlé; kořen má klient v úložišti.
- *Kontroluje prohlížeč revokaci?* Obvykle ne / jen agregované seznamy (CRLite, CRLSets).
- *Jaký je rozdíl mezi KU a EKU?* KU – kryptografické operace s klíčem (9 bitů); EKU – účel použití (serverAuth, codeSigning…).
- *Co je v souboru .p12?* Certifikát + soukromý klíč (+ řetězec) chráněný heslem.
- *Proč je nebezpečné, že VŠE nemá interní CA pro zařízení?* Uživatelé si zvyknou odklikávat self-signed → snadný MitM uvnitř sítě.

---

## 14. eIDAS a elektronické podpisy, časové značky

> *eIDAS: typy elektronických podpisů. Kvalifikovaný certifikát, kvalifikovaný prostředek, kvalifikovaná pečeť. Časové značky (časová razítka) a proč se používají (jaké problémy řeší)?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **eIDAS** – nařízení EU 910/2014 (electronic IDentification, Authentication and trust Services); **eIDAS 2.0** – 2024/1183.
- **QTSP** (Qualified Trust Service Provider) – kvalifikovaný poskytovatel služeb vytvářejících důvěru; **EU Trusted List** – důvěryhodný seznam.
- **AdES / QES** – zaručený / kvalifikovaný elektronický podpis; **uznávaný podpis** – kategorie českého práva.
- **QSCD** – kvalifikovaný prostředek pro vytváření podpisů/pečetí (čipová karta, token, HSM).
- **Elektronická pečeť** – „podpis“ právnické osoby; **QWAC** – kvalifikovaný certifikát pro webové stránky.
- **TSA** (Time Stamping Authority), **časové razítko** (časová značka, time stamp), **RFC 3161**.
- **PAdES / XAdES / CAdES / JAdES / ASiC** – formáty podpisu pro PDF / XML / CMS / JSON / kontejner; úrovně **B, T, LT, LTA**.
- **LTV** (Long-Term Validation), **POE** (Proof of Existence), **DSS** – knihovna EU pro validaci.
- **EUDI Wallet** – evropská peněženka digitální identity.
- **Digital vs. electronic signature** – „počítaný“ kryptografický vs. jakýkoli elektronický (sken, text, biometrika).

</details>

### 14.1 eIDAS
- **Nařízení (EU) č. 910/2014** o **e**lektronické **id**entifikaci a službách vytvářejících důvěru pro elektronické transakce na vnitřním trhu (*electronic identification and trust services*); přímo použitelné od **1. 7. 2016**; nahradilo směrnici 1999/93/ES.
- Dva pilíře: (1) **vzájemné uznávání elektronické identifikace (eID)** mezi členskými státy (notifikované systémy eID, úrovně záruky – otázky 15/17); (2) **služby vytvářející důvěru** (*trust services*): elektronické podpisy, pečetě, časová razítka, služby elektronického doporučeného doručování, certifikáty pro autentizaci internetových stránek (QWAC), a jejich **kvalifikované** verze poskytované **kvalifikovanými poskytovateli služeb vytvářejících důvěru (QTSP)** uvedenými na **důvěryhodném seznamu EU** (*EU Trusted List*; dozor – v ČR **Digitální a informační agentura (DIA)**, dříve Ministerstvo vnitra).
- Český adaptační zákon: **zákon č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce**; elektronická identifikace: **zákon 250/2017 Sb., o elektronické identifikaci**.
- **Oblasti podle přednášky:** e-Signature (kvalifikované certifikáty a pečetě, podepisování včetně časových razítek, validační služby), e-ID, e-Delivery, webové certifikáty (QWAC – lektor se zdráhavým „?“), EUDI Wallet, elektronická archivace, elektronické knihy záznamů (ledgers). Služby: CA, TSA, vytváření podpisů a pečetí, validace, **dlouhodobé uchování** (preservation), elektronické doručování.
- **Kvalifikovaní poskytovatelé v ČR (přednáška):** kvalifikované CA a TSA – **Česká pošta (PostSignum), I.CA, eIdentity, Komerční banka, Správa státních služeb vytvářejících důvěru (DIA)** – poslední dvě neposkytují služby veřejnosti. Další eIDAS služby: Software602 (validace, uchování), SEFIRA, Techniserv, Seyfor (validace). EU trust list stahuje např. Adobe Acrobat.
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

**Tabulka přednášky (znát!):**

| Druh podpisu | Kvalita certifikátu | Uložení soukromého klíče | Právní účinek |
|---|---|---|---|
| **Kvalifikovaný** | kvalifikovaný | kvalifikovaný prostředek (QSCD) | rovnocenný vlastnoručnímu (celá EU) |
| **Uznávaný** (ČR) | kvalifikovaný | žádný požadavek | v ČR rovnocenný vlastnoručnímu; vyšší riziko zcizení klíče, problematický mimo ČR |
| **Zaručený** | žádný požadavek | žádný požadavek | jednoznačně spojen, umožňuje identifikaci, ale **nemá automaticky účinek vlastnoručního**; ve sporu se zkoumá politika CA |
| **Prostý** | bez certifikátu | – | slabý důkaz |

- **Kvalifikovaný certifikát** = vydala ho kvalifikovaná CA (důvěřuje jí stát/EU) a obsah je pravdivý (garantuje stát). **Kvalifikovaný prostředek** = nelze z něj získat soukromý klíč, má atestaci EU.
- Otázka lektora: *Jaký podpis vytvoříte osobním certifikátem od CESNET?* **Zaručený.** *Kdo ho musí uznávat?* **Nikdo automaticky.** (Srovnání: komerční certifikát PostSignum vs. osobní přes CESNET vs. interní CA.)
- **Terminologie:** *digital signature* = „počítaný“ (kryptografický) podpis; *electronic signature* = i „nepočítaný“ (sken, biometrický, vložený text); „digitální vlastnoruční podpis“ = biometrický podpis na tabletu.

**Zaručený elektronický vs. vlastnoruční podpis (přednáška):**

| Zaručený elektronický | Vlastnoruční |
|---|---|
| unikátní je soukromý klíč | unikátní je podpis |
| chrání proti změně dokumentu | nechrání |
| nepotřebuje utajení (podpis je veřejný) | lze zfalšovat napodobením |
| lze revokovat | nelze |
| časová pojistka – nový certifikát | padělatel není časově omezen |
| časově odolný (s razítky) | – |

- **Ověřování:** vlastnoruční – nemusí vypovídat o identitě (nečitelný), důvěra napoprvé, ověřuje se až ve sporu (drahé, pomalé, statistické); zaručený – něco o identitě, závisí na politice CA, s více vzorky jednoznačný; uznávaný/kvalifikovaný – lze spoléhat na identitu, stačí 1 podpis, ověřuje se už před sporem.
- **Ztotožnění:** školní kvalifikovaný certifikát obsahuje např. `serialNumber=P728935, G=Luboš, SN=Pavlíček, CN=Ing. Luboš Pavlíček, OU=11259, O=VŠE, organizationIdentifier=NTRCZ-61384399, C=CZ`; soukromý `serialNumber=ICA10621718`. *Jak úřad pozná, že nejsem jmenovec?* Zeptat se CA může jen policie/soud; certifikát lze nahrát na **identitaobcana.cz** (od 2022, úřady to obvykle neumí využít); v CN může být jen přezdívka.

Formáty: **PAdES** (PDF), **XAdES** (XML), **CAdES** (CMS/PKCS#7), **ASiC** (kontejner) – s úrovněmi B (základní), T (s časovým razítkem), LT (dlouhodobá – obsahuje validační data: certifikáty, CRL/OCSP), LTA (dlouhodobá s archivními časovými razítky).

### 14.3 Kvalifikovaný certifikát, QSCD, kvalifikovaná pečeť
- **Kvalifikovaný certifikát pro elektronický podpis** – vydává se **pouze fyzické osobě**, a to **kvalifikovaným poskytovatelem služeb vytvářejících důvěru**, a splňuje požadavky přílohy I: údaj, že jde o kvalifikovaný certifikát (QCStatement), identifikace QTSP, jméno/pseudonym podepisující osoby, data pro ověření (veřejný klíč), doba platnosti, identifikační kód, zaručený podpis/pečeť QTSP, umístění služby pro zjištění stavu (CRL/OCSP)… Vydání vyžaduje **ověření totožnosti** – fyzickou přítomnost nebo rovnocennou záruku (např. eID s úrovní vysoká/značná). Čeští QTSP: **PostSignum, I.CA, eIdentity** (veřejně), dále Komerční banka a DIA (neveřejně).
- **Kvalifikovaný prostředek pro vytváření elektronických podpisů – QSCD** (*qualified electronic signature creation device*) – certifikovaný hardware (čipová karta, USB token, HSM), který zajišťuje, že soukromý klíč je **jedinečný**, **utajený**, **nelze ho odvodit ani vyexportovat**, je chráněn proti padělání, použít ho může jen oprávněná podepisující osoba (PIN) a prostředek nemění podepisovaná data. Certifikovaný podle Common Criteria (ochranné profily EAL4+ EN 419211); seznam vede Komise. Od eIDAS existuje i **vzdálený QSCD** – klíč je v HSM poskytovatele, podepisující autorizuje podpis vzdáleně (cloudové podepisování, např. s 2FA) – nabývá na významu (peněženky eIDAS 2.0).
- **Elektronická pečeť** (*electronic seal*) – jako podpis, ale pro **právnickou osobu** (organizaci) – zaručuje **původ a integritu** dokumentů (faktury, úřední rozhodnutí, automatizované výstupy z IS), aniž by podepisoval konkrétní člověk. Úrovně: pečeť, **zaručená pečeť**, **kvalifikovaná elektronická pečeť** = zaručená pečeť vytvořená **kvalifikovaným prostředkem pro vytváření pečetí (QSCD)** s **kvalifikovaným certifikátem pro elektronickou pečeť** → domněnka integrity a správnosti původu. V ČR: *uznávaná elektronická pečeť* pro orgány veřejné moci (např. dokumenty vydávané úřady, výstupy z datových schránek).
- **QWAC** – kvalifikovaný certifikát pro autentizaci internetových stránek.

**Podpis vs. pečeť (přednáška):** technicky shodné; úrovně kvalifikovaná, uznávaná, zaručená, elektronická; certifikát obsahuje jméno organizace; pečeť ≈ fyzické razítko.

| Podpis | Pečeť |
|---|---|
| jen fyzické osoby | jen právnické osoby |
| projev vůle | vyjádření původu |
| lze podepsat i cizí dokument | pečetit jen vlastní dokument |
| podepisuje se „ručně“ | pečetí se strojově |

Příklady na VŠE: potvrzení o studiu, potvrzení o zahájení správního řízení (přihláška), duplikát diplomu.

### 14.4 Časová razítka (*elektronické časové značky, time stamps*)
**Co to je:** datová struktura podepsaná **autoritou časových razítek (TSA)**, která dokazuje, že **určitá data existovala v určitém čase** (a od té doby se nezměnila). Protokol **RFC 3161 (TSP)**:
1. Klient spočítá **hash** dokumentu (nebo podpisu) a pošle ho TSA (TSA dokument nikdy nevidí → důvěrnost).
2. TSA připojí **důvěryhodný čas** (synchronizovaný s UTC, např. NTP/GPS, auditovaný), sériové číslo, politiku a **podepíše** to svým soukromým klíčem.
3. Klient uloží **token časového razítka** spolu s dokumentem.
- **Kvalifikované elektronické časové razítko** – od QTSP; domněnka přesnosti data a času a integrity dat (čl. 41).

**Příběh z přednášky:** Alice pošle Bobovi pojistnou smlouvu, Bob čeká; nastane pojistná událost; Bob vrátí čas na počítači, podepíše a tvrdí, že podepsal před událostí. → **TSA** (nezávislá třetí strana) k otisku přidá časovou značku a pořadové číslo a celek podepíše.

**Proč se používají / jaké problémy řeší:**
1. **Prokázání, kdy byl podpis vytvořen** – samotný podpis obsahuje jen čas z počítače podepisujícího (lze ho podvrhnout). Bez časového razítka nelze zjistit, zda byl dokument podepsán **před vypršením nebo revokací certifikátu**.
2. **Platnost po vypršení/revokaci certifikátu** – certifikát platí cca 1 rok; pokud je klíč později kompromitován a certifikát revokován, byl podpis vytvořen před kompromitací? Časové razítko dokazuje, že byl podepsán v době platnosti certifikátu → podpis zůstává ověřitelný (**dlouhodobá validace**, AdES-T/LT).
3. **Stárnutí algoritmů / dlouhodobá archivace (*digitální kontinuita*)** – algoritmy časem slábnou (SHA-1, RSA-1024). **Opětovné razítkování** (*re-timestamping*; archivní razítka, řetězená) silnějšími algoritmy dřív, než jsou ty staré prolomeny, udrží důkazní hodnotu po desetiletí (PAdES-LTA, ASiC-E s ERS – Evidence Record Syntax RFC 4998). České archivy / spisová služba to vyžadují (*převzetí, konverze, re-timestamping*).
4. **Důkaz existence / priority** – duševní vlastnictví, patenty, smlouvy (důkaz, že jste dokument měli v čase T), auditní logy, lhůty (podání nabídky do tendru), loterie, podepisování kódu (podepsaný software zůstává platný i po vypršení certifikátu pro podepisování kódu, je-li opatřen časovým razítkem).
5. **Neodmítnutelnost** – autor nemůže tvrdit, že dokument byl podepsán až poté, co nahlásil ztrátu klíče.
- Alternativy: ukotvení v blockchainu (OpenTimestamps), propojené razítkování (*linked timestamping*).

### 14.5 Digitální kontinuita a úrovně PAdES (přednáška 5)
- **Problém 1:** PDF podepsané v červnu 2024 certifikátem platným do 30. 9. 2024; v listopadu chcete ověřit, zda nebyl certifikát revokován – CA ale po konci platnosti certifikát do CRL nedává. Řešení: validovat jinak (rozporuje podepsaný podpis? choval se podle dokumentu? svědek?), validační služba uchovávající CRL, nebo **vložit CRL/OCSP z doby podpisu do podpisu**.
- **Úrovně PAdES:** **B** (basic) → **T** (+ časové razítko) → **LT** (+ certifikáty a CRL/OCSP; vše podepsáno včetně razítka) → **LTA** (LT + **dokumentové časové razítko**); stejně XAdES, JAdES (JSON). U více podpisů má každý vlastní razítko a revokační údaje, nakonec dokumentové razítko (pak už se nepodepisuje). Dokumentových razítek může být více (proti technologickému pokroku). Acrobat Reader vytváří B-B / B-T; doplněním ověřovacích informací a dokumentového razítka vznikne B-LTA.
- **Problém 3:** konec platnosti kořenové CA, technologický pokrok (MD5 lze falšovat) → pravidelně přidávat razítka (nesmí vzniknout mezera); archiv garantující integritu (každý den podpis z předchozího podpisu a nových dokumentů); spisová služba (škola provozuje); obecný e-archiv (novinka eIDAS 2). *E-diplom za 20 let?* → požádat školu o duplikát.
- **Případová studie VŠE – přijímačky 2022:** 5512 zapsaných, 3106 doložilo dokument elektronicky (2966 PDF, 140 ASiC-E), 406 odmítnuto (185 kvůli formátu jpeg/png/zip/rar/docx). Škola musí podpis validovat a uložit protokol – **validator.eidas.cesnet.cz** (knihovna DSS, REST API): **PASSED 2617, INDETERMINATE 481, FAILED 6**, chyba 2; průměr 11 s, max. 78 s. FAILED: HASH_FAILURE (dokument změněn), FORMAT_FAILURE (změna počtu stran). INDETERMINATE: SIGNED_DATA_NOT_FOUND; **TRY_LATER 454** (nelze získat revokaci, certifikát mezitím expiroval – podpisy úrovně B); CRYPTO_CONSTRAINTS_FAILURE_NO_POE (SHA-1); NO_CERTIFICATE_CHAIN_FOUND (self-signed / komerční); OUT_OF_BOUND_NOT_REVOKED. (ETSI TS 102 853.) **Při validaci hned po nahrání by prošlo dalších 454** → význam úrovní T/LT.

### Osnova odpovědi
eIDAS (910/2014, 2016, dva pilíře, QTSP, důvěryhodný seznam, 297/2016 Sb., peněženka eIDAS 2.0) → typy podpisů (prostý, zaručený – 4 požadavky, český uznávaný, kvalifikovaný = vlastnoruční) → kvalifikovaný certifikát (fyzická osoba, ověření totožnosti), QSCD (klíč nelze vyexportovat, certifikovaný, vzdálený), pečeť (právnická osoba) → časová razítka: co (RFC 3161 – hash do TSA), kvalifikovaná, řešené problémy (čas podpisu vs. vypršení/revokace, dlouhodobá platnost a re-timestamping, důkaz existence).

### Pravděpodobné doplňující otázky
- *Rozdíl mezi podpisem a pečetí?* Fyzická vs. právnická osoba; pečeť = původ a integrita.
- *Proč se TSA posílá jen hash?* Důvěrnost + velikost.
- *Co se stane s podepsaným PDF po vypršení certifikátu?* Zůstává platné, pokud má časové razítko a vložené informace LTV.
- *Jaký podpis vytvoříte certifikátem od CESNET?* Zaručený – nikdo ho nemusí automaticky uznat.
- *Rozdíl mezi uznávaným a kvalifikovaným podpisem?* Uložení klíče – u kvalifikovaného na QSCD.
- *Co je PAdES-LTA?* Podpis + razítko + validační data + dokumentové razítko.
- *Proč na VŠE skončilo 454 podpisů jako TRY_LATER?* Podpisy úrovně B, certifikát mezitím vypršel → nelze ověřit revokaci.
- *Kdo jsou čeští QTSP?* PostSignum, I.CA, eIdentity (+ KB, DIA neveřejně).
- *Jak poznáte, že je podpis kvalifikovaný?* Certificate Policies odkazuje na nařízení EU a v certifikátu jsou **qcStatements** (cvičení – rozbor certifikátů z potvrzení o studiu, docx a PDF; nástroj lapo.it/asn1js).

**Typy certifikátů podle cvičení:** server – EKU TLS Web Server Authentication (+ volitelně Client), DNS jména v SAN, validace DV/OV/EV (OID 2.23.140.1.2.1 / 2.23.140.1.2.2 / 2.23.140.1.1), CT logy; S/MIME – Email Protection + e-mail v certifikátu; podepisování dokumentů – KU Digital Signature (podpis osoba / pečeť organizace); autentizační – TLS Web Client Authentication; root CA – Basic Constraints CA:TRUE, KU Certificate Sign + CRL Sign, self-signed; intermediate – totéž, podepsán jinou CA, odkazy na CRL/OCSP; Code/Driver Signing (klíč na HW); Time Stamping.

---

## 15. Identita a identifikace

> *Fyzická a elektronická identita. Identifikátory, verifikátory a autentizace. Přiřazení identity (identifikátoru a verifikátoru), ztotožnění identit. Úrovně elektronických identit dle eIDAS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Identifikace / autentizace / autorizace / accountability** (odpovědnost, auditování) – IAAA.
- **Identifikátor** (jméno, e-mail, číslo) vs. **verifikátor / autentizátor** (důkaz – heslo, klíč, token).
- **Ztotožnění** – přiřazení fyzické identity k digitální nebo dvou digitálních k sobě.
- **BSI** – bezvýznamový směrový identifikátor (NIA); **AIFO** – agendový identifikátor fyzické osoby; **ROB** – registr obyvatel.
- **NIA** – Národní identitní autorita (Identita občana); **eObčanka**, **Mobilní klíč eGovernmentu**, **Bank iD**, **MojeID**.
- **NIST SP 800-63**: **IAL / AAL / FAL** – Identity / Authenticator / Federation Assurance Level; role **applicant, claimant, subscriber, CSP, relying party, verifier**.
- **LoA** (Level of Assurance) eIDAS – **nízká / značná / vysoká**; **ISO/IEC 29115**, **ITU X.1254**.
- **IAM** – Identity and Access Management; **identity proofing** – ověření identity při registraci.
- **SSI** (Self-Sovereign Identity) – decentralizovaná identita; **EUDI Wallet** – evropská peněženka digitální identity.

</details>

### 15.1 Identita
- **Identita** = soubor atributů (charakteristik), které jednoznačně popisují subjekt (osobu, zařízení, službu) v daném kontextu. Člověk má **jednu fyzickou identitu**, ale **mnoho elektronických (dílčích) identit** (účtů).
- **Fyzická identita** – skutečná osoba; atributy: jméno, datum a místo narození, rodné číslo, fotografie, biometrie (otisk prstu, obličej), adresa, státní občanství. Prokazuje se úředními doklady: občanský průkaz, cestovní pas – vydává je stát po ověření (registry – základní registr obyvatel ROB).
- **Elektronická (digitální) identita** – reprezentace subjektu v informačním systému: **identifikátor + atributy + autentizační prostředky (verifikátory)**, např. účet v InSIS (uživatelské jméno xname00, UČO/ID, role student, fakulta), účet Google, eID v eObčance, Bank iD, identita v NIA.
- Elektronická identita může být **propojená** s fyzickou osobou (ověřená – „skutečná“ identita: bankovní účet, NIA), nebo **anonymní / pseudonymní** (herní přezdívka, anonymní e-mail).
- **Podle přednášky:** fyzická identita je jen jedna; údaje o ní jsou v různých evidencích; atributy tvoří elektronickou identitu; k jedné fyzické může být více elektronických; elektronická identita je právní i technický pojem. *Kolik digitálních identit máte ve škole? Je přihlášení do InSIS přes Google/Facebook dobrý nápad? Co je krádež digitální identity?*
- **Úřední identifikace osoby v ČR** = jméno, příjmení, datum narození, adresa trvalého bydliště (ne číslo OP ani RČ). NIA předává jméno, příjmení a datum narození – **pro cca 10 000 osob v ČR tato trojice není jednoznačná!** Číslo pasu se mění, cizinci RČ nemají → proto **BSI** (bezvýznamový směrový identifikátor, např. `CZ/CZ/225171f6-4662-4f04-a889-5e9b1870f608`; konec RČ v OP).
- **Příklady InSIS:** přihlášení přes M365 → M365 předá `pavlicek@vse.cz`; na helpdesku ukážete občanku → jak zjistit username?; NIA vrátí BSI → spárování účtů; studium na jiné VŠ (poplatky za délku studia) – podle čeho ztotožnit?; *Jana Nováková chce duplikát diplomu* (změna příjmení, stěhování, jiný OP, titul před nástupem IS).
- **Životní cyklus identity**: registrace (ověření identity, *identity proofing*) → vydání autentizačních prostředků → používání (autentizace) → údržba (změny atributů, obnova/výměna prostředků) → pozastavení/zneplatnění/smazání. **IAM** (Identity and Access Management, správa identit a přístupů).

### 15.2 Identifikace, identifikátor, verifikátor, autentizace
- **Identifikace** – subjekt **tvrdí** určitou identitu – „jsem X“ – tím, že předloží **identifikátor**.
- **Identifikátor** – hodnota **jedinečná v daném kontextu (jmenném prostoru)**, která identitu označuje: uživatelské jméno, e-mail, číslo studenta, rodné číslo, číslo karty, sériové číslo/DN certifikátu, IP/MAC adresa (u zařízení), `sub` v OIDC, BSI v NIA. Identifikátory **nejsou tajné** (často jsou veřejné). Vlastnosti: jedinečnost, trvalost (nemění se – problémy se změnou e-mailu/jména), může být **významový** (rodné číslo kóduje datum narození a pohlaví → problém se soukromím) nebo **bezvýznamový** (náhodná ID; český eGovernment používá **BSI/AIFO – agendový identifikátor fyzické osoby**, který je pro každou agendu jiný, takže registry nelze snadno propojit).
- **Verifikátor / autentizátor** (*verifier, authenticator*; autentizační údaj/prostředek) – důkaz, kterým se tvrzená identita **prokazuje**: něco, co **znáte** (heslo, PIN), **máte** (token, čipová karta, telefon s TOTP aplikací, soukromý klíč), **jste** (biometrie). Na straně serveru je „verifikátorem“ uložený údaj, se kterým se porovnává (hash hesla, veřejný klíč, sdílené tajemství TOTP, biometrická šablona).
- **Autentizace** – proces **ověření**, že subjekt je tím, za koho se vydává (ověření dvojice identifikátor–verifikátor). Výsledek: autentizovaná identita (s určitou **úrovní záruky**).
- Následuje **autorizace** (otázka 18) – co smí autentizovaný subjekt dělat.
- Pořadí: **identifikace → autentizace → autorizace → odpovědnost (audit/logování)** (IAAA).
- **Definice přednášky:** *Identifikace* = akt/proces, kdy entita předloží systému identifikátor, na jehož základě ji systém rozezná a odliší od jiných. *Autentizace* = provedení testů umožňujících systému rozpoznání a potvrzení entity. *Autorizace* = udělení práv/přístupu podle přístupových práv. *Accountability* = odpovědnost entity za činnosti; zajišťuje ji auditování (záznamy). Předpoklad identifikace: někdo musel identifikátor přiřadit.
- Otázky lektora: *Mobil v Wi-Fi – identifikuje se osoba, nebo zařízení? Musí po identifikaci vždy proběhnout autentizace? Je klíč od bytu autentizace?* (Klíč = verifikátor bez identifikace – prokazuje oprávnění, ne identitu.)
- **Role podle NIST SP 800-63:** *applicant* (zájemce), *claimant* (žadatel při přihlášení), *subscriber* (uživatel/účastník), **CSP** (credential service provider – správa identit), *relying party* (poskytovatel služby), *verifier* (verifikační služba).

### 15.3 Přiřazení identity
Jak osoba získá elektronickou identitu – **registrace**:
1. **Ověření identity** (*identity proofing*) – ověření, kdo osoba skutečně je, ještě před vytvořením účtu: osobně s dokladem totožnosti (pobočka banky, CzechPOINT, studijní oddělení při zápisu), vzdálená videoidentifikace, přes jinou důvěryhodnou elektronickou identitu (Bank iD, NIA, eObčanka), data z registrů, nebo **bez ověření** (samoregistrace na webu – jen e-mail).
2. **Přidělení identifikátoru** – jedinečné uživatelské jméno / číslo.
3. **Vydání a svázání verifikátoru** – počáteční heslo (doručené bezpečně, např. na VŠE: počáteční heslo převzaté osobně / dopisem; na vašem serveru bisXXX počáteční heslo v `/var/heslo`, které jste pak změnili a nastavili SSH klíče), aktivace TOTP (QR kód se sdíleným tajemstvím), registrace veřejného klíče / passkey, vydání čipové karty s certifikátem.
- **Přiřazení identity podle NIST (přednáška):** **rozlišení** (*resolution* – shromáždit údaje, odlišit zájemce od ostatních) → **validace** (ověřit údaje: e-mail – heslo/URL, telefon – SMS, jméno/adresa proti dokladu či registrům, adresa dopisem – na domácí adresu, ne P.O. Box) → **verifikace** (je živý a fyzicky odpovídá – fyzická přítomnost, fotka, kamera). Výsledek: ověřené údaje, přiřazený identifikátor, přiřazené verifikátory. Dále: odvozené přihlašovací údaje (eduroam), změna identifikátoru, změna údajů, ukončení identity.
- **Síla dokladů (NIST):** *weak* (vydavatel neověřuje; ID/fotka), *fair* (vydavatel ověřuje, ID/fotka, neexpiroval), *strong* (písemná procedura, garantuje jméno, ID, fotka nebo AAL2), *superior* (+ vydává stát, fotka, biometrie).
- **IAL:** **IAL1** – bez validace a verifikace; **IAL2** – 1 strong + 2 fair / 2 strong / 1 strong či superior + ověření u vydavatele, prezenčně i vzdáleně; **IAL3** – 2 superior / 2 strong + 1 fair / 1 superior + 1 strong s ověřením; fyzická přítomnost, fotozáznam. *Kam patří školní karta, platební karta, e-mail?* Poskytovatel služby volí IAL a AAL podle analýzy rizik (finanční ztráty, nedostupnost, reputace, osobní údaje, neautorizovaný přístup, zájem kriminálních struktur).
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
- **Nízká** (*low*) – omezená míra důvěry v tvrzenou identitu; snižuje riziko zneužití nebo pozměnění. Např. samoregistrace, autentizace heslem (s požadavky: heslo nesmí jít snadno uhodnout, je bezpečně uloženo – hashované + osolené).
- **Značná** (*substantial*) – značná míra důvěry; **podstatně snižuje** riziko zneužití. Identita ověřená proti autoritativním zdrojům/dokladům (nebo přes existující prostředek úrovně značné), **dvoufaktorová autentizace** (alespoň dva faktory z různých kategorií), dynamická autentizace. Např. **Bank iD**, **Mobilní klíč eGovernmentu**, NIA ID (jméno + heslo + SMS), mojeID s bezpečnostním klíčem / ověřené.
- **Vysoká** (*high*) – vyšší míra důvěry; **zabraňuje** zneužití. Ověření identity osobně nebo rovnocenným způsobem s dokladem s fotografií/biometrií, MFA s **hardwarem chráněným proti klonování a manipulaci** (čipová karta), ochrana proti útočníkům s vysokým potenciálem útoku. Např. **eObčanka (občanský průkaz s čipem) + čtečka + PIN**, Mobilní klíč (vysoká v závislosti na způsobu aktivace), některé kvalifikované karty.
- Posuzuje se: **registrace** (žádost, ověření identity, ověření, svázání), **správa prostředků elektronické identifikace** (vlastnosti, vydání, pozastavení/zneplatnění, obnova), **autentizace** (mechanismus, odolnost proti útokům), **řízení a organizace** (audity, bezpečnost).
- **Vydávání (enrolment) podle eIDAS (přednáška):** nízká – existuje důkaz totožnosti uznávaný státem, pravý a platný; značná – navíc ošetřeno riziko ztráty, zcizení, vypršení; vysoká – navíc fotka/biometrie a kontrola fyzických vlastností, nebo stejný postup jako vydání státních dokladů. Zvláštní pravidla pro právnické osoby.
- **Správa prostředků:** nízká – 1 faktor, může ho převzít určená osoba, obnova se stejnou zárukou; značná – 2 faktory, převezme pouze vlastník; vysoká – nelze vytvořit duplikát, ověřit, že převzal pouze vlastník. Vždy: pozastavení/zrušení, ochrana proti hádání/odposlechu/manipulaci, záznamy.
- Cíl eIDAS: uznávání autentizace mezi státy a pro služby státu; **kvalifikovaní poskytovatelé identit** (NIA – Mobilní klíč, eObčanka; MojeID, banky, zahraniční) vs. **kvalifikovaní poskytovatelé služeb** (Portál občana, daňová správa, InSIS); každá služba deklaruje požadovanou úroveň. eIDAS a NIST jsou podobné; minimální požadavky i na nejnižší úroveň: ověření jména proti dokladu, požadavky na hesla.
- **Český zákon 250/2017 Sb.** – online služby veřejné správy, které vyžadují identifikaci, musí přijímat prostředky eID na úrovni **značné nebo vysoké** přes **NIA (Národní identitní autorita, „Identita občana“)**; systém eID musí být pro přeshraniční použití **notifikován** EU (český systém s eObčankou je notifikován na úrovni „vysoká“).
- Srovnání: **NIST SP 800-63-3/4**: IAL (záruka identity – ověření), AAL (záruka autentizátoru), FAL (federace); ISO/IEC 29115 úrovně 1–4 (nízká ≈ 2, značná ≈ 3, vysoká ≈ 4) – viz schéma na stránce přednášek; **ITU X.1254** (2020, obecnější).

### 15.6 Decentralizovaná identita (přednáška 6)
- Vývoj: **centralizovaný** model (account-based – účet ve škole, v bance) → **federovaný** (eduroam přes školní účet, Google/Facebook, NIA → daňové přiznání) → **decentralizovaný / self-sovereign** (jako reálné doklady: vydavatel vydá potvrzení, uživatel si ho uloží, ověřovatel ho ověří – např. přes blockchain/registr vydavatelů, vydavatel se o použití nedozví).
- Příklady: přihlášení osobním certifikátem (CA neví, kde jste se přihlásili); elektronické potvrzení o studiu (VŠE neví, komu jste ho dali; příjemce musí důvěřovat pečeti); **občanka v aplikaci eDoklady** (ověření offline i online, platnost elektronického dokladu 2 dny).
- **EUDI Wallet** – členské státy ji musí nabídnout **do 24. 12. 2026**; specifikace nejsou dokončeny; části: mobilní/webová aplikace, infrastruktura vydávání, použití, struktura dat; existují ukázkové peněženky.

### Osnova odpovědi
Definice identity, fyzická vs. elektronická, dílčí identity → identifikace (tvrzení) vs. autentizace (důkaz); identifikátor (jedinečný, netajný, významový vs. bezvýznamový / BSI) vs. verifikátor (faktory; data uložená na serveru) → přiřazení identity: ověření, identifikátor, svázání verifikátoru; nejslabší článek; obnova → ztotožnění identit (atributy vs. párování uživatelem, InSIS + NIA, rizika, párové identifikátory) → úrovně záruky eIDAS nízká/značná/vysoká s příklady a kritérii, 250/2017 Sb., NIA.

### Pravděpodobné doplňující otázky
- *Je trojice jméno + příjmení + datum narození jednoznačná?* Ne – v ČR asi 10 000 kolizí → BSI.
- *Rozdíl mezi validací a verifikací při přiřazení identity?* Validace = údaje jsou pravé; verifikace = osoba je ta, které údaje patří.
- *Jaký IAL potřebuje e-shop, banka, InSIS pro uchazeče?* Podle analýzy rizik – e-shop IAL1, banka IAL2/3.
- *Co je decentralizovaná identita a EUDI Wallet?* Doklady v peněžence uživatele, vydavatel se nedozví o použití; povinnost do 24. 12. 2026.
- *Proč směrové identifikátory?* Ochrana soukromí – služby nemohou identity propojit.

---

## 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Entropie hesla** – H = L·log₂ N (L délka, N velikost abecedy); **diceware** – náhodná slova ze seznamu 7776 slov.
- **KDF** (Key Derivation Function), **PBKDF2**, **bcrypt**, **scrypt**, **Argon2(id)**, **yescrypt**, **sha512crypt** – pomalé funkce pro hesla; **iterace / cost**.
- **Sůl** (salt) – náhodná hodnota pro každé heslo; **pepř** (pepper) – tajný klíč mimo databázi.
- **Rainbow tables** – předpočítané tabulky hashů; **LM / NT hash** – staré Windows hashe.
- **Online / offline útok** – zkoušení přes přihlašovací formulář / nad ukradenými hashi.
- **Credential stuffing** – zkoušení uniklých dvojic jméno–heslo; **password spraying** – jedno heslo proti mnoha účtům.
- **HIBP** (Have I Been Pwned), **zxcvbn** – měřič síly hesla; **hashcat, John the Ripper** – lamače hesel.
- **Rate limiting** – omezení počtu pokusů; **fail2ban**.
- **NCSC** – britské National Cyber Security Centre; **NIST SP 800-63B** – americká pravidla pro autentizátory.
- **`/etc/shadow`** – soubor hashů hesel v Linuxu (`$1$` MD5crypt, `$5$`/`$6$` sha256/512crypt, `$2b$` bcrypt, `$y$` yescrypt).

</details>

### 16.1 Přihlašování heslem – výhody a nevýhody
**Výhody:** jednoduché na implementaci i pochopení, nepotřebuje hardware, levné, funguje všude (jakékoli zařízení, offline), snadno se mění, lze si ho zapamatovat (nelze ho fyzicky ukrást), má ho pod kontrolou uživatel.

**Nevýhody:** lidé volí **slabá, předvídatelná hesla** (123456, Leto2024!); **opakovaně je používají** napříč službami (jeden únik → **credential stuffing** jinde); **phishing** – tajemství se zadá do jakékoli stránky, která si o něj řekne (není svázané s webem); lze ho sdílet, odpozorovat (shoulder surfing), zachytit keyloggerem; server musí ukládat verifikátor → úniky databází; **zapomenutá hesla** → procesy resetu (často nejslabší místo), náklady na helpdesk; heslo se při každém přihlášení **přenáší na server** (server ho vidí v otevřené podobě); jediný faktor.

- **Podle přednášky:** heslo je nejčastější, nejjednodušší, všem známé – a nejméně bezpečné. **Případ VPN heslem:** útočník zkouší hesla, odposlouchává/upravuje provoz, získá uložená hesla, napadne VPN/RADIUS server, použije malware, ovlivní uživatele (phishing, kamera) – **za 12 měsíců kompromitováno 13 VPN účtů na VŠE** (1. pol. 2026 zneužito 17 účtů přes SMTP a 5 VPN). VPN certifikátem omezí jen některé útoky – heslo zůstává pro změnu hesla / vydání nového certifikátu → bezpečnější jen málo, ale pohodlnější.
- **Druhy hesel podle použití (cvičení):** zapamatovatelné (školní heslo), opsatelné (počáteční heslo), zkopírovatelné (e-shop ve správci hesel). Paměť: 7 ± 2 prvků (znak, slabika, slovo, smysluplné číslo); člověk si pamatuje 5–10 hesel včetně PINů.

### 16.2 Jak ukládat hesla (strana serveru)
- **Nikdy v otevřené podobě**; **nikdy vratně zašifrovaná** (klíč by byl na stejném serveru); **ne prostým rychlým hashem** (MD5/SHA-1/SHA-256 – GPU spočítají miliardy za sekundu; rainbow tabulky).
- Správně: **osolená, pomalá, (paměťově náročná) funkce pro hashování hesel** – **Argon2id** (vítěz Password Hashing Competition 2015, doporučuje OWASP), **scrypt**, **bcrypt** (cost faktor; limit 72 bajtů), **PBKDF2** (HMAC-SHA256 s ≥ 600 000 iteracemi – OWASP; v souladu s FIPS). yescrypt (moderní linuxový `/etc/shadow` – `$y$`), SHA-512 crypt (`$6$`).
  - **Sůl** (*salt*) – náhodná jedinečná hodnota (≥ 16 bajtů) pro každého uživatele, uložená vedle hashe. Účel: stejná hesla → různé hashe; znemožňuje **rainbow tabulky / předvýpočet**; útočník musí lámat každý hash zvlášť.
  - **Pracovní faktor / cena** (*key stretching*) – každý pokus útočníka zpomalí (cca 100 ms – 1 s), pro jedno přihlášení zanedbatelné. Lze ho zvyšovat, jak se zlepšuje hardware.
  - **Paměťová náročnost** (Argon2, scrypt) – vyžaduje hodně RAM → ztěžuje paralelní lámání na GPU/ASIC.
  - **Pepř** (*pepper*) – volitelný tajný klíč uložený odděleně (HSM/konfigurace), např. HMAC před hashováním → samotný únik databáze nestačí.
- Příklad uloženého formátu: `$argon2id$v=19$m=65536,t=3,p=4$<sůl>$<hash>`.
- **Přednáška 2:** sůl (kvůli nízké entropii hesel), pomalé (iterace), paměťově náročné (proti GPU/FPGA). Algoritmy: Argon2 (vítěz), bcrypt, scrypt, yescrypt, sha256crypt, sha512crypt, **PBKDF2 s HMAC-SHA-512 min. 210 000 iterací** (OWASP: HMAC-SHA256 600 000). Stejné funkce slouží jako KDF – např. **KeePass**: trezor šifrován AES, klíč z hlavního hesla přes Argon2d, parametry nastavené na ≈ 1 s zpoždění.
- **Možnosti uložení (cvičení):** v čitelné podobě (v databázi vzácně, ale ve zdrojácích, konfiguracích a skriptech běžně!); verifikátor (hash); prostý hash → rainbow tables → sůl (jedna pro celou DB, nebo pro každé heslo?); sůl nezpomalí zkoušení jednoho hesla → zesložitit časově (PBKDF2) nebo časově i paměťově (Argon2, scrypt, bcrypt); **pepř** = zašifrování databáze hesel / tajný klíč.

**Tabulka KDF / formátů v `/etc/shadow` (cvičení):**

| Algoritmus | Prefix | Sůl | Iterace |
|---|---|---|---|
| crypt (DES, 1978) | `MV9T3/bIa.urE` (2 znaky soli) | 12 b | 25 |
| MD5crypt | `$1$` | až 8 znaků | 1000 |
| bcrypt (Blowfish) | `$2b$` | 128 b | cost 2⁵ (výchozí) |
| sha256crypt / sha512crypt | `$5$` / `$6$` | až 16 znaků | 5000 (nastavitelné) |
| yescrypt | `$y$` | ano | CPU + paměť |
| LM hash (Windows) | – | **bez soli** | 1 (DES) |
| NT hash (Windows) | – | **bez soli** (na síti ano) | 1 (MD4) |
| scrypt, Argon2 (BLAKE2) | – | ano | CPU/memory cost |

- **PBKDF2** (PKCS #5 / RFC 2898): `Klíč = PBKDF2(PRF, Password, Salt, c, dkLen)`, PRF obvykle HMAC. **WPA2-PSK** = PBKDF2(HMAC-SHA1, passphrase, **SSID jako sůl**, 4096, 256).
- **Lámání:** crackstation.net, rainbow tables (freerainbowtables), GPU/FPGA/ASIC; John the Ripper, Hashcat, Cain and Abel, Elcomsoft, Passware. Firma: zařízení Inmanis za 1 mil. Kč; jednotlivec RTX 3060 Ti. Online na VŠE odhad až 1000 pokusů/s. Výpočty viz stránka **Řešené příklady ze cvičení**.
- Ověření: přepočítat s uloženou solí/parametry, porovnat v konstantním čase. Staré hashe při příštím přihlášení přehashovat novějším algoritmem.
- Ještě lépe: neukládat vůbec nic, co je ekvivalentem hesla (PAKE jako OPAQUE/SRP; passkeys).

### 16.3a Entropie a jak útočníci hádají (cvičení 1)
- **H = log₂ Nᴸ = L·log₂ N** (náhodně generované heslo); PIN 4 číslice = 13,29 b.
- **Generovaná hesla s entropií 48 b:** malá písmena 11 znaků (4,7 b/znak); alfanumerické 9 znaků (5,95 b); tisknutelné ASCII 8 znaků (6,6 b); krátký seznam diceware – 5 slov; diceware 7776 slov – 4 slova (12,9 b/slovo); slabiky 5 (≈ 9,6 b).
- **Požadovaná entropie** podle útočníka a počtu iterací: „síla útočníka − log₂(iterace) + 1“ (1000 iterací ubere 10 b, 5000 iterací 11,5 b; +1 b, aby pravděpodobnost uhodnutí byla < 50 %) – úplná tabulka je na stránce Řešené příklady.
- **Jak útočníci hádají:** slovníky nejčastějších hesel (weakpass.com), vlastní slovníky (jména, adresy, stažený web www.vse.cz, profily na Facebooku), pravidla (velikost písmen, číslice, rok). **Výskyty v únicích (HIBP):** `myfirstpassword` 17×, `Slunicko1` 225×, `spartapraha1893` 7×, `ustinadlabem` 92×, `vsepraha` 11×, `VSEPraha` 0× – ale 0 výskytů ≠ silné heslo. Měřič bis.vse.cz/sila_hesla (zxcvbn). *Je dobrý nápad posílat heslo cizí online službě na měření síly?*

### 16.3 Doporučení
**Pro správce / vývojáře (NIST SP 800-63B, NÚKIB, OWASP):**
- **Minimální délka**: ≥ 8 (s MFA) – lépe **≥ 12–15** znaků; povolit dlouhá hesla (≥ 64) a **všechny znaky vč. mezer a Unicode** (passphrases); žádné ořezávání.
- **Žádná vynucená pravidla složení** (musí obsahovat velké písmeno + číslici + symbol → vede k „Heslo1!“) a **žádné pravidelné vynucené změny** – měnit jen při podezření na kompromitaci (NIST, od roku 2017).
- **Kontrolovat nová hesla proti blocklistům** – uniklá hesla (**Have I Been Pwned – Pwned Passwords API s k-anonymitou**), slovníky, kontextová slova (název služby, uživatelské jméno). Měřiče síly jako **zxcvbn** (předmět ho má na 4bis.vse.cz/…/zxcvbn).
- **Omezení počtu pokusů** (*rate limiting / throttling*), postupně se prodlužující prodlevy, dočasné zablokování (pozor – DoS na účty), CAPTCHA po neúspěších; monitoring a upozornění na brute-force/credential stuffing; reputace IP; fail2ban.
- **Nabízet/vynucovat MFA** (zejména pro administrátory a vzdálený přístup), podporovat správce hesel (povolit vkládání, správné atributy `autocomplete`), passkeys.
- **Bezpečný přenos** – jen HTTPS, HSTS; bezpečná správa relace po přihlášení (nové ID relace, cookies HttpOnly/Secure).
- Bezpečný **proces resetu** – jednorázový, časově omezený náhodný token zaslaný na ověřený kanál; neprozrazovat, zda účet existuje (obecné hlášky); upozornit uživatele na změny.
- Správné hashování (viz výše); žádná výchozí hesla; bezpečné doručení počátečního hesla; žádné „bezpečnostní otázky“; logovat autentizační události.
- Kde to jde, přihlašování heslem vypnout (SSH – váš úkol ze cvičení!).
**Vyhláška o kybernetické bezpečnosti – ověřování identit (důležité!):**
- řízení počtu neúspěšných pokusů; ukládání autentizačních údajů odolně proti offline útokům;
- pro uživatele, administrátory i aplikace **MFA s alespoň 2 různými typy faktorů**;
- **dočasně** (pokud MFA není) hesla: **min. 12 znaků uživatelé, 17 administrátoři, 22 znaků / 128 b entropie technická aktiva** (účty aplikací a služeb);
- mezi změnami hesla **min. 30 minut**; zakázat nejčastější hesla; **povinná změna po 18 měsících**, hesla neopakovat; bezodkladná změna výchozích hesel.
- Porovnejte s NCSC/NIST, kteří pravidelnou expiraci nedoporučují (jen při incidentu).

**NCSC (UK) – pravidla pro hesla:**
1. **Omezit hesla** – SSO, klíče, hardware, MFA.
2. **Chránit hesla** – PBKDF2/Argon2/bcrypt, HTTPS, zvláštní hesla pro administrátory, změnit výchozí.
3. **Školit** – riziko opakovaného použití, prioritizace účtů, správce hesel.
4. **Technická opatření** – omezit pokusy, monitorovat anomálie.
5. **Pomáhat tvořit** – nevyžadovat zbytečnosti, slovníky slabých hesel (zxcvbn, HIBP), podporovat generovaná hesla, neomezovat znaky ani délku.
6. **Nepřetěžovat uživatele** – správci hesel, expirovat při incidentu (ne preventivně), delegovat práva místo sdílení hesel.

**NIST SP 800-63B (podle cvičení):** min. 8 znaků, povolit 64+, neomezovat znaky, žádná pravidla skupin znaků, kontrola proti slovníku (min. 100 000 nejčastějších), nevyžadovat pravidelnou změnu, umožnit zobrazit heslo při zadávání. Principy: přívětivost, realistická očekávání, nároky na provozovatele (ne na uživatele), nevnucovat neúčinná pravidla.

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
7. **Kompromitace serveru / únik databáze** – SQL injection, únik zálohy, insider → **offline lámání** hashů (slovník, pravidla, masky, hrubá síla, rainbow tabulky u neosolených – hashcat, John the Ripper) → správné hashování ho zpomalí.
8. **Logování/úniky** – hesla v logech serveru, v URL (parametry GET), v chybových hláškách, v analytice.
9. **Slabý reset hesla / obnova účtu** – předvídatelné tokeny pro reset, reset přes kompromitovaný e-mail, bezpečnostní otázky, SIM swap u SMS.
10. **Útoky na relaci po přihlášení** – únos relace přes XSS (krádež cookie), session fixation, CSRF – nejde přímo o útoky na hesla, ale výsledek je stejný.
11. **Nezměněná výchozí/počáteční hesla** (počáteční heslo odvozené z rodného čísla apod.).
12. **Clickjacking / útoky na UI**, škodlivé automatické vyplňování při XSS.
→ Opatření v InSIS: HTTPS + HSTS, TOTP (InSIS podporuje 2FA přes TOTP), přihlášení přes NIA, upozornění na přihlášení, rate limiting.

**Verze přednášky – 6 útoků a opatření:**
1. **Zkouší hesla** → jedinečné, neodvoditelné heslo, omezení pokusů, MFA.
2. **Odposlech** → šifrovaný kanál odolný MitM, zabezpečení na 2 úrovních OSI.
3. **Získá uložená hesla** → hashovat bezpečnou funkcí s iteracemi, zakázat obvyklá hesla.
4. **Napadne aplikaci/server** → testy zranitelností, aktualizace, práva, logy.
5. **Napadne webový prohlížeč / koncovou stanici** → šifrování disku, vlastní účty, AV, aktualizace, poučení.
6. **Ovlivní uživatele** (phishing) → poučení, MFA, testování uživatelů, analýza logů (neznámá lokalita, notifikace). *A proti HW keyloggeru nebo kameře?*

**Případové úlohy ze cvičení (dobré ke zkoušce):**
- **Obnova hesla:** studentka v zahraničí, poslední změna hesla z Nizozemí, bez kontaktního e-mailu – jaké má helpdesk možnosti? Nemůže to být podvodník?
- **Rate limiting v InSIS:** 10 neúspěšných pokusů jednoho uživatele za 10 min → blok IP na 15 min; 100 různých uživatelů za 60 min → blok na 60 min. Lze tím udělat DoS na jiného uživatele?
- **TOTP + limit:** jak dlouho trvá uhodnout 6místný kód z jedné IP vs. přes 20 proxy?
- **eduroam:** jak získat heslo libovolné / konkrétní osoby? **Učebna:** keyloggery, kamery (náklady, odhalení, obrana).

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
- **KeePass (přednáška):** AES, klíč z hlavního hesla přes Argon2d, parametry nastavené na zpoždění ≈ 1 s → offline útok na ukradený soubor je drahý.

**Chrání proti:** **opakovanému používání hesel → credential stuffing**, **slabým heslům → hádání / hrubá síla / offline lámání**, **phishingu** (vyplňování vázané na doménu), shoulder surfingu / keyloggingu (částečně – automatické vyplnění místo psaní), zapomínání hesel, zapisování hesel na papír.
**NECHRÁNÍ proti:** malwaru v zařízení (může číst odemčený trezor/paměť/schránku), kompromitovanému hlavnímu heslu, únikům na straně cílového webu (ale omezí škodu na jeden web), AiTM phishingu přes proxy v reálném čase, pokud uživatel heslo zkopíruje ručně, únosu relace. Vytváří **jediný bod selhání** (trezor + hlavní heslo) – proto MFA a silné hlavní heslo.

### Osnova odpovědi
Výhody/nevýhody → ukládání (ne v otevřené podobě / šifrované / rychlým hashem; sůl, pomalá KDF, Argon2id/bcrypt/PBKDF2, pepř) → doporučení pro správce (NIST: délka, žádná pravidla složení / expirace, blocklisty, rate limiting, MFA) a uživatele (jedinečná hesla, správce, passphrase, MFA) → vektory útoku po celé cestě (online hádání, spraying, stuffing, phishing/AiTM, malware, MITM, únik DB + offline lámání, reset) → správce hesel: vlastnosti, používání, proti čemu chrání a proti čemu ne.

### Pravděpodobné doplňující otázky
- *Jaké délky hesel požaduje vyhláška?* 12 uživatelé / 17 administrátoři / 22 technická aktiva (pokud není MFA); změna po 18 měsících.
- *Proč NIST nedoporučuje pravidelnou změnu hesla?* Uživatelé volí předvídatelné varianty (Heslo1 → Heslo2).
- *Proč nestačí sůl?* Nezpomalí zkoušení jednoho hesla → pomalá KDF.
- *Co je ve WPA2 solí?* SSID.
- *Jak dlouho trvá prolomit počáteční heslo InSIS?* Viz Řešené příklady (≈ 38 b → dny na jedné GPU).
- *Proti kterým útokům správce hesel nepomůže?* Malware, AiTM proxy, únik session.

---

## 17. Vícefaktorová autentizace

> *Autentizace – faktory, metody vícefaktorové autentizace. Password-less autentizace. TOTP, autentizace veřejným klíčem (SSH, WebAuthn/FIDO2/passkey, autentizace certifikátem). Úrovně záruky systémů elektronické identifikace dle eIDAS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **MFA / 2FA** – vícefaktorová / dvoufaktorová autentizace; **2SV** (2-Step Verification) – dvoukrokové ověření.
- **OTP** (One-Time Password), **HOTP** (čítač, RFC 4226), **TOTP** (čas, RFC 6238).
- **OOB** (Out-of-Band) – ověření jiným kanálem (SMS, push, QR).
- **FIDO** (Fast IDentity Online): **UAF** (bez hesla), **U2F** (druhý faktor), **FIDO2 = WebAuthn + CTAP2**; **passkey** – discoverable credential; **RP** (Relying Party).
- **Authenticator** – autentizátor (USB klíč, mobil, TPM); **platform / roaming** – vestavěný / přenosný.
- **TPM** (Trusted Platform Module), **Secure Enclave** (Apple), **TrustZone** (ARM/Android).
- **AAL** (Authenticator Assurance Level) podle NIST 800-63B; **LoA** eIDAS nízká/značná/vysoká.
- **Push fatigue / MFA bombing** – zahlcení uživatele žádostmi o schválení; **number matching** – opisování čísla.
- **SIM swap** – převzetí telefonního čísla; **AiTM** – adversary-in-the-middle phishing.
- **FAR / FRR** – False Acceptance / Rejection Rate biometrie; **CASMM** – Cybersecurity Awareness Self-Maturity Model (D. Miessler).

</details>

### 17.1 Autentizační faktory
1. **Něco, co znáte (znalost)** – heslo, PIN, passphrase, odpovědi na bezpečnostní otázky, gesto (vzor).
2. **Něco, co máte (vlastnictví)** – telefon (TOTP aplikace, push, SMS), hardwarový token (YubiKey), čipová karta (eObčanka, firemní karta), soubor se soukromým klíčem, seznam OTP (grid karta).
3. **Něco, čím jste (vlastnost, biometrie)** – otisk prstu, obličej, duhovka, hlas, (behaviorální: rytmus psaní, chůze). Biometrii nelze po úniku změnit, je pravděpodobnostní (FAR/FRR), obvykle se používá **lokálně k odemčení** klíče (Face ID odemyká passkey), nikoli k odeslání na server.
- Další kontext („někde, kde jste“ – poloha/IP, „něco, co děláte“, čas) – používá se v rizikově řízené / adaptivní autentizaci, nejde o skutečné faktory.

**Faktory podle přednášky:** *vím* (heslo, PIN, gesto, obrázkové heslo Windows, otázky na obnovu); *mám* (platební karta, mobil, osobní doklady – lze zcizit); *jsem* (biometrie – při prozrazení ji nelze změnit, lze vyrobit kopii → **POUZE JAKO DRUHÝ FAKTOR!**); *vzorce chování* (ITU X.1254 – psaní, myš, pohyb mobilem; NIST zná jen 3 faktory). *Jsou CAPTCHA, lokalita a čas faktory?* Ne – jen omezení/kontext.
- **Typy verifikátorů:** heslo, SSH klíč, passkey, PIN, certifikát, heslo + 2. faktor, otisk, sken obličeje. **Neexistuje všeobecné pořadí bezpečnosti** – správně se říká „při obvyklém a správném nasazení je X bezpečnější než Y“. *M365: heslo + kód, nebo passkey?*

**MFA (vícefaktorová autentizace)** = kombinace **alespoň dvou faktorů z různých kategorií**. Dvě hesla = jeden faktor (dvoukroková, ale ne dvoufaktorová autentizace). Logika: útočník by musel kompromitovat nezávislé věci (ukrást telefon + znát PIN). **2FA**.

- **2FA vs. 2SV (přednáška):** 2FA = dva různé faktory (např. klíč chráněný heslem); 2SV = postupně (heslo, pak kód z mobilu – OTP/SMS); *passwordless* = heslo není prvním faktorem. Práva lze odstupňovat podle úrovně autentizace (jen heslo – číst; 2FA – zapisovat). V praxi nemá smysl rozlišování přehánět – udělejte **model hrozeb**.

### 17.1a Typy verifikátorů podle NIST SP 800-63B (přednáška – znát)
| Typ | Příklad | Faktory |
|---|---|---|
| **Memorized secret** | heslo, PIN, i počáteční heslo | vím (slabé) |
| **Look-up secret** | záložní kódy na papíře | mám |
| **Out-of-Band device** | SMS (nedoporučuje se), potvrzení v aplikaci, sken QR mobilem | mám |
| **Single-factor OTP device** | TOTP v HW tokenu / aplikaci (nepotřebuje druhý kanál) | mám |
| **Multi-factor OTP device** | OTP generátor odemykaný PINem / otiskem | mám + vím/jsem |
| **Single-factor cryptographic software** | klíč na disku / v TPM bez hesla | mám |
| **Single-factor cryptographic device** | FIDO2 USB token (jen dotyk) | mám |
| **Multi-factor cryptographic software** | SSH klíč chráněný passphrase | mám + vím |
| **Multi-factor cryptographic device** | čipová karta, nová občanka, USB token s PIN/biometrií (klíč nelze exportovat) | mám + vím/jsem |

**AAL (NIST):**
- **AAL1** – libovolný typ; reautentizace max. po 30 dnech.
- **AAL2** – MF OTP, MF crypto SW, MF crypto device, nebo heslo + (look-up / OOB / SF OTP / SF crypto SW / SF crypto device); reautentizace po 12 h.
- **AAL3** – MF crypto device; SF crypto device + heslo; SF crypto device + MF OTP; MF OTP (HW) + SF crypto SW; SF OTP (HW) + MF crypto SW; SF OTP (HW) + SF crypto SW + heslo; reautentizace po 12 h nebo 15 min nečinnosti.

### 17.2 Metody MFA (od nejslabší po nejsilnější)
| Metoda | Jak | Slabiny |
|---|---|---|
| **SMS / hlasové OTP** | Kód poslaný SMS | **SIM swap**, odposlech přes SS7, malware čtoucí SMS, náchylné k phishingu; u NIST „restricted“ |
| **E-mailové OTP / magic link** | Kód/odkaz do schránky | Závisí na zabezpečení schránky; náchylné k phishingu |
| **HOTP** (RFC 4226) | OTP založené na čítači: HMAC(K, čítač) zkrácené na 6 číslic | Rozsynchronizování; náchylné k phishingu |
| **TOTP** (RFC 6238) | Založené na čase (viz níže) – Google/Microsoft Authenticator, Aegis, 2FA v InSIS | Náchylné k phishingu (předávání v reálném čase), sdílené tajemství uložené na serveru (může uniknout), ztráta zařízení |
| **Push notifikace** | Schválení přihlášení v aplikaci (Microsoft Authenticator) | **MFA fatigue / push bombing** (Uber 2022) → zmírňuje **number matching** (opisování čísla) |
| **Čipová karta / certifikát** | Soukromý klíč na kartě, PIN | Potřebuje čtečku, správu PKI |
| **Bezpečnostní klíče FIDO2 / WebAuthn, passkeys** | Výzva–odpověď s veřejným klíčem, vázaná na origin | **Odolné proti phishingu**; ztráta zařízení → potřeba záložních klíčů |
| Biometrie | Obvykle lokální odemčení výše uvedeného | |

Záložní/obnovovací kódy, důvěryhodná zařízení („zapamatovat toto zařízení“) a procesy obnovy musí být stejně bezpečné jako hlavní metoda.

### 17.3 TOTP – Time-based One-Time Password (RFC 6238)
- **Registrace**: server vygeneruje náhodné **sdílené tajemství K** (např. 160 bitů), zobrazí ho jako **QR kód** (`otpauth://totp/VSE:xname00?secret=BASE32…&issuer=…&period=30&digits=6&algorithm=SHA1`); uživatel ho naskenuje do autentizační aplikace; server uloží K (musí být chráněno – je to symetrické tajemství, ne hash!).
- **Generování**: T = floor((aktuální unixový čas − T0) / 30 s); **kód = Truncate(HMAC-SHA1(K, T)) mod 10⁶** (dynamické zkrácení → 6 číslic). Obě strany spočítají stejnou hodnotu nezávisle – token nepotřebuje síťové připojení.
- **Ověření**: server spočítá kódy pro aktuální okno (± 1 okno kvůli posunu hodin); měl by zabránit opakovanému použití stejného kódu (replay v rámci okna).
- Vlastnosti: jednorázové, krátká platnost → zachycený kód je po cca 30–60 s k ničemu; odolává credential stuffingu / přehrání starých kódů.
- Slabiny: **phishing v reálném čase** (AiTM proxy kód okamžitě předá), **sdílené tajemství** na serveru (únik DB → útočník může generovat kódy), tajemství v telefonu lze vytáhnout/naklonovat (zálohovací aplikace), nutná synchronizace hodin, ztráta telefonu → obnovovací kódy.
- HOTP = totéž, ale s čítačem místo času.
- **Podle přednášky:** tajemství 160–320 b (jinde 256/512); server zkouší čas′−1, čas′, čas′+1; 6 nebo 8 číslic; závisí na hodinách. **Klient má tajemství (a heslo) ve správci, server má heslo hashované, ale TOTP tajemství v PLAINTEXTU** (musí kód spočítat). Otázky: *Chrání „jen TOTP“ před phishingem, únikem z jiné aplikace, shoulder surfingem, HW keyloggerem? Je heslo ve správci s entropií 160 b stejně bezpečné jako TOTP?* Samotné TOTP se nepoužívá – jen jako 2. faktor (Google/MS Authenticator, Authy, správci hesel; podporuje ho InSIS). Speciální HW tokeny neumožňují tajemství získat. MojeID ukončuje vlastní OTP aplikaci; blog Trezor: „never use Google Authenticator“ (zálohování tajemství).

### 17.4 Autentizace veřejným klíčem
Obecný princip: **výzva–odpověď** – server ukládá jen **veřejný klíč** (nic tajného, co by mohlo uniknout!); klient prokazuje držení **soukromého klíče** tím, že **podepíše náhodnou výzvu** (nebo data specifická pro relaci). Soukromý klíč nikdy neopustí klienta (ideálně je chráněn hardwarově).

**Autentizace veřejným klíčem v SSH** (viz otázka 22): `ssh-keygen -t ed25519`, veřejný klíč v `~/.ssh/authorized_keys` na serveru, klient podepisuje data včetně **identifikátoru relace** (exchange hash) → nelze je přehrát v jiné relaci; soukromý klíč chráněný passphrase; ssh-agent. Úkol v předmětu: **vypnout přihlašování heslem** (`PasswordAuthentication no` v sshd_config), předtím ověřit přihlášení klíčem.

**Autentizace certifikátem (klientský certifikát)**:
- Autentizace klienta v TLS (mutual TLS) – server pošle CertificateRequest; klient pošle svůj certifikát a **CertificateVerify** (podpis nad přepisem handshaku soukromým klíčem); server ověří řetězec certifikátů proti důvěryhodným CA a namapuje subjekt na účet. (Předmět: přihlášení certifikátem na https://4bis.vse.cz:8443/.)
- Čipové karty (PIV, eObčanka, firemní karty – přihlášení čipovou kartou do Windows přes Kerberos PKINIT), SSH certifikáty.
- Výhody: silná, do jisté míry odolná proti phishingu, identitu potvrzuje CA; nevýhody: správa PKI, špatné uživatelské rozhraní v prohlížečích, revokace.

**FIDO2 = WebAuthn (API prohlížeče od W3C) + CTAP2 (protokol mezi prohlížečem/OS a autentizátorem)**:
- **Registrace**: web (Relying Party) pošle výzvu + RP ID (doménu) + údaje o uživateli → autentizátor vygeneruje **nový pár klíčů specifický pro dané RP ID** (a uživatele) → vrátí **veřejný klíč + ID credentialu** (+ volitelně atestaci modelu autentizátoru) → server uloží veřejný klíč.
- **Autentizace**: server pošle **náhodnou výzvu** → prohlížeč ji předá spolu s **originem** autentizátoru → uživatel se ověří (**user presence** – dotyk; **user verification** – PIN/biometrie lokálně) → autentizátor **podepíše výzvu + hash RP ID + příznaky + čítač podpisů** (clientDataJSON obsahuje origin) → server ověří podpis uloženým veřejným klíčem.
- **Odolnost proti phishingu**: skutečný **origin** vkládá sám prohlížeč; credential pro `vse.cz` nelze použít na `vse-login.cz`; neposílá se nic znovupoužitelného (žádné sdílené tajemství). Na serveru navíc není žádné tajemství, které by mohlo uniknout; klíče pro každý web zvlášť → žádné sledování napříč weby.
- Typy autentizátorů: **přenosné** (*roaming*; bezpečnostní klíče USB/NFC/BLE – YubiKey, Titan) vs. **platformní** (*platform*; zabudované v zařízení – Windows Hello, Touch ID, Android s TPM/secure enclave).
- **Passkeys** = **discoverable credentials** FIDO2 (resident keys – uživatel nemusí zadávat uživatelské jméno), typicky **synchronizované** mezi zařízeními přes správce hesel / platformu (iCloud Keychain, Správce hesel Google, Bitwarden, 1Password) – řeší problém ztráty zařízení, o něco slabší než klíče vázané na zařízení (záleží na zabezpečení cloudového účtu). **Autentizace z jiného zařízení** přes QR kód + blízkost přes Bluetooth (hybrid transport). (Alternativní úkol v předmětu: synchronizovatelný passkey v Microsoft 365.)
- Kombinuje vlastnictví (zařízení) + biometrii/znalost (lokálně biometrie/PIN) → MFA jedním gestem.
- **FIDO podle přednášky:** **FIDO UAF** = passkey (PIN/otisk; pro každou aplikaci/identitu vlastní klíč + identita; při přihlášení se nezadává username); **device-bound** (klíč nelze získat – FIDO2 klíč, TPM, mobil) vs. **syncable** (synchronizovaný). **FIDO U2F** = druhý faktor (dotyk – potvrzení přítomnosti). Vždy nejdřív **registrace**; párování = bezpečné doručení veřejného klíče na server. Autentizátor: externí přes **CTAP** (USB token, mobil, hodinky), mobil se Secure Enclave / Android TrustZone, Windows s TPM 2.0. Vyzkoušejte webauthn.me, webauthn.io.
- Otázky lektora: *Čemu zabrání TOTP jako 2. faktor (MS Authenticator)? Čemu U2F? Rozdíl mezi SSH klíčem a FIDO UAF? Jak zálohovat TOTP tajemství? Jak zálohovat FIDO UAF na USB tokenu?* (SSH klíč – server ověří jen klíč, bez vazby na origin a bez atestace; FIDO – klíč pro každý origin. Záloha – druhý registrovaný token.)
- **Certifikát (přednáška):** není potřeba registrace na serveru – stačí certifikát od správné CA; soukromý klíč v OS nebo v HW.

### 17.5 Autentizace bez hesla (*password-less*)
- Autentizace **bez hesla** – uživatel si nepamatuje ani nezadává žádné sdílené tajemství.
- Metody: **passkeys/FIDO2** (nejlepší – odolné proti phishingu), Windows Hello for Business, čipové karty/certifikáty, **magic links** (odkaz v e-mailu – závisí na schránce, slabší), schválení push notifikací v aplikaci (Microsoft Authenticator bez hesla s number matchingem), biometrie odemykající klíč vázaný na zařízení, přihlášení QR kódem z přihlášeného telefonu.
- Přínosy: žádné heslo, které by šlo vylákat, opakovaně použít, vyzradit nebo zapomenout; nižší náklady na helpdesk; často silnější i pohodlnější.
- Výzvy: ztráta zařízení a **obnova účtu** (záložní postup často znovu zavádí slabé metody), více zařízení, uzamčení v ekosystému, starší systémy, sdílené počítače.

### 17.6 Úrovně záruky systémů elektronické identifikace dle eIDAS
(Viz také otázka 15.) **Nízká / Značná / Vysoká** – prováděcí nařízení 2015/1502:
- **Nízká** – alespoň **jeden faktor**; identitu osoby lze rozumně předpokládat (např. deklarovaná samotným uživatelem) – heslo splňující požadavky (nelze snadno uhodnout, ukládá se hashované + osolené).
- **Značná** – **alespoň dva faktory z různých kategorií**; identita ověřená autoritativními doklady; autentizační mechanismus chrání proti **útočníkům se středním potenciálem útoku** (dynamická autentizace – např. OTP nebo podpis výzvy). Př.: Bank iD, NIA ID s SMS, Mobilní klíč eGovernmentu.
- **Vysoká** – dva faktory, **autentizační prostředek chráněný proti duplikaci a manipulaci** (hardware, např. čip v občanském průkazu), odolný proti **vysokému potenciálu útoku**, identita ověřená osobně nebo rovnocenně; Př.: **eObčanka s čipem + PIN**.
- Odpovídá NIST AAL1 (jeden faktor), **AAL2** (dva faktory, např. TOTP), **AAL3** (hardwarově založené, odolné proti phishingu – klíč FIDO2, čipová karta) a ISO 29115 LoA2/3/4.
- InSIS / veřejný sektor vyžaduje přes NIA minimálně úroveň **značnou** (Příloha A).
- **Analýza eIDAS verifikátorů 2022 (přednáška; 19 zemí, 41 poskytovatelů):** **nízká** – 12× heslo (9 z Itálie); **značná** – 20 (13× heslo + SMS, 10× push, 1× QR, 1× heslo + FIDO2); **vysoká** – 26 (18× čipová karta, 6× mobilní aplikace, 2× FIDO2); 11 států nabízí jen vysokou.

### Osnova odpovědi
Faktory (3 + kontext) → definice MFA (různé kategorie!) → tabulka metod se slabinami (SMS, TOTP, push fatigue, FIDO2) → TOTP podrobně (tajemství v QR, HMAC(K, čas/30), okno, náchylné k phishingu) → autentizace veřejným klíčem: princip (výzva–odpověď, server ukládá veřejný klíč), SSH, klientské certifikáty, FIDO2/WebAuthn registrace a autentizace, vazba na origin = odolnost proti phishingu, passkeys (synchronizované, discoverable) → bez hesla (přínosy, problém obnovy) → úrovně záruky eIDAS (nízká/značná/vysoká + příklady) a NIST AAL.

### Pravděpodobné doplňující otázky
- *Proč je FIDO2 odolné proti phishingu a TOTP ne?* Vazba na origin vs. kód opisovaný uživatelem.
- *Je heslo + bezpečnostní otázka MFA?* Ne – obojí je znalost.
- *Co se ukládá na serveru u TOTP a co u FIDO2?* Sdílené tajemství vs. veřejný klíč.
- *Je biometrie vhodná jako jediný faktor?* Ne – nelze ji změnit a lze ji okopírovat; jen jako druhý faktor / k lokálnímu odemčení.
- *Jaký typ verifikátoru podle NIST je SSH klíč s passphrase?* Multi-factor cryptographic software.
- *Jakou AAL má heslo + TOTP?* AAL2.
- *Jaké verifikátory používají státy EU pro úroveň vysokou?* Hlavně čipové karty (18 z 26).

---

## 18. Autorizace, modely přístupu, ACL

> *Autorizace. Bezpečnostní modely, Bell-LaPadula, Biba. Modely přístupu: DAC, MAC. ACL. Řízení přístupu na základě rolí (RBAC) a atributů (ABAC). Přístupová práva ve vybraném operačním systému.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Subjekt** (uživatel, proces) / **objekt** (soubor, záznam, zařízení) / **operace** (read, write, delete, create, grant, revoke).
- **Matice přístupu**, **ACL** (Access Control List), **ACE** (položka ACL), **capability** (oprávnění vázané na subjekt).
- **Referenční monitor** – komponenta vynucující každý přístup; **TCB** (Trusted Computing Base).
- **BLP** (Bell–LaPadula) – důvěrnost; **Biba** – integrita; **Clark–Wilson**, **Chinese Wall** (Brewer–Nash).
- **DAC / MAC** – Discretionary / Mandatory Access Control; **RBAC / ABAC** – Role / Attribute-Based Access Control; **PBAC, CBAC, RAdAC, ReBAC** – varianty.
- **XACML**, **PEP / PDP / PIP / PAP** – architektura ABAC.
- **MLS** (Multi-Level Security); **TCSEC** (Orange Book), **Common Criteria** (EAL).
- **SUID / SGID / sticky bit**, **UID / GID**, **real / effective UID**, **umask**.
- **SELinux / AppArmor** – MAC v Linuxu; **Linux capabilities** (CAP_NET_RAW…); **MIC / UAC** – integrita ve Windows.
- **Least privilege** (minimální oprávnění), **need to know**, **separation of duties** (oddělení povinností).

</details>

### 18.1 Autorizace
- **Autorizace** = rozhodování o tom, **co smí autentizovaný subjekt dělat** – jaké operace (čtení, zápis, spuštění, smazání, schválení) nad jakými objekty (soubory, záznamy, API). Následuje po autentizaci.
- Pojmy: **subjekt** (uživatel, proces – aktivní entita), **objekt** (soubor, tabulka v DB, zařízení – pasivní zdroj), **přístupové právo / oprávnění** (operace), **politika řízení přístupu**, **referenční monitor** (komponenta, která zprostředkovává *každý* přístup – musí být odolná proti manipulaci, vždy volaná, ověřitelná/malá).
- **Matice přístupových práv** (*access control matrix*, Lampson 1971): řádky = subjekty, sloupce = objekty, buňky = práva. Je příliš velká a řídká na přímé uložení → ukládá se buď **po sloupcích = ACL** (u každého objektu: kdo smí co), nebo **po řádcích = capabilities** (u každého subjektu: tokeny/tikety s výčtem toho, k čemu smí přistupovat – např. tikety Kerbera, OAuth tokeny, deskriptory souborů).
- Principy: **minimální oprávnění** (*least privilege*), **need to know**, **oddělení povinností** (*separation of duties*; jedna osoba nemůže platbu zároveň vytvořit i schválit), **výchozí zákaz** (*default deny*), úplné zprostředkování (*complete mediation*).
- **Matice oprávnění – modelový InSIS (přednáška):**

| | Zápis Anny na předmět | Známka Anny | Studijní záznam Anny |
|---|---|---|---|
| **Studentka Anna** | vytvořit, zrušit | číst | číst |
| **Vyučující Petr** | číst | číst, zapsat | – |
| **Referentka Eva** | číst, upravit | – | číst, upravit |

*Jak velká by byla matice celého InSIS? Jak ji zmenšit?* → role, pravidla, ACL jako řídký zápis.
- **Otázky lektora:** *Klíč od dveří – autorizace, nebo autentizace? SMS kód k převodu? Jízdenka u revizora? Může být autorizace bez identifikace* (veřejný web – čtení bez autentizace)? *S identifikací bez autentizace? Nejdřív autorizace, pak identifikace?*
- **Mechanismy řízení přístupu (přednáška):** matice; **ACL** (primární je objekt); **capability table** (primární je subjekt; tickety v SSO); **implicitní zákaz** (práva v DB, pravidla FW); **omezené rozhraní** (*constrained interface* – UI podle práv); **content-dependent control** (různý obsah podle práv – DB view jen se jménem a e-mailem bez čísla karty); **context-dependent control** (přístup podle předchozí aktivity – stažení po zaplacení); minimální práva; **rozdělení povinností a odpovědnosti** (i administrativně – jak u administrátorů?). Práva nelze přidělit jednorázově → pravidelné kontroly, PDCA z ISMS.
- **TCB – Trusted Computing Base:** část HW a SW, na které závisí bezpečnost; chyby okolí bezpečnost neovlivní; chráněna bezpečnostním perimetrem; veškerá komunikace (uvnitř TCB i mezi TCB a zbytkem) jde přes **referenční monitor**, který vynucuje oprávnění. Původ v TCSEC (Orange Book, zrušen 2002). Příklady: oddělená přihlašovací stránka SSO, soukromý klíč na čipové kartě.
- Common Criteria (ISO 15408) – hodnocení bezpečnostních produktů (EAL1–7) proti ochranným profilům; přednáška je zmiňuje spolu s bezpečnostními modely (historicky Orange Book TCSEC, třídy D–A1).

### 18.2 Bezpečnostní modely
Formální modely bezpečnostních politik – většinou z vojenského prostředí (víceúrovňová bezpečnost, MLS).
- **Definice přednášky:** bezpečnostní model = formální popis bezpečnostních pravidel; říká, jak navrhovat zabezpečení; jeho dodržování umožňuje auditovat návrh i systém.
- **Model konečných automatů** (*state machine model*): konečná množina stavů, počáteční a koncový stav, přechodové funkce, vstupní symboly; systém je bezpečný, pokud je bezpečný každý stav a každý přechod – velmi pracný (nákladný).

**Bell–LaPadula (BLP, 1973, US DoD) – chrání DŮVĚRNOST**
- Subjekty mají **prověrky** (*clearances*), objekty mají **klasifikace** (stupně utajení) – úrovně (Unclassified < Confidential < Secret < Top Secret) + kategorie/kompartmenty (need-to-know: NATO, Nuclear…). Česky: Vyhrazené < Důvěrné < Tajné < Přísně tajné.
- Pravidla:
  - **Jednoduchá bezpečnostní vlastnost – „no read up“ (NRU)**: subjekt smí číst objekt, jen pokud je jeho prověrka ≥ klasifikace objektu.
  - **\*-vlastnost (star property) – „no write down“ (NWD)**: subjekt smí zapisovat jen do objektů na své úrovni nebo vyšší → brání úniku tajných informací na nižší úrovně (i prostřednictvím trojského koně běžícího s vysokou prověrkou).
  - Diskreční bezpečnostní vlastnost – přístup musí povolovat i matice přístupových práv (DAC).
- Slabiny: ignoruje integritu (uživatel s nízkou úrovní může zapisovat nahoru a přepsat přísně tajná data – „slepý zápis“), skryté kanály, princip **tranquility** (úrovně se nemění), potřebuje důvěryhodné subjekty pro odtajňování.

**Biba (1977) – chrání INTEGRITU** (duál BLP)
- Úrovně integrity (vysoká = důvěryhodná data/subjekty).
- **Jednoduchá vlastnost integrity – „no read down“**: subjekt nesmí číst objekty s nižší integritou (byl by „kontaminován“ nedůvěryhodnými daty).
- **\*-vlastnost integrity – „no write up“**: subjekt nesmí zapisovat do objektů s vyšší integritou (nedůvěryhodný subjekt nemůže poškodit důvěryhodná data).
- Invokační vlastnost: nesmí volat subjekty s vyšší integritou.
- Příklad: **Mandatory Integrity Control** ve Windows (úrovně integrity Low/Medium/High/System – sandbox prohlížeče na úrovni Low nemůže zapisovat do uživatelských souborů na úrovni Medium; **UAC**).
- **BLP podle přednášky:** úrovně zjednoduší matici; *no read up, no write down*; varianta **strong star** – číst i zapisovat jen na stejné úrovni. Prověrky osob: **Přísně tajné, Tajné, Důvěrné, žádná**; objekty navíc **Veřejné**. (Český zákon o ochraně utajovaných informací má stupně Vyhrazené < Důvěrné < Tajné < Přísně tajné.)
- **Biba podle přednášky:** *no read down, no write up*, případně stejná úroveň. Příklad: **Velitel pluku / roty / čety / Vojín** × **Povel pro pluk / rotu / četu / vojína** – velitel čety nesmí vydat povel pro rotu (write up) a neřídí se povely „zdola“ (read down).
- **Clark–Wilson podle přednášky:** integrita pro komerční aplikace; k datům se přistupuje **jen přes program/rozhraní** – trojice subjekt / program / objekt. Příklady: změna hesla jen přes `passwd`, změna DB jen uloženou procedurou.
- Pomůcka: **BLP: „čti dolů, piš nahoru“** (důvěrnost); **Biba: „čti nahoru, piš dolů“** (integrita) – opačně.
- Další modely: **Clark–Wilson** (komerční integrita – dobře formované transakce, oddělení povinností, CDI/TP/IVP), **Chinese Wall / Brewer–Nash** (střet zájmů – konzultant, který viděl data banky A, nesmí přistupovat k bance B), Harrison–Ruzzo–Ullman, modely založené na svazech (*lattice-based*).

### 18.3 Modely řízení přístupu
**DAC – Discretionary Access Control (volitelné řízení přístupu)**
- O tom, kdo má k objektu přístup, rozhoduje jeho **vlastník** (podle svého uvážení) – může ostatním práva udělovat/odebírat.
- Implementace pomocí ACL / bitů oprávnění: **oprávnění souborů v Unixu**, Windows NTFS, sdílení na Google Disku.
- Výhody: flexibilní, jednoduché, uživatelsky přívětivé. Nevýhody: těžko se vynucuje celoorganizační politika; **problém trojského koně** – programy běží s právy uživatele a mohou data zkopírovat jinam (práva se šíří s kopiemi); chyby vlastníků (příliš široké sdílení).

**DAC vs. MAC podle přednášky:**

| | MAC | DAC |
|---|---|---|
| Kdo řídí | administrátor + OS | administrátor + uživatelé (subjekt s právy je může předávat) |
| Pružnost | nízká | vysoká |
| Správa | náročná | snazší |
| Implementační náklady (podle slidu) | nízké | vyšší |
| Bezpečnost | vysoká | nižší (závisí na rozsahu) |
| Příklady | **InSIS (z pohledu studenta!)** | Unix bez SELinuxu, Office 365 (schránka, OneDrive) |

**MAC – Mandatory Access Control (povinné řízení přístupu)**
- O přístupu rozhoduje **celosystémová politika nastavená centrální autoritou (bezpečnostním správcem)** na základě **bezpečnostních štítků** (*labels*) subjektů a objektů; **uživatelé (ani vlastníci) ji nemohou změnit**.
- Implementace: vojenské MLS (BLP), **SELinux** (type enforcement – každý proces a soubor má kontext `user:role:type:level`; politika určuje, které typy smí přistupovat ke kterým – např. `httpd_t` smí číst jen `httpd_sys_content_t`; Android používá SELinux), **AppArmor** (profily založené na cestách; Ubuntu), Windows MIC, Trusted Solaris.
- Výhody: silné, konzistentní, omezí kompromitované procesy (i webový server běžící pod rootem zůstane uzavřený). Nevýhody: složité, rigidní, administrativně nákladné.
- DAC a MAC se obvykle **kombinují** (Linux: nejprve se kontrolují oprávnění DAC, pak SELinux).

**ACL – Access Control List (seznam řízení přístupu)**
- Seznam připojený k objektu: položky (**ACE – Access Control Entries**) ve tvaru *subjekt (uživatel/skupina) → povolená/zakázaná oprávnění*.
- Např. NTFS: `VSE\students: Read & Execute; VSE\admins: Full Control; Deny: guest`. POSIX ACL v Linuxu (`setfacl -m u:alice:rw soubor`, `getfacl`). Síťové ACL na routerech/firewallech (permit/deny podle IP/portu – jiný význam, stejný koncept). Cloud: ACL bucketů v S3.
- **Podle přednášky:** trojice (objekt; subjekt; oprávnění), subjektem může být i skupina; u souborového systému ve zvláštní struktuře; ACL může realizovat MAC i DAC. **Windows** – ACL u souborů i v registru, práva podle typu objektu, dědičnost, právo na změnu vlastníka. **Unix ACL** – dodatečné, práva i pro dosud neexistující soubory (**default ACL**), dědičnost, více skupin a osob; příklad `getfacl /var/log/HOSTS/vse.vse.cz/2022/05/03` (group:sprava, group:log_mail, maska / effective).
- Výhody: snadno se zjistí/změní, kdo má k objektu přístup; snadná revokace u jednotlivého objektu. Nevýhody: těžko se odpovídá na otázku „k čemu má uživatel X přístup?“ (je nutné projít všechny objekty), správa ve velkém; pořadí vyhodnocování (ve Windows deny před allow; u síťových ACL první shoda).

**RBAC – Role-Based Access Control (řízení přístupu na základě rolí)**
- Oprávnění se přidělují **rolím** (pracovním funkcím: student, vyučující, studijní referentka, účetní, správce); uživatelé se přiřazují do rolí; oprávnění získávají prostřednictvím rolí. (Standard NIST RBAC: core, hierarchický – nadřazené role dědí, constrained – **oddělení povinností** statické/dynamické.)
- Např. InSIS: role *student* se může zapisovat do předmětů a vidí své známky; *vyučující* může zadávat známky ve svých předmětech; *studijní referentka* upravuje studijní záznamy. Skupiny v Active Directory, RBAC v Kubernetes, databázové role, IAM role v cloudu.
- **Podle přednášky:** role → oprávnění (permission) → operace (vazby M:N); lze implementovat DAC i MAC; základní RBAC = ACL se skupinami (skupina ≈ role); hierarchie rolí; více rolí najednou („sčítají se?“); přepínání rolí; omezení pro rozdělení povinností; každá implementace je jiná; **RBAC nezná kontext**.
- **Příklad WordPress:** role administrator, editor, author, contributor, subscriber; operace edit_published_posts, upload_files, publish_posts, delete_published_posts, edit_posts, delete_posts, read. WordPress nemá hierarchii rolí, nepodporuje více rolí u uživatele a rozšiřuje model o **vlastnictví** (autor upravuje své příspěvky).
- Výhody: dobře škáluje, odpovídá struktuře organizace, snadný nástup/odchod zaměstnanců (změní se role, ne stovky oprávnění), vhodné pro audit, podporuje minimální oprávnění. Nevýhody: **exploze rolí** (příliš mnoho jemně rozlišených rolí), statické – nedokáže vyjádřit kontext (čas, místo, vlastnictví konkrétního záznamu).

**ABAC – Attribute-Based Access Control (řízení přístupu na základě atributů)**
- Rozhodnutí na základě **politik vyhodnocujících atributy** **subjektu** (oddělení, prověrka, role, pracovní stav), **objektu/zdroje** (vlastník, klasifikace, typ, projekt), **akce** (čtení/zápis) a **prostředí/kontextu** (čas, místo, shoda zařízení s politikou, rizikové skóre).
- Např. „Lékaři smějí číst záznamy pacientů **svého oddělení** během své směny ze **spravovaného zařízení**“; „vyučující smí upravovat známky jen v předmětech, které vyučuje, a jen do konce zkouškového období“.
- **Podle přednášky:** atributy subjektu, operace, objektu a prostředí; role je jen jeden z atributů; vyhodnocuje se v nezávislé části (PDP); synonyma **PBAC** (policy), **CBAC** (claims), **RAdAC** (risk-adaptive); úzce spojeno se SSO (atributy z IdP). Příklady: Dan smí upravovat článek, dokud není publikován; jen ze školní IP; přes 2FA může editovat, jinak jen číst; soubor stažený z internetu jen pro čtení; vedoucí vidí dokumenty podřízených.
- Standardy: **XACML** (jazyk politik; architektura PEP – Policy Enforcement Point, PDP – Decision Point, PIP – Information Point, PAP – Administration Point), cloudové politiky (podmínky v AWS IAM, podmíněný přístup v Azure), OPA/Rego, Cedar.
- Výhody: velmi jemné, dynamické, zohledňuje kontext, méně rolí, hodí se pro **zero trust**. Nevýhody: složitý návrh, ladění i audit (otázka „kdo má přístup k X?“ je obtížná), výkon, kvalita atributů.
- Také: **ReBAC** (na základě vztahů – Google Zanzibar, „vlastník složky“), řízení přístupu na základě pravidel (firewally).

### 18.4 Přístupová práva ve vybraném OS (zvolte Linux – používali jste ho na cvičeních)
**Linux/Unix (DAC):**
- Každý soubor/adresář má **vlastníka (uživatele)**, **skupinu** a oprávnění pro **u (uživatel/vlastník), g (skupina), o (ostatní)**: **r** (čtení), **w** (zápis), **x** (spuštění).
  - U **adresářů**: r = výpis jmen, w = vytváření/mazání/přejmenování položek (i souborů, které vám nepatří!), x = vstup/průchod (`cd`, přístup k souborům uvnitř).
- `ls -l` → `-rwxr-x--- 1 david students 1234 file.sh`. Osmičkově: r=4, w=2, x=1 → `chmod 750 file.sh`, `chmod u+x`, `chown uzivatel:skupina soubor`, `chgrp`.
- **umask** – výchozí maska oprávnění pro nové soubory (022 → soubory 644, adresáře 755).
- **Speciální bity**: **SUID** (4000 – program běží s oprávněními **vlastníka**, např. `/usr/bin/passwd` běží jako root, aby mohl upravit `/etc/shadow`; bezpečnostní riziko, pokud je SUID root program chybný), **SGID** (2000 – běží s oprávněními skupiny; u adresáře: nové soubory dědí skupinu adresáře), **sticky bit** (1000 – u adresáře: své soubory smí smazat jen jejich vlastník – `/tmp` ukazuje `drwxrwxrwt`).
- **root (UID 0)** obchází kontroly DAC; zvýšení oprávnění přes **sudo** (`/etc/sudoers`, skupina `sudo`/`wheel` – minimální oprávnění s logováním), `su`.
- Uživatelé a skupiny: `/etc/passwd`, `/etc/group`, `/etc/shadow` (hashe hesel, čitelné jen pro roota – 640/600), `id`, `groups`.
- **POSIX ACL** (`setfacl`/`getfacl`, `+` ve výpisu ls) pro jemnější udělování práv.
- **Práva k adresářům podle přednášky:** r – výpis jmen, w – vytvářet, x – otevřít soubor, **t (sticky)** – nelze mazat/přejmenovat/přesouvat cizí soubory (`/tmp` = `drwxrwxrwt`), setuid se ignoruje, **setgid – nové soubory dědí skupinu** (`/var/mail` = `drwxrwsr-x root mail`). Mazání a přejmenování se řídí právy k **adresáři**, ne k souboru. 11. znak výpisu `ls -l` = dodatečný systém práv (`.` SELinux, `+` ACL); typy souborů `d l s p`. Vlastník mění práva a skupinu (musí být jejím členem); vlastník může změnit práva i u souboru s právy 000 (práva k souboru ≠ právo měnit práva).
- **Řešené příklady ze cvičení 3/4:** `/var/log/apache2` `drwxr-x--- root adm` – studenti obsah nevidí, vyučující jen je-li ve skupině adm; `/vmlinuz` symlink v `/` (root, `drwxr-xr-x`) – běžný uživatel nesmaže link ani cíl; soubor v `/var/tmp` smaže jen vlastník (sticky) a root; hardlink sdílí i-node – po smazání originálu funguje, symlink ne.
- **Otázky lektora:** *Jak `passwd` změní `/etc/shadow` (`-rw-r----- root root`)?* (SUID root). *Jak udělat soubor čitelný jen jedním uživatelem, který ho nesmí zpřístupnit dál?* (`/var/heslo` na bis.vse.cz – vlastník root, skupina uživatele, práva 040). *Právo k neexistujícímu souboru?* (default ACL). *Teachers upravují, students čtou, ostatní nic?* (ACL nebo skupiny).
- **Real vs. effective UID (cvičení):** **real UID/GID** = kdo proces spustil (vlastník – posílání signálů), **effective UID/GID** = s jakými oprávněními přistupuje k souborům. Liší se díky setuid/setgid nebo u procesu s euid 0. `passwd`: real = uživatel, effective = root; `ssh-agent` je setgid (egid `_ssh`). **Privilege separation:** sshd má privilegovaný proces a pro každého uživatele proces s jeho euid; apache2 – master běží jako root (port 443, klíče), workery jako `www-data`. `ps --User` (reálný) vs. `ps --user` (efektivní).
- **Capabilities podle přednášky:** privilegované procesy (EUID 0) vs. neprivilegované; místo setuid se privilegované operace rozdělí do skupin přiřazených procesům – `ping` byl dříve setuid root, nyní má **CAP_NET_RAW**.
- **SELinux** (2000, NSA; Android, jemnější, bezpečnostní úrovně, kontejnery) vs. **AppArmor** (2005, Debian/Ubuntu, jednodušší – profily podle cest): doplňují MAC, kontrolní rutiny na kritických místech jádra, profily aplikací, **omezují i roota**.
- **Capabilities** (`CAP_NET_BIND_SERVICE` – navázání na port < 1024 bez plného roota; `setcap`), rozdělení moci roota.
- **Vrstva MAC**: SELinux (`ls -Z`, enforcing/permissive), AppArmor.
- Důležité pro SSH: `~/.ssh` musí mít 700, `authorized_keys` 600, soukromé klíče 600 – sshd odmítne klíče s příliš otevřenými oprávněními (**StrictModes**).
**Windows (pokud se zeptají):** NTFS ACL s ACE (allow/deny; Full control, Modify, Read & execute, List, Read, Write), dědění z nadřazených složek, vlastník, SID, skupiny (Administrators, Users), oprávnění sdílení vs. oprávnění NTFS (platí to restriktivnější), UAC (administrátor běží s filtrovaným tokenem), Mandatory Integrity Control (podobné Bibě), privilegia (SeDebugPrivilege…), zásady skupiny v Active Directory.

### Osnova odpovědi
Definice autorizace, subjekt/objekt/právo, referenční monitor, matice přístupu → ACL vs. capabilities → BLP (NRU, NWD, důvěrnost) a Biba (no read down, no write up, integrita) + pomůcka, Clark–Wilson / Chinese Wall → DAC (vlastník, problém trojského koně) vs. MAC (štítky, SELinux) → podrobnosti o ACL → RBAC (role, výhody, exploze rolí) → ABAC (atributy, XACML PEP/PDP, kontext) → oprávnění v Linuxu (rwx, osmičkově, adresáře, SUID/SGID/sticky, root/sudo, ACL, SELinux).

### Pravděpodobné doplňující otázky
- *Je InSIS DAC, nebo MAC?* Z pohledu studenta MAC – práva přiděluje systém/administrátor.
- *Jak `passwd` zapíše do `/etc/shadow`?* SUID root → effective UID 0.
- *Co znamená `t` u `/tmp`?* Sticky bit – cizí soubory nelze mazat.
- *Proč apache2 běží jako root i jako www-data?* Privilege separation – root jen na port a klíče.
- *Čím se liší BLP a Biba?* Důvěrnost (NRU/NWD) vs. integrita (no read down / no write up).
- *Jak zmenšit matici přístupu?* Role, skupiny, pravidla (ABAC), ACL jako řídký zápis.

---

## 19. LDAP, centralizovaná autentizace

> *LDAP – adresářová služby X.500, struktura, schéma, operace. Centralizovaná autentizace – přínosy, nevýhody proti SSO.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **LDAP** (Lightweight Directory Access Protocol), port **389** (StartTLS) / **636** (LDAPS); **X.500** – standard adresářů (DAP).
- **DIT** (Directory Information Tree), **entry** (záznam), **atribut**, **DN** (Distinguished Name), **RDN** (Relative DN).
- **dc, o, ou, c, cn, sn, uid** – domain component, organization, organizational unit, country, common name, surname, user ID.
- **objectClass**, **schéma**, **MUST / MAY** atributy, **OID**.
- **LDIF** – textový formát pro výměnu záznamů; **ASN.1 / BER** – kódování zpráv.
- **Bind** (anonymní / simple / SASL), **search** (base, scope, filtr), **compare, add, modify, modRDN, delete**.
- **bindDN** – servisní účet aplikace; **mod_authnz_ldap** – LDAP autentizace v Apache.
- **AD** (Active Directory), **OpenLDAP (slapd)**, **RADIUS**, **Kerberos**, **PAM / NSS / sssd**.
- **SSO** (Single Sign-On), **IdP / SP** – poskytovatel identity / služby.
- **LDAP injection** – vložení znaků filtru do neescapovaného vstupu.

</details>

### 19.1 Adresářové služby a X.500
- **Adresářová služba** (*directory service*) – specializovaná distribuovaná databáze optimalizovaná pro **čtení/vyhledávání** (mnoho čtení, málo zápisů), která uchovává informace o **objektech** organizace: uživatelích, skupinách, počítačích, tiskárnách, organizačních jednotkách, certifikátech, kontaktních údajích. „Telefonní seznam“ organizace + centrální úložiště identit.
- **X.500** – řada standardů ITU-T/ISO (1988) pro globální distribuované adresáře: datový model (Directory Information Tree, DN, třídy objektů), **DAP** (Directory Access Protocol – těžkopádný, zásobník OSI), DSP (mezi servery), DISP (replikace); vychází z něj i **X.509** (certifikáty svazují klíče se jmény X.500 – proto mají certifikáty DN jako `CN=…, O=…, C=CZ`).
- **LDAP – Lightweight Directory Access Protocol** – zjednodušená verze DAP běžící nad **TCP/IP**; aktuálně **LDAPv3 (RFC 4510–4519)**; port **389** (bez šifrování nebo se **StartTLS**), **636 – LDAPS** (LDAP přes TLS). Implementace: **OpenLDAP**, **Microsoft Active Directory** (LDAP + Kerberos + DNS + Group Policy), 389 Directory Server/FreeIPA, Apache DS, Novell eDirectory, Oracle; cloud: Entra ID (nativně ne LDAP), JumpCloud.

- **Podle cvičení 7:** LDAP je aplikační protokol, **389/tcp**, **636/tcp** (ldaps); adresář = množina objektů s podobnými vlastnostmi uspořádaná hierarchicky (jako telefonní seznam); LDAPv3 RFC 4510; zprávy v ASN.1/BER; X.500 (CCITT 1988, ISO 9594). Strom: kořen → country (`c=cz`) → organizace (`o=vse`) → OU (`ou=fis`) → osoby, tiskárny. Příklad DN: `uid=pavlicek,ou=People,dc=vse,dc=cz`; atributy mohou být vícehodnotové (`mail`) a mít volby (`;lang-…`). Nástroje: ldap-utils (`ldapsearch`), Apache Directory Studio, LAM, phpLDAPadmin; server `slapd`.

### 19.2 Struktura (datový model)
- Data jsou uspořádána do hierarchického stromu – **DIT (Directory Information Tree)**.
- **Záznam** (*entry*) = uzel, soubor **atributů** (jméno: jedna nebo více hodnot) – např. `cn: Jan Novák`, `mail: jan.novak@vse.cz`, `uid: novj00`, `userPassword: {SSHA}…`, `memberOf`.
- **DN – Distinguished Name** – jedinečná úplná cesta k záznamu od listu ke kořeni: `uid=novj00,ou=students,ou=people,dc=vse,dc=cz`.
- **RDN – Relative DN** – komponenta nejvíce vlevo (`uid=novj00`), jedinečná mezi sourozenci.
- Běžné typy atributů: `dc` (domain component), `o` (organizace), `ou` (organizační jednotka), `c` (země), `cn` (common name), `sn` (příjmení), `givenName`, `uid` (ID uživatele), `mail`, `telephoneNumber`, `objectClass`, `member`.
- Návrh stromu: podle DNS domény (`dc=vse,dc=cz`) nebo geografie/organizace (`o=VSE,c=CZ`); větve pro osoby, skupiny, služby, počítače.
- Formát pro výměnu dat: **LDIF** (LDAP Data Interchange Format):
```
dn: uid=novj00,ou=people,dc=vse,dc=cz
objectClass: inetOrgPerson
objectClass: posixAccount
uid: novj00
cn: Jan Novák
sn: Novák
mail: jan.novak@vse.cz
uidNumber: 10001
gidNumber: 100
homeDirectory: /home/novj00
```

### 19.3 Schéma
- Definuje, **jaké třídy objektů a typy atributů existují**, jejich syntaxi a pravidla (jako schéma databáze).
- **Typy atributů**: jméno, OID (jedinečný identifikátor objektu, např. 2.5.4.3 = cn), syntaxe (řetězec, celé číslo, DN, binární…), pravidla porovnávání (rovnost bez ohledu na velikost písmen, podřetězec, řazení), jedno-/vícehodnotové.
- **Třídy objektů**: množina atributů **MUST** (povinných) a **MAY** (volitelných); typy: **strukturální** (definuje základní druh záznamu – person, organizationalUnit; každý záznam má právě jeden strukturální řetězec), **pomocné** (*auxiliary*; přidávají atributy – posixAccount, shadowAccount), **abstraktní** (`top`).
  - Dědičnost: `top → person → organizationalPerson → inetOrgPerson`.
- Standardní schémata: core, cosine, inetorgperson, nis (posixAccount pro přihlášení do Unixu), schéma AD (user, group, computer); rozšiřitelné o vlastní schéma (např. eduPerson pro akademické federace – eduPersonAffiliation: student/faculty/staff).
- Kontrola schématu – server odmítne záznamy, které ho porušují.

### 19.4 Operace
- **Bind** – autentizace k adresáři: **anonymní**, **simple bind** (DN + heslo – **bez TLS se posílá v otevřené podobě!**), **SASL** (GSSAPI/Kerberos, EXTERNAL = klientský certifikát, DIGEST-MD5 zastaralé). **Unbind** – ukončení relace.
- **Search** – parametry: **base DN** (kde začít), **scope** (base – jen daný záznam; one – jedna úroveň; sub – celý podstrom), **filtr** (prefixová notace, RFC 4515: `(&(objectClass=person)(|(uid=novj00)(mail=jan*)))`, operátory `& | ! = ~= >= <= *` přítomnost/podřetězec), atributy, které se mají vrátit, limity velikosti/času.
- **Filtry (cvičení):** `(givenName=John)`, `(&(…)(…))` – a zároveň, `(|(…)(…))` – nebo, `(!(…))` – negace, wildcard `*` (`(cn=Jan*)`).
- **Compare** – ověří, zda má záznam atribut = hodnota (např. kontrola hesla bez jeho čtení).
- **Add**, **Delete**, **Modify** (přidání/odebrání/nahrazení hodnot atributů), **ModifyDN / ModRDN** (přejmenování/přesun záznamu).
- **Abandon** (zrušení požadavku), **Extended operations** – **StartTLS**, Password Modify, WhoAmI.
- Nástroje: `ldapsearch -x -H ldaps://ldap.vse.cz -b "dc=vse,dc=cz" "(uid=novj00)" cn mail`, `ldapadd`, `ldapmodify`, Apache Directory Studio.
- **Řízení přístupu** uvnitř adresáře (ACI/olcAccess): kdo smí číst které atributy (např. `userPassword` jen sám uživatel a správci – jen pro autentizaci).
- **Replikace** (multi-master, master–slave) kvůli dostupnosti, odkazy (*referrals*).
- Bezpečnostní problémy: **LDAP injection** (neescapovaný uživatelský vstup ve filtrech, např. `*)(uid=*))(|(uid=*`), anonymní bind prozrazující seznamy uživatelů, simple bind v otevřené podobě (používat LDAPS/StartTLS), formát ukládání hesel (`{SSHA}` je slabý → lépe `{ARGON2}`/`{CRYPT}`).

### 19.5 Centralizovaná autentizace
- **Jedno centrální úložiště identit** (LDAP/AD, RADIUS, Kerberos KDC, TACACS+) s uživatelskými účty a přihlašovacími údaji; **mnoho aplikací/systémů proti němu ověřuje uživatele** – všude stejné uživatelské jméno a heslo.
- Typický průběh LDAP autentizace v aplikaci: (1) uživatel zadá jméno + heslo **do aplikace**; (2) aplikace se připojí (bind) servisním účtem a **vyhledá** DN uživatele (`(uid=novj00)`); (3) aplikace zkusí **bind jako toto DN s heslem uživatele** → úspěch = autentizován; (4) volitelně načte členství ve skupinách pro autorizaci.
- **Tři varianty autentizace vůči LDAP (cvičení – znát):**
  1. **Bind servisním účtem** (`bindDN`, `bindPWD`) → vyhledat uživatele podle `uid` → **bind jeho DN a zadaným heslem**.
  2. **Anonymní bind** → vyhledat → bind uživatelem (adresář ale musí anonymně prozrazovat DN).
  3. **Přímý bind** s DN sestaveným z username (`uid=<jméno>,ou=People,dc=vse,dc=cz`) – funguje jen, když jsou všichni uživatelé ve stejné OU.
- **Apache mod_authnz_ldap (cvičení):**
```
AuthType Basic
AuthBasicProvider ldap
AuthLDAPURL ldaps://ldap3.vse.cz/ou=People,dc=vse,dc=cz?uid?base
Require valid-user
# nebo: Require ldap-filter (employeeType=staff)
# nebo: Require ldap-group cn=ucitele,ou=teams,dc=vse,dc=cz
```
  URL = protokol, server, base DN, atribut s uživatelským jménem, scope.
- Otázky ze cvičení: *Musí být uživatel v LDAPu i v aplikaci? Které atributy aplikace potřebuje? Mohou být lokální účty vedle LDAPu? Jak ověříte, že se opravdu autentizujete vůči LDAPu? Je bindDN nutné? localhost vs. bisXXX, port, ldaps?*
- Přihlášení do Linuxu přes LDAP: PAM + NSS (`sssd`, `nslcd`); Wi-Fi/VPN přes **RADIUS** (eduroam: hierarchie RADIUS serverů + EAP); síťová zařízení přes TACACS+; doména Windows přes Kerberos/AD.

**Přínosy:**
- **Jeden účet a heslo pro každého uživatele** – méně hesel → méně opakovaného používání / zapisování.
- **Centrální správa** – vytváření, změny a **blokování** účtů na jednom místě (okamžité zrušení přístupu odcházejícím zaměstnancům/studentům); centrální politika hesel (délka, blocklist, zablokování).
- Konzistentní identitní data (jména, e-maily, skupiny) napříč systémy; autorizace podle skupin (RBAC).
- **Centrální audit/logování** autentizace; snazší soulad s předpisy.
- Změna hesla na jednom místě platí všude.

**Nevýhody oproti SSO:**
- **Každá aplikace dostává heslo uživatele v otevřené podobě** (uživatel ho zadává do každé aplikace a ta ho předává LDAPu) → kompromitovaná/škodlivá aplikace nebo log může ukrást údaje platné pro **všechny** systémy; větší plocha pro phishing (uživatelé jsou zvyklí zadávat stejné heslo všude).
- **Uživatel se musí přihlašovat do každé aplikace zvlášť** (stejné heslo, ale opakovaná autentizace) – žádné „přihlas se jednou“.
- **MFA se přidává obtížně** – LDAP bind podporuje jen heslo; každá aplikace by potřebovala vlastní integraci MFA; SSO může MFA vynutit centrálně u IdP.
- Aplikace musí na adresář dosáhnout přímo (síťový přístup k LDAPu, pravidla firewallu, údaje servisního účtu uložené v každé aplikaci) – nevhodné napříč organizacemi / přes internet; SSO funguje přes prohlížeč a federuje napříč organizacemi (SAML/OIDC).
- Změny hesel / zablokování se projeví všude (brute-force na jednu aplikaci může zablokovat účet všude).
- **Společné nevýhody obou**: centrální bod selhání (výpadek adresáře = nikdo se nepřihlásí → replikace), centrální cíl útočníků.
- Poznámka: SSO obvykle centralizovanou autentizaci za IdP *využívá* (IdP ověřuje proti LDAP/AD) – vzájemně se doplňují.

**Tři úrovně podle přednášky 7 (viz též 3.1a):**
- **(a) Účty v každé aplikaci zvlášť** – snadno se programuje a instaluje; ale mnoho jmen a hesel, rušení účtů (na kterém serveru?), obtížně se doplňuje MFA/certifikáty.
- **(b) Centralizovaná autentizace** (LDAP, firmy) – stejná identita a verifikátor, jednodušší správa, zakládání a rušení; ale **důvěra v tvůrce aplikací** (mohou heslo zcizit), **útok na 1 aplikaci kompromituje údaje pro všechny**, obtížně mimo organizaci, **nepoužitelné pro cloud a API** ani pro služby pro jednotlivce (e-shopy).
- **(c) SSO** – aplikace heslo vůbec nevidí; specializovaná přihlašovací stránka → snadno MFA. **LDAP autentizace ≠ SSO.**

### Osnova odpovědi
Definice adresářové služby → X.500 (DAP, vztah k X.509) → LDAP (v3, porty, implementace, AD) → struktura (DIT, záznam, atribut, DN/RDN, příklad LDIF) → schéma (třídy objektů MUST/MAY, strukturální/pomocné, typy atributů, OID) → operace (typy bind, search base/scope/filtr, add/modify/delete/modrdn/compare, StartTLS) → bezpečnost (bind v otevřené podobě, LDAP injection) → centralizovaná autentizace (průběh, PAM/sssd, RADIUS) → přínosy → nevýhody oproti SSO (heslo každé aplikaci, žádné jednotné přihlášení, MFA).

### Pravděpodobné doplňující otázky
- *Jaké jsou tři způsoby, jak aplikace ověří heslo proti LDAPu?* Servisní bind + search + bind; anonymní bind + search + bind; přímý bind z DN.
- *Proč nepoužívat simple bind bez TLS?* Heslo jde v otevřené podobě → LDAPS / StartTLS.
- *Čím je LDAP autentizace horší než SSO?* Heslo vidí každá aplikace; MFA se těžko doplňuje; nepoužitelné pro cloud a API.
- *Co je DN a RDN?* Úplná cesta ke kořeni / komponenta nejvíce vlevo.
- *Jak omezit přístup do adresáře Apache jen pro učitele?* `Require ldap-group cn=ucitele,…`.

---

## 20. Firewally, zero trust network

> *Firewally dle funkcí – bezstavové, stavové, aplikační, firewally nové generace. Firewally dle umístění – rozdělení, výhody a nevýhody. Zero trust network.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **Firewall** – filtr provozu podle pravidel; **drop / reject / TCP RST** – zahodit potichu / odmítnout s ICMP / ukončit resetem.
- **Bezstavový / stavový / aplikační** firewall; **NGFW** (Next-Generation Firewall); **UTM** (Unified Threat Management).
- **ACL** – seznam pravidel na routeru; **connection tracking (conntrack)** – sledování spojení; stavy **NEW, ESTABLISHED, RELATED, INVALID**.
- **DPI** (Deep Packet Inspection), **TLS inspection** (MitM na firewallu), **App-ID**.
- **WAF** (Web Application Firewall), **IPS** (Intrusion Prevention System).
- **DMZ** (demilitarizovaná zóna), **VLAN**, **segmentace / mikrosegmentace**, **perimetr**.
- **netfilter, iptables, nftables, ufw, firewalld** – firewall v Linuxu; hooky **prerouting, input, forward, output, postrouting**.
- **Zero trust**, **ZTNA** (Zero Trust Network Access), **SASE / SSE**, **NIST SP 800-207**, **PDP / PEP / PE / PA**.
- **MDM** (Mobile Device Management), **EDR** (Endpoint Detection and Response), **device posture** (stav zařízení).
- **BeyondCorp** (Google), **Jericho Forum** (de-perimetrizace).

</details>

### 20.1 Firewall
- Zařízení/software, které **řídí síťový provoz mezi zónami s různou mírou důvěry** podle **bezpečnostní politiky (pravidel)** – pakety/spojení povolí, zakáže (drop – potichu / reject – s ICMP/TCP RST) nebo zaloguje.
- Dobrá praxe: **výchozí zákaz** (*default deny*; whitelist – zakázat vše, co není výslovně povoleno), minimální oprávnění, pořadí pravidel (první shoda), logování, pravidelná revize pravidel, filtrování i odchozího provozu (*egress*), nejen příchozího.
- Linux: **netfilter** – iptables/**nftables**, ufw, firewalld; BSD: pf; Windows Defender Firewall; komerční: Palo Alto, Fortinet, Check Point, Cisco.

- **Definice přednášky:** firewall blokuje/povoluje navazovanou komunikaci podle předdefinovaných nebo dynamických pravidel a politik; chrání zařízení za sebou. Techniky blokování: **drop**, **reject** (ICMP), **TCP reset** (RST); dále přesměrování na jiný port, zpomalení provozu. Proxy/aplikační brány se někdy řadí k firewallům, ale mají odlišné síťové chování.

### 20.2 Podle funkcí
**1. Bezstavový paketový filtr** (*stateless packet filter*) – L3/L4
- Každý paket se vyhodnocuje **samostatně** podle polí hlavičky: zdrojová/cílová IP, protokol (TCP/UDP/ICMP), zdrojový/cílový port, TCP příznaky, rozhraní.
- Např. ACL na routeru: `permit tcp any host 10.0.0.5 eq 443`.
- **Příklad z přednášky (Cisco, síť kamer):**
```
ip access-list extended kamery
 permit tcp any any established
 permit ip 146.102.42.32 0.0.0.15 any
 permit udp host 146.102.41.10 eq 123 any
```
  (`established` = pakety s ACK/RST – „odpovědi“; správci kamer; NTP pro kamery.) Bezstavový filtr na levném HW (routery, switche), zvlášť pro příchozí a odchozí směr; filtruje IP, porty, příznaky SYN/ACK/RST, ICMP typ a kód.
- **Problém DNS:** bezstavový filtr musí povolit `permit udp any eq 53 any` → projde i nevyžádaný paket se zdrojovým portem 53 (útočník si port zvolí); nebo omezit na vybrané DNS servery.
- Výhody: velmi rychlý, jednoduchý, levný, implementovatelný v hardwaru. Nevýhody: **žádný kontext** → zpětný provoz je nutné povolit široce (např. veškeré TCP s příznakem ACK z portu 80, nebo vysoké porty) → lze ho oklamat (ACK skeny, podvržené pakety); obtížné u dynamických protokolů (FTP, SIP); žádná kontrola aplikací.

**2. Stavový firewall** (*stateful firewall*) – L3/L4 + sledování spojení
- Udržuje **tabulku stavů (spojení)** – sleduje spojení (TCP handshake SYN → SYN/ACK → ACK, pořadová čísla, UDP pseudo-relace s časovými limity). Pravidla obvykle určují, kdo smí spojení **navázat**; pakety patřící ke spojení ve stavu **ESTABLISHED/RELATED** jsou automaticky povoleny zpět.
- `iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`; `-A INPUT -p tcp --dport 22 --ctstate NEW -j ACCEPT`.
- Výhody: mnohem bezpečnější než bezstavový (nevyžádané příchozí pakety se zahazují), jednodušší pravidla, zvládá související spojení (datové spojení FTP přes pomocníky). Nevýhody: tabulku stavů lze vyčerpat (DoS pomocí SYN flood), stále **nerozumí obsahu aplikací** – povolí jakýkoli provoz na portu 443 (malware tunelující přes HTTPS).
- Dnes standardní základ (domácí routery, firewally v OS, security groups v cloudu).
- **Podle přednášky:** pravidla jen pro jeden směr; omezuje podvržené UDP, skenování, SYN flood (část útoků by odvrátily i aplikace, ale za cenu CPU); záznamy se mažou po TCP FIN nebo po čase (UDP); potřebuje paměť. **Příklad DNS:** klient → 8.8.8.8, sport 42288, dport 53 → *new*, povoleno; odpověď ze 8.8.8.8:53 na 42288 → *established/related* → allow; nevyžádaný paket z 192.0.2.10 se sport 53 → *new* → **drop**.

**3. Aplikační firewall / aplikační brána / proxy firewall** – L7
- Rozumí **aplikačnímu protokolu** (HTTP, SMTP, DNS, FTP); typicky implementován jako **proxy** (ukončí spojení, zkontroluje obsah, otevře nové spojení).
- Může filtrovat podle URL, HTTP metod, hlaviček, typů souborů, příkazů (zakázat FTP `DELETE`), kontrolovat malware, vynucovat správnost protokolu, autentizovat uživatele.
- **WAF – Web Application Firewall** (ModSecurity + OWASP Core Rule Set, Cloudflare WAF, AWS WAF) – chrání webové aplikace proti SQLi, XSS, path traversal…, virtuální záplatování (*virtual patching*).
- **Podle přednášky:** rozumí protokolům FTP, TFTP, IRC, SIP, H.323; u HTTP obvykle jen typy požadavků, délka GET parametrů; **nerozumí šifrované komunikaci**. **FTP aktivní režim:** klient na řídicím kanálu (port 21) pošle `PORT 4243`, server se připojí ze svého portu 20 na port 4243 klienta → firewall musí číst řídicí kanál a dočasně povolit spojení (dnes kvůli šifrování spíše historické).
- Výhody: hloubková kontrola, jemné řízení, logování na úrovni aplikace, skrývá interní hostitele. Nevýhody: pomalejší, více prostředků, potřebuje podporu každého protokolu, **šifrovaný provoz** je nutné dešifrovat (TLS interception), složitější; může rozbít aplikace.

**4. Firewall nové generace – NGFW** (*Next-Generation Firewall*)
- Kombinuje stavový firewall + **hloubkovou inspekci paketů** (*deep packet inspection*) + znalost aplikací v jedné platformě:
  - **Identifikace aplikací** bez ohledu na port/protokol (rozpozná Facebook, BitTorrent, Teams i na portu 443) → pravidla typu „povol Teams, zakaž hry na Facebooku“.
  - **Znalost identity uživatele** (integrace s AD/LDAP – pravidla pro uživatele/skupiny místo IP).
  - Integrované **IPS**, antivirus/anti-malware, **sandboxing** souborů, filtrování URL/kategorií, **TLS inspekce**, zdroje threat intelligence, reputace IP/domén, zabezpečení DNS, VPN.
- **Podle přednášky:** analýza hlaviček TLS (certifikáty) a DNS provozu; reputace IP a DNS jmen; pravidla podle autentizovaných uživatelů; **analýza HTTPS** (MitM na TLS – před servery mají firewally soukromé klíče serverů, před klienty se na klienty instaluje firemní CA); filtrování webu (rodičovská kontrola, malware/phishing URL, AV kontrola souborů); IPS; centralizovaná správa a logování.
- Výrobci: Palo Alto Networks (pojem zavedl kolem roku 2007; *poznámky lektora uvádějí pojem NGFW kolem roku 2012 – zmiňte obojí*), Fortinet FortiGate, Check Point, Cisco Firepower. UTM (Unified Threat Management) = podobné řešení „vše v jednom“ pro menší firmy.
- Výhody: přehled o aplikacích/uživatelích a jejich řízení, konsolidace. Nevýhody: drahé, pokles výkonu při zapnutí všech funkcí + TLS inspekce, složitost, jediný bod selhání, otázky soukromí.

- **Hraniční NGFW na VŠE (přednáška – praktický příklad):** *příchozí* – detekce anomálií/DoS (2–5 tis. případů denně), analýza TLS handshake, blokování skenování portů, blokování Toru, IPS (200–500 zdrojových IP denně, 20–40 typů útoků); *odchozí* – analýza TLS handshake, blokování závadných stránek (stahovaný seznam), P2P, těžby kryptoměn, IPS (2–10 podezřelých IP denně – botnety; eduroam, koleje). Pravidla: VŠE blocklist ~29 tis. IP → DENY; kategorie malicious/phishing/botnet/scanner (Shodan, Censys) → porty 1024–65535 a SMB, TELNET, FTP, IMAP, POP3 DENY; na stanice a management DENY; nepoužité subnety vše kromě 80/443/ping DENY; InSIS s ochranou proti DoS. Architektura: internet – hraniční FW – interní FW – ~30 segmentů; logy → nerd.cesnet.cz, AbuseIPDB.

### 20.3 Podle umístění
**Rozdělení podle přednášky:** na **hranici sítě**, **mezi subnety** (interní firewall – segmentace), **v OS** (hostitelský), **v aplikaci** (např. Apache povolí přístup jen ze školních IP; kam zařadit WAF? – před aplikací jako reverse proxy, nebo v ní).

**Síťový (perimetrový) firewall** – na hranici mezi internetem a interní sítí (nebo mezi interními segmenty).
- Topologie: **jeden firewall** (internet | FW | LAN); **DMZ (demilitarizovaná zóna)** – samostatný segment pro veřejně dostupné servery (web, pošta, DNS) – firewall se třemi rozhraními nebo **dva firewally (screened subnet)** od různých výrobců (ochrana do hloubky); interní segmentační firewally mezi VLAN (uživatelé, servery, OT, hosté); **mikrosegmentace** v datových centrech/cloudu (pro jednotlivé workloady).
- Výhody: centrální správa a politika, chrání mnoho hostitelů včetně těch, které nemohou provozovat vlastní firewall (tiskárny, IoT), dedikovaný hardware/výkon, jediné místo logování. Nevýhody: **žádná ochrana proti interním hrozbám** (provoz uvnitř segmentu, laterální pohyb, jakmile je útočník uvnitř), perimetr se rozpouští (notebooky mimo síť, cloud, VPN, BYOD), jediný bod selhání / úzké hrdlo, nevidí kontext hostitele (který proces).

**Hostitelský (osobní) firewall** – běží na každém koncovém zařízení/serveru (Windows Defender Firewall, iptables/nftables/ufw na vašem serveru bisXXX, firewall v macOS).
- Výhody: chrání hostitele **kdekoli** (Wi-Fi v kavárně), i před ostatními hostiteli ve stejné LAN; **zná aplikaci/proces** (naslouchat smí jen `sshd`); jemná politika pro každého hostitele; součást ochrany do hloubky a zero trust. Nevýhody: decentralizovaná správa (potřebuje nástroje pro centrální politiku – GPO, Ansible), může ho vypnout malware/uživatel s administrátorskými právy, spotřebovává prostředky hostitele, nekonzistentní konfigurace.

**Cloudové firewally / Firewall-as-a-Service** – security groups v cloudu (AWS SG, Azure NSG), FWaaS jako součást **SASE/SSE** (Zscaler, Cloudflare); **síťové politiky kontejnerů/Kubernetes**.

Rozlišujte i podle formy: **hardwarová appliance vs. software vs. virtuální**.

**Segmentace (přednáška):** firewall/router odděluje VLAN. Cíle: omezit útoky na linkové vrstvě, kompromitace jednoho prvku ≠ kompromitace celé sítě, jednodušší pravidla. Techniky: uživatelé podle oprávnění (zaměstnanci, učebny, eduroam, koleje), servery podle služeb (studijní, knihovní), **IoT zvlášť** (IP telefony, kamery, ústředny, switche, sondy, kotelny), pravidla podle oprávnění (Wi-Fi, VPN, proxy a firewally s autentizací). **VŠE: ~120 subnetů, ~30–40 segmentů** (segmentů je méně – např. 6 kancelářských subnetů má stejná pravidla).

**Problém perimetru (přednáška):** Je M365 tenant součástí sítě? Studenti jiných škol na eduroamu? Zařízení studentů na kolejích? Učitelé s administrátorskými právy? Mají mít všichni přístup ke kamerám a IP telefonům? Pravidla VŠE jsou téměř stejná od pol. 90. let: na stanice nelze otevírat spojení zvenku; na servery jen povolené služby; SMTP ven jen z poštovních serverů; blokování MS Network a P2P; stavový firewall; nově blokování phishing/malware webů.

**Firewall v Linuxu (přednáška):** historie 2.0 IP masquerading → 2.2 ipchains → 2.4/2.6 iptables (+ ebtables, arptables) → **nftables** (sloučení, přehlednější syntaxe; Docker ho zatím nepodporuje); nadstavby firewalld, ufw; distribuce IPFire, OPNsense, OpenWrt. Netfilter hooky: **prerouting/postrouting** (NAT, Docker), **forward** (router), **input** (k lokálním procesům), **output**. Příklad `/etc/nftables.conf` (Debian, chain input):
```
iif lo accept
ct state established,related accept
ct state invalid drop
tcp dport 22 jump SSH_LIMIT
tcp dport {80, 443} accept
ip saddr 146.102.0.0/16 tcp dport {8080} accept
limit rate 10/minute log prefix "ipv4_denied "
reject with icmp type admin-prohibited
```

### 20.4 Zero Trust Network / Zero Trust Architecture
- Tradiční **perimetrový model („hrad s příkopem“)**: uvnitř firemní sítě = důvěryhodné, venku = nedůvěryhodné. Problémy: jakmile útočník prolomí perimetr (phishing, přihlašovací údaje k VPN), pohybuje se **laterálně** bez omezení; práce na dálku, cloud, mobilní zařízení, partneři a BYOD perimetr rozpustily; interní hrozby.
- **Zero trust** (John Kindervag, Forrester 2010; Google **BeyondCorp** 2014; **NIST SP 800-207** 2020): **„Nikdy nedůvěřuj, vždy ověřuj.“** Žádná implicitní důvěra založená na umístění v síti; každý požadavek na přístup je autentizován, autorizován a šifrován bez ohledu na to, odkud přichází.
- **Principy (NIST SP 800-207):**
  1. Všechny datové zdroje a výpočetní služby jsou **zdroje** (*resources*).
  2. **Veškerá komunikace je zabezpečena bez ohledu na umístění v síti** (šifruje se i interní provoz – mTLS).
  3. Přístup se uděluje **pro každou relaci zvlášť** s **minimálním oprávněním**.
  4. O přístupu rozhoduje **dynamická politika** – identita uživatele, **stav zařízení** (*device posture*; spravované, aktualizované, běží EDR, šifrovaný disk), aplikace, místo, čas, signály chování/rizika.
  5. Organizace průběžně **sleduje a měří integritu a bezpečnostní stav** všech aktiv.
  6. **Autentizace a autorizace jsou dynamické a před přístupem striktně vynucované** (silné MFA, průběžné přehodnocování).
  7. Sbírat co nejvíce informací o aktivech, síti a komunikaci → zlepšovat bezpečnostní stav.
  - Navíc: **předpokládej narušení** (*assume breach*), **mikrosegmentace**, explicitní ověřování.
- **Architektura**: **Policy Engine (PE)** + **Policy Administrator (PA)** = **Policy Decision Point (PDP)**; **Policy Enforcement Point (PEP)** – brána/proxy před každým zdrojem; vstupy: poskytovatel identity (SSO + MFA), správa zařízení (MDM/EDR), threat intelligence, logy ze SIEM, klasifikace dat.
- Technologie: **ZTNA (Zero Trust Network Access)** nahrazující VPN – proxy znalá identity uděluje přístup ke konkrétním aplikacím, ne k celé síti (Cloudflare Access, Zscaler Private Access, Google IAP); SSO + MFA odolné proti phishingu; shoda zařízení s politikou (Intune) + podmíněný přístup (Entra ID); mikrosegmentace; service mesh s mTLS (Istio); průběžný monitoring (SIEM/UEBA); politiky ABAC; mesh VPN (ACL v Tailscale).
- Výhody: omezuje laterální pohyb a rozsah škod, podporuje práci na dálku / v cloudu, detailní přehled, lepší proti ukradeným přihlašovacím údajům (kontroly zařízení + kontextu). Nevýhody: složitá a drahá migrace (cesta, ne produkt), starší aplikace, závislost na dostupnosti IdP (centrální PDP = kritický), komplikace pro uživatele, vyžaduje dobrou evidenci aktiv a identit.
- Český kontext: opatření NÚKIB/NIS2 (segmentace, MFA, řízení přístupu) jsou v souladu s myšlenkami zero trust.
- **Podle přednášky:** „módní pojem, mnoho protichůdných výkladů“; začátky **~2004 (Jericho Forum – de-perimetrizace)**, pojem **2010** (Forrester), medializace **od 2016**. Problém: nelze definovat vnitřní důvěryhodnou síť. Mindset: neexistuje bezpečná síť; vše je dostupné z internetu / v cloudu; více zdrojů důvěry (autentizace, místo, registrované zařízení); předpokládat narušení; základem jsou standardy; chybí bezpečnostní odborníci.
- **Pilíře Microsoftu:** identity (SSO, MFA), zařízení (MDM, Intune), data (klasifikace, šifrování), aplikace (testování, monitorování), infrastruktura, síť (mikrosegmentace, detekce anomálií). **Fortinet:** firewall a mikrosegmentace, monitoring, řízení přístupu + MFA + ověření zařízení, filtrování obsahu, IPS.
- **Otázky NIST 800-207:** Má uživatel autorizaci? Je zařízení v souladu s politikou? Pokud ne, jak ho dát do karantény během nápravy? **Vstupy PDP:** žádost o přístup, databáze subjektů (role, minulé chování), databáze aktiv (zařízení), politika zdroje (minimální požadavky), threat intelligence (IP láme SSH hesla, posílá SPAM, je to public VPN, signatury).

### Osnova odpovědi
Definice firewallu, výchozí zákaz → bezstavový (pole hlavičky, výhody/nevýhody) → stavový (tabulka spojení, ESTABLISHED, příklad pravidla) → aplikační/proxy a WAF → NGFW (app-ID, user-ID, IPS, TLS inspekce) → umístění: perimetr/DMZ/interní segmentace vs. hostitelský (výhody/nevýhody každého) + cloud → zero trust: problém perimetru, nikdy nedůvěřuj – vždy ověřuj, principy NIST 800-207, PDP/PEP, ZTNA vs. VPN, stav zařízení, výhody/nevýhody.

### Pravděpodobné doplňující otázky
- *Proč bezstavový filtr neochrání DNS klienta?* Musí povolit vše se zdrojovým portem 53.
- *Jak stavový firewall pozná odpověď?* Tabulka spojení – stav ESTABLISHED/RELATED.
- *Proč musí aplikační firewall rozumět FTP?* Datové spojení se dojednává příkazem PORT v řídicím kanálu.
- *Jak NGFW kontroluje HTTPS?* MitM – firemní CA na klientech / klíče serverů na FW.
- *Proč segmentovat síť a kolik segmentů má VŠE?* Omezení šíření útoku; ~120 subnetů, ~30–40 segmentů.
- *Je zero trust produkt?* Ne – přístup/architektura; předpokládá narušení, ověřuje každý požadavek.

---

## 21. TLS

> *TLS – historie, použití, handshake protokol, autentizace serveru, autentizace klienta. Rozšíření SNI, STARTTLS. Testování nastavení TLS.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **SSL / TLS** – Secure Sockets Layer / Transport Layer Security; **DTLS** – TLS nad UDP; **QUIC** – transport HTTP/3 s vestavěným TLS 1.3.
- **Handshake / Record / Alert protocol** – podprotokoly TLS; **cipher suite** – šifrovací sada.
- **ClientHello / ServerHello / EncryptedExtensions / Certificate / CertificateVerify / Finished** – zprávy handshaku.
- **key_share** – efemérní veřejný klíč (EC)DHE; **(pre)master secret**, **HKDF / PRF** – odvození klíčů.
- **RTT** (Round-Trip Time), **0-RTT / 1-RTT**; **PSK** (Pre-Shared Key), **session ticket** – obnovení relace.
- **PFS / FS** – (Perfect) Forward Secrecy, dopředná bezpečnost.
- **SNI** (Server Name Indication), **ECH** (Encrypted Client Hello), **ALPN** – vyjednání aplikačního protokolu (h2, http/1.1).
- **STARTTLS** – povýšení nešifrovaného spojení na TLS; **MTA-STS**, **DANE / TLSA**.
- **mTLS** – vzájemná (klientská) autentizace certifikáty.
- **OCSP stapling**, **HSTS**; **BEAST, POODLE, Heartbleed, ROBOT, DROWN, Logjam, FREAK** – známé útoky.
- **ssllabs, testssl.sh, openssl s_client** – nástroje pro testování.

</details>

### 21.1 Historie
| Verze | Rok | Stav |
|---|---|---|
| SSL 1.0 | Netscape, nikdy nevydáno | – |
| SSL 2.0 | 1995 (přednáška: **1994** – vznik v Netscape, veřejně 1995) | Prolomené (DROWN) – zakázané (RFC 6176) |
| SSL 3.0 | 1996 (přednáška: **1995** – návrh, RFC 6101 popisuje verzi z 1996) | Prolomené – **POODLE** (2014) – zakázané (RFC 7568) |
| TLS 1.0 | 1999 (RFC 2246) | IETF přejmenovala SSL; BEAST (CBC IV); **zastaralé od 2021 (RFC 8996)** |
| TLS 1.1 | 2006 | Explicitní IV; **zastaralé od 2021** |
| **TLS 1.2** | 2008 (RFC 5246) | AEAD (GCM), SHA-256, flexibilní – stále hojně používané, bezpečné **při správné konfiguraci** (ECDHE + AEAD) |
| **TLS 1.3** | **2018 (RFC 8446)** | Zásadní přepracování: handshake na 1-RTT, možnost 0-RTT, pouze (EC)DHE → **dopředná bezpečnost povinná**, jen AEAD šifry, odstraněn RSA přenos klíče, CBC, RC4, SHA-1, komprese, renegociace, statický DH; většina handshaku **šifrovaná** (certifikát je skrytý); formálně ověřené |

Útoky, které je dobré znát (jménem): BEAST, CRIME/BREACH (komprese), Lucky13, POODLE, **Heartbleed** (2014 – chyba v OpenSSL vyzrazující paměť včetně soukromých klíčů – chyba implementace, ne protokolu), FREAK/Logjam (downgrade na exportní šifry), DROWN, ROBOT (RSA padding), Sweet32 (64bitové bloky).

- Podle slidu dále: 1999 TLS 1.0, 2006 1.1, 2008 1.2, 2018 1.3, **2021 QUIC (HTTP/3)**. Souhrn útoků na SSL 2/3 a TLS: **RFC 7457**. Statistiky nasazení – Cloudflare Radar; **na VŠE žádný server nepodporuje QUIC, www a InSIS ani HTTP/2** (stav podle přednášky).

### 21.2 Použití
- **Zabezpečený kanál** nad TCP (DTLS nad UDP, QUIC uvnitř používá TLS 1.3 pro HTTP/3), který poskytuje **důvěrnost** (symetrické šifrování), **integritu** (AEAD/MAC), **autentizaci serveru** (certifikáty), volitelně **autentizaci klienta**.
- **HTTPS** (port 443), e-mail: SMTPS (465), odesílání přes SMTP se STARTTLS (587), SMTP mezi servery (25 + STARTTLS), IMAPS (993), POP3S (995); LDAPS (636), FTPS, **VPN** (OpenVPN, SSL VPN), DNS over TLS (853) / DNS over HTTPS, MQTT, připojení k databázím, XMPP, RDP, SIP/TLS.
- **Podle přednášky:** bezpečný „tunel“ – HTTP→HTTPS, IMAP→IMAPS, LDAP→LDAPS; nad TCP, nad UDP DTLS a QUIC; autentizace serveru a volitelně klienta; certifikáty (PKI), sdílené tajemství (PSK) se téměř nepoužívá. Další užití: IMAP, SMTP, **eduroam** (EAP-TLS/PEAP – autentizace ve firemní Wi-Fi), databáze (MySQL, PostgreSQL), RDP, VPN (Cisco, OpenVPN – často nad UDP).
- **Klient** zná verze, algoritmy a cíl (jméno/IP + port) a vytvoří session – v Go stačí `tls.Dial("tcp", "google.com:443", &tls.Config{})`: snadné, ale **používejte aktuální knihovny!** **Server:** zapnout TLS, soukromý klíč + řetězec (certifikát + mezilehlé), konfigurace např. z configurator.tlsref.org / Mozilla generátoru:
```
<VirtualHost _default_:8443>
  SSLEngine on
  SSLProtocol all -SSLv3 -TLSv1 -TLSv1.1
  SSLCertificateFile    /etc/ssl/certs/server.pem
  SSLCertificateKeyFile /etc/ssl/private/server.key
  SSLCertificateChainFile /etc/ssl/certs/chain.pem
</VirtualHost>
```
  Pravidelně aktualizovat software a testovat (platnost certifikátu, parametry).
- Vrstva: mezi transportní (TCP) a aplikační – podprotokoly: **Handshake protocol**, **Record protocol** (fragmentuje, šifruje a autentizuje aplikační data), Alert protocol, (ChangeCipherSpec v ≤ 1.2).

### 21.3 Handshake protokol
**Cíle handshaku (přednáška):** domluvit parametry; autentizovat server (+ klienta); dohodnout master secret; detekovat změny třetí stranou; umožnit obnovu spojení.

**Diagram z přednášky (TLS 1.3 nad TCP):**
```
Klient                                        Server
  |--- TCP SYN ------------------------------->|
  |<-- SYN-ACK --------------------------------|
  |--- ACK ----------------------------------->|
  |--- ClientHello (šifry, skupiny, podpisy, --->|
  |               key share, random)            |
  |<-- ServerHello (šifra, key share) ----------|
  |<-- {Certifikát, podpis, Finished} ----------|
  |--- {Finished} + HTTP GET ------------------>|
  |<-- HTTP odpověď, Session Ticket ------------|
```
- **Domlouvání klíčů:** ClientHello nabízí x25519, x448, ECDH P-256/384/521, FFDH 2048+; klient **spekulativně** jednu skupinu vybere a rovnou pošle key share; server potvrdí a pošle svůj (podepsaný) key share. Premaster K + hash zpráv → master key → šifrovací klíče klient/server, IV klient/server (MAC klíč u starších sad). Parametry DH (g, p) jsou definované v RFC – Alice je negeneruje.
- **Autentizace serveru:** server podepíše soukromým klíčem údaje z ClientHello (key share + random) a ServerHello (key share), pošle certifikát + podpis; klient ověří certifikát i podpis.
- **Obnova:** Session Ticket (Session-ID, resumption PSK, lifetime např. 300 s); příště ClientHello + ticket → ServerHello, Finished.

**Úplný handshake TLS 1.3 (1-RTT):**
1. **ClientHello** → podporované verze, **šifrovací sady** (*cipher suites*, např. TLS_AES_128_GCM_SHA256), náhodná hodnota klienta, **key_share** (efemérní veřejný klíč/klíče ECDHE klienta, např. X25519 / X25519MLKEM768), signature_algorithms, **SNI** (jméno serveru), **ALPN** (h2, http/1.1), PSK pro obnovení relace.
2. **ServerHello** ← zvolená verze a šifrovací sada, náhodná hodnota serveru, **key_share** serveru → obě strany spočítají **sdílené tajemství (EC)DHE** → odvodí klíče pro handshake pomocí **HKDF** (key schedule).
   *Vše po ServerHello je šifrované:*
3. **EncryptedExtensions** (ALPN atd.)
4. (**CertificateRequest** – jen pokud je vyžadována autentizace klienta)
5. **Certificate** – řetězec certifikátů serveru.
6. **CertificateVerify** – **podpis hashe celého přepisu handshaku** **soukromým klíčem** serveru → prokazuje držení soukromého klíče odpovídajícího certifikátu a svazuje výměnu DH (brání MITM).
7. **Finished** – HMAC nad přepisem s klíčem odvozeným z tajemství handshaku → integrita celého handshaku (chrání proti downgradu/manipulaci).
8. Klient ověří řetězec certifikátů (otázka 13), podpis CertificateVerify, Finished; (pošle svůj Certificate + CertificateVerify, pokud byly vyžádány), pošle **Finished**.
9. **Aplikační data** šifrovaná klíči pro provoz odvozenými z master secret.
- **Obnovení relace** (*session resumption*): PSK / session tickets (NewSessionTicket) → zkrácený handshake; **0-RTT early data** – klient posílá data už v prvním letu (rychlejší, ale **lze je přehrát** → jen pro idempotentní požadavky).
- Ochrana proti downgradu: speciální bajty v náhodné hodnotě ServerHello, pokud server podporuje 1.3, ale vyjednává nižší verzi.

**Handshake TLS 1.2 (2-RTT)** pro srovnání: ClientHello → ServerHello, Certificate, ServerKeyExchange (podepsané parametry ECDHE), ServerHelloDone → ClientKeyExchange (veřejná hodnota ECDHE klienta, nebo RSA zašifrované premaster secret u RSA výměny – bez PFS), ChangeCipherSpec, Finished → ChangeCipherSpec, Finished. Certifikát se posílá v otevřené podobě. Názvy šifrovacích sad obsahují výměnu klíčů i autentizaci: `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` (= výměna klíčů ECDHE, autentizace RSA, šifra AES-128-GCM, hash pro PRF SHA-256).

### 21.4 Autentizace serveru
- Server předloží **certifikát X.509** (řetězec) pro svou doménu, vydaný CA, které klient důvěřuje.
- Klient ověří: řetězec k důvěryhodnému kořeni, podpisy, data platnosti, revokaci (OCSP stapling/CRL), **shodu hostname se SAN**, key usage/EKU (serverAuth), SCT z CT (otázka 13).
- Server prokazuje držení soukromého klíče: TLS 1.3 – podpis **CertificateVerify** nad přepisem; TLS 1.2 ECDHE – podpis v ServerKeyExchange; TLS 1.2 s RSA výměnou – implicitně (premaster secret dokáže dešifrovat jen držitel soukromého klíče).
- Bez ověření (např. proklikání varování, `curl -k`) → MITM je možný. HSTS proklikání znemožní.
- Alternativy: DANE (záznamy TLSA v DNSSEC), certificate pinning v aplikacích, raw public keys, PSK.

### 21.5 Autentizace klienta
- Volitelná; server pošle **CertificateRequest** (se seznamem přijatelných CA); klient odpoví svým **Certificate** a **CertificateVerify** (podpis nad přepisem svým soukromým klíčem – prokazuje držení); server ověří klientský certifikát proti důvěryhodné CA (CA) a namapuje identitu (DN subjektu, e-mail v SAN) na účet. = **mutual TLS (mTLS)**.
- Použití: firemní/státní portály s čipovými kartami nebo certifikáty (předmět: přihlášení osobním certifikátem na https://4bis.vse.cz:8443/), autentizace API / mezi službami (service mesh, zero trust), IoT zařízení, bankovnictví.
- Výhody: silná, odolná proti phishingu, bez hesla. Nevýhody: distribuce certifikátů a správa PKI, špatné uživatelské rozhraní prohlížečů (dialog pro výběr certifikátu), soukromí v TLS 1.2 (klientský certifikát se posílá v otevřené podobě – v 1.3 opraveno), revokace.
- Pro uživatele je běžnější: autentizace serveru v TLS + autentizace na aplikační úrovni (heslo/MFA/passkeys) uvnitř šifrovaného kanálu.

### 21.6 SNI – Server Name Indication
- Rozšíření TLS (RFC 6066) – klient pošle **hostname, který chce, už v ClientHello**.
- Problém, který řeší: **virtuální hosting** – mnoho HTTPS webů na jedné IP adrese; server musí vybrat správný certifikát **dříve**, než je k dispozici HTTP hlavička Host (ta přichází šifrovaná až po handshaku). Bez SNI → jeden certifikát na IP adresu (nedostatek IPv4).
- Problém se soukromím: SNI se posílá v **otevřené podobě** → pozorovatelé v síti (ISP, firewally, cenzoři) vidí, který web navštěvujete (používá se k filtrování/cenzuře, kategoriím v NGFW). Řešení: **ECH – Encrypted Client Hello** (dříve ESNI) – šifruje vnitřní ClientHello veřejným klíčem zveřejněným v DNS (záznamy HTTPS); nasazeno u Cloudflare, ve Firefoxu, Chrome; RFC vydáno 2025.

### 21.7 STARTTLS
- Mechanismus pro **povýšení existujícího nešifrovaného spojení** na TLS na **stejném portu** pomocí příkazu protokolu: SMTP (`EHLO` → server nabídne `250-STARTTLS` → klient pošle `STARTTLS` → TLS handshake → restart SMTP), IMAP (`STARTTLS`), POP3 (`STLS`), LDAP (rozšířená operace StartTLS), XMPP, FTP (`AUTH TLS`).
- vs. **implicitní TLS** – vyhrazený port, kde TLS začíná okamžitě (HTTPS 443, SMTPS 465, IMAPS 993, LDAPS 636). RFC 8314 doporučuje pro odesílání a přístup k poště implicitní TLS.
- Slabina: **STARTTLS stripping** – aktivní MITM odstraní schopnost `STARTTLS` z nešifrované odpovědi serveru (nebo příkaz zablokuje) → klient pokračuje bez šifrování (**oportunistické šifrování** bez vynucení); také zranitelnosti typu command injection (nešifrované příkazy v bufferu vložené před TLS). SMTP mezi servery certifikáty obvykle neověřuje.
- Řešení: vyžadovat TLS v konfiguraci klienta, **MTA-STS** (RFC 8461 – politika přes HTTPS, že doména vyžaduje TLS s platným certifikátem), **DANE pro SMTP** (záznamy TLSA s DNSSEC), reportování TLS-RPT.

### 21.8 Testování nastavení TLS
- **Qualys SSL Labs Server Test** (ssllabs.com/ssltest) – hodnocení A+…F: verze protokolů, šifrovací sady, síla výměny klíčů, řetězec certifikátů, známé zranitelnosti, HSTS, OCSP stapling, simulace klientů.
- **testssl.sh** (CLI, i pro lokální/interní servery), **sslyze**, **nmap** `--script ssl-enum-ciphers -p 443 host`, **openssl s_client** (`openssl s_client -connect host:443 -servername host -tls1_2 -showcerts`, `openssl s_client -starttls smtp -connect mail:25`), Hardenize/internet.nl (kontroluje i DNSSEC, MTA-STS, DANE), Mozilla Observatory (hlavičky), crt.sh (logy CT), záložka Security ve vývojářských nástrojích prohlížeče.
- Doporučení pro konfiguraci: **Mozilla SSL Configuration Generator** (profily: Modern – jen TLS 1.3; Intermediate – TLS 1.2 + 1.3 s ECDHE + AEAD; Old), BSI TR-02102-2, NIST SP 800-52r2, doporučení NÚKIB.
- **Nástroje podle cvičení 6:** ssllabs (cíl **A / A+**), cryptcheck, internet.nl, webbkoll, immuniweb, hardenize, `testssl --starttls smtp vse.vse.cz:25`; prohlížeč: SSL Labs client test, badssl.com. `curl --head --verbose --insecure`.
- **openssl s_client – přepínače:** `-connect host:port`, `-servername` (SNI – při zadání IP nutné), `-starttls smtp|imap|pop3|ftp`, `-showcerts` (celý řetězec), `-cipher`, `-tls1_2` / `-tls1_3`, `-status` (OCSP stapling), `-msg` (zprávy handshaku). Výpis certifikátu: `openssl s_client -connect www.vse.cz:443 < /dev/null | openssl x509 -text`.
- **Úkoly ze cvičení (typické doplňující otázky):** Podporuje server TLS 1.0 / 1.2 / 1.3? Vrací mezilehlé certifikáty? Je certifikát kořenový/self-signed? Má OCSP stapling? Forward secrecy (ECDHE)? HSTS? Expect-CT (zastaralé)? HTTP/2? – pro 146.102.18.5:443, bis.vse.cz:443, :993 (IMAPS), vse.vse.cz:25 (STARTTLS).
- Co kontrolovat: povolené jen TLS 1.2/1.3; žádné SSLv2/3, TLS 1.0/1.1; silné šifrovací sady (ECDHE, AES-GCM/ChaCha20), žádné RC4, 3DES, jen-CBC, exportní, NULL, anonymní; dopředná bezpečnost; platný certifikát, úplný řetězec, RSA ≥ 2048 / ECDSA P-256, podpis SHA-256, správné SAN; OCSP stapling; HSTS; bezpečná renegociace; žádná komprese; automatická obnova certifikátu (certbot).

### Osnova odpovědi
Tabulka historie (SSL → TLS 1.3, ukončení podpory, hlavní útoky) → použití a porty, podprotokoly → handshake TLS 1.3 krok za krokem (nakreslit!), key_share/ECDHE → PFS, CertificateVerify, Finished; 0-RTT; srovnání s TLS 1.2 + název šifrovací sady → autentizace serveru (co klient kontroluje) → autentizace klienta (mTLS, použití, výhody/nevýhody) → SNI (proč, otevřená podoba, ECH) → STARTTLS (vs. implicitní TLS, stripping, MTA-STS/DANE) → nástroje pro testování a jak vypadá dobrá konfigurace.

### Pravděpodobné doplňující otázky
- *Co přesně se podepisuje v CertificateVerify a proč?* Hash přepisu → svazuje výměnu klíčů s certifikátem, brání MITM.
- *Proč byla v TLS 1.3 odstraněna RSA výměna klíčů?* Žádná dopředná bezpečnost, útoky Bleichenbacherova typu.
- *Jak může firewall blokovat weby pod HTTPS?* SNI (dokud není ECH) / DNS / IP.
- *Rozdíl mezi STARTTLS a SMTPS?* Povýšení na stejném portu (587/25) vs. TLS hned od začátku (465); STARTTLS lze „ostripovat“.
- *Proč klient posílá key share už v ClientHello?* Spekulativně – ušetří jeden RTT (1-RTT handshake).
- *Jak otestujete STARTTLS na poštovním serveru?* `openssl s_client -starttls smtp -connect vse.vse.cz:25` nebo `testssl --starttls smtp`.
- *Kdy byla SSL 2.0 / 3.0?* Podle přednášky 1994 / 1995 (veřejně 1995 / 1996).

---

## 22. SSH

> *SSH – historie, použití, struktura protokolu. Autentizace serveru (model důvěry). Autentizace uživatele pomocí hesla a klíče, porovnání, výhody a nevýhody.*

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **SSH** (Secure Shell), **SSH-1 / SSH-2**, **OpenSSH, PuTTY, Dropbear**.
- **Transport / User Authentication / Connection protocol** – tři vrstvy SSH-2.
- **Host key** – klíč serveru; **fingerprint** (otisk); **known_hosts**; **TOFU** (Trust On First Use); **SSHFP** – otisk v DNS.
- **KEX** (Key Exchange), **exchange hash H** – identifikátor relace.
- **authorized_keys** – povolené veřejné klíče uživatele; **passphrase** – heslo k soukromému klíči.
- **ssh-agent / Pageant** – agent držící odemčené klíče; **agent forwarding**; **puttygen** – generátor klíčů PuTTY (.ppk).
- **Port forwarding**: `-L` lokální, `-R` vzdálený, `-D` dynamický (SOCKS); **ProxyJump / jump host / bastion**.
- **SCP / SFTP** – přenos souborů přes SSH.
- **keyboard-interactive** (OTP/PAM), **GSSAPI** (Kerberos), **SSH certifikáty** (SSH CA).
- **`-sk` klíče** – klíče na bezpečnostním klíči FIDO (ed25519-sk).

</details>

*(Literatura předmětu: https://4bis.vse.cz/texty/20_ssh.html a 26_ssh_server.html – přečtěte si je; zkoušející ocení odkazy na cvičení, kde jste na bisXXX.vse.cz nastavovali přihlášení klíčem a vypínali přihlašování heslem.)*

### 22.1 Historie
- **1995 – SSH-1** od **Tatu Ylönena** (Helsinská technická univerzita) po útoku, při kterém byla v univerzitní síti odposlouchávána hesla; náhrada za nebezpečné **telnet, rlogin, rsh, rcp, FTP** (všechny posílaly hesla v otevřené podobě; rsh důvěřoval IP adresám / jménům hostitelů). Založil SSH Communications Security.
- SSH-1 mělo chyby v návrhu (integrita přes CRC-32 → útoky vkládáním) → **SSH-2 (2006, RFC 4250–4254)** – přepracované, nekompatibilní, standard IETF. SSH-1 je zastaralé/odstraněné.
- **OpenSSH (1999, projekt OpenBSD)** – svobodná implementace, dnes dominantní; ve Windows 10/11 je od roku 2018 vestavěný klient/server. Další: PuTTY (klient pro Windows – používá klíče .ppk), Dropbear (vestavěná zařízení), libssh, Bitvise.
- Moderní vývoj: klíče Ed25519 (2014), hardwarově chráněné klíče FIDO/U2F (`ed25519-sk`, 2020), ukončení podpory `ssh-rsa` s podpisy SHA-1 (OpenSSH 8.8, 2021 – rsa-sha2-256/512 je stále v pořádku), postkvantová hybridní výměna klíčů (`sntrup761x25519-sha512` výchozí od 9.0, **`mlkem768x25519-sha256` výchozí od OpenSSH 10.0, 2025**), **odstranění DSA** (10.0), útok Terrapin (2023, zkrácení prefixu, opraveno režimem „strict kex“).

- **Podle cvičení 2:** SSH1 1995, SSH2 2006 (RFC 4253); SSH1 je „zranitelné by design“.

### 22.2 Použití
- **Vzdálený shell / spouštění příkazů** (`ssh user@bis123.vse.cz`, `ssh host 'uptime'`) – správa serverů.
- **Přenos souborů**: **SCP**, **SFTP** (SSH File Transfer Protocol – subsystém), rsync přes SSH, sshfs.
- **Přesměrování portů / tunelování**: lokální `-L 8080:internal:80` (přístup k internímu serveru přes SSH server), vzdálené `-R` (zpřístupnění lokální služby na straně serveru), dynamické `-D 1080` (SOCKS proxy), `-J` **jump host / bastion** (ProxyJump), přesměrování X11 (`-X`), přesměrování agenta (`-A` – riskantní na nedůvěryhodných serverech).
- **Git** přes SSH (GitHub/GitLab), automatizace (Ansible), zálohy, **podepisování** git commitů a souborů SSH klíči (`ssh-keygen -Y sign`), tunely podobné VPN (`-w`).

**Tunely ze cvičení (umějte vysvětlit):**
- `ssh -L 7000:localhost:11371 user@4bis.vse.cz` – lokální port 7000 vede na keyserver běžící na 4bis (port 11371 je zvenku nedostupný).
- `ssh -L 7001:fisadm.vse.cz:80 user@4bis.vse.cz` – `server-status` na fisadm je povolen jen z 4bis → přístup **skrz firewall** (cíl vidí spojení z IP 4bis).
- `ssh -R 8000:telehack.com:23 user@bisXXX.vse.cz` – na serveru bez přístupu do internetu se na portu 8000 otevře služba z druhé strany (export služby).
- **Jump host / bastion** (`ssh -J 4bis.vse.cz bisXXX.vse.cz`, `ProxyJump` v `~/.ssh/config`) – v logu bisXXX je vidět IP 4bis; klíč zůstává u vás. Oproti tomu **agent forwarding** (`ssh -A`) zpřístupní vašeho agenta na mezilehlém serveru (root tam může agenta použít) → bezpečnější je ProxyJump.

### 22.3 Struktura protokolu (SSH-2 – tři vrstvy nad TCP portem 22)
1. **Transport Layer Protocol (RFC 4253)** – běží nad TCP:
   - **Výměna verzí** (`SSH-2.0-OpenSSH_9.6`).
   - **Vyjednání algoritmů** (KEXINIT) – výměna klíčů (curve25519-sha256, mlkem768x25519…), algoritmy klíče hostitele (ssh-ed25519, ecdsa-sha2-nistp256, rsa-sha2-512), šifry (chacha20-poly1305@openssh.com, aes256-gcm, aes128-ctr), MAC (hmac-sha2-256-etm), komprese.
   - **Výměna klíčů** – efemérní **Diffie–Hellman / ECDH** → sdílené tajemství K a **exchange hash H** (hash všech vyměněných hodnot) → **H = identifikátor relace**. Server **podepíše H svým soukromým klíčem hostitele** → **autentizace serveru** (+ dopředná bezpečnost).
   - Odvození klíčů pro šifrování a integritu; poté je veškerý provoz šifrovaný a autentizovaný (binary packet protocol: délka, padding, payload, MAC; pořadová čísla). Pravidelná **výměna klíčů** (*rekeying*; po 1 GB / 1 h).
2. **User Authentication Protocol (RFC 4252)** – běží nad šifrovaným transportem (služba `ssh-userauth`): metody **publickey**, **password**, **keyboard-interactive** (OTP/výzva přes PAM – např. TOTP přes PAM), **hostbased**, **gssapi-with-mic** (Kerberos), none. Server sděluje, kterými metodami lze pokračovat; lze vyžadovat více metod (`AuthenticationMethods publickey,keyboard-interactive` → MFA).
3. **Connection Protocol (RFC 4254)** – multiplexuje více logických **kanálů** v jednom spojení: interaktivní relace (shell, pty), exec (příkaz), subsystémy (sftp), přesměrování portů (direct-tcpip, forwarded-tcpip), X11, přesměrování agenta; řízení toku (velikosti oken), signály, návratový kód.

**Podle cvičení:** vrstvy IP – TCP – Transport Layer – User Authentication – Connection – aplikace. Transport: ověření serveru, důvěrnost a integrita, forward secrecy, volitelně komprese; klíč serveru RSA, DSA, ECDSA, Ed25519; klient ověřuje klíč proti lokální DB, CA nebo DNS; výměna klíčů a algoritmů; průběžné obnovování klíčů. Paket: pořadové číslo, délka, (komprimovaný) payload, šifrový text, MAC. Metody autentizace: password, publickey, keyboard-interactive (OTP), GSSAPI (Kerberos, NTLM), certifikáty (jen část klientů). Kanály: **session** (shell, přenos souborů, subsystémy), **x11**, **forwarded-tcpip** (remote forwarding), **direct-tcpip** (local forwarding).

**Log PuTTY při připojení na 4bis.vse.cz (2015, cvičení):** server `OpenSSH_6.0p1 Debian` → DH group exchange SHA-256 → AES-256 SDCTR + HMAC-SHA-256 → host key `ssh-rsa 2048` s MD5 otiskem `9c:de:…` → **nejdřív ověření serveru, pak parametry kanálu** → klíč z Pageantu → *Access granted* → main channel → agent forwarding → pty → shell.

**Konfigurační soubory:** klient `/etc/ssh/ssh_config`, `~/.ssh/config`, `~/.ssh/known_hosts`; PuTTY v registru `HKCU\Software\SimonTatham\PuTTY` (Sessions, SshHostKeys); server `/etc/ssh/sshd_config`, `/etc/ssh/ssh_host_*_key{,.pub}`, `~/.ssh/authorized_keys`. Nástroje: puttygen, pageant; `ssh-keygen -t ed25519`, `ssh-copy-id`, `ssh-agent`, `ssh-add` (`-K` na macOS).

### 22.4 Autentizace serveru – model důvěry
- Server má **pár klíčů hostitele** (*host key*; `/etc/ssh/ssh_host_ed25519_key` + `.pub`, také ECDSA/RSA) vygenerovaný při instalaci.
- Při výměně klíčů server podepíše exchange hash svým soukromým klíčem hostitele; klient ověří podpis veřejným klíčem hostitele → prokazuje, že server drží soukromý klíč. **Je ale tento veřejný klíč opravdu klíčem `bis123.vse.cz`?** → model důvěry:
- **TOFU – Trust On First Use** (výchozí): při prvním připojení klient zobrazí **otisk** (*fingerprint*):
  ```
  The authenticity of host 'bis123.vse.cz (146.102.x.x)' can't be established.
  ED25519 key fingerprint is SHA256:abc123....
  Are you sure you want to continue connecting (yes/no/[fingerprint])?
  ```
  → uživatel by měl **otisk ověřit jiným kanálem** (sdělí ho správce, webová stránka přes HTTPS, konzole `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`); po „yes“ se klíč uloží do **`~/.ssh/known_hosts`** (volitelně s hashovanými jmény hostitelů). Další připojení se s ním porovnávají; pokud se klíč **změní**: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! … someone could be eavesdropping on you right now (man-in-the-middle attack)` → spojení je odmítnuto (StrictHostKeyChecking). Legitimní důvody: přeinstalovaný server, rotace klíčů, znovu použitá IP.
  - Slabina: **první připojení** je zranitelné vůči MITM; uživatelé slepě píšou „yes“ (a varování ignorují tím, že řádek smažou).
- **Lepší alternativy**: centrálně distribuovaný `/etc/ssh/ssh_known_hosts` (spravovaný správci/Ansiblem); **DNS záznamy SSHFP** + DNSSEC (`VerifyHostKeyDNS yes`); **SSH certifikáty** – interní SSH CA podepisuje klíče hostitelů (`@cert-authority *.vse.cz ssh-ed25519 AAAA…` v known_hosts) – hierarchická důvěra jako u PKI, ale jednodušší (bez X.509); `UpdateHostKeys` (server oznamuje nové klíče kvůli rotaci).
- SSH ve výchozím stavu nemá žádnou globální CA → kontrast s TLS (hierarchická PKI) — dobrý bod pro srovnání.

### 22.5 Autentizace uživatele
**Autentizace heslem**
- Heslo se posílá **uvnitř šifrovaného kanálu** na server, který ho ověří proti `/etc/shadow` (PAM). (Na rozdíl od telnetu není v síti vidět.)
- Výhody: není co nastavovat ani nosit s sebou, funguje z jakéhokoli zařízení, snadné pro začátečníky, známé.
- Nevýhody: **brute-force / slovníkové útoky** z internetu (každý veřejný SSH server dostává tisíce pokusů denně – viz `/var/log/auth.log`, `journalctl -u ssh`; zmírnění fail2ban, rate limiting); slabá/opakovaně používaná hesla; **server dostává heslo v otevřené podobě** → pokud se připojíte k falešnému/kompromitovanému serveru (MITM po přijetí špatného klíče hostitele), heslo je ukradeno a lze ho použít jinde; phishing; lze ho odpozorovat / zachytit keyloggerem; automatizace vyžaduje ukládání hesel ve skriptech; samo o sobě bez MFA.

**Autentizace veřejným klíčem**
- Vygenerujte pár klíčů na klientovi: `ssh-keygen -t ed25519 -C "david@laptop"` → `~/.ssh/id_ed25519` (soukromý, chraňte ho **passphrase** – na disku je pak zašifrovaný) a `~/.ssh/id_ed25519.pub`.
- Veřejný klíč vložte na serveru do `~/.ssh/authorized_keys` (`ssh-copy-id user@host` nebo ručně; oprávnění 700/600). Volby pro jednotlivé klíče: `from="IP"`, `command="…"`, `no-port-forwarding`, `restrict`, `expiry-time`.
- Protokol: klient nabídne veřejný klíč → server zkontroluje, že je v authorized_keys → klient **podepíše data obsahující identifikátor relace H** (+ uživatelské jméno, službu) **soukromým klíčem** → server ověří podpis uloženým veřejným klíčem. Podpis je vázán na tuto relaci → nelze ho přehrát; soukromý klíč klienta **nikdy neopustí**.
- **ssh-agent** drží dešifrované klíče v paměti (passphrase zadáte jednou; `ssh-add`); **přesměrování agenta** je pohodlné, ale riskantní (root na vzdáleném serveru může vašeho agenta použít).
- **Hardwarově chráněné klíče**: `ssh-keygen -t ed25519-sk` (bezpečnostní klíč FIDO2 – soukromý klíč nelze vytáhnout, vyžaduje dotyk), čipové karty/PIV (PKCS#11), TPM.
- **Uživatelské SSH certifikáty**: SSH CA podepisuje klíče uživatelů s platností a principals → není nutné distribuovat authorized_keys na každý server; krátkodobé certifikáty.
- Výhody: **odolné proti hrubé síle** (klíče s bezpečností 256+ bitů, nelze je uhodnout), **na server se neposílá nic znovupoužitelného** → škodlivý server nemůže ukrást údaj použitelný jinde; jeden klíč pro mnoho serverů bez rizika opakovaného použití; pohodlné (s agentem se nic nepíše) a vhodné pro **automatizaci** (skripty, git, Ansible – s omezenými klíči); lze kombinovat: klíč + passphrase (dva faktory: vlastnictví + znalost), hardwarové tokeny; snadná revokace pro jednotlivý server (smazat řádek).
- Nevýhody: **soubor se soukromým klíčem lze ukrást** (malware, zálohy, ztracený notebook) – nešifrovaný klíč bez passphrase = plný přístup; správa klíčů ve velkém (kdo má klíče kde, odchody zaměstnanců, zapomenuté klíče v authorized_keys, ve výchozím stavu bez expirace) → SSH CA; počáteční nastavení je pro začátečníky obtížnější; ztracený klíč → zablokovaný přístup (je potřeba záložní klíč/konzole); riziko přesměrování agenta.

**Shrnutí srovnání:**
| | Heslo | Veřejný klíč |
|---|---|---|
| Tajemství posíláno na server | Ano (šifrovaným kanálem, ale server ho vidí) | Ne – jen podpis |
| Hrubá síla | Zranitelné | Prakticky nemožné |
| Phishing / falešný server | Heslo ukradeno a znovu použitelné | Podpis je jinde k ničemu (vázán na relaci) |
| Krádež | Uhodnout/odpozorovat/keylogger | Ukrást soubor s klíčem (+ passphrase) |
| Použitelnost | Kdekoli, bez nastavení | Vyžaduje klíč v zařízení, nastavení |
| Automatizace | Špatná (uložená hesla) | Dobrá |
| Správa | Centrální politiky hesel přes PAM/LDAP | Výzva v distribuci/rotaci klíčů; SSH CA |
| Server ukládá | Hash hesla | Veřejný klíč (není tajný) |

**Doporučené zabezpečení serveru (váš úkol ze cvičení):** v `/etc/ssh/sshd_config` (nebo v souboru v `/etc/ssh/sshd_config.d/`): `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin prohibit-password` (nebo `no`), `PubkeyAuthentication yes`, volitelně `AllowUsers`, `AuthenticationMethods`; otestovat pomocí `sshd -t`; restart/reload `systemctl restart ssh(d)`; **přihlášení klíčem otestujte v novém okně, než zavřete aktuální relaci**; ověřte to odebráním klíčů z agenta – klient by měl napsat *„Permission denied (publickey)“* bez výzvy k zadání hesla. Navíc fail2ban, aktualizované OpenSSH, jen moderní algoritmy (k testování nástroj ssh-audit).

### Osnova odpovědi
Historie (Ylönen 1995 → SSH-2 2006, OpenSSH, nahrazuje telnet/rsh; nedávná PQ výměna klíčů) → použití (shell, SCP/SFTP, tunely -L/-R/-D, jump hosty, git) → třívrstvá struktura (transport: vyjednání, DH, exchange hash = ID relace, podpis klíčem hostitele, šifrování/MAC; metody autentizace uživatele; kanály spojení) → autentizace serveru: klíče hostitele, TOFU + known_hosts, varování při změně, možnosti ověření (SSHFP, SSH CA) vs. PKI v TLS → autentizace uživatele: heslo (jak, výhody/nevýhody) vs. klíč (keygen, authorized_keys, podpis nad ID relace, agent, passphrase, klíče FIDO) → srovnávací tabulka → zabezpečení ze cvičení.

### Pravděpodobné doplňující otázky
- *Co klient při autentizaci klíčem podepisuje?* Data obsahující identifikátor relace (exchange hash), uživatelské jméno, službu, veřejný klíč.
- *Proč klíč neunikne škodlivému serveru?* Posílá se jen podpis vázaný na relaci.
- *Co se stane, když se klíč hostitele změní?* Varování, spojení odmítnuto; před úpravou known_hosts je nutné ověřit.
- *Jak jste ověřili, že je přihlašování heslem vypnuté?* `ssh -v` vypíše nabízené metody („Authentications that can continue: publickey“), nebo `ssh -o PubkeyAuthentication=no host` selže; log serveru.
- *Které útoky na hesla klíč eliminuje?* Hádání/brute-force, phishing/falešný server, opakované použití, únik z databáze serveru.
- *Ed25519 má 128 b síly – stejně jako náhodné 128bitové heslo uložené v souboru. Je klíč stále bezpečnější?* Ano – heslo se posílá na server (falešný server ho získá a použije jinde), klíč se neposílá a podpis je vázaný na relaci.
- *Umí správce hesel fungovat jako SSH agent?* Ano – Bitwarden, Proton Pass, KeePassXC (+ KeeAgent), macOS Keychain.
- *Čím se liší ProxyJump a agent forwarding?* ProxyJump jen tuneluje spojení, agent zůstává u vás; agent forwarding zpřístupní agenta na mezilehlém serveru.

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
- **Útočníci (přednáška, 2020)**: CPU/týden 42 b; GPU/měsíc 52 b; firma 59 b; NSA 1 mil. USD 74 b; NSA 1 mld. USD 85 b; bitcoin rok 91 b.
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
- **Rate limiting InSIS (cvičení)**: 10 pokusů / 10 min → blok IP 15 min; fail2ban výchozí 5 pokusů / 10 min → 15 min.
- **BLP**: no read up, no write down (důvěrnost); prověrky Přísně tajné / Tajné / Důvěrné / žádná (+ Veřejné u objektů). **Biba**: no read down, no write up (integrita).
- **Úrovně záruky eIDAS**: nízká / značná / vysoká. **NIST**: IAL/AAL/FAL 1–3.

*Hodně štěstí u zkoušky!*
