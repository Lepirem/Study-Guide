[← Previous](20-firewally-zero-trust-network.md) · [Contents](README.md) · [Next →](22-ssh.md) · [🇨🇿 Česká verze](../cs/21-tls.md)

# 21. TLS

> *TLS – historie, použití, handshake protokol, autentizace serveru, autentizace klienta. Rozšíření SNI, STARTTLS. Testování nastavení TLS.*

### 21.1 History
| Version | Year | Status |
|---|---|---|
| SSL 1.0 | Netscape, never released | – |
| SSL 2.0 | 1995 | Broken (DROWN) – prohibited (RFC 6176) |
| SSL 3.0 | 1996 | Broken – **POODLE** (2014) – prohibited (RFC 7568) |
| TLS 1.0 | 1999 (RFC 2246) | IETF renamed SSL; BEAST (CBC IV); **deprecated 2021 (RFC 8996)** |
| TLS 1.1 | 2006 | Explicit IVs; **deprecated 2021** |
| **TLS 1.2** | 2008 (RFC 5246) | AEAD (GCM), SHA-256, flexible – still widely used, secure **if configured correctly** (ECDHE + AEAD) |
| **TLS 1.3** | **2018 (RFC 8446)** | Major redesign: 1-RTT handshake, 0-RTT option, only (EC)DHE → **forward secrecy mandatory**, only AEAD ciphers, removed RSA key transport, CBC, RC4, SHA-1, compression, renegotiation, static DH; most of the handshake **encrypted** (certificate hidden); formally verified |

Attacks to know (names): BEAST, CRIME/BREACH (compression), Lucky13, POODLE, **Heartbleed** (2014 – OpenSSL bug leaking memory incl. private keys – implementation bug, not protocol), FREAK/Logjam (export ciphers downgrade), DROWN, ROBOT (RSA padding), Sweet32 (64-bit blocks).

### 21.2 Use
- **Secure channel** over TCP (DTLS over UDP, QUIC uses TLS 1.3 inside for HTTP/3) providing **confidentiality** (symmetric encryption), **integrity** (AEAD/MAC), **server authentication** (certificates), optional **client authentication**.
- **HTTPS** (port 443), e-mail: SMTPS (465), SMTP submission with STARTTLS (587), SMTP server-to-server (25 + STARTTLS), IMAPS (993), POP3S (995); LDAPS (636), FTPS, **VPN** (OpenVPN, SSL VPNs), DNS over TLS (853) / DNS over HTTPS, MQTT, database connections, XMPP, RDP, SIP/TLS.
- Layer: between transport (TCP) and application – sub-protocols: **Handshake protocol**, **Record protocol** (fragments, encrypts & authenticates application data), Alert protocol, (ChangeCipherSpec in ≤1.2).

### 21.3 Handshake protocol
**TLS 1.3 full handshake (1-RTT):**
1. **ClientHello** → supported versions, **cipher suites** (e.g. TLS_AES_128_GCM_SHA256), client random, **key_share** (client's ephemeral ECDHE public key(s), e.g. X25519 / X25519MLKEM768), signature_algorithms, **SNI** (server name), **ALPN** (h2, http/1.1), PSK for resumption.
2. **ServerHello** ← chosen version & cipher suite, server random, server's **key_share** → both sides compute the **(EC)DHE shared secret** → derive handshake keys with **HKDF** (key schedule).
   *Everything after ServerHello is encrypted:*
3. **EncryptedExtensions** (ALPN, etc.)
4. (**CertificateRequest** – only if client authentication is required)
5. **Certificate** – server's certificate chain.
6. **CertificateVerify** – server's **signature over the hash of the entire handshake transcript** with its **private key** → proves possession of the private key matching the certificate and binds the DH exchange (prevents MITM).
7. **Finished** – HMAC over the transcript with a key derived from the handshake secret → integrity of the whole handshake (protects against downgrade/tampering).
8. Client verifies the certificate chain (Q13), CertificateVerify signature, Finished; (sends its Certificate + CertificateVerify if requested), sends **Finished**.
9. **Application data** encrypted with traffic keys derived from the master secret.
- **Session resumption**: PSK / session tickets (NewSessionTicket) → abbreviated handshake; **0-RTT early data** – client sends data in the first flight (faster, but **replayable** → only for idempotent requests).
- Downgrade protection: special bytes in ServerHello random if server supports 1.3 but negotiates lower.

**TLS 1.2 handshake (2-RTT)** for comparison: ClientHello → ServerHello, Certificate, ServerKeyExchange (signed ECDHE params), ServerHelloDone → ClientKeyExchange (client's ECDHE public value, or RSA-encrypted premaster secret in RSA kex – no PFS), ChangeCipherSpec, Finished → ChangeCipherSpec, Finished. Certificate sent in plaintext. Cipher suite names include key exchange & auth: `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` (= key exchange ECDHE, authentication RSA, cipher AES-128-GCM, PRF hash SHA-256).

### 21.4 Server authentication
- Server presents an **X.509 certificate** (chain) for its domain, issued by a CA trusted by the client.
- The client verifies: chain to trusted root, signatures, validity dates, revocation (OCSP stapling/CRL), **hostname matches SAN**, key usage/EKU (serverAuth), CT SCTs (Q13).
- Server proves possession of the private key: TLS 1.3 **CertificateVerify** signature over transcript; TLS 1.2 ECDHE – signature in ServerKeyExchange; TLS 1.2 RSA kex – implicitly (only holder of private key can decrypt premaster secret).
- Without verification (e.g. clicking through warnings, `curl -k`) → MITM possible. HSTS prevents click-through.
- Alternatives: DANE (TLSA records in DNSSEC), certificate pinning in apps, raw public keys, PSK.

### 21.5 Client authentication
- Optional; server sends **CertificateRequest** (with list of acceptable CAs); client responds with its **Certificate** and **CertificateVerify** (signature over transcript with its private key – proves possession); server validates client certificate against its trusted CA(s) and maps identity (subject DN, SAN e-mail) to an account. = **mutual TLS (mTLS)**.
- Uses: corporate/government portals with smart cards or certificates (course: https://4bis.vse.cz:8443/ login by personal certificate), API/service-to-service authentication (service meshes, zero trust), IoT devices, banking.
- Pros: strong, phishing-resistant, no password. Cons: certificate distribution & PKI management, poor browser UX (certificate selection dialog), privacy in TLS 1.2 (client cert sent in clear – fixed in 1.3), revocation.
- More common for users: TLS server auth + application-level auth (password/MFA/passkeys) inside the encrypted channel.

### 21.6 SNI – Server Name Indication
- TLS extension (RFC 6066) – client sends the **hostname it wants in ClientHello**.
- Problem it solves: **virtual hosting** – many HTTPS sites on one IP address; the server must choose the right certificate **before** HTTP Host header is available (that comes encrypted after the handshake). Without SNI → one certificate per IP (IPv4 shortage).
- Privacy issue: SNI is sent in **plaintext** → network observers (ISP, firewalls, censors) see which site you visit (used for filtering/censorship, NGFW categories). Solution: **ECH – Encrypted Client Hello** (formerly ESNI) – encrypts the inner ClientHello with a public key published in DNS (HTTPS records); deployed by Cloudflare, Firefox, Chrome; RFC published 2025.

### 21.7 STARTTLS
- Mechanism to **upgrade an existing plaintext connection** to TLS on the **same port** using a protocol command: SMTP (`EHLO` → server advertises `250-STARTTLS` → client sends `STARTTLS` → TLS handshake → restart SMTP), IMAP (`STARTTLS`), POP3 (`STLS`), LDAP (extended operation StartTLS), XMPP, FTP (`AUTH TLS`).
- vs. **implicit TLS** – dedicated port where TLS starts immediately (HTTPS 443, SMTPS 465, IMAPS 993, LDAPS 636). RFC 8314 recommends implicit TLS for mail submission/access.
- Weakness: **STARTTLS stripping** – an active MITM removes the `STARTTLS` capability from the server's plaintext response (or blocks the command) → client continues in plaintext (**opportunistic encryption** without enforcement); also command injection vulnerabilities (buffered plaintext commands injected before TLS). SMTP between servers usually doesn't validate certificates.
- Fixes: require TLS in client config, **MTA-STS** (RFC 8461 – policy via HTTPS that domain requires TLS with valid certificate), **DANE for SMTP** (TLSA records with DNSSEC), TLS-RPT reporting.

### 21.8 Testing TLS configuration
- **Qualys SSL Labs Server Test** (ssllabs.com/ssltest) – grades A+…F: protocol versions, cipher suites, key exchange strength, certificate chain, known vulnerabilities, HSTS, OCSP stapling, client simulations.
- **testssl.sh** (CLI, local/internal servers), **sslyze**, **nmap** `--script ssl-enum-ciphers -p 443 host`, **openssl s_client** (`openssl s_client -connect host:443 -servername host -tls1_2 -showcerts`, `openssl s_client -starttls smtp -connect mail:25`), Hardenize/internet.nl (also checks DNSSEC, MTA-STS, DANE), Mozilla Observatory (headers), crt.sh (CT logs), browser DevTools Security tab.
- Configuration guidance: **Mozilla SSL Configuration Generator** (profiles: Modern – TLS 1.3 only; Intermediate – TLS 1.2+1.3 with ECDHE+AEAD; Old), BSI TR-02102-2, NIST SP 800-52r2, NÚKIB recommendations.
- What to check: only TLS 1.2/1.3 enabled; no SSLv2/3, TLS 1.0/1.1; strong cipher suites (ECDHE, AES-GCM/ChaCha20), no RC4, 3DES, CBC-only, export, NULL, anonymous; forward secrecy; certificate valid, full chain, RSA ≥ 2048 / ECDSA P-256, SHA-256 signature, correct SAN; OCSP stapling; HSTS; secure renegotiation; no compression; automated renewal (certbot).

### Answer skeleton
History table (SSL → TLS 1.3, deprecations, main attacks) → uses and ports, sub-protocols → TLS 1.3 handshake step by step (draw!), key_share/ECDHE → PFS, CertificateVerify, Finished; 0-RTT; contrast TLS 1.2 + cipher suite name → server authentication (what client checks) → client authentication (mTLS, uses, pros/cons) → SNI (why, plaintext, ECH) → STARTTLS (vs implicit TLS, stripping, MTA-STS/DANE) → testing tools & what a good config looks like.

### Likely follow-ups
- *What exactly is signed in CertificateVerify and why?* Transcript hash → binds key exchange to certificate, prevents MITM.
- *Why was RSA key exchange removed in TLS 1.3?* No forward secrecy, Bleichenbacher-type attacks.
- *How can a firewall block sites under HTTPS?* SNI (until ECH) / DNS / IP.
- *Difference STARTTLS vs SMTPS?*

---

[← Previous](20-firewally-zero-trust-network.md) · [Contents](README.md) · [Next →](22-ssh.md)
