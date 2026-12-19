[← Previous](05-vpn.md) · [Contents](README.md) · [Next →](07-zakon-o-kyberneticke-bezpecnosti.md) · [🇨🇿 Česká verze](../cs/06-bezpecnost-informaci-analyza-rizik.md)

# 6. Bezpečnost informací, analýza rizik

> *Bezpečnost informací: důvěrnost, integrita a dostupnost. Hrozby, zranitelnosti, dopady, rizika, opatření, chráněná aktiva. Analýza bezpečnostních rizik.*

### 6.1 CIA triad
- **Confidentiality (*důvěrnost*)** – information is accessible only to authorized subjects. Means: encryption, access control, classification. Breach: data leak, eavesdropping.
- **Integrity (*integrita*)** – information is accurate and complete, not modified in an unauthorized/undetected way. Means: hashes, MACs, digital signatures, access control, versioning, input validation. Breach: tampering, unauthorized changes, corruption.
- **Availability (*dostupnost*)** – information/services are available to authorized users when needed. Means: redundancy, backups, DDoS protection, BCP/DRP, monitoring, capacity. Breach: DDoS, ransomware, hardware failure, power outage.
- Extended attributes: **authenticity** (*autenticita*), **non-repudiation** (*nepopiratelnost*), **accountability** (*odpovědnost*, audit trail), reliability. Parkerian hexad adds possession/control and utility.
- **Information security** (ISO/IEC 27000) = preservation of C, I, A of information (in any form – paper, verbal, electronic); **cyber security** = security of cyberspace/ICT.

### 6.2 Key terms (very important – define precisely)
- **Asset (*aktivum*)** – anything of value to the organization: **primary assets** (information, business processes/services) and **supporting assets** (hardware, software, networks, people, premises, suppliers). Assets have an owner (*garant aktiva*) and value expressed via impact on C/I/A.
- **Threat (*hrozba*)** – a potential cause of an unwanted incident that may harm assets (e.g. hacker attack, malware, fire, flood, employee error, theft, power outage). Sources: natural, human intentional/unintentional, technical. *Threat agent* = who/what realizes it.
- **Vulnerability (*zranitelnost*)** – weakness of an asset or control that can be **exploited** by a threat (unpatched software, weak password, missing backup, untrained staff, building in flood zone). CVE database, CVSS scoring.
- **Impact (*dopad*)** – the consequence/damage of a realized threat on the organization (financial loss, reputational damage, legal penalties, harm to people, operational disruption).
- **Risk (*riziko*)** – the possibility that a threat exploits a vulnerability and causes impact; ISO 27005: *effect of uncertainty on objectives*. Typically **Risk = Likelihood (probability) × Impact**, or **Risk = f(asset value, threat, vulnerability)**, e.g. R = A × T × V.
- **Control / countermeasure (*opatření*)** – a measure that reduces risk (reduces likelihood or impact): **by type** – preventive, detective, corrective, deterrent, recovery, compensating; **by nature** – technical (firewall, encryption), organizational/administrative (policies, training, procedures), physical (locks, guards). ISO 27002 catalogue (93 controls in 2022: organizational, people, physical, technological).
- **Residual risk (*zbytkové riziko*)** – remaining risk after applying controls; must be **accepted by management**.
- **Security incident** – event that has (or likely has) compromised security.

Relationship chain to say aloud: *threat agent → exploits → vulnerability → of asset → causing impact → risk; controls reduce vulnerability/likelihood/impact.*

### 6.3 Risk analysis (*analýza rizik*)
Part of **risk management** (ISO/IEC 27005, ISO 31000, NIST SP 800-30). Steps:
1. **Establish context & scope** – what systems/processes, criteria for risk acceptance.
2. **Identify assets** and their owners; **value them** (impact of loss of C/I/A – scale e.g. 1–4/1–5: low, medium, high, critical).
3. **Identify threats** for each asset (catalogues: ISO 27005 annex, BSI IT-Grundschutz, NÚKIB vyhláška lists threats & vulnerabilities).
4. **Identify vulnerabilities** and existing controls.
5. **Estimate likelihood and impact → determine risk level** (risk matrix / heat map).
6. **Evaluate risks** – compare with acceptance criteria, prioritize.
7. **Risk treatment** (*zvládání rizik*) – 4 options:
   - **Mitigate/reduce (*snížení*)** – apply controls.
   - **Transfer/share (*přenesení*)** – insurance, outsourcing, contracts.
   - **Avoid (*vyhnutí se*)** – stop the risky activity.
   - **Accept (*akceptace*)** – consciously accept (when cost of control > expected loss).
8. **Risk treatment plan**, Statement of Applicability (SoA in ISO 27001), implementation, **monitoring and review** – periodic, cyclic (PDCA).

**Qualitative vs. quantitative:**
- **Qualitative** – scales (low/medium/high), expert judgement, risk matrix. Easier, subjective. Most common (and what the Czech decree uses).
- **Quantitative** – money: **SLE** (Single Loss Expectancy) = Asset Value × Exposure Factor; **ARO** (Annualized Rate of Occurrence); **ALE = SLE × ARO** (Annualized Loss Expectancy). Control is worth it if its annual cost < reduction of ALE. Precise-looking, but hard to get data.
- Methods/tools: CRAMM, OCTAVE, FMEA, ISO 27005, NIST RMF, FAIR, NÚKIB methodology.

**Czech decree (vyhláška o bezpečnostních opatřeních)** uses scales for asset value (*nízká, střední, vysoká, kritická*), threats and vulnerabilities (*nízká, střední, vysoká, kritická*), and risk = impact × threat × vulnerability.

### 6.4 Related context (from the lecture "Bezpečnost informací")
- **Standards**: ISO/IEC 27001 (ISMS requirements – certifiable), 27002 (controls), 27005 (risk), ISO 22301 (business continuity), NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover), COBIT, Common Criteria (ISO 15408), PCI DSS.
- **ISMS** – Information Security Management System, PDCA cycle (Plan–Do–Check–Act).
- **Security policy** (*bezpečnostní politika*) – top management commitment.
- **Business continuity** – BIA (Business Impact Analysis), **RTO** (Recovery Time Objective – max downtime), **RPO** (Recovery Point Objective – max data loss), **MTPD**; BCP & DRP; backups 3-2-1 rule.
- Principles: least privilege, defence in depth, separation of duties, need to know, security by design / by default, fail secure.

### Answer skeleton
CIA definitions + examples of breach and controls → extended attributes → terms: asset, threat, vulnerability, impact, risk (formula), control types, residual risk → risk analysis steps → qualitative vs quantitative (ALE) → treatment options → standards (ISO 27001/27005, Czech decree).

### Likely follow-ups
- *Difference threat vs vulnerability?* Threat = what can happen; vulnerability = weakness enabling it. Without vulnerability a threat can't cause harm.
- *Who accepts residual risk?* Management / asset owner.
- *Example of each CIA breach.*

---

[← Previous](05-vpn.md) · [Contents](README.md) · [Next →](07-zakon-o-kyberneticke-bezpecnosti.md)
