[← Previous](12-asymetricka-kryptografie.md) · [Contents](README.md) · [Next →](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [🇨🇿 Česká verze](../cs/13-certifikaty-infrastruktura-verejnych-klicu-pki.md)

# 13. Certifikáty, infrastruktura veřejných klíčů (PKI)

> *Struktura certifikátu. Vydávání certifikátu (servery, osoby), revokování certifikátu. Ověřování platnosti certifikátů, důvěryhodné certifikační autority.*

### 13.1 What is a certificate
- A **public key certificate** = a data structure **binding a public key to an identity** (domain name, person, organization), **digitally signed by a Certification Authority (CA)**. Solves the public key distribution/authenticity problem (Q2) – you trust the CA, CA vouches for the key.
- Standard: **X.509 v3** (ITU-T, profiled for the internet in **RFC 5280**), encoded in **ASN.1 / DER** (binary) or **PEM** (Base64 between `-----BEGIN CERTIFICATE-----`). Containers: PKCS#12 (.pfx/.p12 – certificate + private key, password protected), PKCS#7 (.p7b – chain).
- The certificate is **public**; the **private key is never in the certificate**.

### 13.2 Structure of an X.509 v3 certificate
**tbsCertificate (To Be Signed):**
- **Version** (v3)
- **Serial number** – unique per CA (used in revocation)
- **Signature algorithm** – e.g. sha256WithRSAEncryption, ecdsa-with-SHA256
- **Issuer** – Distinguished Name (DN) of the CA, e.g. `C=US, O=Let's Encrypt, CN=R11`
- **Validity** – **Not Before**, **Not After**
- **Subject** – DN of the owner, e.g. `CN=4bis.vse.cz` (for persons: CN=Jan Novák, O=…, serialNumber, e-mail)
- **Subject Public Key Info** – algorithm (RSA 2048 / EC P-256) + the **public key**
- **Extensions (v3)**:
  - **Subject Alternative Name (SAN)** – DNS names (incl. wildcards `*.vse.cz`), IPs, e-mails; browsers check *only SAN*, not CN.
  - **Key Usage** – digitalSignature, keyEncipherment, keyCertSign, cRLSign, nonRepudiation (contentCommitment)…
  - **Extended Key Usage** – serverAuth, clientAuth, codeSigning, emailProtection, timeStamping.
  - **Basic Constraints** – CA:TRUE/FALSE, pathLenConstraint.
  - **Authority Key Identifier / Subject Key Identifier** – link to issuer's key.
  - **CRL Distribution Points** – URL of the CRL.
  - **Authority Information Access (AIA)** – URL of **OCSP** responder and of the issuer's certificate (caIssuers).
  - **Certificate Policies** – OIDs (DV/OV/EV, qualified certificate policy), **Name Constraints**.
  - **SCT** (Signed Certificate Timestamps) – proof of logging in Certificate Transparency.
  - **QC Statements** – marks a qualified certificate (eIDAS).
**signatureAlgorithm + signatureValue** – CA's signature over tbsCertificate.

View it: browser padlock → certificate; `openssl x509 -in cert.pem -text -noout`; `openssl s_client -connect host:443 -showcerts`.

### 13.3 PKI components
- **CA (Certification Authority)** – issues and signs certificates, revokes them, publishes CRL/OCSP. **Root CA** (self-signed certificate, kept **offline** in HSM, trust anchor) → **Intermediate (subordinate) CAs** (issue end-entity certificates; limits damage if compromised) → **End-entity (leaf) certificates**. This forms the **certificate chain** (chain of trust).
- **RA (Registration Authority)** – verifies the identity of the applicant (in-person check of ID card for personal certificates – e.g. at Czech Post/CzechPOINT for PostSignum, I.CA branches).
- **Repository/directory** – publishes certificates and CRLs.
- **Relying party** – whoever verifies the certificate (browser).
- **Certificate Policy (CP)** and **Certification Practice Statement (CPS)** – documents describing rules.
- Trust store – list of trusted root CAs in OS (Windows, macOS), browser (**Mozilla NSS**), Java; governed by **CA/Browser Forum** Baseline Requirements and root programs (Mozilla, Apple, Microsoft, Google Chrome Root Program).

### 13.4 Issuance
**General process:** applicant generates a **key pair** (private key stays with him) → creates a **CSR (Certificate Signing Request, PKCS#10)** containing public key + requested identity, **signed by the private key** (proof of possession) → CA/RA **validates identity / control** → CA signs and issues the certificate.

**Server (TLS) certificates – validation levels:**
- **DV – Domain Validation** – only proves **control of the domain**; automated. **ACME protocol (RFC 8555), Let's Encrypt** (free, certbot, 90-day validity, moving to shorter). Challenges: **HTTP-01** (put token at `http://domain/.well-known/acme-challenge/…`), **DNS-01** (TXT record `_acme-challenge` – needed for wildcards), TLS-ALPN-01. (In exercises you likely got a Let's Encrypt cert for your bisXXX.vse.cz.)
- **OV – Organization Validation** – also verifies the organization exists (documents, registry).
- **EV – Extended Validation** – strict verification of the legal entity; green bar was removed from browsers (2019) – little practical difference now.
- **Maximum validity**: currently 398 days; CA/B Forum approved gradual reduction → **200 days (from March 2026), 100 days (2027), 47 days (2029)**; domain validation reuse shortened too. Reason: revocation doesn't work well, faster crypto agility → automation required.
- **CAA DNS record** – domain owner specifies which CAs may issue for the domain.
- **Certificate Transparency (CT)** – all publicly trusted TLS certificates must be logged in public append-only Merkle-tree logs; browsers require SCTs. Domain owners monitor logs (crt.sh) to detect misissuance.

**Personal certificates (persons):**
- Identity verified **in person** with ID documents at the RA (or remotely via a strong eID – bank ID / NIA).
- Uses: e-mail signing/encryption (**S/MIME**), document signing (PDF, eIDAS), client authentication (TLS client certs – the course's certificate login on 4bis.vse.cz:8443), smart cards / eObčanka.
- Czech qualified CAs: **PostSignum (Česká pošta), I.CA (První certifikační autorita), eIdentity**; **qualified certificates** on **QSCD** for qualified signatures (Q14).
- Key generation on a smart card/token so the private key can't be exported.

### 13.5 Revocation (*revokace, zneplatnění*)
Reasons: **private key compromise**, CA compromise, change of information (name, employment ended), certificate superseded, cessation of operation, misissuance. The certificate is invalidated **before** its expiry.
- **CRL – Certificate Revocation List** – list of revoked certificate **serial numbers** + revocation date + reason, **signed by the CA**, published periodically (nextUpdate). Cons: big files, delay between revocation and publication, clients must download.  Delta CRLs. Browsers use aggregated lists (**CRLite** in Firefox, CRLSets in Chrome).
- **OCSP – Online Certificate Status Protocol** (RFC 6960) – client asks the CA's OCSP responder about one certificate; response *good/revoked/unknown*, signed. Cons: **privacy** (CA learns which sites you visit), latency, availability – browsers do **soft-fail** (if no response, accept) → attacker blocking OCSP defeats it.
- **OCSP stapling** – the **server** periodically fetches a signed OCSP response and sends it in the TLS handshake → no privacy leak, faster. **Must-Staple** extension.
- **Trend:** **Let's Encrypt ended OCSP support (2025)** and returned to CRLs; CA/B Forum made OCSP optional; **short-lived certificates** (days) make revocation less necessary.
- Revocation is the weakest part of PKI.

### 13.6 Validation of a certificate (what a client checks – **path validation** RFC 5280)
1. **Build the chain** from leaf → intermediate(s) → **trusted root** in the trust store (server must send intermediates; missing intermediate = common error; AIA fetching).
2. **Verify signatures** along the chain (each certificate signed by the next one's public key; root is self-signed and trusted a priori).
3. **Validity period** – current time between Not Before and Not After for all certificates.
4. **Revocation status** – CRL/OCSP/stapling.
5. **Name matching** – requested hostname matches **SAN** (wildcards only one level).
6. **Constraints & usage** – Basic Constraints (intermediates are CA:TRUE), Key Usage/EKU (serverAuth), name constraints, path length, policies.
7. Browser-specific: **CT SCTs present**, algorithm strength (no SHA-1, RSA ≥ 2048), max validity.
→ If anything fails: warning page (with HSTS, no click-through).

### 13.7 Trusted CAs – trust model issues
- Your OS/browser trusts ~**150 root CAs**; **any of them can issue a certificate for any domain** → the system is only as strong as the weakest CA.
- Incidents: **DigiNotar 2011** (hacked, fake *.google.com certs used in Iran → CA removed from all trust stores, went bankrupt), Comodo 2011, TÜRKTRUST 2013, **Symantec distrust 2017–18** (misissuance), WoSign/StartCom, Entrust distrust 2024.
- Mitigations: **Certificate Transparency**, **CAA**, distrust by root programs, HPKP (deprecated), DANE/TLSA with DNSSEC, short validity.
- **Private/enterprise CAs** – company internal CA (AD CS); roots installed on company devices (also used for TLS interception).
- Self-signed certificates – no third-party trust; must be verified manually (TOFU).

### Answer skeleton
Definition (bind key↔identity, CA signs) → X.509 fields (draw) & extensions (SAN, KU/EKU, BasicConstraints, CRL DP, AIA) → PKI hierarchy (root offline, intermediate, leaf, RA) → issuance: CSR, DV/OV/EV, ACME/Let's Encrypt, validity shortening, CT, CAA; personal certs with in-person ID → revocation: reasons, CRL, OCSP, stapling, soft-fail, trend → validation steps → trusted CAs problem (DigiNotar) and mitigations.

### Likely follow-ups
- *What exactly does the CA sign?* The tbsCertificate (hash of it).
- *Why intermediate CAs?* Root stays offline; compromise of intermediate can be revoked.
- *What's in the CSR and why is it signed?* Proof of possession of the private key.
- *Why are certificate lifetimes being shortened?* Revocation unreliable; automation; agility.

---

[← Previous](12-asymetricka-kryptografie.md) · [Contents](README.md) · [Next →](14-eidas-a-elektronicke-podpisy-casove-znacky.md)
