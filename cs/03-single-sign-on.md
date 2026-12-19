[← Předchozí](02-distribuce-klicu.md) · [Obsah](README.md) · [Další →](04-proxy-servery-ids-a-ips.md) · [🇬🇧 English version](../en/03-single-sign-on.md)

# 3. Single sign-on

> *SSO – základní vlastnosti, bezpečnost. SSO na webu – protokoly SAML, OAuth2, OpenID Connect.*

### 3.1 Základní vlastnosti
- **SSO** = uživatel se autentizuje **jednou** u **poskytovatele identity** (*Identity Provider, IdP*) a poté přistupuje k mnoha **poskytovatelům služeb** (*Service Providers, SP / Relying Parties, RP*) bez opětovného zadávání údajů. Aplikace **nikdy nevidí heslo**; dostávají podepsané **tvrzení/token** (*assertion/token*) o identitě uživatele.
- Odlište od **centralizované autentizace** (LDAP/RADIUS bez Kerbera): všude stejné heslo, ale každá aplikace si ho vyžádá a ověří proti centrálnímu adresáři → aplikace heslo *vidí* (viz otázka 19).
- Role: **uživatel/subjekt**, **user agent (prohlížeč)**, **IdP** (např. Shibboleth/ADFS na VŠE, Microsoft Entra ID, Google, NIA), **SP/RP** (InSIS, Moodle…). Důvěra mezi IdP a SP se nastavuje předem (výměna metadat, certifikáty, registrace klienta). **Federace** = mnoho IdP a SP, kteří si navzájem důvěřují (eduID.cz, eduGAIN, eduroam).

**Výhody:** jedno silné přihlášení (MFA lze vynutit centrálně), méně hesel → méně jejich opakovaného používání, heslo vidí jen IdP (menší plocha pro phishing, aplikace ho nemohou vyzradit), centrální správa účtů a jejich rušení (odcházejícímu zaměstnanci se účet zablokuje na jednom místě), audit, pohodlí uživatele.

**Nevýhody / rizika:** **jediný bod selhání** (výpadek IdP = nic nefunguje), **jediný bod kompromitace** („klíče od království“ – ukradená relace nebo účet u IdP dává přístup ke všemu), phishing přihlašovací stránky IdP, soukromí (IdP ví, kam se přihlašujete – sledování; zmírňují párové pseudonymní identifikátory), složitost implementace (chyby ve validaci podpisů, XML signature wrapping), jednotné odhlášení (*single logout*) je obtížné.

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

### 3.4 OpenID Connect (OIDC)
- 2014, **autentizační vrstva nad OAuth 2.0**. Přidává **ID Token** – **JWT** (JSON Web Token, podepsaný JWS) vydaný **OpenID Providerem**, obsahující tvrzení (*claims*) o autentizaci: `iss` (vydavatel), `sub` (stabilní ID uživatele), `aud` (client_id), `exp`, `iat`, `nonce`, `auth_time`, `acr`/`amr` (úroveň záruky / použité metody), volitelně e-mail, jméno.
- Scope `openid` spouští OIDC; standardní scopes `profile`, `email`; **UserInfo endpoint**; **Discovery** (`/.well-known/openid-configuration`) a **JWKS** (veřejné klíče pro ověření podpisu); dynamická registrace klientů.
- Používá ho „Přihlásit se přes Google/Microsoft/Apple“, Entra ID, Keycloak a podporuje ho i NIA.
- Struktura JWT: `base64url(header).base64url(payload).base64url(signature)` – podepsaný, **nešifrovaný** (přečíst ho může kdokoli!).

### 3.5 Srovnání

| | SAML 2.0 | OAuth 2.0 | OpenID Connect |
|---|---|---|---|
| Účel | Autentizace (+ atributy) | **Autorizace / delegovaný přístup** | Autentizace nad OAuth |
| Formát | XML, XML Signature | Tokeny (často JWT), JSON | JSON, JWT ID token |
| Typické použití | Firemní/akademické webové SSO, federace | Přístup aplikací třetích stran k API | Moderní přihlašování na webu a v mobilu |
| Vhodnost pro mobil/SPA | Slabá | Dobrá | Dobrá |

Další SSO: **Kerberos** (doména Windows/AD – tikety, TGT, SSO v intranetu), CAS, WS-Federation.

### Osnova odpovědi
Definice + role (IdP/SP, assertion) → výhody/nevýhody + bezpečnost (SPOF, MFA, phishing) → SSO vs. centralizovaná autentizace → tok SAML (nakreslit) → OAuth2 (autorizace! role, code flow, tokeny, scopes, PKCE) → OIDC (ID token, claims v JWT) → srovnání → praxe: přihlášení na VŠE, NIA používá SAML.

### Pravděpodobné doplňující otázky
- *Je OAuth2 autentizační protokol?* Ne – delegace autorizace; autentizaci přidává OIDC.
- *Proč SAML assertion nese prohlížeč, a ne přímé volání mezi servery?* SP a IdP se nemusí navzájem vidět; front channel; integritu chrání podpis.
- *Jaké je riziko bearer tokenu?* Krádež = vydávání se za uživatele.
- *Je přihlášení přes NIA SSO?* Ano – federované SSO, SAML 2.0 (viz Příloha A).

---

[← Předchozí](02-distribuce-klicu.md) · [Obsah](README.md) · [Další →](04-proxy-servery-ids-a-ips.md)
