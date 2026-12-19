[← Previous](06-bezpecnost-informaci-analyza-rizik.md) · [Contents](README.md) · [Next →](08-cile-kryptografie-steganografie.md) · [🇨🇿 Česká verze](../cs/07-zakon-o-kyberneticke-bezpecnosti.md)

# 7. Zákon o kybernetické bezpečnosti

> *Zákon o kybernetické bezpečnosti a související vyhlášky. Kybernetická bezpečnostní událost a kybernetický bezpečnostní incident.*

> ⚠️ **Important – the law changed recently.** The original act **181/2014 Sb.** (effective 1 Jan 2015) has been replaced by a **new Cybersecurity Act implementing the EU NIS2 directive (2022/2555)**. It was published as **No. 264/2025 Sb.** and took effect on **1 Nov 2025**, together with new implementing decrees. Know both (the teacher may ask about either). Main implementing decrees: **408/2025 Sb.** (regulated services), **409/2025 Sb.** (security measures – higher-obligation regime), **410/2025 Sb.** (security measures – lower-obligation regime). There is a 1-year transition period for implementing the measures.

### 7.1 Purpose and authorities
- The law regulates the duties of selected organizations to ensure **cybersecurity** of their networks and information systems, and defines the powers of the state.
- **NÚKIB** – *Národní úřad pro kybernetickou a informační bezpečnost* (National Cyber and Information Security Agency, Brno; independent since 2017, previously part of NBÚ). Regulator and supervisor, runs **GovCERT.CZ** (government CERT), issues **warnings** (*varování*), **reactive measures** (*reaktivní opatření*), and **protective measures** (*ochranná opatření*), performs inspections, imposes fines, can declare a **state of cyber danger** (*stav kybernetického nebezpečí*).
- **National CERT** – operated by **CZ.NIC (CSIRT.CZ)** under a contract with NÚKIB – for the private/non-regulated sector.
- **Other CERT/CSIRT teams** – sectoral, corporate, university (CESNET-CERTS).

### 7.2 Old law 181/2014 Sb. (for context)
Obliged entities: providers of electronic communications, administrators of **critical information infrastructure (KII)**, **významný informační systém (VIS)** (important public administration IS), **provozovatelé základních služeb (OZS)** (operators of essential services, from NIS1 directive), digital service providers.

Implementing decrees (old):
- **Vyhláška 82/2018 Sb.** – *o kybernetické bezpečnosti* – security measures (organizational and technical), incident types & reporting, reactive measures, documentation (the main one; contains the risk-analysis methodology and asset/threat/vulnerability scales, annexes with list of threats and vulnerabilities).
- **Vyhláška 317/2014 Sb.** – významné informační systémy and their criteria.
- **Vyhláška 437/2017 Sb.** – criteria for operators of essential services.
- **Nařízení vlády 432/2010 Sb.** – criteria for critical infrastructure.

### 7.3 New law (NIS2) – key ideas
- Much wider scope: thousands of organizations (estimated ~6,000+, previously ~400) in **many sectors** (energy, transport, banking, healthcare, water, digital infrastructure, ICT service management, public administration, space, postal, waste, chemicals, food, manufacturing, digital providers, research…).
- Entities provide **regulated services** (*regulované služby*) and fall into two regimes based on sector and size (medium/large enterprise criteria – 50+ employees or >€10M turnover; large 250+ / €50M):
  - **Režim vyšších povinností** (higher obligations ≈ NIS2 "essential entities") – detailed security measures similar to the old decree.
  - **Režim nižších povinností** (lower obligations ≈ "important entities") – simpler, basic measures.
- **Self-registration** (*samoidentifikace*): organizations must assess themselves whether they fall under the law and **register with NÚKIB** (portal) within a set period.
- **Management responsibility** – top management (*statutární orgán*) is responsible, must undergo training; personal liability.
- **Supply chain security** – evaluating suppliers; NÚKIB can restrict risky suppliers ("high-risk vendors" mechanism, e.g. due to foreign state influence).
- **Incident reporting** for a **významný kybernetický bezpečnostní incident** (significant incident): **early warning within 24 h** (*prvotní hlášení*), **incident notification within 72 h** (*hlášení*), **final report within 1 month**. Report to NÚKIB (or the National CERT for lower regime).
- **Sanctions** – fines up to **€10 M or 2 % of worldwide turnover** (higher regime) and **€7 M or 1.4 %** (lower regime).
- Implementing decrees (new, 2025): decree on **regulated services** (criteria for which services are regulated), decree on **security measures for the higher-obligation regime**, decree on **security measures for the lower-obligation regime** (the latter two replace 82/2018) – respectively **408/2025, 409/2025 and 410/2025 Sb.**; plus 411/2025 Sb. (security levels of public administration information systems) and 412/2025 Sb. (cloud computing in public administration).

### 7.4 Security measures required (both old and new, in general)
**Organizational:** ISMS, risk management (asset evaluation, risk analysis), security policy & documentation, organizational security (roles – *manažer kybernetické bezpečnosti, architekt, auditor, garant aktiva*, committee), supplier management, HR security & awareness training, change management, access control, acquisition/development/maintenance, incident handling, business continuity, audits.
**Technical:** physical security, network security (segmentation), protection of communication between networks, identity verification (MFA), access rights management, malware protection, logging of activities, detection of cyber security events (IDS), collection & evaluation of events (SIEM), application security, cryptographic means, availability assurance (backups, redundancy), security of industrial/control systems.

### 7.5 Event vs. incident (definitions – memorize!)
- **Kybernetická bezpečnostní událost (cyber security event)** – an event that **may cause** a breach of security of information in information systems, or a breach of security of services or of security and integrity of electronic communication networks. → *potential* (e.g. port scan, failed login attempts, detected malware that was blocked, suspicious log entry).
- **Kybernetický bezpečnostní incident (cyber security incident)** – a **breach** of security of information in information systems, or of services/networks, **as a result of a cyber security event** → *actual* compromise of C, I or A (e.g. successful ransomware encryption, data leak, successful DDoS taking a service down, account takeover).
- New law: **incident** = event that **compromised** the availability, authenticity, integrity or confidentiality of data or services; **významný incident** (significant) = caused or may cause serious operational disruption or financial loss, or affected other persons with considerable material/non-material damage → mandatory reporting.
- Every incident starts as an event; not every event is an incident. **Detection** of events (IDS, SIEM, logs) → **evaluation** → if incident → **handling** (classification, containment, eradication, recovery, lessons learned) & **reporting**.
- Old law incident types (vyhláška 82/2018): unauthorized access, malicious code, DoS/DDoS, information gathering, breach of information security (leak), fraud, unavailability caused by non-malicious factors, etc.

### Answer skeleton
Purpose of the law → NÚKIB + CERTs (GovCERT, National CERT CZ.NIC) → old law 181/2014 (obliged entities, decree 82/2018) → new NIS2 law (264/2025, regimes, self-registration, management responsibility, reporting 24h/72h/1 month, fines) → required measures (org./tech.) → event vs. incident definitions with examples → reactive measures/warnings.

### Likely follow-ups
- *Example of an event that isn't an incident.* Blocked brute-force SSH attempts on your bisXXX server.
- *Who issues warnings and reactive measures?* NÚKIB (e.g. warning against Huawei/ZTE 2018, Kaspersky 2022).
- *Does VŠE fall under the law?* Universities may (research/higher education is in scope of NIS2 in some form) – answer carefully.

---

[← Previous](06-bezpecnost-informaci-analyza-rizik.md) · [Contents](README.md) · [Next →](08-cile-kryptografie-steganografie.md)
