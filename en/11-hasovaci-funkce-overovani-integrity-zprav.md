[← Previous](10-sifrovani-se-sdilenym-klicem.md) · [Contents](README.md) · [Next →](12-asymetricka-kryptografie.md) · [🇨🇿 Česká verze](../cs/11-hasovaci-funkce-overovani-integrity-zprav.md)

# 11. Hašovací funkce, ověřování integrity zpráv

> *Kryptografické hašovací funkce – vlastnosti, používané protokoly. Integrita přenášených zpráv. Kód ověření zprávy (MAC). Integrita zašifrovaných zpráv. AEAD.*

### 11.1 Cryptographic hash functions
A function **h = H(m)** mapping input of **arbitrary length** to a **fixed-length** output (digest, *otisk, haš*), deterministic, fast to compute, **without a key**.

**Security properties** (know all three precisely + the attack cost):
1. **Preimage resistance (one-way, *jednosměrnost*)** – given h, it's infeasible to find any m with H(m) = h. Cost of generic attack ≈ **2ⁿ**.
2. **Second preimage resistance (weak collision resistance)** – given m₁, infeasible to find m₂ ≠ m₁ with H(m₁) = H(m₂). ≈ **2ⁿ**.
3. **Collision resistance (strong collision resistance, *bezkoliznost*)** – infeasible to find **any** pair m₁ ≠ m₂ with H(m₁) = H(m₂). Due to the **birthday paradox**, generic attack costs only ≈ **2ⁿ⁄²** → SHA-256 gives 128-bit collision security.
- Plus: **avalanche effect** (1 changed bit → ~50 % output bits change), pseudo-randomness, fixed output length.
- Collisions always *exist* (pigeonhole principle – infinite inputs, finite outputs); the point is that they can't be *found*.

**Birthday paradox**: in a group of 23 people, P(two share a birthday) > 50 %. Generally ~√N samples to find a collision in N values.

**Algorithms:**
| Algorithm | Output | Status |
|---|---|---|
| MD5 | 128 b | **Broken** – collisions in seconds (Flame malware forged Microsoft certificate 2012, rogue CA 2008). Don't use. |
| SHA-1 | 160 b | **Broken** – SHAttered (Google 2017, first collision – two PDFs), chosen-prefix collision 2020 ("SHA-1 is a Shambles"). Deprecated (git still migrating). |
| **SHA-2** (SHA-224/256/384/512) | 224–512 b | Secure, most used (TLS certs, Bitcoin, code signing). Merkle–Damgård construction → **length extension attack** (so don't use `H(key‖msg)` as MAC). |
| **SHA-3** (Keccak, 2015) | 224–512 b, + SHAKE XOF | Secure; **sponge construction**, different design → backup to SHA-2, no length extension. |
| BLAKE2/BLAKE3 | variable | Secure, fast (WireGuard, Argon2). |

**Uses:** integrity checks (file download checksums – only if the hash comes from a trusted source!), **digital signatures** (hash-then-sign), **HMAC**, **password storage** (with salt + slow KDF – Q16), **KDFs**, commitments, **Merkle trees** (git, blockchain, Certificate Transparency), proof-of-work, deduplication, fingerprints of keys/certificates (SSH fingerprint SHA256:…), digital forensics, PRNGs, **timestamps** (TSA timestamps a hash), HIDS file integrity.

**Protocols using hashes:** TLS (handshake transcript hash, HKDF, signatures, HMAC in ≤1.2), SSH (exchange hash, HMAC), IPsec, PGP, X.509 certificates (signature algorithm sha256WithRSAEncryption), DNSSEC, Bitcoin, git, SRI (Subresource Integrity in HTML).

### 11.2 Integrity of transmitted messages
- **Accidental errors** (noise) – checksums, **CRC**, parity – but these are linear and **unkeyed**, an attacker can modify the data and recompute them (WEP used CRC-32 – trivially forged).
- **Plain hash isn't enough against an active attacker**: if Mallory changes the message, he simply recomputes the hash. A hash protects integrity only if the hash itself is delivered via an **authentic channel** (e.g. published on HTTPS site, signed).
- Against intentional modification you need a **secret** (MAC – symmetric key) or **private key** (digital signature).

### 11.3 MAC – Message Authentication Code (*kód ověření zprávy*)
- **tag = MAC(K, m)**; receiver with the same key recomputes and compares (**in constant time** – avoid timing attacks).
- Provides **integrity + data origin authentication** (only someone with K could create the tag).
- Does **not** provide **non-repudiation** (both parties have K) or confidentiality.
- Security property: **unforgeability** (EUF-CMA) – without K it's infeasible to create a valid tag for a new message, even after seeing many tag–message pairs.
- Replay: MAC alone doesn't prevent replay → add sequence numbers/timestamps/nonces.
- Constructions:
  - **HMAC** (RFC 2104): `HMAC(K,m) = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ m))` – nested hashing, resists length extension; HMAC-SHA256 used in TLS 1.2, JWT (HS256), TOTP (HMAC-SHA1 even still fine – HMAC doesn't need collision resistance), IPsec, SSH.
  - **CMAC / CBC-MAC** – based on block cipher (AES-CMAC).
  - **GMAC** (from GCM), **Poly1305** (one-time MAC with ChaCha20), KMAC (SHA-3).
- Why not `H(K‖m)`? Length extension on Merkle–Damgård hashes lets attacker append data and compute a valid tag.

### 11.4 Integrity of encrypted messages
Encryption ≠ integrity (malleability, padding oracles). Combining encryption + MAC – three approaches:
1. **Encrypt-then-MAC (EtM)**: C = E(K₁, P), T = MAC(K₂, C). Receiver verifies tag **before** decrypting → rejects tampered ciphertext without touching it. **Provably secure, recommended** (IPsec ESP, RFC 7366 for TLS).
2. **MAC-then-Encrypt (MtE)**: T = MAC(P), C = E(P ‖ T). Used in TLS ≤1.2 (CBC suites) → enabled **padding oracle attacks** (Lucky13, POODLE).
3. **Encrypt-and-MAC (E&M)**: C = E(P), T = MAC(P) sent separately – MAC of plaintext can leak information (deterministic MAC reveals equal messages). Used in SSH originally.
- Use **separate keys** for encryption and MAC.

### 11.5 AEAD – Authenticated Encryption with Associated Data
- A single primitive/mode providing **confidentiality + integrity + authenticity**, designed to be hard to misuse.
- Interface: `Encrypt(K, nonce, plaintext, AD) → (ciphertext, tag)`; `Decrypt(K, nonce, ciphertext, AD, tag) → plaintext or ⊥ (FAIL)`. Decryption **fails entirely** if anything was modified.
- **Associated data (AD)** – data that must be **authenticated but not encrypted** – e.g. packet headers, sequence numbers, protocol version, routing info (needs to be readable by routers, but tampering must be detected).
- Algorithms: **AES-GCM** (most widespread, HW-accelerated), **ChaCha20-Poly1305** (fast in software, mobiles; TLS 1.3, WireGuard, SSH), AES-CCM (IoT, WPA2), AES-OCB, AES-GCM-SIV (nonce-misuse resistant), AEGIS, Ascon (NIST lightweight standard 2023).
- **TLS 1.3 allows only AEAD ciphers**: TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256.
- Pitfall: **nonce uniqueness** is critical.

### Answer skeleton
Hash definition → 3 properties (with 2ⁿ / 2ⁿ⁄² costs, birthday paradox) → algorithms & status (MD5/SHA-1 broken, SHA-2, SHA-3) → uses & protocols → integrity: CRC vs hash vs keyed → MAC (definition, HMAC formula, properties, no non-repudiation) → combining with encryption (EtM best, MtE padding oracle) → AEAD (interface, AD meaning, GCM, ChaCha20-Poly1305, TLS 1.3).

### Likely follow-ups
- *Why is the collision cost 2ⁿ⁄²?* Birthday paradox.
- *Difference MAC vs signature?* Symmetric vs asymmetric; signature = non-repudiation, verifiable by anyone with public key.
- *What's associated data in TLS?* Record header (type, version, length) / sequence number.

---

[← Previous](10-sifrovani-se-sdilenym-klicem.md) · [Contents](README.md) · [Next →](12-asymetricka-kryptografie.md)
