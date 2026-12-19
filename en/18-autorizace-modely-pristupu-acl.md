[← Previous](17-vicefaktorova-autentizace.md) · [Contents](README.md) · [Next →](19-ldap-centralizovana-autentizace.md) · [🇨🇿 Česká verze](../cs/18-autorizace-modely-pristupu-acl.md)

# 18. Autorizace, modely přístupu, ACL

> *Autorizace. Bezpečnostní modely, Bell-LaPadula, Biba. Modely přístupu: DAC, MAC. ACL. Řízení přístupu na základě rolí (RBAC) a atributů (ABAC). Přístupová práva ve vybraném operačním systému.*

### 18.1 Authorization
- **Authorization (*autorizace*)** = deciding **what an authenticated subject is allowed to do** – which operations (read, write, execute, delete, approve) on which objects (files, records, APIs). Follows authentication.
- Terms: **subject** (user, process – active entity), **object** (file, DB table, device – passive resource), **access right / permission** (operation), **access control policy**, **reference monitor** (component that mediates *every* access – must be tamper-proof, always invoked, verifiable/small).
- **Access control matrix** (Lampson 1971): rows = subjects, columns = objects, cells = rights. Too large and sparse to store directly → stored either by **columns = ACL** (per object: who can do what) or by **rows = capabilities** (per subject: tokens/tickets listing what it can access – e.g. Kerberos tickets, OAuth tokens, file descriptors).
- Principles: **least privilege**, **need to know**, **separation of duties** (one person can't both create and approve a payment), **default deny**, complete mediation.
- Common Criteria (ISO 15408) – evaluation of security products (EAL1–7) against protection profiles; lecture mentions it with security models (Orange Book TCSEC classes D–A1 historically).

### 18.2 Security models
Formal models of security policies – mostly from the military world (multilevel security, MLS).

**Bell–LaPadula (BLP, 1973, US DoD) – protects CONFIDENTIALITY**
- Subjects have **clearances**, objects have **classifications** – levels (Unclassified < Confidential < Secret < Top Secret) + categories/compartments (need-to-know: NATO, Nuclear…). Czech: Vyhrazené < Důvěrné < Tajné < Přísně tajné.
- Rules:
  - **Simple security property – "no read up" (NRU)**: subject can read an object only if its clearance ≥ object's classification.
  - **\*-property (star property) – "no write down" (NWD)**: subject can write only to objects at its level or higher → prevents leaking secret info to lower levels (even by a Trojan horse running with high clearance).
  - Discretionary security property – also an access matrix (DAC) must allow it.
- Weaknesses: ignores integrity (a low user can write up and overwrite top secret data – blind write), covert channels, **tranquility** principle (levels don't change), needs trusted subjects for declassification.

**Biba (1977) – protects INTEGRITY** (dual of BLP)
- Integrity levels (high = trustworthy data/subjects).
- **Simple integrity property – "no read down"**: subject must not read objects of lower integrity (would be contaminated by untrustworthy data).
- **\*-integrity property – "no write up"**: subject must not write to objects of higher integrity (untrusted subject can't corrupt trusted data).
- Invocation property: can't invoke higher-integrity subjects.
- Example: Windows **Mandatory Integrity Control** (integrity levels Low/Medium/High/System – browser sandbox at Low can't write to user files at Medium; **UAC**).
- Mnemonic: **BLP: "read down, write up"** (confidentiality); **Biba: "read up, write down"** (integrity) – opposite.
- Other models: **Clark–Wilson** (commercial integrity – well-formed transactions, separation of duties, CDIs/TPs/IVPs), **Chinese Wall / Brewer–Nash** (conflict of interest – consultant who saw Bank A's data can't access Bank B), Harrison–Ruzzo–Ullman, lattice-based models.

### 18.3 Access control models
**DAC – Discretionary Access Control (*volitelné řízení přístupu*)**
- The **owner** of an object decides who has access (at his discretion) – can grant/revoke rights to others.
- Implemented with ACLs / permission bits: **Unix file permissions**, Windows NTFS, Google Drive sharing.
- Pros: flexible, simple, user-friendly. Cons: hard to enforce organization-wide policy; **Trojan horse problem** – programs run with the user's rights and can copy data elsewhere (rights propagate with copies); errors by owners (sharing too widely).

**MAC – Mandatory Access Control (*povinné řízení přístupu*)**
- Access decided by a **system-wide policy set by a central authority (security administrator)**, based on **security labels** of subjects and objects; **users (even owners) cannot change it**.
- Implementations: military MLS (BLP), **SELinux** (type enforcement – every process & file has a context `user:role:type:level`; policy says which types can access which – e.g. `httpd_t` can read only `httpd_sys_content_t`; Android uses SELinux), **AppArmor** (path-based profiles; Ubuntu), Windows MIC, Trusted Solaris.
- Pros: strong, consistent, contains compromised processes (root-owned web server still confined). Cons: complex, rigid, administratively expensive.
- DAC and MAC are usually **combined** (Linux: DAC permissions checked, then SELinux).

**ACL – Access Control List (*seznam řízení přístupu*)**
- List attached to an object: entries (**ACE – Access Control Entries**) of *subject (user/group) → allowed/denied permissions*.
- E.g. NTFS: `VSE\students: Read & Execute; VSE\admins: Full Control; Deny: guest`. POSIX ACLs on Linux (`setfacl -m u:alice:rw file`, `getfacl`). Network ACLs on routers/firewalls (permit/deny by IP/port – different meaning, same concept). Cloud: S3 bucket ACLs.
- Pros: easy to see/change who has access to an object; revocation per object easy. Cons: hard to answer "what can user X access?" (must scan all objects), management at scale; order of evaluation (deny before allow in Windows; first match in network ACLs).

**RBAC – Role-Based Access Control (*řízení přístupu na základě rolí*)**
- Permissions are assigned to **roles** (job functions: student, teacher, study officer, accountant, admin); users are assigned to roles; users get permissions through roles. (NIST RBAC standard: core, hierarchical – senior roles inherit, constrained – **separation of duties** static/dynamic.)
- E.g. InSIS: role *student* can enrol in courses and see own grades; *vyučující* can enter grades for own courses; *studijní referentka* edits study records. Active Directory groups, Kubernetes RBAC, database roles, cloud IAM roles.
- Pros: scales well, matches organization structure, easy onboarding/offboarding (change role, not hundreds of permissions), audit-friendly, supports least privilege. Cons: **role explosion** (too many fine-grained roles), static – can't express context (time, location, ownership of a specific record).

**ABAC – Attribute-Based Access Control (*řízení přístupu na základě atributů*)**
- Decision based on **policies evaluating attributes** of the **subject** (department, clearance, role, employment status), **object/resource** (owner, classification, type, project), **action** (read/write), and **environment/context** (time, location, device compliance, risk score).
- E.g. "Doctors may read records of patients **in their own department** during their shift from a **managed device**"; "a teacher may edit grades only for courses he teaches and only until the end of the exam period".
- Standards: **XACML** (policy language; architecture PEP – Policy Enforcement Point, PDP – Decision Point, PIP – Information Point, PAP – Administration Point), cloud policies (AWS IAM conditions, Azure conditional access), OPA/Rego, Cedar.
- Pros: very fine-grained, dynamic, context-aware, fewer roles, fits **zero trust**. Cons: complex to design, debug and audit ("who has access to X?" is hard), performance, attribute quality.
- Also: **ReBAC** (relationship-based – Google Zanzibar, "owner of the folder"), rule-based access control (firewalls).

### 18.4 Access rights in a selected OS (choose Linux – you used it in exercises)
**Linux/Unix (DAC):**
- Every file/directory has **owner (user)**, **group**, and permissions for **u (user/owner), g (group), o (others)**: **r** (read), **w** (write), **x** (execute).
  - For **directories**: r = list names, w = create/delete/rename entries (even files you don't own!), x = enter/traverse (`cd`, access files inside).
- `ls -l` → `-rwxr-x--- 1 david students 1234 file.sh`. Octal: r=4, w=2, x=1 → `chmod 750 file.sh`, `chmod u+x`, `chown user:group file`, `chgrp`.
- **umask** – default permission mask for new files (022 → files 644, dirs 755).
- **Special bits**: **SUID** (4000 – program runs with the **owner's** privileges, e.g. `/usr/bin/passwd` runs as root to modify `/etc/shadow`; security risk if a SUID root binary is buggy), **SGID** (2000 – runs with group's privileges; on directory: new files inherit the directory's group), **sticky bit** (1000 – on directory: only owner can delete their files – `/tmp` shows `drwxrwxrwt`).
- **root (UID 0)** bypasses DAC checks; privilege escalation via **sudo** (`/etc/sudoers`, group `sudo`/`wheel` – least privilege with logging), `su`.
- Users & groups: `/etc/passwd`, `/etc/group`, `/etc/shadow` (password hashes, readable only by root – 640/600), `id`, `groups`.
- **POSIX ACLs** (`setfacl`/`getfacl`, `+` in ls output) for finer grants.
- **Capabilities** (`CAP_NET_BIND_SERVICE` – bind port <1024 without full root; `setcap`), splitting root's power.
- **MAC layer**: SELinux (`ls -Z`, enforcing/permissive), AppArmor.
- SSH-relevant: `~/.ssh` must be 700, `authorized_keys` 600, private keys 600 – sshd refuses keys with too open permissions (**StrictModes**).
**Windows (if asked):** NTFS ACLs with ACEs (allow/deny; Full control, Modify, Read & execute, List, Read, Write), inheritance from parent folders, owner, SIDs, groups (Administrators, Users), share permissions vs NTFS permissions (most restrictive wins), UAC (admin runs with filtered token), Mandatory Integrity Control (Biba-like), privileges (SeDebugPrivilege…), Active Directory group policies.

### Answer skeleton
Authorization definition, subject/object/right, reference monitor, access matrix → ACL vs capabilities → BLP (NRU, NWD, confidentiality) & Biba (no read down, no write up, integrity) + mnemonic, Clark-Wilson/Chinese Wall → DAC (owner, Trojan problem) vs MAC (labels, SELinux) → ACL details → RBAC (roles, pros, role explosion) → ABAC (attributes, XACML PEP/PDP, context) → Linux permissions (rwx, octal, dirs, SUID/SGID/sticky, root/sudo, ACLs, SELinux).

---

[← Previous](17-vicefaktorova-autentizace.md) · [Contents](README.md) · [Next →](19-ldap-centralizovana-autentizace.md)
