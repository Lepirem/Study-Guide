[← Previous](08-cile-kryptografie-steganografie.md) · [Contents](README.md) · [Next →](10-sifrovani-se-sdilenym-klicem.md) · [🇨🇿 Česká verze](../cs/09-kryptograficka-primitiva-nahodna-cisla.md)

# 9. Kryptografická primitiva, náhodná čísla

> *Kryptografická primitiva, kryptografické protokoly. Generátory náhodných čísel – typy generátorů, využití v kryptografii.*

### 9.1 Cryptographic primitives (*kryptografická primitiva*)
Basic, well-defined low-level algorithms used as **building blocks** of cryptographic systems. Each has a precisely defined security property; they're combined into schemes and protocols.
- **Symmetric ciphers** – block ciphers (AES, 3DES, Camellia), stream ciphers (ChaCha20, RC4 – broken).
- **Hash functions** – SHA-2 (SHA-256/512), SHA-3, BLAKE2/3; (MD5, SHA-1 broken).
- **MACs** – HMAC, CMAC, Poly1305, GMAC.
- **Asymmetric encryption / KEM** – RSA-OAEP, ECIES, ML-KEM.
- **Digital signatures** – RSA-PSS / PKCS#1 v1.5, ECDSA, EdDSA (Ed25519), ML-DSA.
- **Key agreement** – DH, ECDH (X25519).
- **Random number generators** (CSPRNG).
- **KDFs** – HKDF; password hashing (PBKDF2, bcrypt, scrypt, Argon2).
- **AEAD** – AES-GCM, ChaCha20-Poly1305 (often treated as a primitive/scheme).
- Others: commitment schemes, secret sharing (Shamir), zero-knowledge proofs, oblivious transfer.

Primitive properties: one-wayness, collision resistance, pseudorandomness, indistinguishability (IND-CPA/IND-CCA), unforgeability (EUF-CMA).

Lecture also mentions classical building blocks: **substitution** (replace symbols – Caesar, monoalphabetic, polyalphabetic Vigenère), **transposition/permutation** (reorder symbols – scytale, columnar), **codebook** (*kódová kniha*). Modern block ciphers = repeated rounds of substitution (S-boxes, confusion) and permutation (P-boxes, diffusion) – Shannon.

### 9.2 Cryptographic protocols (*kryptografické protokoly*)
- A **protocol** = a distributed algorithm: a defined sequence of messages exchanged between two or more parties, using primitives, to achieve a security goal (authenticated key exchange, entity authentication, secure channel, e-voting, etc.).
- Examples: **TLS**, **SSH**, **IPsec/IKE**, **Kerberos**, **Signal protocol**, **WireGuard (Noise)**, challenge–response authentication, **OAuth/OIDC/SAML**, **FIDO2/WebAuthn**, **Diffie–Hellman**, zero-knowledge protocols, secret sharing.
- **Secure primitives don't guarantee a secure protocol!** Protocol-level attacks: **MITM**, **replay** (resending an old valid message – prevented by nonces, timestamps, sequence numbers), **reflection**, **downgrade** (force weaker version/cipher – e.g. FREAK, Logjam, POODLE), padding oracle, interleaving attacks, unknown key share.
- Design principles: use nonces/freshness, bind all messages (transcript hash), authenticate key exchange, explicit identities, formal verification (ProVerif, Tamarin – TLS 1.3 was formally analysed).
- **Cryptographic agility** – ability to change algorithms (versions, cipher suite negotiation) – but negotiation enables downgrade attacks.

### 9.3 Random number generators
Randomness is crucial in cryptography: **keys** (symmetric keys, private keys), **nonces**, **IVs**, **salts**, **session IDs, tokens, CSRF tokens**, challenges, padding, ephemeral DH keys, **ECDSA nonce k** (repeating or predictable k reveals the private key – **Sony PS3 hack 2010**), password generation. Weak randomness = predictable keys = broken system regardless of algorithm.

**Types:**
1. **TRNG – True (hardware/physical) Random Number Generator** – based on physical **non-deterministic** phenomena: thermal/electronic noise, radioactive decay, jitter of oscillators, avalanche noise, photon behaviour (quantum RNG), user input timing, Lavarand (Cloudflare lava lamps). CPU instructions **Intel RDRAND/RDSEED**, TPM, HSM. Properties: truly unpredictable, but **slow**, may be **biased** (needs post-processing/whitening, health tests), can fail silently, hard to audit (trust in hardware vendor).
2. **PRNG – Pseudo-Random Number Generator** – **deterministic algorithm**: from an initial **seed** generates a long sequence that looks random; same seed → same sequence; periodic. Examples: linear congruential generator, **Mersenne Twister** (`rand()`, Python `random`, JS `Math.random`) – fast and statistically good for simulations, but **predictable** – observing enough outputs reveals internal state → **must NOT be used in crypto**.
3. **CSPRNG – Cryptographically Secure PRNG** (also DRBG – Deterministic Random Bit Generator) – PRNG with extra properties:
   - **next-bit test / unpredictability**: knowing previous outputs, the next bit can't be predicted with probability better than 1/2;
   - **backtracking resistance (forward secrecy)**: compromise of current state doesn't reveal past outputs;
   - **prediction resistance**: after reseeding with fresh entropy, future outputs are unpredictable even if state was compromised.
   - Built from primitives: **Hash_DRBG, HMAC_DRBG, CTR_DRBG** (NIST SP 800-90A), ChaCha20-based (Linux), Fortuna, Yarrow. **Dual_EC_DRBG** – NSA backdoor (Snowden 2013) – famous example why to use trusted designs.
   - Seeded from an **entropy source** (TRNG, interrupt timings, disk/network events); periodically reseeded.
- **Hybrid in practice (the right answer):** OS collects entropy from hardware into an **entropy pool** → seeds a CSPRNG → applications request random bytes.
  - Linux: `/dev/random`, `/dev/urandom`, `getrandom()` syscall (since 5.6 both use the same ChaCha20 CSPRNG; `/dev/random` blocks only until initially seeded).
  - Windows: `BCryptGenRandom` / CryptGenRandom. Languages: Python `secrets`/`os.urandom`, Java `SecureRandom`, JS `crypto.getRandomValues()`.
- **Entropy** – measure of unpredictability in bits; a 128-bit key needs ≥128 bits of entropy (Shannon entropy H = −Σ p log₂ p).
- Testing: statistical test suites (NIST SP 800-22, Dieharder, TestU01) – passing doesn't prove cryptographic security.
- Famous failures: **Debian OpenSSL 2006–2008** (a line removed → only 32,768 possible keys, all SSH/TLS keys predictable), Netscape SSL 1995 (seeded with time and PID), PS3 ECDSA, weak RSA keys sharing primes on embedded devices (low entropy at boot → "Mining your Ps and Qs" 2012), Android Bitcoin wallets 2013.

### Answer skeleton
Primitive definition + list by category → protocol definition, examples, protocol attacks (MITM, replay, downgrade), secure primitives ≠ secure protocol → why randomness matters (keys, nonces, IV, salt, ECDSA k) → TRNG vs PRNG vs CSPRNG (properties) → OS implementation (/dev/urandom) → failures (Debian, Dual_EC, PS3).

---

[← Previous](08-cile-kryptografie-steganografie.md) · [Contents](README.md) · [Next →](10-sifrovani-se-sdilenym-klicem.md)
