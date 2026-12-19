[← Předchozí](01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md) · [Obsah](README.md) · [Další →](03-single-sign-on.md) · [🇬🇧 English version](../en/02-distribuce-klicu.md)

# 2. Distribuce klíčů

> *Distribuce klíčů pro symetrickou kryptografii – hybridní šifrování, dopředná bezpečnost (forward secrecy), výměna klíčů (domlouvání klíčů, key exchange). Distribuce veřejných klíčů. Problém distribuce veřejných klíčů, modely důvěry.*

### 2.1 Problém distribuce klíčů
- **Symetrická kryptografie** (AES, ChaCha20) je rychlá, ale obě strany potřebují **stejný tajný klíč** – jak ho bezpečně získají? Při *n* účastnících je pro párové klíče potřeba **n(n−1)/2** klíčů (1000 uživatelů → cca 500 000 klíčů).
- Klasická řešení: fyzické doručení (kurýr, diplomatické zavazadlo), předem sdílené klíče, **důvěryhodná třetí strana / KDC** (*Key Distribution Center* – např. **Kerberos**: každý uživatel sdílí klíč jen s KDC, KDC vydává relační klíče/tikety; jediný bod selhání i důvěry).
- **Asymetrická kryptografie** problém řeší: každý má pár klíčů; veřejný klíč lze zveřejnit. Asymetrická kryptografie je ale pomalá a vytváří nový problém: **autenticitu veřejného klíče** (je to opravdu Alicin klíč?).

### 2.2 Hybridní šifrování (*hybrid encryption*)
Kombinuje rychlost symetrické kryptografie s výhodami správy klíčů u asymetrické:
1. Odesílatel vygeneruje náhodný **relační klíč** (*session key*) K (např. AES-256).
2. Data zašifruje klíčem K (symetricky, rychle, libovolná velikost).
3. Klíč K zašifruje **veřejným klíčem** příjemce (RSA-OAEP) – „zapouzdření klíče“ (*key encapsulation*, KEM).
4. Odešle `E_pub(K) || E_K(data)`. Příjemce dešifruje K svým soukromým klíčem a poté data.
- Používá se v **OpenPGP / GPG, S/MIME** (pro více příjemců: K se šifruje zvlášť veřejným klíčem každého příjemce), ve starém TLS s RSA přenosem klíče, v JWE, age, HPKE.
- Moderní podoba: **KEM/DEM** (*Key Encapsulation Mechanism* + *Data Encapsulation Mechanism*), HPKE (RFC 9180).

### 2.3 Výměna klíčů / domlouvání klíčů (*key exchange / key agreement*)
- **Přenos klíče** (*key transport*): jedna strana klíč vytvoří a pošle ho zašifrovaný (RSA key transport v TLS ≤ 1.2).
- **Domlouvání klíče** (*key agreement*): obě strany přispějí a **odvodí** stejný klíč; samotný klíč se nikdy nepřenáší. **Diffie–Hellman (1976)**:
  - Veřejné parametry: velké prvočíslo *p*, generátor *g*.
  - Alice zvolí tajné *a*, pošle A = gᵃ mod p. Bob zvolí tajné *b*, pošle B = gᵇ mod p.
  - Oba spočítají K = Bᵃ = Aᵇ = gᵃᵇ mod p. Odposlouchávající vidí g, p, A, B, ale výpočet gᵃᵇ vyžaduje vyřešit **problém diskrétního logaritmu** (Diffie–Hellmanův problém).
  - **ECDH** – totéž na eliptických křivkách (X25519, P-256); menší klíče.
  - Samotný DH je **neautentizovaný → zranitelný vůči MITM** (Mallory provede DH s oběma stranami). Řešení: výměnu autentizovat – podepsat DH hodnoty (TLS: server podepisuje klíčem z certifikátu; SSH: klíč hostitele podepisuje haš výměny), nebo použít předsdílené klíče / hesla (PAKE).
- Odvozené tajemství prochází **KDF** (HKDF), která z něj vytvoří skutečné klíče pro šifrování/MAC.
- Postkvantová kryptografie: **ML-KEM (Kyber, FIPS 203)**, hybridní X25519+ML-KEM-768 je již výchozí v TLS 1.3 v Chrome/Firefoxu a v OpenSSH (sntrup761x25519, mlkem768x25519).

### 2.4 Dopředná bezpečnost (*forward secrecy*, PFS)
- Vlastnost: **kompromitace dlouhodobých klíčů (např. soukromého RSA klíče serveru) neumožní dešifrovat dříve zaznamenané relace.**
- Problém, který řeší: při RSA přenosu klíče útočník roky nahrává provoz („harvest now, decrypt later“); jakmile klíč serveru unikne (Heartbleed, soudní příkaz, ukradená záloha), dešifruje všechny minulé relace.
- Dosahuje se jí pomocí **efemérního Diffie–Hellmana (DHE, ECDHE)**: nový náhodný DH pár klíčů pro každou relaci, po použití smazán. Dlouhodobý klíč se používá **pouze k podpisu/autentizaci**, nikdy k šifrování relačního klíče.
- TLS 1.3 (EC)DHE **vyžaduje** → vždy dopředně bezpečné (kromě obnovení relace jen s PSK). V TLS 1.2 sady `ECDHE-RSA-…` PFS poskytují, `RSA-…` (statická RSA výměna) ne. SSH používá vždy efemérní DH.
- Související pojem: **post-compromise security / future secrecy** (double ratchet v Signalu se po kompromitaci „zahojí“).

### 2.5 Distribuce veřejných klíčů – problém
Veřejné klíče jsou veřejné, ale **příjemce si musí být jistý, že klíč patří deklarovanému vlastníkovi** – jinak hrozí MITM: Mallory vám dá svůj klíč označený jako „Alice“. Důvěrnost není potřeba, potřeba je **autenticita a integrita**.

Způsoby distribuce: osobní předání, ověření otisku (*fingerprint*) jiným kanálem (telefon, vizitka, QR kód), keyservery (keys.openpgp.org, vlastní keyserver předmětu), DNS (DANE/TLSA, SSHFP, OPENPGPKEY), WKD (Web Key Directory), certifikáty.

### 2.6 Modely důvěry (*trust models*)
1. **Přímá důvěra / ruční ověření** – otisk ověříte osobně. Neškáluje.
2. **TOFU – Trust On First Use** – klíč přijmete napoprvé, zapamatujete si ho a při změně dostanete varování. **SSH** `known_hosts`, bezpečnostní čísla v Signalu. Slabé při prvním kontaktu.
3. **Hierarchický model – PKI s certifikačními autoritami** – důvěryhodná třetí strana (CA) podepíše **certifikát** svazující identitu ↔ veřejný klíč; kotvy důvěry (*trust anchors*) = kořenové CA předinstalované v OS/prohlížeči. Škáluje, ale důvěřujete *každé* CA (kterákoli CA může vydat certifikát pro jakoukoli doménu → zmírňuje **Certificate Transparency**, DNS záznamy CAA). X.509, TLS, eIDAS.
4. **Síť důvěry** (*Web of Trust*) – **PGP**: uživatelé si navzájem podepisují klíče (key signing parties); důvěra je tranzitivní a má úrovně (owner trust: full/marginal; klíč je platný, je-li podepsán 1 plně nebo 3 částečně důvěryhodnými). Decentralizované, bez jediné autority, ale pro běžné uživatele obtížné, prozrazuje sociální graf, špatná revokace.
5. Další: **bridge CA / křížová certifikace**, **DANE** (DNSSEC jako kotva důvěry), **key transparency** (logy, do kterých lze jen přidávat – WhatsApp, CONIKS), řešení na bázi blockchainu.

### Osnova odpovědi
Problém (n²) → KDC → asymetrická kryptografie → hybridní šifrování (kroky, PGP) → přenos klíče vs. domlouvání klíče → DH (matematika, MITM, autentizace) → dopředná bezpečnost (efemérní klíče, TLS 1.3) → problém autenticity veřejného klíče → modely důvěry (přímá, TOFU, PKI, WoT, DANE).

### Pravděpodobné doplňující otázky
- *Proč nešifrujeme data přímo pomocí RSA?* Pomalé, omezená velikost (< velikost klíče), bez paddingu deterministické.
- *Je samotný DH bezpečný proti MITM?* Ne – potřebuje autentizaci.
- *Má TLS 1.2 dopřednou bezpečnost?* Jen se sadami ECDHE/DHE.

---

[← Předchozí](01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md) · [Obsah](README.md) · [Další →](03-single-sign-on.md)
