[← Previous](01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md) · [Contents](README.md) · [Next →](03-single-sign-on.md) · [🇨🇿 Česká verze](../cs/02-distribuce-klicu.md)

# 2. Distribuce klíčů

> *Distribuce klíčů pro symetrickou kryptografii – hybridní šifrování, dopředná bezpečnost (forward secrecy), výměna klíčů (domlouvání klíčů, key exchange). Distribuce veřejných klíčů. Problém distribuce veřejných klíčů, modely důvěry.*

### 2.1 The key distribution problem
- **Symmetric crypto** (AES, ChaCha20) is fast, but both sides need the **same secret key** – how do they get it securely? With *n* participants pairwise keys need **n(n−1)/2** keys (1000 users → ~500 000 keys).
- Classical solutions: physical delivery (courier, diplomatic bag), pre-shared keys, a **trusted third party / KDC** (Key Distribution Center – e.g. **Kerberos**: each user shares a key only with the KDC, KDC issues session keys/tickets; single point of failure & trust).
- **Asymmetric crypto** solves it: everyone has a key pair; public key can be published. But asymmetric is slow and creates a new problem: **authenticity of the public key** (is this really Alice's key?).

### 2.2 Hybrid encryption (*hybridní šifrování*)
Combines the speed of symmetric and the key-management advantage of asymmetric crypto:
1. Sender generates a random **session key** (*relační klíč*) K (e.g. AES-256).
2. Encrypts the data with K (symmetric, fast, arbitrary size).
3. Encrypts K with the recipient's **public key** (RSA-OAEP) – "key encapsulation" (KEM).
4. Sends `E_pub(K) || E_K(data)`. Recipient decrypts K with his private key, then data.
- Used in **OpenPGP / GPG, S/MIME** (for multiple recipients: K encrypted separately for each recipient's public key), old TLS RSA key transport, JWE, age, HPKE.
- Modern form: **KEM/DEM** (Key Encapsulation Mechanism + Data Encapsulation Mechanism), HPKE (RFC 9180).

### 2.3 Key exchange / key agreement (*výměna klíčů, domlouvání klíčů*)
- **Key transport**: one side creates the key and sends it encrypted (RSA key transport in TLS ≤1.2).
- **Key agreement**: both sides contribute and **derive** the same key; the key itself is never transmitted. **Diffie–Hellman (1976)**:
  - Public parameters: large prime *p*, generator *g*.
  - Alice picks secret *a*, sends A = gᵃ mod p. Bob picks secret *b*, sends B = gᵇ mod p.
  - Both compute K = Bᵃ = Aᵇ = gᵃᵇ mod p. Eavesdropper sees g, p, A, B but computing gᵃᵇ requires solving the **discrete logarithm problem** (Diffie–Hellman problem).
  - **ECDH** – same on elliptic curves (X25519, P-256); smaller keys.
  - Plain DH is **unauthenticated → vulnerable to MITM** (Mallory does DH with both sides). Fix: authenticate the exchange – sign the DH values (TLS: server signs with certificate key; SSH: host key signs exchange hash), or use pre-shared keys / passwords (PAKE).
- Derived secret goes through a **KDF** (HKDF) to produce actual encryption/MAC keys.
- Post-quantum: **ML-KEM (Kyber, FIPS 203)**, hybrid X25519+ML-KEM-768 already default in TLS 1.3 in Chrome/Firefox/OpenSSH (sntrup761x25519, mlkem768x25519).

### 2.4 Forward secrecy (*dopředná bezpečnost*, PFS)
- Property: **compromise of long-term keys (e.g. server's private RSA key) does not allow decryption of past recorded sessions.**
- Problem it solves: with RSA key transport, an attacker records traffic for years ("harvest now, decrypt later"); once the server key leaks (Heartbleed, court order, stolen backup), all past sessions are decrypted.
- Achieved with **ephemeral Diffie–Hellman (DHE, ECDHE)**: new random DH key pair for every session, deleted after use. The long-term key is used **only to sign/authenticate**, never to encrypt the session key.
- TLS 1.3 **mandates** (EC)DHE → always forward secret (except PSK-only resumption). TLS 1.2 cipher suites `ECDHE-RSA-…` provide PFS, `RSA-…` (static RSA kex) don't. SSH always uses ephemeral DH.
- Related: **post-compromise security / future secrecy** (Signal double ratchet "heals" after compromise).

### 2.5 Distribution of public keys – the problem
Public keys are public, but **the recipient must be sure that the key belongs to the claimed owner** – otherwise MITM: Mallory gives you his key labelled "Alice". Confidentiality isn't needed, **authenticity and integrity** are.

Ways to distribute: personal handover, fingerprint verification over another channel (phone, business card, QR code), key servers (keys.openpgp.org, the course's own keyserver), DNS (DANE/TLSA, SSHFP, OPENPGPKEY), WKD (Web Key Directory), certificates.

### 2.6 Trust models (*modely důvěry*)
1. **Direct trust / manual verification** – you verify the fingerprint personally. Doesn't scale.
2. **TOFU – Trust On First Use** – accept the key the first time, remember it, warn if it changes. **SSH** `known_hosts`, Signal safety numbers. Weak on first contact.
3. **Hierarchical model – PKI with Certification Authorities** – a trusted third party (CA) signs a **certificate** binding identity ↔ public key; trust anchors = root CAs preinstalled in OS/browser. Scales, but you trust *every* CA (any CA can issue for any domain → mitigated by **Certificate Transparency**, CAA DNS records). X.509, TLS, eIDAS.
4. **Web of Trust** – **PGP**: users sign each other's keys (key signing parties); trust is transitive with levels (owner trust: full/marginal; key valid if signed by 1 fully or 3 marginally trusted). Decentralized, no single authority, but hard for ordinary users, leaks social graph, poor revocation.
5. Others: **bridge CA / cross-certification**, **DANE** (DNSSEC as trust anchor), **key transparency** (append-only logs – WhatsApp, CONIKS), blockchain-based.

### Answer skeleton
Problem (n²) → KDC → asymmetric → hybrid encryption (steps, PGP) → key transport vs. key agreement → DH (math, MITM, authentication) → forward secrecy (ephemeral, TLS 1.3) → public key authenticity problem → trust models (direct, TOFU, PKI, WoT, DANE).

### Likely follow-ups
- *Why don't we encrypt data with RSA directly?* Slow, size limit (< key size), deterministic without padding.
- *Is DH alone secure against MITM?* No – needs authentication.
- *Does TLS 1.2 have forward secrecy?* Only with ECDHE/DHE suites.

---

[← Previous](01-utoky-na-weby-a-bezpecnostni-hlavicky-http.md) · [Contents](README.md) · [Next →](03-single-sign-on.md)
