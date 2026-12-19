[← Previous](18-autorizace-modely-pristupu-acl.md) · [Contents](README.md) · [Next →](20-firewally-zero-trust-network.md) · [🇨🇿 Česká verze](../cs/19-ldap-centralizovana-autentizace.md)

# 19. LDAP, centralizovaná autentizace

> *LDAP – adresářová služby X.500, struktura, schéma, operace. Centralizovaná autentizace – přínosy, nevýhody proti SSO.*

### 19.1 Directory services & X.500
- **Directory service (*adresářová služba*)** – specialized distributed database optimized for **reading/searching** (many reads, few writes), storing information about **objects** of an organization: users, groups, computers, printers, organizational units, certificates, contact data. A "phone book" of the organization + central identity store.
- **X.500** – ITU-T/ISO standard series (1988) for global distributed directories: data model (Directory Information Tree, DNs, object classes), **DAP** (Directory Access Protocol – heavy, OSI stack), DSP (between servers), DISP (replication); **X.509** (certificates) originates from it (certificates bind keys to X.500 names – that's why certificates have DNs like `CN=…, O=…, C=CZ`).
- **LDAP – Lightweight Directory Access Protocol** – simplified version of DAP running over **TCP/IP**; current **LDAPv3 (RFC 4510–4519)**; port **389** (plain or with **StartTLS**), **636 – LDAPS** (LDAP over TLS). Implementations: **OpenLDAP**, **Microsoft Active Directory** (LDAP + Kerberos + DNS + Group Policy), 389 Directory Server/FreeIPA, Apache DS, Novell eDirectory, Oracle; cloud: Entra ID (not native LDAP), JumpCloud.

### 19.2 Structure (data model)
- Data organized in a hierarchical tree – **DIT (Directory Information Tree)**.
- **Entry (*záznam*)** = node, a collection of **attributes** (name: one or more values) – e.g. `cn: Jan Novák`, `mail: jan.novak@vse.cz`, `uid: novj00`, `userPassword: {SSHA}…`, `memberOf`.
- **DN – Distinguished Name** – unique full path of the entry from the leaf to the root: `uid=novj00,ou=students,ou=people,dc=vse,dc=cz`.
- **RDN – Relative DN** – the leftmost component (`uid=novj00`), unique among siblings.
- Common attribute types: `dc` (domain component), `o` (organization), `ou` (organizational unit), `c` (country), `cn` (common name), `sn` (surname), `givenName`, `uid` (user id), `mail`, `telephoneNumber`, `objectClass`, `member`.
- Tree design: by DNS domain (`dc=vse,dc=cz`) or geography/organization (`o=VSE,c=CZ`); branches for people, groups, services, computers.
- Data exchange format: **LDIF** (LDAP Data Interchange Format):
```
dn: uid=novj00,ou=people,dc=vse,dc=cz
objectClass: inetOrgPerson
objectClass: posixAccount
uid: novj00
cn: Jan Novák
sn: Novák
mail: jan.novak@vse.cz
uidNumber: 10001
gidNumber: 100
homeDirectory: /home/novj00
```

### 19.3 Schema
- Defines **which object classes and attribute types exist**, their syntax and rules (like a DB schema).
- **Attribute types**: name, OID (unique object identifier, e.g. 2.5.4.3 = cn), syntax (string, integer, DN, binary…), matching rules (case-insensitive equality, substring, ordering), single/multi-valued.
- **Object classes**: set of **MUST** (mandatory) and **MAY** (optional) attributes; types: **structural** (defines the basic kind of entry – person, organizationalUnit; each entry has exactly one structural chain), **auxiliary** (adds attributes – posixAccount, shadowAccount), **abstract** (`top`).
  - Inheritance: `top → person → organizationalPerson → inetOrgPerson`.
- Standard schemas: core, cosine, inetorgperson, nis (posixAccount for Unix login), AD schema (user, group, computer); extensible with custom schema (e.g. eduPerson for academic federations – eduPersonAffiliation: student/faculty/staff).
- Schema checking – server rejects entries violating it.

### 19.4 Operations
- **Bind** – authenticate to the directory: **anonymous**, **simple bind** (DN + password – **sent in clear unless TLS!**), **SASL** (GSSAPI/Kerberos, EXTERNAL = client certificate, DIGEST-MD5 obsolete). **Unbind** – close session.
- **Search** – parameters: **base DN** (where to start), **scope** (base – only that entry; one – one level; sub – whole subtree), **filter** (prefix notation, RFC 4515: `(&(objectClass=person)(|(uid=novj00)(mail=jan*)))`, operators `& | ! = ~= >= <= *` presence/substring), attributes to return, size/time limits.
- **Compare** – check if an entry has attribute=value (e.g. password check without reading it).
- **Add**, **Delete**, **Modify** (add/delete/replace attribute values), **ModifyDN / ModRDN** (rename/move entry).
- **Abandon** (cancel request), **Extended operations** – **StartTLS**, Password Modify, WhoAmI.
- Tools: `ldapsearch -x -H ldaps://ldap.vse.cz -b "dc=vse,dc=cz" "(uid=novj00)" cn mail`, `ldapadd`, `ldapmodify`, Apache Directory Studio.
- **Access control** within the directory (ACIs/olcAccess): who may read which attributes (e.g. `userPassword` only for self & admins – auth only).
- **Replication** (multi-master, master–slave) for availability, referrals.
- Security issues: **LDAP injection** (unescaped user input in filters, e.g. `*)(uid=*))(|(uid=*`), anonymous bind leaking user lists, cleartext simple bind (use LDAPS/StartTLS), password storage format (`{SSHA}` weak → better `{ARGON2}`/`{CRYPT}`).

### 19.5 Centralized authentication
- **One central identity store** (LDAP/AD, RADIUS, Kerberos KDC, TACACS+) holding user accounts and credentials; **many applications/systems verify users against it** – same username and password everywhere.
- Typical LDAP authentication flow in an app: (1) user enters username + password **into the application**; (2) app binds with a service account and **searches** for the user's DN (`(uid=novj00)`); (3) app attempts **bind as that DN with the user's password** → success = authenticated; (4) optionally reads group membership for authorization.
- Linux login via LDAP: PAM + NSS (`sssd`, `nslcd`); Wi-Fi/VPN via **RADIUS** (eduroam: RADIUS hierarchy + EAP); network devices via TACACS+; Windows domain via Kerberos/AD.

**Benefits:**
- **One account & password per user** – fewer passwords → less reuse/writing down.
- **Central administration** – creating, changing, **disabling** accounts in one place (immediate deprovisioning of leaving employees/students); central password policy (length, blocklist, lockout).
- Consistent identity data (names, emails, groups) across systems; group-based authorization (RBAC).
- **Central auditing/logging** of authentication; easier compliance.
- Password change in one place applies everywhere.

**Disadvantages compared to SSO:**
- **Every application receives the user's password in plaintext** (the user types it into each app, which forwards it to LDAP) → a compromised/malicious application or log can steal credentials valid for **all** systems; phishing surface larger (users are used to entering the same password everywhere).
- **User must log in separately to each application** (same password, but repeated authentication) – no "log in once".
- **MFA hard to add** – LDAP bind supports password only; each app would need its own MFA integration; SSO can enforce MFA centrally at the IdP.
- Applications must reach the directory directly (network access to LDAP, firewall rules, service-account credentials stored in each app) – not suitable across organizations/internet; SSO works via the browser and federates across organizations (SAML/OIDC).
- Password changes/lockouts propagate to everything (brute-force on one app can lock account everywhere).
- **Common disadvantages of both**: central point of failure (directory down = nobody logs in → replication), central target for attackers.
- Note: SSO usually *uses* centralized authentication behind the IdP (IdP verifies against LDAP/AD) – they complement each other.

### Answer skeleton
Directory service definition → X.500 (DAP, relation to X.509) → LDAP (v3, ports, implementations, AD) → structure (DIT, entry, attribute, DN/RDN, LDIF example) → schema (object classes MUST/MAY, structural/auxiliary, attribute types, OIDs) → operations (bind types, search base/scope/filter, add/modify/delete/modrdn/compare, StartTLS) → security (cleartext bind, LDAP injection) → centralized auth (flow, PAM/sssd, RADIUS) → benefits → disadvantages vs SSO (password to every app, no single login, MFA).

---

[← Previous](18-autorizace-modely-pristupu-acl.md) · [Contents](README.md) · [Next →](20-firewally-zero-trust-network.md)
