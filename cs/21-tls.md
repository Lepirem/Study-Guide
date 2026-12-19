[← Předchozí](20-firewally-zero-trust-network.md) · [Obsah](README.md) · [Další →](22-ssh.md) · [🇬🇧 English version](../en/21-tls.md)

# 21. TLS

> *TLS – historie, použití, handshake protokol, autentizace serveru, autentizace klienta. Rozšíření SNI, STARTTLS. Testování nastavení TLS.*

### 21.1 Historie
| Verze | Rok | Stav |
|---|---|---|
| SSL 1.0 | Netscape, nikdy nevydáno | – |
| SSL 2.0 | 1995 | Prolomené (DROWN) – zakázané (RFC 6176) |
| SSL 3.0 | 1996 | Prolomené – **POODLE** (2014) – zakázané (RFC 7568) |
| TLS 1.0 | 1999 (RFC 2246) | IETF přejmenovala SSL; BEAST (CBC IV); **zastaralé od 2021 (RFC 8996)** |
| TLS 1.1 | 2006 | Explicitní IV; **zastaralé od 2021** |
| **TLS 1.2** | 2008 (RFC 5246) | AEAD (GCM), SHA-256, flexibilní – stále hojně používané, bezpečné **při správné konfiguraci** (ECDHE + AEAD) |
| **TLS 1.3** | **2018 (RFC 8446)** | Zásadní přepracování: handshake na 1-RTT, možnost 0-RTT, pouze (EC)DHE → **dopředná bezpečnost povinná**, jen AEAD šifry, odstraněn RSA přenos klíče, CBC, RC4, SHA-1, komprese, renegociace, statický DH; většina handshaku **šifrovaná** (certifikát je skrytý); formálně ověřené |

Útoky, které je dobré znát (jménem): BEAST, CRIME/BREACH (komprese), Lucky13, POODLE, **Heartbleed** (2014 – chyba v OpenSSL vyzrazující paměť včetně soukromých klíčů – chyba implementace, ne protokolu), FREAK/Logjam (downgrade na exportní šifry), DROWN, ROBOT (RSA padding), Sweet32 (64bitové bloky).

### 21.2 Použití
- **Zabezpečený kanál** nad TCP (DTLS nad UDP, QUIC uvnitř používá TLS 1.3 pro HTTP/3), který poskytuje **důvěrnost** (symetrické šifrování), **integritu** (AEAD/MAC), **autentizaci serveru** (certifikáty), volitelně **autentizaci klienta**.
- **HTTPS** (port 443), e-mail: SMTPS (465), odesílání přes SMTP se STARTTLS (587), SMTP mezi servery (25 + STARTTLS), IMAPS (993), POP3S (995); LDAPS (636), FTPS, **VPN** (OpenVPN, SSL VPN), DNS over TLS (853) / DNS over HTTPS, MQTT, připojení k databázím, XMPP, RDP, SIP/TLS.
- Vrstva: mezi transportní (TCP) a aplikační – podprotokoly: **Handshake protocol**, **Record protocol** (fragmentuje, šifruje a autentizuje aplikační data), Alert protocol, (ChangeCipherSpec v ≤ 1.2).

### 21.3 Handshake protokol
**Úplný handshake TLS 1.3 (1-RTT):**
1. **ClientHello** → podporované verze, **šifrovací sady** (*cipher suites*, např. TLS_AES_128_GCM_SHA256), náhodná hodnota klienta, **key_share** (efemérní veřejný klíč/klíče ECDHE klienta, např. X25519 / X25519MLKEM768), signature_algorithms, **SNI** (jméno serveru), **ALPN** (h2, http/1.1), PSK pro obnovení relace.
2. **ServerHello** ← zvolená verze a šifrovací sada, náhodná hodnota serveru, **key_share** serveru → obě strany spočítají **sdílené tajemství (EC)DHE** → odvodí klíče pro handshake pomocí **HKDF** (key schedule).
   *Vše po ServerHello je šifrované:*
3. **EncryptedExtensions** (ALPN atd.)
4. (**CertificateRequest** – jen pokud je vyžadována autentizace klienta)
5. **Certificate** – řetězec certifikátů serveru.
6. **CertificateVerify** – **podpis haše celého přepisu handshaku** **soukromým klíčem** serveru → prokazuje držení soukromého klíče odpovídajícího certifikátu a svazuje výměnu DH (brání MITM).
7. **Finished** – HMAC nad přepisem s klíčem odvozeným z tajemství handshaku → integrita celého handshaku (chrání proti downgradu/manipulaci).
8. Klient ověří řetězec certifikátů (otázka 13), podpis CertificateVerify, Finished; (pošle svůj Certificate + CertificateVerify, pokud byly vyžádány), pošle **Finished**.
9. **Aplikační data** šifrovaná klíči pro provoz odvozenými z master secret.
- **Obnovení relace** (*session resumption*): PSK / session tickets (NewSessionTicket) → zkrácený handshake; **0-RTT early data** – klient posílá data už v prvním letu (rychlejší, ale **lze je přehrát** → jen pro idempotentní požadavky).
- Ochrana proti downgradu: speciální bajty v náhodné hodnotě ServerHello, pokud server podporuje 1.3, ale vyjednává nižší verzi.

**Handshake TLS 1.2 (2-RTT)** pro srovnání: ClientHello → ServerHello, Certificate, ServerKeyExchange (podepsané parametry ECDHE), ServerHelloDone → ClientKeyExchange (veřejná hodnota ECDHE klienta, nebo RSA zašifrované premaster secret u RSA výměny – bez PFS), ChangeCipherSpec, Finished → ChangeCipherSpec, Finished. Certifikát se posílá v otevřené podobě. Názvy šifrovacích sad obsahují výměnu klíčů i autentizaci: `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` (= výměna klíčů ECDHE, autentizace RSA, šifra AES-128-GCM, haš pro PRF SHA-256).

### 21.4 Autentizace serveru
- Server předloží **certifikát X.509** (řetězec) pro svou doménu, vydaný CA, které klient důvěřuje.
- Klient ověří: řetězec k důvěryhodnému kořeni, podpisy, data platnosti, revokaci (OCSP stapling/CRL), **shodu hostname se SAN**, key usage/EKU (serverAuth), SCT z CT (otázka 13).
- Server prokazuje držení soukromého klíče: TLS 1.3 – podpis **CertificateVerify** nad přepisem; TLS 1.2 ECDHE – podpis v ServerKeyExchange; TLS 1.2 s RSA výměnou – implicitně (premaster secret dokáže dešifrovat jen držitel soukromého klíče).
- Bez ověření (např. proklikání varování, `curl -k`) → MITM je možný. HSTS proklikání znemožní.
- Alternativy: DANE (záznamy TLSA v DNSSEC), certificate pinning v aplikacích, raw public keys, PSK.

### 21.5 Autentizace klienta
- Volitelná; server pošle **CertificateRequest** (se seznamem přijatelných CA); klient odpoví svým **Certificate** a **CertificateVerify** (podpis nad přepisem svým soukromým klíčem – prokazuje držení); server ověří klientský certifikát proti důvěryhodné CA (CA) a namapuje identitu (DN subjektu, e-mail v SAN) na účet. = **mutual TLS (mTLS)**.
- Použití: firemní/státní portály s čipovými kartami nebo certifikáty (předmět: přihlášení osobním certifikátem na https://4bis.vse.cz:8443/), autentizace API / mezi službami (service mesh, zero trust), IoT zařízení, bankovnictví.
- Výhody: silná, odolná proti phishingu, bez hesla. Nevýhody: distribuce certifikátů a správa PKI, špatné uživatelské rozhraní prohlížečů (dialog pro výběr certifikátu), soukromí v TLS 1.2 (klientský certifikát se posílá v otevřené podobě – v 1.3 opraveno), revokace.
- Pro uživatele je běžnější: autentizace serveru v TLS + autentizace na aplikační úrovni (heslo/MFA/passkeys) uvnitř šifrovaného kanálu.

### 21.6 SNI – Server Name Indication
- Rozšíření TLS (RFC 6066) – klient pošle **hostname, který chce, už v ClientHello**.
- Problém, který řeší: **virtuální hosting** – mnoho HTTPS webů na jedné IP adrese; server musí vybrat správný certifikát **dříve**, než je k dispozici HTTP hlavička Host (ta přichází šifrovaná až po handshaku). Bez SNI → jeden certifikát na IP adresu (nedostatek IPv4).
- Problém se soukromím: SNI se posílá v **otevřené podobě** → pozorovatelé v síti (ISP, firewally, cenzoři) vidí, který web navštěvujete (používá se k filtrování/cenzuře, kategoriím v NGFW). Řešení: **ECH – Encrypted Client Hello** (dříve ESNI) – šifruje vnitřní ClientHello veřejným klíčem zveřejněným v DNS (záznamy HTTPS); nasazeno u Cloudflare, ve Firefoxu, Chrome; RFC vydáno 2025.

### 21.7 STARTTLS
- Mechanismus pro **povýšení existujícího nešifrovaného spojení** na TLS na **stejném portu** pomocí příkazu protokolu: SMTP (`EHLO` → server nabídne `250-STARTTLS` → klient pošle `STARTTLS` → TLS handshake → restart SMTP), IMAP (`STARTTLS`), POP3 (`STLS`), LDAP (rozšířená operace StartTLS), XMPP, FTP (`AUTH TLS`).
- vs. **implicitní TLS** – vyhrazený port, kde TLS začíná okamžitě (HTTPS 443, SMTPS 465, IMAPS 993, LDAPS 636). RFC 8314 doporučuje pro odesílání a přístup k poště implicitní TLS.
- Slabina: **STARTTLS stripping** – aktivní MITM odstraní schopnost `STARTTLS` z nešifrované odpovědi serveru (nebo příkaz zablokuje) → klient pokračuje bez šifrování (**oportunistické šifrování** bez vynucení); také zranitelnosti typu command injection (nešifrované příkazy v bufferu vložené před TLS). SMTP mezi servery certifikáty obvykle neověřuje.
- Řešení: vyžadovat TLS v konfiguraci klienta, **MTA-STS** (RFC 8461 – politika přes HTTPS, že doména vyžaduje TLS s platným certifikátem), **DANE pro SMTP** (záznamy TLSA s DNSSEC), reportování TLS-RPT.

### 21.8 Testování nastavení TLS
- **Qualys SSL Labs Server Test** (ssllabs.com/ssltest) – hodnocení A+…F: verze protokolů, šifrovací sady, síla výměny klíčů, řetězec certifikátů, známé zranitelnosti, HSTS, OCSP stapling, simulace klientů.
- **testssl.sh** (CLI, i pro lokální/interní servery), **sslyze**, **nmap** `--script ssl-enum-ciphers -p 443 host`, **openssl s_client** (`openssl s_client -connect host:443 -servername host -tls1_2 -showcerts`, `openssl s_client -starttls smtp -connect mail:25`), Hardenize/internet.nl (kontroluje i DNSSEC, MTA-STS, DANE), Mozilla Observatory (hlavičky), crt.sh (logy CT), záložka Security ve vývojářských nástrojích prohlížeče.
- Doporučení pro konfiguraci: **Mozilla SSL Configuration Generator** (profily: Modern – jen TLS 1.3; Intermediate – TLS 1.2 + 1.3 s ECDHE + AEAD; Old), BSI TR-02102-2, NIST SP 800-52r2, doporučení NÚKIB.
- Co kontrolovat: povolené jen TLS 1.2/1.3; žádné SSLv2/3, TLS 1.0/1.1; silné šifrovací sady (ECDHE, AES-GCM/ChaCha20), žádné RC4, 3DES, jen-CBC, exportní, NULL, anonymní; dopředná bezpečnost; platný certifikát, úplný řetězec, RSA ≥ 2048 / ECDSA P-256, podpis SHA-256, správné SAN; OCSP stapling; HSTS; bezpečná renegociace; žádná komprese; automatická obnova certifikátu (certbot).

### Osnova odpovědi
Tabulka historie (SSL → TLS 1.3, ukončení podpory, hlavní útoky) → použití a porty, podprotokoly → handshake TLS 1.3 krok za krokem (nakreslit!), key_share/ECDHE → PFS, CertificateVerify, Finished; 0-RTT; srovnání s TLS 1.2 + název šifrovací sady → autentizace serveru (co klient kontroluje) → autentizace klienta (mTLS, použití, výhody/nevýhody) → SNI (proč, otevřená podoba, ECH) → STARTTLS (vs. implicitní TLS, stripping, MTA-STS/DANE) → nástroje pro testování a jak vypadá dobrá konfigurace.

### Pravděpodobné doplňující otázky
- *Co přesně se podepisuje v CertificateVerify a proč?* Haš přepisu → svazuje výměnu klíčů s certifikátem, brání MITM.
- *Proč byla v TLS 1.3 odstraněna RSA výměna klíčů?* Žádná dopředná bezpečnost, útoky Bleichenbacherova typu.
- *Jak může firewall blokovat weby pod HTTPS?* SNI (dokud není ECH) / DNS / IP.
- *Rozdíl mezi STARTTLS a SMTPS?*

---

[← Předchozí](20-firewally-zero-trust-network.md) · [Obsah](README.md) · [Další →](22-ssh.md)
