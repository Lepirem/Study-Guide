[← Previous](22-ssh.md) · [Contents](README.md) · [Next →](B-cheat-sheet.md) · [🇨🇿 Česká verze](../cs/A-nia-login.md)

# Appendix A – Login via NIA (Identita občana) – questions from the lectures page

The teacher explicitly states the NIA login task (InSIS pairing) is part of one oral-exam question (likely SSO, Identity, or MFA). Prepare these answers:

**1. Is NIA login SSO? Which protocol?**
- **Yes** – it's **federated SSO**: NIA (Národní identitní autorita, portal **identitaobcana.cz**, run by Digitální a informační agentura / Správa základních registrů) acts as the **identity broker / IdP** for public services (**SP – "kvalifikovaný poskytovatel služeb"**, e.g. InSIS, Portál občana, ePortal ČSSZ). After you log in once at NIA, other services can reuse the NIA session (within its lifetime).
- Protocol: **SAML 2.0** (WS-Federation/SAML profiles historically; NIA now also offers **OpenID Connect**). The SP must be registered at NIA and trusted via certificates/metadata.

**2. How does the login work (steps & which sites the browser talks to)?**
1. User opens **insis.vse.cz/auth** and chooses *eID (NIA)*.
2. InSIS (SP) creates a **SAML AuthnRequest** (requested level of assurance, requested attributes) and **redirects the browser** to the **NIA** login site (identitaobcana.cz / nia.identitaobcana.cz).
3. On NIA the user **chooses an identification means / identity provider**: státní prostředky (eObčanka, NIA ID – username+password+SMS, Mobilní klíč eGovernmentu), **Bankovní identita** (Bank iD), **MojeID / I.CA**, or foreign eIDAS node.
4. The browser is **redirected to the selected identity provider** (e.g. bank's login – via bankid.cz to your bank, or mojeid.cz), where the user authenticates (bank app confirmation / MFA).
5. Identity provider sends the result (assertion) **back via the browser to NIA**.
6. NIA verifies, looks up the person in the **base register of persons (ROB)**, creates a **SAML assertion** for InSIS containing the **BSI (bezvýznamový směrový identifikátor)** – a meaningless identifier **specific to that SP** (pseudonym, different for each service so services can't correlate users) – plus requested attributes the user consented to (name, date of birth, address, e-mail…), and the achieved LoA; signs it.
7. NIA **redirects/POSTs the assertion via the browser back to InSIS** (Assertion Consumer Service). InSIS verifies the signature and logs the user in.
→ Browser communicates with: **InSIS → NIA → identity provider (bank/mojeID/…) → NIA → InSIS**.

**3. How is the InSIS identity paired (ztotožnění) with the NIA identity?**
- On first NIA login, InSIS receives a **BSI** it doesn't know. The user must **log in with their InSIS credentials** (username + password [+ TOTP]) in the same process → InSIS stores the **BSI linked to the user's InSIS account** (spárování). Next time the BSI alone identifies the account.
- (Alternatively attribute matching – name + date of birth – against university records, but explicit pairing proving control of both identities is safer.)
- Benefits (VŠE notes): change password without knowing the old one, reset TOTP yourself, login years after leaving school without remembering university credentials.

**4. eIDAS levels of assurance & level required for InSIS**
- **Low, Substantial, High** (see Q15/Q17).
- Czech public online services that require identification must accept means of **substantial or high** level (zákon 250/2017 Sb.) – **InSIS requires at least "značná" (substantial)**. Bank iD, Mobilní klíč, NIA ID w/ SMS = substantial; eObčanka with chip = high.

**5. Level of assurance concerns not only authentication but also identity proofing**
- LoA covers (a) **identity proofing before issuing the means** (and during **recovery after loss**) – e.g. in-person check of ID card at bank/CzechPOINT, remote verification via another substantial means; (b) **characteristics of the authentication means** – number of factors, resistance to attacks, protection against duplication; (c) issuance, management, revocation.
- Diagram mapping (methics.fi): eIDAS Low ≈ ISO 29115 LoA2 ≈ NIST IAL1/AAL1-2; Substantial ≈ LoA3 ≈ IAL2/AAL2; High ≈ LoA4 ≈ IAL3/AAL3.
- Teacher's correction: at eIDAS **Low** (ISO LoA 2) login with **username and password alone is possible**, but passwords must not be easily breakable (complexity, length, dictionary check) and must be **stored securely** (proper hashing with salt).

**Bank iD specifics (from lecture notes):** can log in to state systems; to private systems (paid service); **cannot** be used abroad; **cannot** log in to public-law systems like **InSIS** (unless school pays per login – thus InSIS NIA shows other options); can be used to activate Mobilní klíč eGovernmentu. Recommendation: set up two NIA means (e.g. Bank iD + Mobilní klíč/mojeID/eObčanka) – consider not making both depend on the phone.

**Exercise task 1 (disable password SSH login)** → relevant to Q16, Q17, Q22.

---

[← Previous](22-ssh.md) · [Contents](README.md) · [Next →](B-cheat-sheet.md)
