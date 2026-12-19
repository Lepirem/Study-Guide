[← Previous](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [Contents](README.md) · [Next →](16-hesla.md) · [🇨🇿 Česká verze](../cs/15-identita-a-identifikace.md)

# 15. Identita a identifikace

> *Fyzická a elektronická identita. Identifikátory, verifikátory a autentizace. Přiřazení identity (identifikátoru a verifikátoru), ztotožnění identit. Úrovně elektronických identit dle eIDAS.*

### 15.1 Identity
- **Identity (*identita*)** = set of attributes (characteristics) that uniquely describe a subject (person, device, service) in a given context. A person has **one physical identity** but **many electronic (partial) identities** (accounts).
- **Physical identity (*fyzická identita*)** – the real person; attributes: name, date and place of birth, birth number (*rodné číslo*), photo, biometrics (fingerprint, face), address, citizenship. Proven by official documents: ID card (*občanský průkaz*), passport – issued by the state after verifying (registers – base register of persons ROB).
- **Electronic (digital) identity (*elektronická identita*)** – representation of the subject in an information system: **identifier + attributes + authentication means (verifiers)**, e.g. InSIS account (username xname00, UČO/ID, role student, faculty), Google account, eObčanka eID, Bank iD, NIA identity.
- Electronic identity may be **linked** to a physical person (verified – "real" identity: bank account, NIA) or **anonymous / pseudonymous** (gaming nickname, anonymous e-mail).
- **Identity lifecycle**: registration/enrolment (identity proofing) → issuance of credentials → use (authentication) → maintenance (attribute changes, credential renewal/recovery) → suspension/revocation/deletion. **IAM** (Identity and Access Management).

### 15.2 Identification, identifier, verifier, authentication
- **Identification (*identifikace*)** – the subject **claims** an identity – "I am X" – by presenting an **identifier**.
- **Identifier (*identifikátor*)** – a value **unique in a given context (namespace)** that designates the identity: username, e-mail, student ID number, birth number, card number, certificate serial number/DN, IP/MAC address (for devices), `sub` in OIDC, BSI in NIA. Identifiers are **not secret** (often public). Properties: uniqueness, persistence (doesn't change – e-mail/name change issues), may be meaningful (*významový* – rodné číslo encodes birth date & sex → privacy problem) or **meaningless** (*bezvýznamový* – random IDs; Czech eGovernment uses **BSI/AIFO – agendový identifikátor fyzické osoby**, different per agenda so registers can't be easily linked).
- **Verifier / authenticator (*verifikátor, autentizační údaj/prostředek*)** – the evidence used to **prove** the claimed identity: something you **know** (password, PIN), **have** (token, smart card, phone with TOTP app, private key), **are** (biometrics). On the server side the "verifier" is the stored data to check against (password hash, public key, TOTP shared secret, biometric template).
- **Authentication (*autentizace*)** – the process of **verifying** that the subject is the one it claims to be (verifying the identifier–verifier pair). Result: authenticated identity (with a certain **level of assurance**).
- **Authorization** (Q18) follows – what the authenticated subject may do.
- Order: **identification → authentication → authorization → accountability (audit/logging)** (IAAA).

### 15.3 Assignment of identity (*přiřazení identity*)
How a person gets an electronic identity – **registration / enrolment**:
1. **Identity proofing (*ověření identity*)** – verify who the person really is before creating the account: in-person with ID document (bank branch, CzechPOINT, university study department at enrolment), remote video identification, via another trusted electronic identity (Bank iD, NIA, eObčanka), data from registers, or **no verification** (self-registration on a website – e-mail only).
2. **Assignment of identifier** – unique username / ID number.
3. **Issuing and binding the verifier** – initial password (sent securely, e.g. VŠE: initial password collected in person/through letter; on your bisXXX server the initial password in `/var/heslo`, then you changed it and set SSH keys), activation of TOTP (QR code with shared secret), registering a public key/passkey, issuing a smart card with certificate.
- The **strength of the identity = weakest of (identity proofing quality, authenticator strength, issuance/recovery process)**. Weak **account recovery** (security questions, SMS reset) undermines strong authentication – attackers target recovery (SIM swap).

### 15.4 Identity matching / linking (*ztotožnění identit*)
- Determining that **two (electronic) identities belong to the same physical person** – e.g. linking an external identity (NIA, eduID, Google) to a local account (InSIS).
- Methods:
  - **Matching by attributes** – name, surname, date of birth, place of birth, address, birth number… (NIA provides verified attributes) – risk of false matches (namesakes) or misses (name change, typos, diacritics).
  - **Account linking by the user** (*spárování*) – user logs in with both identities in one session (first with local username+password, then with NIA) → the system stores the external identifier (BSI) with the local account. This is how InSIS pairing works (Appendix A).
  - Via a shared identifier – birth number (sensitive), AIFO via the base registers' ORG (*převodník identifikátorů*, Správa základních registrů).
- Benefits: password recovery without knowing the old password, login after leaving the school (VŠE notes).
- Risks: wrong linking = access to someone else's data; privacy (linking identities across contexts, tracking) – hence **pairwise/directional identifiers** (different identifier for each SP: NIA BSI, OIDC pairwise `sub`).

### 15.5 Levels of electronic identity according to eIDAS (levels of assurance – LoA)
eIDAS art. 8 + **Implementing Regulation (EU) 2015/1502** define three levels for **electronic identification means**:
- **Low (*nízká*)** – limited degree of confidence in the claimed identity; reduces risk of misuse/alteration. E.g. self-registration, password authentication (with requirements: not easily guessable, securely stored – hashed + salted).
- **Substantial (*značná*)** – substantial degree of confidence; **substantially decreases** risk of misuse. Identity verified against authoritative sources/documents (or via existing substantial means), **two-factor authentication** (at least two factors from different categories), dynamic authentication. E.g. **Bank iD**, **Mobilní klíč eGovernmentu**, NIA ID (username+password+SMS), mojeID with security key / verified.
- **High (*vysoká*)** – higher degree of confidence; **prevents** misuse. Identity proofing in person or equivalent with photo/biometric document, MFA with **hardware protected against cloning and tampering** (smart card with chip), protection against attackers with high attack potential. E.g. **eObčanka (ID card with chip) + reader + PIN**, Mobilní klíč (high depending on activation), some qualified cards.
- Assessed by: **enrolment** (application, identity proofing, verification, binding), **electronic identification means management** (characteristics, issuance, suspension/revocation, renewal), **authentication** (mechanism, resistance to attacks), **management & organization** (audits, security).
- **Czech law 250/2017 Sb.** – public administration online services requiring identification must accept eID means at **substantial or high** level via **NIA (Národní identitní autorita, "Identita občana")**; an eID scheme must be **notified** to the EU for cross-border use (Czech eObčanka scheme notified at "high").
- Compare: **NIST SP 800-63-3/4**: IAL (identity assurance – proofing), AAL (authenticator assurance), FAL (federation); ISO/IEC 29115 levels 1–4 (Low ≈ 2, Substantial ≈ 3, High ≈ 4) – see the diagram on the lectures page.

### Answer skeleton
Identity definition, physical vs electronic, partial identities → identification (claim) vs authentication (proof); identifier (unique, not secret, meaningful vs meaningless/BSI) vs verifier (factors; server-side stored data) → identity assignment: proofing, identifier, binding verifier; weakest link; recovery → identity matching (attributes vs user pairing, InSIS+NIA, risks, pairwise IDs) → eIDAS LoA low/substantial/high with examples and criteria, 250/2017 Sb., NIA.

---

[← Previous](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [Contents](README.md) · [Next →](16-hesla.md)
