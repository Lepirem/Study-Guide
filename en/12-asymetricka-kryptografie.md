[← Previous](11-hasovaci-funkce-overovani-integrity-zprav.md) · [Contents](README.md) · [Next →](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [🇨🇿 Česká verze](../cs/12-asymetricka-kryptografie.md)

# 12. Asymetrická kryptografie

> *Matematické problémy: faktorizace velkých čísel, diskrétní logaritmus, diskrétní logaritmus nad eliptickými křivkami. Základní užití asymetrické kryptografie: šifrování, digitální podpisy (včetně autentizace), výměna klíčů. Používané algoritmy a délky klíčů. Síla zabezpečení (security strength).*

### 12.1 Principle
- Each participant has a **key pair**: **private key** (secret, *soukromý*) and **public key** (published, *veřejný*). Computing the private key from the public one must be infeasible.
- Based on **trapdoor one-way functions** – easy to compute in one direction, hard to invert unless you know a secret (trapdoor).
- Invented publicly by **Diffie & Hellman (1976)** ("New Directions in Cryptography"), **RSA (Rivest, Shamir, Adleman 1977)**; secretly earlier at GCHQ (Ellis, Cocks, Williamson ~1970–74).
- Slow (100–1000× slower than symmetric) → used for keys and signatures, not bulk data (hybrid scheme).

### 12.2 Hard mathematical problems
**1. Integer factorization (*faktorizace velkých čísel*)** – RSA
- Easy: multiply two large primes p·q = n. Hard: given n (2048+ bits), find p and q.
- Best classical algorithm: General Number Field Sieve (sub-exponential). Record: RSA-250 (829 bits) factored in 2020. 1024-bit is considered within reach of state actors → deprecated.
- **RSA:** choose primes p, q; n = p·q; φ(n) = (p−1)(q−1); public exponent e (usually 65537) coprime with φ(n); private d = e⁻¹ mod φ(n). Public key (n, e), private key d.
  - Encryption: c = mᵉ mod n; decryption: m = cᵈ mod n.
  - Signature: s = H(m)ᵈ mod n; verification: sᵉ mod n = H(m)?
  - **Textbook RSA is insecure** (deterministic, malleable) → must use **padding**: encryption **OAEP** (PKCS#1 v1.5 encryption padding → Bleichenbacher attack, ROBOT); signatures **PSS** (or PKCS#1 v1.5 signature, still OK).

**2. Discrete logarithm problem – DLP (*diskrétní logaritmus*)** – DH, DSA, ElGamal
- In a multiplicative group modulo prime p with generator g: given y = gˣ mod p, find x. Easy: modular exponentiation (square-and-multiply). Hard: inverse (best: number field sieve, sub-exponential) → similar key sizes as RSA (2048+ bit p).
- Algorithms: **Diffie–Hellman** key exchange, **ElGamal** encryption/signatures, **DSA** (Digital Signature Algorithm, deprecated in FIPS 186-5).
- Logjam (2015) – weak 512-bit export DH, precomputation on common 1024-bit primes.

**3. Elliptic curve discrete logarithm problem – ECDLP (*diskrétní logaritmus nad eliptickými křivkami*)** – ECDH, ECDSA, EdDSA
- Elliptic curve over a finite field: y² = x³ + ax + b (mod p); points form a group with "point addition". Scalar multiplication Q = k·G is easy (double-and-add); given Q and G find k = ECDLP – **only exponential (generic √n, Pollard rho) attacks known** → **much shorter keys**: 256-bit EC ≈ 3072-bit RSA.
- Curves: **NIST P-256, P-384, P-521** (secp256r1…), **Curve25519 / X25519** (key exchange), **Ed25519 / Ed448** (EdDSA signatures – deterministic nonces, fast, misuse-resistant), secp256k1 (Bitcoin), Brainpool (EU).
- Advantages: shorter keys and signatures, faster, less bandwidth/power (smart cards, mobiles). ECDSA pitfall: nonce k must be secret & unique (PS3 hack); EdDSA derives it deterministically.

**Quantum threat:** **Shor's algorithm** on a large quantum computer solves factorization and both discrete logs in polynomial time → RSA, DH, ECC all broken. **Grover's algorithm** only halves symmetric security (AES-256 → 128-bit) → symmetric crypto survives with longer keys. **Post-quantum cryptography (PQC)**, NIST standards Aug 2024: **ML-KEM** (Kyber, FIPS 203 – key encapsulation, lattices), **ML-DSA** (Dilithium, FIPS 204 – signatures, lattices), **SLH-DSA** (SPHINCS+, FIPS 205 – hash-based signatures), FN-DSA (Falcon) upcoming; HQC selected 2025 as backup KEM. **"Harvest now, decrypt later"** → hybrid key exchange deployed now (X25519MLKEM768 in TLS, mlkem768x25519 in OpenSSH 10 default).

### 12.3 Uses
1. **Encryption (confidentiality)** – encrypt with recipient's **public key**, decrypt with **private key**. In practice only to encrypt a symmetric key (**hybrid encryption**, KEM). RSA-OAEP, ECIES, ElGamal, ML-KEM.
2. **Digital signatures (integrity, authenticity, non-repudiation)** – sign the **hash** of the message with the **private key**; anyone verifies with the **public key**. RSA-PSS/PKCS#1 v1.5, ECDSA, Ed25519, ML-DSA. Used in certificates, code signing, documents (eIDAS), software updates, DNSSEC, JWT (RS256/ES256).
   - **Authentication via signature (challenge–response)**: verifier sends a random **challenge** (nonce); prover signs it with the private key; verifier checks with the public key → proves possession of the private key without revealing it. Used in **SSH public key auth**, **TLS** (server signs handshake transcript in CertificateVerify; client certificates), **FIDO2/WebAuthn/passkeys**, smart cards.
3. **Key exchange / key agreement** – **DH, ECDH (X25519)**, ephemeral → forward secrecy; authenticated with signatures. KEMs (ML-KEM). Also key transport (RSA encryption of session key – no PFS).

Sign vs. encrypt: **encrypt with recipient's public key**; **sign with your own private key**. (Don't say "signing = encrypting with private key" – true only for textbook RSA, misleading.)

### 12.4 Algorithms and key lengths

| Security strength (bits) | Symmetric | RSA / DH (modulus) | ECC (key size) | Hash (collision) | Status |
|---|---|---|---|---|---|
| 80 | 2TDEA | 1024 | 160 | SHA-1 | **Disallowed** |
| **112** | 3TDEA | **2048** | 224 | SHA-224 | Minimum acceptable until **2030** |
| **128** | **AES-128** | **3072** | **256** (P-256, X25519, Ed25519) | SHA-256 | Recommended, long-term |
| 192 | AES-192 | 7680 | 384 (P-384) | SHA-384 | High |
| 256 | AES-256 | 15360 | 512+ (P-521) | SHA-512 | Highest |

(NIST SP 800-57 Part 1; similar recommendations from ENISA, BSI, NÚKIB; keylength.com compares them.)
- NIST plan (IR 8547): deprecate 112-bit RSA/ECC after 2030 and **disallow all quantum-vulnerable algorithms (RSA, ECDSA, ECDH) after 2035**.

### 12.5 Security strength (*síla zabezpečení*)
- The **number of operations (as power of two) needed to break the algorithm with the best known attack**: "security strength *n* bits" = ~**2ⁿ** operations. Defined in NIST SP 800-57.
- For an ideal symmetric cipher, strength = key length (brute force over 2ᵏ keys). For asymmetric, much lower than key length because of structure (factoring is sub-exponential) → RSA 3072 ≈ 128-bit. For ECC ≈ key size/2 (Pollard rho √). For hashes: collision n/2, preimage n.
- **A system is only as strong as its weakest component**: AES-256 session key exchanged with RSA-2048 → overall ~112 bits. Choose components of matching strength (e.g. TLS suite with X25519 + AES-128-GCM + SHA-256 = 128-bit).
- Strength also depends on **entropy of keys** (a 256-bit key derived from a 6-character password has ~30 bits of security!) – Q16 / password entropy, zxcvbn.
- Perspective: 2¹²⁸ operations is far beyond any feasible computation (even with all computers on Earth for the age of the universe); 2⁸⁰ is borderline for nation states (Bitcoin network ≈ 2⁹⁵ hashes per year).
- Also consider **lifetime of protected data** (data needing protection until 2040 should use 128-bit+ & PQC now).

### Answer skeleton
Principle (key pair, trapdoor, history) → 3 hard problems (each: what's easy/hard, algorithm, sizes; RSA formulas; ECC shorter keys) → quantum threat & PQC → 3 uses (encryption/hybrid, signatures + challenge–response authentication, key exchange/PFS) → key length table → security strength definition, weakest link, entropy.

### Likely follow-ups
- *Why can EC keys be shorter?* No sub-exponential algorithm for ECDLP.
- *Which key do I use to encrypt to Bob? To sign?*
- *What security strength has RSA-2048?* 112 bits.
- *What does a quantum computer break?* RSA/DH/ECC (Shor); AES halved (Grover).

---

[← Previous](11-hasovaci-funkce-overovani-integrity-zprav.md) · [Contents](README.md) · [Next →](13-certifikaty-infrastruktura-verejnych-klicu-pki.md)
