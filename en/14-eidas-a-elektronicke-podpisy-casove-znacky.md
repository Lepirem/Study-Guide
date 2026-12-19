[← Previous](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [Contents](README.md) · [Next →](15-identita-a-identifikace.md) · [🇨🇿 Česká verze](../cs/14-eidas-a-elektronicke-podpisy-casove-znacky.md)

# 14. eIDAS a elektronické podpisy, časové značky

> *eIDAS: typy elektronických podpisů. Kvalifikovaný certifikát, kvalifikovaný prostředek, kvalifikovaná pečeť. Časové značky (časová razítka) a proč se používají (jaké problémy řeší)?*

### 14.1 eIDAS
- **Regulation (EU) No 910/2014** on **e**lectronic **id**entification **a**nd trust **s**ervices for electronic transactions in the internal market; directly applicable since **1 July 2016**; replaced Directive 1999/93/EC.
- Two pillars: (1) **mutual recognition of electronic identification (eID)** between member states (notified eID schemes, levels of assurance – Q15/Q17); (2) **trust services** (*služby vytvářející důvěru*): electronic signatures, seals, time stamps, registered e-delivery, website authentication certificates (QWAC), and their **qualified** versions provided by **qualified trust service providers (QTSP)** listed in the **EU Trusted List** (supervised – in CZ by **Digitální a informační agentura (DIA)**, formerly Ministry of Interior).
- Czech implementing law: **zákon č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce**; e-identification: **zákon 250/2017 Sb., o elektronické identifikaci**.
- **eIDAS 2.0 – Regulation (EU) 2024/1183** (in force May 2024): **European Digital Identity Wallet (EUDI Wallet)** that every member state must offer (by ~end of 2026), new trust services – electronic attestation of attributes, e-archiving, e-ledgers, remote QSCD management; QWAC recognition by browsers.

### 14.2 Types of electronic signatures
1. **Electronic signature (simple, *elektronický podpis*)** – "data in electronic form attached to or logically associated with other data and used by the signatory to sign". Can be a typed name at the end of an e-mail, scanned signature image, checkbox. Legally admissible, but weak evidence.
2. **Advanced electronic signature – AdES (*zaručený elektronický podpis*)** – must meet 4 requirements (art. 26):
   - (a) **uniquely linked** to the signatory;
   - (b) **capable of identifying** the signatory;
   - (c) created using signature-creation data the signatory can use **under his sole control** with a high level of confidence;
   - (d) linked to the signed data such that **any subsequent change is detectable**.
   → In practice a cryptographic digital signature (private key + certificate).
3. *(Czech law category)* **Advanced electronic signature based on a qualified certificate** (*uznávaný elektronický podpis* = zaručený podpis založený na kvalifikovaném certifikátu **nebo** kvalifikovaný podpis) – Czech 297/2016 Sb. requires **uznávaný podpis** for communication with public authorities (state).
4. **Qualified electronic signature – QES (*kvalifikovaný elektronický podpis*)** = advanced signature **created by a qualified electronic signature creation device (QSCD)** **and based on a qualified certificate** for electronic signatures. **Legal effect equivalent to a handwritten signature** in all EU member states (art. 25(2)), and mutually recognized.

Formats: **PAdES** (PDF), **XAdES** (XML), **CAdES** (CMS/PKCS#7), **ASiC** (container) – with levels B (basic), T (with timestamp), LT (long-term – includes validation data: certificates, CRL/OCSP), LTA (long-term with archive timestamps).

### 14.3 Qualified certificate, QSCD, qualified seal
- **Qualified certificate for electronic signature (*kvalifikovaný certifikát*)** – issued **only to a natural person**, by a **qualified trust service provider**, meeting Annex I requirements: indication that it's qualified (QCStatement), identification of the QTSP, name/pseudonym of the signatory, validation data (public key), validity period, identity code, advanced signature/seal of the QTSP, location of status service (CRL/OCSP)… Issuance requires **verification of identity** – physical presence or equivalent assurance (e.g. eID at level high/substantial). Czech QTSPs: **PostSignum, I.CA, eIdentity**.
- **Qualified electronic signature creation device – QSCD (*kvalifikovaný prostředek pro vytváření elektronických podpisů*)** – certified hardware (smart card, USB token, HSM) that ensures: the private key is **unique**, **secret**, **cannot be derived/extracted**, protected against forgery, usable only by the legitimate signatory (PIN), doesn't alter the data to be signed. Certified according to Common Criteria (EAL4+ protection profiles EN 419211); listed by the Commission. Since eIDAS also **remote QSCD** – key in the provider's HSM, signer authorizes remotely (cloud signing, e.g. with 2FA) – gaining importance (eIDAS 2.0 wallets).
- **Electronic seal (*elektronická pečeť*)** – like a signature but for a **legal person** (organization) – guarantees **origin and integrity** of documents (invoices, official decisions, automated outputs from an IS) without a specific human signing. Levels: seal, **advanced seal (*zaručená pečeť*)**, **qualified seal (*kvalifikovaná elektronická pečeť*)** = advanced seal created by **QSCD (qualified seal creation device)** with a **qualified certificate for electronic seal** → presumption of integrity and correctness of origin. Czech: *uznávaná elektronická pečeť* for public authorities (e.g. documents issued by offices, datové schránky outputs).
- **QWAC** – qualified website authentication certificate.

### 14.4 Time stamps (*časová razítka / elektronické časové značky*)
**What:** a data structure signed by a **Time Stamping Authority (TSA)** that proves that **certain data existed at a certain time** (and hasn't changed since). Protocol **RFC 3161 (TSP)**:
1. Client computes **hash** of the document (or of the signature) and sends it to the TSA (the TSA never sees the document → confidentiality).
2. TSA appends **trusted time** (synchronized with UTC, e.g. NTP/GPS, audited), serial number, policy, and **signs** it with its private key.
3. Client stores the **time-stamp token** with the document.
- **Qualified electronic time stamp (*kvalifikované elektronické časové razítko*)** – from QTSP; presumption of accuracy of date/time and integrity of data (art. 41).

**Why / what problems they solve:**
1. **Proving when a signature was made** – a signature itself contains only the time from the signer's computer (can be faked). Without timestamp you can't tell if the document was signed **before the certificate expired or was revoked**.
2. **Validity after certificate expiration/revocation** – certificate valid ~1 year; if the key is later compromised and the certificate revoked, was the signature made before compromise? A timestamp proves it was signed while the certificate was valid → signature stays verifiable (**long-term validation**, AdES-T/LT).
3. **Algorithm aging / long-term archiving (*digitální kontinuita*)** – algorithms weaken over time (SHA-1, RSA-1024). **Re-timestamping** (archive timestamps, chained) with stronger algorithms before the old ones are broken keeps evidence valid for decades (PAdES-LTA, ASiC-E with ERS – Evidence Record Syntax RFC 4998). Czech archives/spisová služba require this (*převzetí, konverze, re-timestamping*).
4. **Proof of existence / priority** – intellectual property, patents, contracts (proof that you had the document at time T), audit logs, deadlines (tender submission), lottery, code signing (signed software remains valid after code-signing cert expires if timestamped).
5. **Non-repudiation** – author can't claim the document was signed after he reported his key as lost.
- Alternatives: blockchain anchoring (OpenTimestamps), linked timestamping.

### Answer skeleton
eIDAS (910/2014, 2016, two pillars, QTSP, trusted list, 297/2016 Sb., eIDAS 2.0 wallet) → types of signatures (simple, advanced – 4 requirements, CZ uznávaný, qualified = handwritten) → qualified certificate (natural person, identity check), QSCD (key unextractable, certified, remote), seal (legal person) → time stamps: what (RFC 3161 – hash to TSA), qualified, problems solved (signature time vs. expiry/revocation, long-term validity & re-timestamping, proof of existence).

### Likely follow-ups
- *Difference signature vs seal?* Natural person vs legal person; seal = origin & integrity.
- *Why send only a hash to TSA?* Confidentiality + size.
- *What happens to a signed PDF after the certificate expires?* Still valid if timestamped & LTV info embedded.

---

[← Previous](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [Contents](README.md) · [Next →](15-identita-a-identifikace.md)
