[← Předchozí](17-vicefaktorova-autentizace.md) · [Obsah](README.md) · [Další →](19-ldap-centralizovana-autentizace.md) · [🇬🇧 English version](../en/18-autorizace-modely-pristupu-acl.md)

# 18. Autorizace, modely přístupu, ACL

> *Autorizace. Bezpečnostní modely, Bell-LaPadula, Biba. Modely přístupu: DAC, MAC. ACL. Řízení přístupu na základě rolí (RBAC) a atributů (ABAC). Přístupová práva ve vybraném operačním systému.*

### 18.1 Autorizace
- **Autorizace** = rozhodování o tom, **co smí autentizovaný subjekt dělat** – jaké operace (čtení, zápis, spuštění, smazání, schválení) nad jakými objekty (soubory, záznamy, API). Následuje po autentizaci.
- Pojmy: **subjekt** (uživatel, proces – aktivní entita), **objekt** (soubor, tabulka v DB, zařízení – pasivní zdroj), **přístupové právo / oprávnění** (operace), **politika řízení přístupu**, **referenční monitor** (komponenta, která zprostředkovává *každý* přístup – musí být odolná proti manipulaci, vždy volaná, ověřitelná/malá).
- **Matice přístupových práv** (*access control matrix*, Lampson 1971): řádky = subjekty, sloupce = objekty, buňky = práva. Je příliš velká a řídká na přímé uložení → ukládá se buď **po sloupcích = ACL** (u každého objektu: kdo smí co), nebo **po řádcích = capabilities** (u každého subjektu: tokeny/tikety s výčtem toho, k čemu smí přistupovat – např. tikety Kerbera, OAuth tokeny, deskriptory souborů).
- Principy: **minimální oprávnění** (*least privilege*), **need to know**, **oddělení povinností** (*separation of duties*; jedna osoba nemůže platbu zároveň vytvořit i schválit), **výchozí zákaz** (*default deny*), úplné zprostředkování (*complete mediation*).
- Common Criteria (ISO 15408) – hodnocení bezpečnostních produktů (EAL1–7) proti ochranným profilům; přednáška je zmiňuje spolu s bezpečnostními modely (historicky Orange Book TCSEC, třídy D–A1).

### 18.2 Bezpečnostní modely
Formální modely bezpečnostních politik – většinou z vojenského prostředí (víceúrovňová bezpečnost, MLS).

**Bell–LaPadula (BLP, 1973, US DoD) – chrání DŮVĚRNOST**
- Subjekty mají **prověrky** (*clearances*), objekty mají **klasifikace** (stupně utajení) – úrovně (Unclassified < Confidential < Secret < Top Secret) + kategorie/kompartmenty (need-to-know: NATO, Nuclear…). Česky: Vyhrazené < Důvěrné < Tajné < Přísně tajné.
- Pravidla:
  - **Jednoduchá bezpečnostní vlastnost – „no read up“ (NRU)**: subjekt smí číst objekt, jen pokud je jeho prověrka ≥ klasifikace objektu.
  - **\*-vlastnost (star property) – „no write down“ (NWD)**: subjekt smí zapisovat jen do objektů na své úrovni nebo vyšší → brání úniku tajných informací na nižší úrovně (i prostřednictvím trojského koně běžícího s vysokou prověrkou).
  - Diskreční bezpečnostní vlastnost – přístup musí povolovat i matice přístupových práv (DAC).
- Slabiny: ignoruje integritu (uživatel s nízkou úrovní může zapisovat nahoru a přepsat přísně tajná data – „slepý zápis“), skryté kanály, princip **tranquility** (úrovně se nemění), potřebuje důvěryhodné subjekty pro odtajňování.

**Biba (1977) – chrání INTEGRITU** (duál BLP)
- Úrovně integrity (vysoká = důvěryhodná data/subjekty).
- **Jednoduchá vlastnost integrity – „no read down“**: subjekt nesmí číst objekty s nižší integritou (byl by „kontaminován“ nedůvěryhodnými daty).
- **\*-vlastnost integrity – „no write up“**: subjekt nesmí zapisovat do objektů s vyšší integritou (nedůvěryhodný subjekt nemůže poškodit důvěryhodná data).
- Invokační vlastnost: nesmí volat subjekty s vyšší integritou.
- Příklad: **Mandatory Integrity Control** ve Windows (úrovně integrity Low/Medium/High/System – sandbox prohlížeče na úrovni Low nemůže zapisovat do uživatelských souborů na úrovni Medium; **UAC**).
- Pomůcka: **BLP: „čti dolů, piš nahoru“** (důvěrnost); **Biba: „čti nahoru, piš dolů“** (integrita) – opačně.
- Další modely: **Clark–Wilson** (komerční integrita – dobře formované transakce, oddělení povinností, CDI/TP/IVP), **Chinese Wall / Brewer–Nash** (střet zájmů – konzultant, který viděl data banky A, nesmí přistupovat k bance B), Harrison–Ruzzo–Ullman, modely založené na svazech (*lattice-based*).

### 18.3 Modely řízení přístupu
**DAC – Discretionary Access Control (volitelné řízení přístupu)**
- O tom, kdo má k objektu přístup, rozhoduje jeho **vlastník** (podle svého uvážení) – může ostatním práva udělovat/odebírat.
- Implementace pomocí ACL / bitů oprávnění: **oprávnění souborů v Unixu**, Windows NTFS, sdílení na Google Disku.
- Výhody: flexibilní, jednoduché, uživatelsky přívětivé. Nevýhody: těžko se vynucuje celoorganizační politika; **problém trojského koně** – programy běží s právy uživatele a mohou data zkopírovat jinam (práva se šíří s kopiemi); chyby vlastníků (příliš široké sdílení).

**MAC – Mandatory Access Control (povinné řízení přístupu)**
- O přístupu rozhoduje **celosystémová politika nastavená centrální autoritou (bezpečnostním správcem)** na základě **bezpečnostních štítků** (*labels*) subjektů a objektů; **uživatelé (ani vlastníci) ji nemohou změnit**.
- Implementace: vojenské MLS (BLP), **SELinux** (type enforcement – každý proces a soubor má kontext `user:role:type:level`; politika určuje, které typy smí přistupovat ke kterým – např. `httpd_t` smí číst jen `httpd_sys_content_t`; Android používá SELinux), **AppArmor** (profily založené na cestách; Ubuntu), Windows MIC, Trusted Solaris.
- Výhody: silné, konzistentní, omezí kompromitované procesy (i webový server běžící pod rootem zůstane uzavřený). Nevýhody: složité, rigidní, administrativně nákladné.
- DAC a MAC se obvykle **kombinují** (Linux: nejprve se kontrolují oprávnění DAC, pak SELinux).

**ACL – Access Control List (seznam řízení přístupu)**
- Seznam připojený k objektu: položky (**ACE – Access Control Entries**) ve tvaru *subjekt (uživatel/skupina) → povolená/zakázaná oprávnění*.
- Např. NTFS: `VSE\students: Read & Execute; VSE\admins: Full Control; Deny: guest`. POSIX ACL v Linuxu (`setfacl -m u:alice:rw soubor`, `getfacl`). Síťové ACL na routerech/firewallech (permit/deny podle IP/portu – jiný význam, stejný koncept). Cloud: ACL bucketů v S3.
- Výhody: snadno se zjistí/změní, kdo má k objektu přístup; snadná revokace u jednotlivého objektu. Nevýhody: těžko se odpovídá na otázku „k čemu má uživatel X přístup?“ (je nutné projít všechny objekty), správa ve velkém; pořadí vyhodnocování (ve Windows deny před allow; u síťových ACL první shoda).

**RBAC – Role-Based Access Control (řízení přístupu na základě rolí)**
- Oprávnění se přidělují **rolím** (pracovním funkcím: student, vyučující, studijní referentka, účetní, správce); uživatelé se přiřazují do rolí; oprávnění získávají prostřednictvím rolí. (Standard NIST RBAC: core, hierarchický – nadřazené role dědí, constrained – **oddělení povinností** statické/dynamické.)
- Např. InSIS: role *student* se může zapisovat do předmětů a vidí své známky; *vyučující* může zadávat známky ve svých předmětech; *studijní referentka* upravuje studijní záznamy. Skupiny v Active Directory, RBAC v Kubernetes, databázové role, IAM role v cloudu.
- Výhody: dobře škáluje, odpovídá struktuře organizace, snadný nástup/odchod zaměstnanců (změní se role, ne stovky oprávnění), vhodné pro audit, podporuje minimální oprávnění. Nevýhody: **exploze rolí** (příliš mnoho jemně rozlišených rolí), statické – nedokáže vyjádřit kontext (čas, místo, vlastnictví konkrétního záznamu).

**ABAC – Attribute-Based Access Control (řízení přístupu na základě atributů)**
- Rozhodnutí na základě **politik vyhodnocujících atributy** **subjektu** (oddělení, prověrka, role, pracovní stav), **objektu/zdroje** (vlastník, klasifikace, typ, projekt), **akce** (čtení/zápis) a **prostředí/kontextu** (čas, místo, shoda zařízení s politikou, rizikové skóre).
- Např. „Lékaři smějí číst záznamy pacientů **svého oddělení** během své směny ze **spravovaného zařízení**“; „vyučující smí upravovat známky jen v předmětech, které vyučuje, a jen do konce zkouškového období“.
- Standardy: **XACML** (jazyk politik; architektura PEP – Policy Enforcement Point, PDP – Decision Point, PIP – Information Point, PAP – Administration Point), cloudové politiky (podmínky v AWS IAM, podmíněný přístup v Azure), OPA/Rego, Cedar.
- Výhody: velmi jemné, dynamické, zohledňuje kontext, méně rolí, hodí se pro **zero trust**. Nevýhody: složitý návrh, ladění i audit (otázka „kdo má přístup k X?“ je obtížná), výkon, kvalita atributů.
- Také: **ReBAC** (na základě vztahů – Google Zanzibar, „vlastník složky“), řízení přístupu na základě pravidel (firewally).

### 18.4 Přístupová práva ve vybraném OS (zvolte Linux – používali jste ho na cvičeních)
**Linux/Unix (DAC):**
- Každý soubor/adresář má **vlastníka (uživatele)**, **skupinu** a oprávnění pro **u (uživatel/vlastník), g (skupina), o (ostatní)**: **r** (čtení), **w** (zápis), **x** (spuštění).
  - U **adresářů**: r = výpis jmen, w = vytváření/mazání/přejmenování položek (i souborů, které vám nepatří!), x = vstup/průchod (`cd`, přístup k souborům uvnitř).
- `ls -l` → `-rwxr-x--- 1 david students 1234 file.sh`. Osmičkově: r=4, w=2, x=1 → `chmod 750 file.sh`, `chmod u+x`, `chown uzivatel:skupina soubor`, `chgrp`.
- **umask** – výchozí maska oprávnění pro nové soubory (022 → soubory 644, adresáře 755).
- **Speciální bity**: **SUID** (4000 – program běží s oprávněními **vlastníka**, např. `/usr/bin/passwd` běží jako root, aby mohl upravit `/etc/shadow`; bezpečnostní riziko, pokud je SUID root program chybný), **SGID** (2000 – běží s oprávněními skupiny; u adresáře: nové soubory dědí skupinu adresáře), **sticky bit** (1000 – u adresáře: své soubory smí smazat jen jejich vlastník – `/tmp` ukazuje `drwxrwxrwt`).
- **root (UID 0)** obchází kontroly DAC; zvýšení oprávnění přes **sudo** (`/etc/sudoers`, skupina `sudo`/`wheel` – minimální oprávnění s logováním), `su`.
- Uživatelé a skupiny: `/etc/passwd`, `/etc/group`, `/etc/shadow` (haše hesel, čitelné jen pro roota – 640/600), `id`, `groups`.
- **POSIX ACL** (`setfacl`/`getfacl`, `+` ve výpisu ls) pro jemnější udělování práv.
- **Capabilities** (`CAP_NET_BIND_SERVICE` – navázání na port < 1024 bez plného roota; `setcap`), rozdělení moci roota.
- **Vrstva MAC**: SELinux (`ls -Z`, enforcing/permissive), AppArmor.
- Důležité pro SSH: `~/.ssh` musí mít 700, `authorized_keys` 600, soukromé klíče 600 – sshd odmítne klíče s příliš otevřenými oprávněními (**StrictModes**).
**Windows (pokud se zeptají):** NTFS ACL s ACE (allow/deny; Full control, Modify, Read & execute, List, Read, Write), dědění z nadřazených složek, vlastník, SID, skupiny (Administrators, Users), oprávnění sdílení vs. oprávnění NTFS (platí to restriktivnější), UAC (administrátor běží s filtrovaným tokenem), Mandatory Integrity Control (podobné Bibě), privilegia (SeDebugPrivilege…), zásady skupiny v Active Directory.

### Osnova odpovědi
Definice autorizace, subjekt/objekt/právo, referenční monitor, matice přístupu → ACL vs. capabilities → BLP (NRU, NWD, důvěrnost) a Biba (no read down, no write up, integrita) + pomůcka, Clark–Wilson / Chinese Wall → DAC (vlastník, problém trojského koně) vs. MAC (štítky, SELinux) → podrobnosti o ACL → RBAC (role, výhody, exploze rolí) → ABAC (atributy, XACML PEP/PDP, kontext) → oprávnění v Linuxu (rwx, osmičkově, adresáře, SUID/SGID/sticky, root/sudo, ACL, SELinux).

---

[← Předchozí](17-vicefaktorova-autentizace.md) · [Obsah](README.md) · [Další →](19-ldap-centralizovana-autentizace.md)
