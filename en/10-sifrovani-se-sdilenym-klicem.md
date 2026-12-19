[← Previous](09-kryptograficka-primitiva-nahodna-cisla.md) · [Contents](README.md) · [Next →](11-hasovaci-funkce-overovani-integrity-zprav.md) · [🇨🇿 Česká verze](../cs/10-sifrovani-se-sdilenym-klicem.md)

# 10. Šifrování se sdíleným klíčem

> *Proudové šifry, operace XOR, Vernamova šifra. Symetrické šifry blokové, substituce a permutace (transpozice). Módy blokových šifer, inicializační vektor.*

### 10.1 Symmetric cryptography basics
Same key for encryption and decryption (shared secret). **Fast** (hardware AES-NI: GB/s), small keys (128/256 bits), used for bulk data. Problem: key distribution (Q2). Two families: **stream** and **block** ciphers.

### 10.2 XOR
- Exclusive OR: `0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0` (bitwise addition mod 2).
- Properties: **self-inverse** (A⊕K⊕K = A), commutative, associative, A⊕0 = A, A⊕A = 0.
- Why it's used: encryption and decryption are the **same operation** (C = P⊕K, P = C⊕K); if K is uniformly random, C is uniformly random and reveals nothing about P (each output bit equally likely regardless of input).
- Danger: **key reuse**: C₁⊕C₂ = P₁⊕P₂ → key cancels out, plaintexts can be recovered by crib-dragging (statistics of language). Also **malleability**: flipping bit in C flips the same bit in P → attacker can modify plaintext predictably without knowing the key → need MAC/AEAD.

### 10.3 Vernam cipher & One-Time Pad
- **Gilbert Vernam (1917)** – teleprinter cipher: plaintext bits XORed with key tape bits. **Joseph Mauborgne** added: the key must be **random** and **used only once** → **One-Time Pad (OTP)**.
- **Claude Shannon (1949)** proved OTP has **perfect secrecy** (information-theoretic security): the ciphertext gives no information about the plaintext even to an attacker with unlimited computing power – every plaintext of the same length is equally likely.
- Conditions (all must hold!): key **truly random**, **at least as long as the message**, **never reused** (even partially), kept secret.
- Impractical: distributing a key as long as all the data you'll ever send – the key distribution problem in its purest form. Used historically for diplomatic hotline Moscow–Washington, spies (number stations). **Venona project** – Soviets reused pads → US decrypted messages.
- Shannon also showed perfect secrecy requires key entropy ≥ message entropy.

### 10.4 Stream ciphers (*proudové šifry*)
- Practical approximation of OTP: a short key (+ **nonce/IV**) seeds a **keystream generator** (a CSPRNG) producing a pseudorandom keystream; **C = P ⊕ keystream**. Encrypts bit by bit / byte by byte; no padding, ciphertext length = plaintext length, low latency, error in one bit affects only that bit.
- **Synchronous** (keystream independent of plaintext – ChaCha20, AES-CTR) vs. self-synchronizing (CFB).
- **Never reuse key+nonce pair** (same keystream → two-time pad). Integrity must be added separately (Poly1305 → ChaCha20-Poly1305).
- Examples: **ChaCha20** (Bernstein, ARX design, 256-bit key, used in TLS 1.3, WireGuard, SSH, Linux RNG) – current recommended; Salsa20; **RC4** (WEP, early TLS) – biased keystream, **broken, prohibited** (RFC 7465); A5/1 (GSM) broken; **block cipher in CTR mode** acts as a stream cipher.
- LFSR (linear feedback shift registers) – old hardware stream ciphers, linear → insecure alone.

### 10.5 Block ciphers (*blokové šifry*)
- Encrypt fixed-size **blocks** (AES: 128 bits, DES/3DES: 64 bits) with a key; a block cipher is a **keyed pseudorandom permutation** – each key selects one permutation of the 2¹²⁸ possible blocks.
- **Shannon's principles**: **confusion** (relationship between key and ciphertext complex – achieved by **substitution**, S-boxes, non-linear) and **diffusion** (one plaintext bit influences many ciphertext bits – avalanche effect – achieved by **permutation/transposition** and linear mixing).
- **Substitution (*substituce*)** – replace each symbol/bit group with another (Caesar shift, monoalphabetic substitution – broken by frequency analysis; S-boxes in AES/DES).
- **Permutation / transposition (*permutace, transpozice*)** – rearrange positions of symbols without changing them (scytale, columnar transposition; P-boxes, ShiftRows/MixColumns in AES). Alone each is weak; combined in many **rounds** they're strong (**product cipher**).
- Structures:
  - **Feistel network** (DES, 3DES, Blowfish, Camellia) – block split in halves, round function applied to one half and XORed into the other; decryption = same structure with reversed subkeys; round function needn't be invertible.
  - **SPN – Substitution–Permutation Network** (AES) – each round: substitution layer + permutation layer + key addition.
- **DES** (1977, IBM/NSA): 64-bit block, **56-bit key** → brute-forced (EFF Deep Crack 1998, 56 h). **3DES** (EDE, 112-bit effective security, 64-bit block → Sweet32 attack) – deprecated (NIST disallowed after 2023).
- **AES** (Rijndael, Daemen & Rijmen, NIST competition 1997–2001): 128-bit block, keys **128/192/256** bits, **10/12/14 rounds**; round = SubBytes, ShiftRows, MixColumns, AddRoundKey. No practical attacks; hardware acceleration (AES-NI). Other: Camellia, Twofish, Serpent.
- Block size matters: with 64-bit blocks, collisions after ~2³² blocks (32 GB) – birthday bound.

### 10.6 Modes of operation (*módy blokových šifer*)
A block cipher alone encrypts just one block; a **mode** defines how to encrypt messages of arbitrary length.

| Mode | How | Properties |
|---|---|---|
| **ECB** (Electronic Codebook) | Each block encrypted independently: Cᵢ = E(Pᵢ) | **Same plaintext block → same ciphertext block** → patterns visible (the famous **ECB penguin** – Linux Tux image). Deterministic, no IV. **Never use** for data. |
| **CBC** (Cipher Block Chaining) | Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁), C₀ = **IV** | IV must be **random & unpredictable** (BEAST attack on predictable IV in TLS 1.0). Sequential encryption, parallel decryption, needs **padding** (PKCS#7) → **padding oracle attacks** (Vaudenay, POODLE, Lucky13) if not authenticated. Bit error corrupts 1 block + 1 bit in next. |
| **CFB** (Cipher Feedback) | Cᵢ = Pᵢ ⊕ E(Cᵢ₋₁) | Self-synchronizing stream mode, no padding. |
| **OFB** (Output Feedback) | Keystream Oᵢ = E(Oᵢ₋₁), Cᵢ = Pᵢ ⊕ Oᵢ | Synchronous stream cipher; IV must never repeat. |
| **CTR** (Counter) | Keystream = E(nonce ‖ counter), Cᵢ = Pᵢ ⊕ E(nonce‖i) | Turns block cipher into **stream cipher**; **parallelizable**, random access, no padding; **nonce+counter must never repeat** under same key. Basis of GCM. |
| **GCM** (Galois/Counter Mode) | CTR encryption + GHASH authentication tag | **AEAD** – confidentiality + integrity + authenticity; standard in TLS 1.2/1.3; 96-bit nonce must be unique (nonce reuse is catastrophic – reveals auth key). |
| Others | CCM (CTR+CBC-MAC, AEAD, IoT/Wi-Fi WPA2), **XTS** (disk encryption – BitLocker, LUKS, FileVault; tweakable, no expansion), OCB, SIV (nonce-misuse resistant) | |

### 10.7 Initialization vector (IV) / nonce
- An additional input to the mode that ensures **encrypting the same plaintext twice with the same key gives different ciphertexts** (semantic security, IND-CPA) – hides repeated messages.
- **Not secret** – sent along with the ciphertext (usually prepended).
- Requirements depend on mode: **CBC → unpredictable (random)**; **CTR/GCM/ChaCha20 → unique (nonce = "number used once")**, can be a counter, must never repeat for the same key; ECB has no IV (hence deterministic).
- Consequences of IV reuse: CBC → reveals whether messages share a common prefix; CTR/GCM/stream → keystream reuse → P₁⊕P₂ leak (+ GCM auth key recovery). **WEP** failed partly due to a 24-bit IV that repeats quickly + RC4 weaknesses.

### 10.8 Padding
Block modes ECB/CBC need the last block filled: **PKCS#7** (append n bytes each with value n). Padding + unauthenticated CBC → padding oracle. Stream/CTR/GCM modes don't need padding.

### Answer skeleton
Symmetric basics → XOR properties (+key reuse, malleability) → Vernam/OTP, perfect secrecy, conditions, Venona → stream ciphers (keystream, ChaCha20, RC4 broken, nonce) → block ciphers (confusion/diffusion via substitution/permutation, Feistel vs SPN, DES→3DES→AES) → modes table (ECB penguin, CBC+IV, CTR, GCM AEAD) → IV requirements and what happens on reuse.

### Likely follow-ups
- *Why is ECB insecure?* Deterministic, reveals patterns.
- *Does encryption guarantee integrity?* No – bit-flipping in CTR/stream; need MAC/AEAD.
- *What happens if you reuse a nonce in GCM?* Keystream reuse + forgery possible.

---

[← Previous](09-kryptograficka-primitiva-nahodna-cisla.md) · [Contents](README.md) · [Next →](11-hasovaci-funkce-overovani-integrity-zprav.md)
