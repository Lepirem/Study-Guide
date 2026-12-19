[← Předchozí](18-autorizace-modely-pristupu-acl.md) · [Obsah](README.md) · [Další →](20-firewally-zero-trust-network.md) · [🇬🇧 English version](../en/19-ldap-centralizovana-autentizace.md)

# 19. LDAP, centralizovaná autentizace

> *LDAP – adresářová služby X.500, struktura, schéma, operace. Centralizovaná autentizace – přínosy, nevýhody proti SSO.*

### 19.1 Adresářové služby a X.500
- **Adresářová služba** (*directory service*) – specializovaná distribuovaná databáze optimalizovaná pro **čtení/vyhledávání** (mnoho čtení, málo zápisů), která uchovává informace o **objektech** organizace: uživatelích, skupinách, počítačích, tiskárnách, organizačních jednotkách, certifikátech, kontaktních údajích. „Telefonní seznam“ organizace + centrální úložiště identit.
- **X.500** – řada standardů ITU-T/ISO (1988) pro globální distribuované adresáře: datový model (Directory Information Tree, DN, třídy objektů), **DAP** (Directory Access Protocol – těžkopádný, zásobník OSI), DSP (mezi servery), DISP (replikace); vychází z něj i **X.509** (certifikáty svazují klíče se jmény X.500 – proto mají certifikáty DN jako `CN=…, O=…, C=CZ`).
- **LDAP – Lightweight Directory Access Protocol** – zjednodušená verze DAP běžící nad **TCP/IP**; aktuálně **LDAPv3 (RFC 4510–4519)**; port **389** (bez šifrování nebo se **StartTLS**), **636 – LDAPS** (LDAP přes TLS). Implementace: **OpenLDAP**, **Microsoft Active Directory** (LDAP + Kerberos + DNS + Group Policy), 389 Directory Server/FreeIPA, Apache DS, Novell eDirectory, Oracle; cloud: Entra ID (nativně ne LDAP), JumpCloud.

### 19.2 Struktura (datový model)
- Data jsou uspořádána do hierarchického stromu – **DIT (Directory Information Tree)**.
- **Záznam** (*entry*) = uzel, soubor **atributů** (jméno: jedna nebo více hodnot) – např. `cn: Jan Novák`, `mail: jan.novak@vse.cz`, `uid: novj00`, `userPassword: {SSHA}…`, `memberOf`.
- **DN – Distinguished Name** – jedinečná úplná cesta k záznamu od listu ke kořeni: `uid=novj00,ou=students,ou=people,dc=vse,dc=cz`.
- **RDN – Relative DN** – komponenta nejvíce vlevo (`uid=novj00`), jedinečná mezi sourozenci.
- Běžné typy atributů: `dc` (domain component), `o` (organizace), `ou` (organizační jednotka), `c` (země), `cn` (common name), `sn` (příjmení), `givenName`, `uid` (ID uživatele), `mail`, `telephoneNumber`, `objectClass`, `member`.
- Návrh stromu: podle DNS domény (`dc=vse,dc=cz`) nebo geografie/organizace (`o=VSE,c=CZ`); větve pro osoby, skupiny, služby, počítače.
- Formát pro výměnu dat: **LDIF** (LDAP Data Interchange Format):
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

### 19.3 Schéma
- Definuje, **jaké třídy objektů a typy atributů existují**, jejich syntaxi a pravidla (jako schéma databáze).
- **Typy atributů**: jméno, OID (jedinečný identifikátor objektu, např. 2.5.4.3 = cn), syntaxe (řetězec, celé číslo, DN, binární…), pravidla porovnávání (rovnost bez ohledu na velikost písmen, podřetězec, řazení), jedno-/vícehodnotové.
- **Třídy objektů**: množina atributů **MUST** (povinných) a **MAY** (volitelných); typy: **strukturální** (definuje základní druh záznamu – person, organizationalUnit; každý záznam má právě jeden strukturální řetězec), **pomocné** (*auxiliary*; přidávají atributy – posixAccount, shadowAccount), **abstraktní** (`top`).
  - Dědičnost: `top → person → organizationalPerson → inetOrgPerson`.
- Standardní schémata: core, cosine, inetorgperson, nis (posixAccount pro přihlášení do Unixu), schéma AD (user, group, computer); rozšiřitelné o vlastní schéma (např. eduPerson pro akademické federace – eduPersonAffiliation: student/faculty/staff).
- Kontrola schématu – server odmítne záznamy, které ho porušují.

### 19.4 Operace
- **Bind** – autentizace k adresáři: **anonymní**, **simple bind** (DN + heslo – **bez TLS se posílá v otevřené podobě!**), **SASL** (GSSAPI/Kerberos, EXTERNAL = klientský certifikát, DIGEST-MD5 zastaralé). **Unbind** – ukončení relace.
- **Search** – parametry: **base DN** (kde začít), **scope** (base – jen daný záznam; one – jedna úroveň; sub – celý podstrom), **filtr** (prefixová notace, RFC 4515: `(&(objectClass=person)(|(uid=novj00)(mail=jan*)))`, operátory `& | ! = ~= >= <= *` přítomnost/podřetězec), atributy, které se mají vrátit, limity velikosti/času.
- **Compare** – ověří, zda má záznam atribut = hodnota (např. kontrola hesla bez jeho čtení).
- **Add**, **Delete**, **Modify** (přidání/odebrání/nahrazení hodnot atributů), **ModifyDN / ModRDN** (přejmenování/přesun záznamu).
- **Abandon** (zrušení požadavku), **Extended operations** – **StartTLS**, Password Modify, WhoAmI.
- Nástroje: `ldapsearch -x -H ldaps://ldap.vse.cz -b "dc=vse,dc=cz" "(uid=novj00)" cn mail`, `ldapadd`, `ldapmodify`, Apache Directory Studio.
- **Řízení přístupu** uvnitř adresáře (ACI/olcAccess): kdo smí číst které atributy (např. `userPassword` jen sám uživatel a správci – jen pro autentizaci).
- **Replikace** (multi-master, master–slave) kvůli dostupnosti, odkazy (*referrals*).
- Bezpečnostní problémy: **LDAP injection** (neescapovaný uživatelský vstup ve filtrech, např. `*)(uid=*))(|(uid=*`), anonymní bind prozrazující seznamy uživatelů, simple bind v otevřené podobě (používat LDAPS/StartTLS), formát ukládání hesel (`{SSHA}` je slabý → lépe `{ARGON2}`/`{CRYPT}`).

### 19.5 Centralizovaná autentizace
- **Jedno centrální úložiště identit** (LDAP/AD, RADIUS, Kerberos KDC, TACACS+) s uživatelskými účty a přihlašovacími údaji; **mnoho aplikací/systémů proti němu ověřuje uživatele** – všude stejné uživatelské jméno a heslo.
- Typický průběh LDAP autentizace v aplikaci: (1) uživatel zadá jméno + heslo **do aplikace**; (2) aplikace se připojí (bind) servisním účtem a **vyhledá** DN uživatele (`(uid=novj00)`); (3) aplikace zkusí **bind jako toto DN s heslem uživatele** → úspěch = autentizován; (4) volitelně načte členství ve skupinách pro autorizaci.
- Přihlášení do Linuxu přes LDAP: PAM + NSS (`sssd`, `nslcd`); Wi-Fi/VPN přes **RADIUS** (eduroam: hierarchie RADIUS serverů + EAP); síťová zařízení přes TACACS+; doména Windows přes Kerberos/AD.

**Přínosy:**
- **Jeden účet a heslo pro každého uživatele** – méně hesel → méně opakovaného používání / zapisování.
- **Centrální správa** – vytváření, změny a **blokování** účtů na jednom místě (okamžité zrušení přístupu odcházejícím zaměstnancům/studentům); centrální politika hesel (délka, blocklist, zablokování).
- Konzistentní identitní data (jména, e-maily, skupiny) napříč systémy; autorizace podle skupin (RBAC).
- **Centrální audit/logování** autentizace; snazší soulad s předpisy.
- Změna hesla na jednom místě platí všude.

**Nevýhody oproti SSO:**
- **Každá aplikace dostává heslo uživatele v otevřené podobě** (uživatel ho zadává do každé aplikace a ta ho předává LDAPu) → kompromitovaná/škodlivá aplikace nebo log může ukrást údaje platné pro **všechny** systémy; větší plocha pro phishing (uživatelé jsou zvyklí zadávat stejné heslo všude).
- **Uživatel se musí přihlašovat do každé aplikace zvlášť** (stejné heslo, ale opakovaná autentizace) – žádné „přihlas se jednou“.
- **MFA se přidává obtížně** – LDAP bind podporuje jen heslo; každá aplikace by potřebovala vlastní integraci MFA; SSO může MFA vynutit centrálně u IdP.
- Aplikace musí na adresář dosáhnout přímo (síťový přístup k LDAPu, pravidla firewallu, údaje servisního účtu uložené v každé aplikaci) – nevhodné napříč organizacemi / přes internet; SSO funguje přes prohlížeč a federuje napříč organizacemi (SAML/OIDC).
- Změny hesel / zablokování se projeví všude (brute-force na jednu aplikaci může zablokovat účet všude).
- **Společné nevýhody obou**: centrální bod selhání (výpadek adresáře = nikdo se nepřihlásí → replikace), centrální cíl útočníků.
- Poznámka: SSO obvykle centralizovanou autentizaci za IdP *využívá* (IdP ověřuje proti LDAP/AD) – vzájemně se doplňují.

### Osnova odpovědi
Definice adresářové služby → X.500 (DAP, vztah k X.509) → LDAP (v3, porty, implementace, AD) → struktura (DIT, záznam, atribut, DN/RDN, příklad LDIF) → schéma (třídy objektů MUST/MAY, strukturální/pomocné, typy atributů, OID) → operace (typy bind, search base/scope/filtr, add/modify/delete/modrdn/compare, StartTLS) → bezpečnost (bind v otevřené podobě, LDAP injection) → centralizovaná autentizace (průběh, PAM/sssd, RADIUS) → přínosy → nevýhody oproti SSO (heslo každé aplikaci, žádné jednotné přihlášení, MFA).

---

[← Předchozí](18-autorizace-modely-pristupu-acl.md) · [Obsah](README.md) · [Další →](20-firewally-zero-trust-network.md)
