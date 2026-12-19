[← Previous](02-distribuce-klicu.md) · [Contents](README.md) · [Next →](04-proxy-servery-ids-a-ips.md) · [🇨🇿 Česká verze](../cs/03-single-sign-on.md)

# 3. Single sign-on

> *SSO – základní vlastnosti, bezpečnost. SSO na webu – protokoly SAML, OAuth2, OpenID Connect.*

### 3.1 Basic properties
- **SSO** = user authenticates **once** at an **Identity Provider (IdP)** and then accesses many **Service Providers (SP) / Relying Parties (RP)** without re-entering credentials. Applications **never see the password**; they receive a signed **assertion/token** about the user's identity.
- Distinguish from **centralized authentication** (LDAP/RADIUS/Kerberos-less): same password everywhere, but each application asks for it and verifies it against a central directory → the app *does* see the password (see question 19).
- Roles: **user/subject**, **user agent (browser)**, **IdP** (e.g. VŠE Shibboleth/ADFS, Microsoft Entra ID, Google, NIA), **SP/RP** (InSIS, Moodle…). Trust between IdP and SP is set up in advance (metadata exchange, certificates, client registration). **Federation** = many IdPs and SPs trusting each other (eduID.cz, eduGAIN, eduroam).

**Advantages:** one strong login (can enforce MFA centrally), fewer passwords → less reuse, password exposed only to the IdP (phishing surface smaller, apps can't leak it), central account management & deprovisioning (leaving employee disabled in one place), audit, user convenience.

**Disadvantages / risks:** **single point of failure** (IdP outage = nothing works), **single point of compromise** ("keys to the kingdom" – stolen IdP session or account gives access to everything), phishing of the IdP login page, privacy (IdP knows where you log in – tracking; mitigated by pairwise pseudonymous IDs), complexity of implementation (signature validation bugs, XML signature wrapping), single logout is hard.

### 3.2 SAML 2.0 (Security Assertion Markup Language)
- OASIS standard (2005), **XML-based**, typical in enterprise and academia (Shibboleth, eduID.cz, NIA, ADFS).
- **Assertion** = XML document signed by IdP (XML Signature) containing: Issuer, Subject (NameID), Conditions (NotBefore/NotOnOrAfter, Audience), **AuthnStatement** (when & how user authenticated – AuthnContextClassRef), **AttributeStatement** (e-mail, name, affiliation…). Can be encrypted (XML Encryption).
- Bindings: HTTP-Redirect, **HTTP-POST**, Artifact. Profiles: Web Browser SSO.
- **SP-initiated flow:**
  1. User opens SP (InSIS) → not logged in.
  2. SP creates `AuthnRequest` and **redirects** the browser to the IdP (optionally via a discovery service / WAYF – "where are you from").
  3. IdP authenticates the user (password + MFA) – or uses an existing IdP session (that's the SSO part).
  4. IdP creates a **signed SAML Response with Assertion** and sends it via the browser (auto-submitting HTML form, HTTP POST) to the SP's **Assertion Consumer Service** URL.
  5. SP verifies signature (IdP certificate from metadata), audience, validity, InResponseTo, then creates its own local session.
- Communication between IdP and SP goes **through the browser** (front channel) – no direct connection needed.
- Security issues: XML Signature Wrapping attacks, replay (use IDs, short validity), must validate signatures properly.

### 3.3 OAuth 2.0
- RFC 6749 (2012). **It is an AUTHORIZATION (delegation) framework, NOT an authentication protocol!** Classic exam trap.
- Problem: an app (e.g. photo printing service) wants to access your photos at Google **without getting your Google password**. OAuth gives it a limited **access token** with **scopes** (e.g. `photos.read`) for a limited time.
- Roles: **Resource Owner** (user), **Client** (the application), **Authorization Server** (issues tokens), **Resource Server** (API holding data).
- **Authorization Code Grant (+ PKCE)** – the recommended flow:
  1. Client redirects user to authorization server `/authorize?response_type=code&client_id=…&redirect_uri=…&scope=…&state=…&code_challenge=…`.
  2. User logs in and **consents** to the scopes.
  3. AS redirects back to `redirect_uri` with a short-lived **authorization code** (+ `state` for CSRF protection).
  4. Client exchanges code (+ client secret / `code_verifier` for PKCE) for an **access token** (+ refresh token) at `/token` via a direct back-channel call.
  5. Client calls the API with `Authorization: Bearer <access_token>`.
- Other grants: Client Credentials (machine-to-machine), Device Code (TVs), Refresh Token; **Implicit and Password (ROPC) grants are deprecated** (OAuth 2.1 / Security BCP).
- Tokens: **bearer tokens** – whoever holds them can use them (must be protected, TLS, short lifetime); may be opaque or **JWT**. Sender-constrained tokens: DPoP, mTLS.
- **PKCE** (Proof Key for Code Exchange) prevents interception of the authorization code (mobile apps, SPAs).

### 3.4 OpenID Connect (OIDC)
- 2014, **authentication layer on top of OAuth 2.0**. Adds the **ID Token** – a **JWT** (JSON Web Token, signed JWS) issued by the **OpenID Provider** containing claims about the authentication: `iss` (issuer), `sub` (stable user ID), `aud` (client_id), `exp`, `iat`, `nonce`, `auth_time`, `acr`/`amr` (assurance level / methods), optionally email, name.
- Scope `openid` triggers OIDC; standard scopes `profile`, `email`; **UserInfo endpoint**; **Discovery** (`/.well-known/openid-configuration`) and **JWKS** (public keys for signature verification); dynamic client registration.
- Used by "Sign in with Google/Microsoft/Apple", Entra ID, Keycloak, and NIA also supports it.
- JWT structure: `base64url(header).base64url(payload).base64url(signature)` – signed, **not encrypted** (anyone can read it!).

### 3.5 Comparison

| | SAML 2.0 | OAuth 2.0 | OpenID Connect |
|---|---|---|---|
| Purpose | Authentication (+attributes) | **Authorization / delegated access** | Authentication on top of OAuth |
| Format | XML, XML Signature | Tokens (often JWT), JSON | JSON, JWT ID token |
| Typical use | Enterprise/academic web SSO, federations | API access for 3rd-party apps | Modern web & mobile login |
| Mobile/SPA friendly | Poor | Good | Good |

Other SSO: **Kerberos** (Windows domain/AD – tickets, TGT, intranet SSO), CAS, WS-Federation.

### Answer skeleton
Definition + roles (IdP/SP, assertion) → pros/cons + security (SPOF, MFA, phishing) → SSO vs. centralized auth → SAML flow (draw) → OAuth2 (authorization! roles, code flow, tokens, scopes, PKCE) → OIDC (ID token, JWT claims) → comparison → practical: VŠE login, NIA uses SAML.

### Likely follow-ups
- *Is OAuth2 an authentication protocol?* No – delegation of authorization; OIDC adds authentication.
- *Why does the browser carry the SAML assertion and not a direct server call?* SP and IdP needn't be able to reach each other; front-channel; signature protects integrity.
- *What is a bearer token risk?* Theft = impersonation.
- *Is NIA login SSO?* Yes – federated SSO, SAML 2.0 (see Appendix A).

---

[← Previous](02-distribuce-klicu.md) · [Contents](README.md) · [Next →](04-proxy-servery-ids-a-ips.md)
