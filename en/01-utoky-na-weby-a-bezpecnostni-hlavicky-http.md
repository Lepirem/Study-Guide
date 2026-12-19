[Contents](README.md) · [Next →](02-distribuce-klicu.md) · [🇨🇿 Česká verze](../cs/01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md)

# 1. Útoky na weby a bezpečnostní hlavičky HTTP

> *Bezpečnostní hlavičky HTTP protokolu (HTTP Strict Transport Security, Content Security Policy, ...) a proti jakým útokům chrání.*

### 1.1 Common attacks on web applications (context)
Security headers are a **defence-in-depth** layer: the server tells the *browser* to enforce extra restrictions. They don't fix bugs in the application, they limit the damage.

| Attack | What happens | Main defence | Header that helps |
|---|---|---|---|
| **XSS – Cross-Site Scripting** (stored, reflected, DOM-based) | Attacker injects JavaScript into a page; it runs in the victim's browser in the site's origin → steals session cookies, performs actions as the user, keylogging, phishing forms | Output encoding/escaping, input validation, templating engines | **CSP**, cookie flag `HttpOnly`, `X-Content-Type-Options` |
| **Clickjacking (UI redressing)** | Attacker's page loads the victim site in an invisible `<iframe>` and tricks the user into clicking (e.g. "Confirm payment") | Disallow framing | **CSP `frame-ancestors`**, `X-Frame-Options` |
| **SSL stripping / downgrade / MITM** | Attacker on the network (public Wi-Fi) intercepts the first plain-HTTP request and keeps the user on HTTP, reading everything | Always use HTTPS | **HSTS** (+ HSTS preload list) |
| **CSRF – Cross-Site Request Forgery** | Victim is logged in to bank.cz; a malicious site makes the browser send a request to bank.cz (cookies are attached automatically) | Anti-CSRF tokens, check `Origin` | Cookie attribute **`SameSite`** (Lax/Strict) |
| **MIME sniffing** | Browser "guesses" that an uploaded .txt/.jpg is HTML/JS and executes it | Correct `Content-Type` | **`X-Content-Type-Options: nosniff`** |
| **Information leakage via Referer** | Full URL (with tokens, IDs) leaks to third parties | – | **`Referrer-Policy`** |
| **Abuse of browser features** | Embedded third-party content uses camera, mic, geolocation | – | **`Permissions-Policy`** |
| **Cross-origin attacks (Spectre-like, window references)** | – | Isolation | `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`, `Cross-Origin-Resource-Policy` |
| SQL injection, command injection, path traversal | Server-side bugs | Parametrized queries, validation, least privilege, WAF | *headers do NOT help* – say this explicitly! |

Also mention the **OWASP Top 10** (Broken access control, Cryptographic failures, Injection, Insecure design, Security misconfiguration, Vulnerable components, Identification & authentication failures, Software & data integrity failures, Logging & monitoring failures, SSRF) and **WAF** (Web Application Firewall, e.g. ModSecurity) as a network-level protection.

### 1.2 The headers in detail

**HTTP Strict Transport Security (HSTS)**
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```
- Tells the browser: for `max-age` seconds, contact this domain **only over HTTPS**; automatically rewrite `http://` to `https://` *before* sending anything; and **do not allow the user to click through certificate errors**.
- Protects against **SSL stripping** (Moxie Marlinspike's sslstrip), downgrade to HTTP, cookie theft over HTTP, and users ignoring certificate warnings.
- Header is only honoured when received over HTTPS (otherwise an attacker could inject it).
- Weakness: **TOFU – first visit** is unprotected (the browser doesn't know yet). Solution: **HSTS preload list** (hstspreload.org) hardcoded in browsers; requires `includeSubDomains`, `preload`, max-age ≥ 1 year.
- `includeSubDomains` – applies to all subdomains (protects against cookie injection from a subdomain).

**Content Security Policy (CSP)**
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; upgrade-insecure-requests; report-to csp-endpoint
```
- Whitelist of **from where the page may load resources** (scripts, styles, images, fonts, frames, connections) – directives `default-src`, `script-src`, `style-src`, `img-src`, `connect-src`, `frame-src`, `object-src`…
- Main purpose: **mitigate XSS** – even if the attacker injects `<script>`, the browser refuses to run inline scripts and scripts from foreign domains. Inline scripts are blocked unless `'unsafe-inline'` (which defeats the purpose), or allowed by **nonce** (`'nonce-…'`, random per response) or **hash** (`'sha256-…'`). `'strict-dynamic'` – trust propagates to scripts loaded by trusted scripts.
- `frame-ancestors` – who may embed the page in a frame → **clickjacking** protection (modern replacement of X-Frame-Options).
- `upgrade-insecure-requests` – rewrite http subresources to https (mixed content).
- `Content-Security-Policy-Report-Only` – test mode, only reports violations (`report-uri` / `report-to`).

**X-Frame-Options** – `DENY` or `SAMEORIGIN`; legacy anti-clickjacking header (superseded by CSP frame-ancestors, but still sent for old browsers).

**X-Content-Type-Options: nosniff** – browser must respect the declared `Content-Type`, no MIME sniffing; blocks scripts/styles with wrong type. Protects against XSS via uploaded files.

**Referrer-Policy** – e.g. `strict-origin-when-cross-origin` or `no-referrer`; limits what is sent in the `Referer` header → prevents leaking sensitive URL parts (session IDs, reset tokens, search queries).

**Permissions-Policy** (formerly Feature-Policy) – e.g. `camera=(), microphone=(), geolocation=()`; disables powerful browser APIs for the page and embedded iframes.

**Cookie attributes** (in `Set-Cookie`, not a separate header but always asked about):
- `Secure` – cookie sent only over HTTPS.
- `HttpOnly` – not accessible from JavaScript (`document.cookie`) → XSS cannot steal the session cookie.
- `SameSite=Strict|Lax|None` – whether the cookie is sent on cross-site requests → **CSRF** protection. Lax is the browser default now.
- Prefixes `__Host-` / `__Secure-`.

**Cross-Origin-*-Policy (COOP/COEP/CORP)** – process isolation, protection against cross-origin leaks/Spectre side channels.

**CORS (Access-Control-Allow-Origin …)** – *relaxes* the Same-Origin Policy; misconfiguration (`*` with credentials, reflecting Origin) is a vulnerability. Not a protection header – mention to show understanding.

**Removed/obsolete:** `X-XSS-Protection` (XSS auditor removed from browsers, set to `0`), `Public-Key-Pins` (HPKP – deprecated, risk of bricking a site), `Expect-CT` (obsolete, CT is now mandatory).

**Same-Origin Policy** (basic concept): scripts from origin A (scheme+host+port) cannot read data of origin B. XSS is so dangerous because it bypasses SOP – the code runs *in* the victim's origin.

### 1.3 Testing
- **securityheaders.com**, **Mozilla Observatory** (observatory.mozilla.org), browser DevTools (Network tab), `curl -I https://example.com`.
- Server config: Apache `Header always set …`, nginx `add_header … always;`.

### Answer skeleton
1. Web attacks overview (XSS, clickjacking, MITM/SSL stripping, CSRF, MIME sniffing; injection on server side).
2. Headers = server instructs browser, defence in depth.
3. HSTS – what, how, first visit problem, preload.
4. CSP – directives, nonce/hash, XSS, frame-ancestors.
5. X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, cookie flags.
6. Testing tools; what headers can't solve (SQLi).

### Likely follow-ups
- *Why doesn't HSTS protect the very first visit?* → browser hasn't seen the header yet; preload list.
- *Can CSP replace output escaping?* → No, it's a second layer.
- *Difference XSS vs CSRF?* → XSS: attacker's code runs in the victim's site; CSRF: victim's browser sends a forged request to the site, attacker can't read the response.
- *What is a nonce in CSP?* → random value per response, only scripts carrying it execute.

---

[Contents](README.md) · [Next →](02-distribuce-klicu.md)
