[← Předchozí](12-asymetricka-kryptografie.md) · [Obsah](README.md) · [Další →](14-eidas-a-elektronicke-podpisy-casove-znacky.md) · [🇬🇧 English version](../en/13-certifikaty-infrastruktura-verejnych-klicu-pki.md)

# 13. Certifikáty, infrastruktura veřejných klíčů (PKI)

> *Struktura certifikátu. Vydávání certifikátu (servery, osoby), revokování certifikátu. Ověřování platnosti certifikátů, důvěryhodné certifikační autority.*

### 13.1 Co je certifikát
- **Certifikát veřejného klíče** = datová struktura **svazující veřejný klíč s identitou** (doménové jméno, osoba, organizace), **digitálně podepsaná certifikační autoritou (CA)**. Řeší problém distribuce/autenticity veřejných klíčů (otázka 2) – důvěřujete CA a CA ručí za klíč.
- Standard: **X.509 v3** (ITU-T, profil pro internet v **RFC 5280**), kódovaný v **ASN.1 / DER** (binárně) nebo **PEM** (Base64 mezi `-----BEGIN CERTIFICATE-----`). Kontejnery: PKCS#12 (.pfx/.p12 – certifikát + soukromý klíč, chráněno heslem), PKCS#7 (.p7b – řetězec).
- Certifikát je **veřejný**; **soukromý klíč v certifikátu nikdy není**.

### 13.2 Struktura certifikátu X.509 v3
**tbsCertificate (To Be Signed):**
- **Version** (v3)
- **Serial number** – unikátní v rámci CA (používá se při revokaci)
- **Signature algorithm** – např. sha256WithRSAEncryption, ecdsa-with-SHA256
- **Issuer** (vydavatel) – Distinguished Name (DN) CA, např. `C=US, O=Let's Encrypt, CN=R11`
- **Validity** (platnost) – **Not Before**, **Not After**
- **Subject** (subjekt) – DN vlastníka, např. `CN=4bis.vse.cz` (u osob: CN=Jan Novák, O=…, serialNumber, e-mail)
- **Subject Public Key Info** – algoritmus (RSA 2048 / EC P-256) + **veřejný klíč**
- **Rozšíření (v3)**:
  - **Subject Alternative Name (SAN)** – DNS jména (vč. wildcardů `*.vse.cz`), IP adresy, e-maily; prohlížeče kontrolují *pouze SAN*, ne CN.
  - **Key Usage** – digitalSignature, keyEncipherment, keyCertSign, cRLSign, nonRepudiation (contentCommitment)…
  - **Extended Key Usage** – serverAuth, clientAuth, codeSigning, emailProtection, timeStamping.
  - **Basic Constraints** – CA:TRUE/FALSE, pathLenConstraint.
  - **Authority Key Identifier / Subject Key Identifier** – odkaz na klíč vydavatele.
  - **CRL Distribution Points** – URL seznamu CRL.
  - **Authority Information Access (AIA)** – URL **OCSP** respondéru a certifikátu vydavatele (caIssuers).
  - **Certificate Policies** – OID (DV/OV/EV, politika kvalifikovaného certifikátu), **Name Constraints**.
  - **SCT** (Signed Certificate Timestamps) – důkaz zapsání do Certificate Transparency.
  - **QC Statements** – označuje kvalifikovaný certifikát (eIDAS).
**signatureAlgorithm + signatureValue** – podpis CA nad tbsCertificate.

Jak si ho prohlédnout: zámek v prohlížeči → certifikát; `openssl x509 -in cert.pem -text -noout`; `openssl s_client -connect host:443 -showcerts`.

### 13.3 Součásti PKI
- **CA (certifikační autorita)** – vydává a podepisuje certifikáty, revokuje je, zveřejňuje CRL/OCSP. **Kořenová CA** (*root CA*; certifikát podepsaný sám sebou, uchovávaná **offline** v HSM, kotva důvěry) → **zprostředkující (podřízené) CA** (*intermediate*; vydávají koncové certifikáty; omezují škody při kompromitaci) → **koncové certifikáty** (*end-entity, leaf*). Tím vzniká **řetězec certifikátů** (řetězec důvěry).
- **RA (registrační autorita)** – ověřuje identitu žadatele (osobní kontrola průkazu u osobních certifikátů – např. na České poště / CzechPOINT pro PostSignum, pobočky I.CA).
- **Repozitář/adresář** – zveřejňuje certifikáty a CRL.
- **Spoléhající se strana** (*relying party*) – kdokoli, kdo certifikát ověřuje (prohlížeč).
- **Certifikační politika (CP)** a **Certifikační prováděcí směrnice (CPS)** – dokumenty popisující pravidla.
- Úložiště důvěry (*trust store*) – seznam důvěryhodných kořenových CA v OS (Windows, macOS), prohlížeči (**Mozilla NSS**), Javě; řídí se Baseline Requirements **CA/Browser Fora** a kořenovými programy (Mozilla, Apple, Microsoft, Google Chrome Root Program).

### 13.4 Vydávání
**Obecný postup:** žadatel vygeneruje **pár klíčů** (soukromý klíč zůstává u něj) → vytvoří **CSR (Certificate Signing Request, PKCS#10)** obsahující veřejný klíč + požadovanou identitu, **podepsaný soukromým klíčem** (důkaz držení) → CA/RA **ověří identitu / kontrolu nad doménou** → CA podepíše a vydá certifikát.

**Serverové (TLS) certifikáty – úrovně ověření:**
- **DV – Domain Validation** – prokazuje jen **kontrolu nad doménou**; automatizované. **Protokol ACME (RFC 8555), Let's Encrypt** (zdarma, certbot, platnost 90 dní, směřuje ke kratší). Výzvy: **HTTP-01** (umístit token na `http://domena/.well-known/acme-challenge/…`), **DNS-01** (TXT záznam `_acme-challenge` – nutné pro wildcardy), TLS-ALPN-01. (Na cvičeních jste pravděpodobně získali certifikát Let's Encrypt pro svůj bisXXX.vse.cz.)
- **OV – Organization Validation** – ověřuje i existenci organizace (dokumenty, rejstřík).
- **EV – Extended Validation** – přísné ověření právnické osoby; zelený pruh byl z prohlížečů odstraněn (2019) – dnes jen malý praktický rozdíl.
- **Maximální platnost**: aktuálně 398 dní; CA/B Forum schválilo postupné zkracování → **200 dní (od března 2026), 100 dní (2027), 47 dní (2029)**; zkracuje se i doba, po kterou lze znovu použít ověření domény. Důvod: revokace nefunguje dobře, rychlejší kryptografická agilita → nutnost automatizace.
- **DNS záznam CAA** – vlastník domény určuje, které CA smějí pro doménu vydávat certifikáty.
- **Certificate Transparency (CT)** – všechny veřejně důvěryhodné TLS certifikáty musí být zapsány do veřejných logů (Merkleovy stromy, lze jen přidávat); prohlížeče vyžadují SCT. Vlastníci domén logy sledují (crt.sh), aby odhalili neoprávněně vydané certifikáty.

**Osobní certifikáty (osoby):**
- Identita se ověřuje **osobně** s doklady u RA (nebo vzdáleně pomocí silné eID – bankovní identita / NIA).
- Použití: podepisování/šifrování e-mailů (**S/MIME**), podepisování dokumentů (PDF, eIDAS), autentizace klienta (klientské TLS certifikáty – přihlášení certifikátem na 4bis.vse.cz:8443 v rámci předmětu), čipové karty / eObčanka.
- České kvalifikované CA: **PostSignum (Česká pošta), I.CA (První certifikační autorita), eIdentity**; **kvalifikované certifikáty** na **QSCD** pro kvalifikované podpisy (otázka 14).
- Generování klíčů přímo na čipové kartě/tokenu, aby soukromý klíč nešel exportovat.

### 13.5 Revokace (*zneplatnění*)
Důvody: **kompromitace soukromého klíče**, kompromitace CA, změna údajů (jméno, ukončení pracovního poměru), nahrazení certifikátu, ukončení činnosti, chybné vydání. Certifikát se zneplatní **před** uplynutím jeho platnosti.
- **CRL – Certificate Revocation List** – seznam **sériových čísel** revokovaných certifikátů + datum revokace + důvod, **podepsaný CA**, zveřejňovaný pravidelně (nextUpdate). Nevýhody: velké soubory, zpoždění mezi revokací a zveřejněním, klienti je musí stahovat. Delta CRL. Prohlížeče používají agregované seznamy (**CRLite** ve Firefoxu, CRLSets v Chrome).
- **OCSP – Online Certificate Status Protocol** (RFC 6960) – klient se ptá OCSP respondéru CA na jeden certifikát; odpověď *good/revoked/unknown*, podepsaná. Nevýhody: **soukromí** (CA se dozví, které weby navštěvujete), latence, dostupnost – prohlížeče dělají **soft-fail** (když odpověď nepřijde, certifikát přijmou) → útočník, který OCSP zablokuje, ochranu obejde.
- **OCSP stapling** – **server** pravidelně stahuje podepsanou OCSP odpověď a posílá ji v TLS handshaku → žádný únik soukromí, rychlejší. Rozšíření **Must-Staple**.
- **Trend:** **Let's Encrypt ukončil podporu OCSP (2025)** a vrátil se k CRL; CA/B Forum učinilo OCSP volitelným; **krátkodobé certifikáty** (dny) snižují potřebu revokace.
- Revokace je nejslabší částí PKI.

### 13.6 Ověřování platnosti certifikátu (co kontroluje klient – **validace cesty**, RFC 5280)
1. **Sestavení řetězce** od koncového certifikátu → zprostředkující CA → **důvěryhodná kořenová CA** v úložišti důvěry (server musí poslat zprostředkující certifikáty; chybějící zprostředkující certifikát = častá chyba; dotahování přes AIA).
2. **Ověření podpisů** v řetězci (každý certifikát je podepsán veřejným klíčem následujícího; kořen je podepsán sám sebou a důvěřuje se mu a priori).
3. **Doba platnosti** – aktuální čas leží mezi Not Before a Not After u všech certifikátů.
4. **Stav revokace** – CRL/OCSP/stapling.
5. **Shoda jména** – požadovaný hostname odpovídá **SAN** (wildcard jen o jednu úroveň).
6. **Omezení a použití** – Basic Constraints (zprostředkující CA mají CA:TRUE), Key Usage/EKU (serverAuth), name constraints, délka cesty, politiky.
7. Specifické pro prohlížeče: **přítomnost SCT z CT**, síla algoritmů (žádné SHA-1, RSA ≥ 2048), maximální platnost.
→ Pokud cokoli selže: varovná stránka (s HSTS bez možnosti proklikat se).

### 13.7 Důvěryhodné CA – problémy modelu důvěry
- Váš OS/prohlížeč důvěřuje cca **150 kořenovým CA**; **kterákoli z nich může vydat certifikát pro jakoukoli doménu** → systém je jen tak silný jako nejslabší CA.
- Incidenty: **DigiNotar 2011** (hacknutá, falešné certifikáty *.google.com použité v Íránu → CA odstraněna ze všech úložišť důvěry, zbankrotovala), Comodo 2011, TÜRKTRUST 2013, **odebrání důvěry Symantecu 2017–18** (chybně vydané certifikáty), WoSign/StartCom, odebrání důvěry Entrustu 2024.
- Zmírnění: **Certificate Transparency**, **CAA**, odebrání důvěry kořenovými programy, HPKP (zastaralé), DANE/TLSA s DNSSEC, krátká platnost.
- **Privátní/firemní CA** – interní CA firmy (AD CS); kořeny nainstalované na firemních zařízeních (používá se i pro TLS interception).
- Certifikáty podepsané sami sebou (*self-signed*) – žádná důvěra třetí strany; je nutné je ověřit ručně (TOFU).

### Osnova odpovědi
Definice (svázání klíč↔identita, CA podepisuje) → pole X.509 (nakreslit) a rozšíření (SAN, KU/EKU, BasicConstraints, CRL DP, AIA) → hierarchie PKI (kořen offline, zprostředkující, koncový, RA) → vydávání: CSR, DV/OV/EV, ACME/Let's Encrypt, zkracování platnosti, CT, CAA; osobní certifikáty s osobním ověřením totožnosti → revokace: důvody, CRL, OCSP, stapling, soft-fail, trend → kroky validace → problém důvěryhodných CA (DigiNotar) a jeho zmírnění.

### Pravděpodobné doplňující otázky
- *Co přesně CA podepisuje?* tbsCertificate (jeho haš).
- *Proč zprostředkující CA?* Kořen zůstává offline; kompromitovanou zprostředkující CA lze revokovat.
- *Co je v CSR a proč je podepsaný?* Důkaz držení soukromého klíče.
- *Proč se zkracuje doba platnosti certifikátů?* Revokace je nespolehlivá; automatizace; agilita.

---

[← Předchozí](12-asymetricka-kryptografie.md) · [Obsah](README.md) · [Další →](14-eidas-a-elektronicke-podpisy-casove-znacky.md)
