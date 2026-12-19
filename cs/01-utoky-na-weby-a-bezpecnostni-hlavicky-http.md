[Obsah](README.md) · [Další →](02-distribuce-klicu.md) · [🇬🇧 English version](../en/01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md)

# 1. Útoky na weby a bezpečnostní hlavičky HTTP

> *Bezpečnostní hlavičky HTTP protokolu (HTTP Strict Transport Security, Content Security Policy, ...) a proti jakým útokům chrání.*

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
- Hlavní účel: **zmírnit XSS** – i když útočník vloží `<script>`, prohlížeč odmítne spustit inline skripty a skripty z cizích domén. Inline skripty jsou blokovány, pokud není uvedeno `'unsafe-inline'` (což popírá smysl), nebo pokud nejsou povoleny pomocí **nonce** (`'nonce-…'`, náhodná hodnota pro každou odpověď) či **haše** (`'sha256-…'`). `'strict-dynamic'` – důvěra se přenáší na skripty načtené důvěryhodnými skripty.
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
- Prefixy `__Host-` / `__Secure-`.

**Cross-Origin-*-Policy (COOP/COEP/CORP)** – izolace procesů, ochrana proti cross-origin únikům a postranním kanálům typu Spectre.

**CORS (Access-Control-Allow-Origin …)** – *uvolňuje* Same-Origin Policy; chybná konfigurace (`*` spolu s credentials, zrcadlení hlavičky Origin) je zranitelnost. Nejde o ochrannou hlavičku – zmiňte ji, abyste ukázali porozumění.

**Odstraněné/zastaralé:** `X-XSS-Protection` (XSS auditor byl z prohlížečů odstraněn, nastavuje se na `0`), `Public-Key-Pins` (HPKP – zastaralé, riziko „zazdění“ webu), `Expect-CT` (zastaralé, CT je nyní povinné).

**Same-Origin Policy** (základní koncept): skripty z originu A (schéma + host + port) nemohou číst data originu B. XSS je tak nebezpečné proto, že SOP obchází – kód běží *uvnitř* originu oběti.

### 1.3 Testování
- **securityheaders.com**, **Mozilla Observatory** (observatory.mozilla.org), vývojářské nástroje prohlížeče (záložka Network), `curl -I https://example.com`.
- Konfigurace serveru: Apache `Header always set …`, nginx `add_header … always;`.

### Osnova odpovědi
1. Přehled webových útoků (XSS, clickjacking, MITM/SSL stripping, CSRF, MIME sniffing; injection na straně serveru).
2. Hlavičky = server dává pokyny prohlížeči, ochrana do hloubky.
3. HSTS – co, jak, problém první návštěvy, preload.
4. CSP – direktivy, nonce/haš, XSS, frame-ancestors.
5. X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, příznaky cookies.
6. Nástroje pro testování; co hlavičky nevyřeší (SQLi).

### Pravděpodobné doplňující otázky
- *Proč HSTS nechrání úplně první návštěvu?* → prohlížeč hlavičku ještě neviděl; preload list.
- *Může CSP nahradit escapování výstupu?* → Ne, je to druhá vrstva.
- *Rozdíl mezi XSS a CSRF?* → XSS: útočníkův kód běží na webu oběti; CSRF: prohlížeč oběti pošle na web podvržený požadavek, útočník ale nemůže číst odpověď.
- *Co je nonce v CSP?* → náhodná hodnota pro každou odpověď, spustí se jen skripty, které ji nesou.

---

[Obsah](README.md) · [Další →](02-distribuce-klicu.md)
