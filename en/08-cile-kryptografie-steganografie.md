[← Previous](07-zakon-o-kyberneticke-bezpecnosti.md) · [Contents](README.md) · [Next →](09-kryptograficka-primitiva-nahodna-cisla.md) · [🇨🇿 Česká verze](../cs/08-cile-kryptografie-steganografie.md)

# 8. Cíle kryptografie, steganografie

> *Kryptologie jako věda, její součásti. Jaké jsou základní způsoby dosažení cílů kryptografie: důvěrnosti, autentizace, integrity dat a neodmítnutelnosti? Kerckhoffsovy principy. Steganografie, problém vězňů.*

### 8.1 Cryptology as a science
- **Cryptology (*kryptologie*)** = science of secret communication; consists of:
  - **Cryptography (*kryptografie*)** – design of methods/algorithms to protect information (encryption, signatures, hashes, protocols).
  - **Cryptanalysis (*kryptoanalýza*)** – breaking/analysing cryptographic systems (finding weaknesses, recovering keys/plaintext). Attack models: ciphertext-only, known-plaintext, chosen-plaintext, chosen-ciphertext; brute force, side channels (timing, power, EM), social engineering ("rubber-hose").
  - Sometimes also **steganography** is listed alongside (hiding the existence of a message) and **steganalysis**.
- Basic terms: **plaintext** (*otevřený text*), **ciphertext** (*šifrový text*), **key**, **encryption/decryption**, **cipher** (*šifra* – algorithm) vs. **code** (*kód* – replaces words/phrases using a codebook, e.g. "eagle has landed").
- History: classical (Caesar, substitution, Vigenère, transposition), mechanical (Enigma), modern (DES 1977, Diffie-Hellman 1976, RSA 1977, AES 2001), post-quantum (NIST 2024).

### 8.2 Goals of cryptography and how they're achieved
| Goal | Meaning | Means |
|---|---|---|
| **Confidentiality** (*důvěrnost*) | Only authorized parties can read the content | **Encryption** – symmetric (AES, ChaCha20), asymmetric (RSA-OAEP, ECIES), hybrid |
| **Data integrity** (*integrita dat*) | Detect any unauthorized modification | **Hash functions** (only against accidental changes or if hash delivered securely), **MAC** (HMAC, Poly1305), **digital signatures**, **AEAD** (AES-GCM) |
| **Authentication** (*autentizace*) | **Entity authentication** – verify identity of a communicating party; **data origin authentication** – verify who created the message | Passwords, challenge–response protocols, MAC (shared key → proves origin to the other party), **digital signatures**, certificates |
| **Non-repudiation** (*neodmítnutelnost, nepopiratelnost*) | The author cannot later deny creating/sending the message; provable to a **third party** (judge) | **Digital signature** (asymmetric) – only the holder of the private key could produce it. **MAC can't** provide non-repudiation (both parties share the key, either could create it). Plus **timestamps** and certificates/PKI to prove *when* and *who*. |

Key point: **a MAC gives integrity + authenticity between two parties, but not non-repudiation; a digital signature gives all three.** Encryption alone does **not** guarantee integrity (malleability – e.g. bit flipping in stream ciphers/CTR).

### 8.3 Kerckhoffs's principles (Auguste Kerckhoffs, 1883, "La cryptographie militaire")
The six original principles:
1. The system must be practically, if not mathematically, **indecipherable**.
2. **It must not require secrecy, and it must be able to fall into the hands of the enemy without inconvenience** ← the famous one: *the security must depend only on the secrecy of the key, not on the secrecy of the algorithm*.
3. The key must be communicable and retainable without written notes, and changeable at will.
4. It must be applicable to telegraphic correspondence.
5. It must be portable and usable by a single person.
6. It must be easy to use, not requiring mental strain or knowledge of many rules.

- **Shannon's maxim**: "the enemy knows the system".
- Opposite: **security through obscurity** – hiding the algorithm; bad because algorithms leak (reverse engineering), can't be publicly reviewed, and can't be changed easily (a key can). Examples of failure: GSM A5/1, Mifare Classic Crypto1, CSS on DVDs.
- Modern consequence: use **public, standardized, peer-reviewed algorithms** (AES competition, SHA-3 competition, NIST PQC competition), keep only the keys secret.

### 8.4 Steganography
- **Hiding the very existence** of a message (vs. cryptography, which hides the *content* but the communication is visible). Greek *steganos* = covered.
- Historical: tattoo on shaved head (Herodotus), invisible ink, microdots (WWII), null ciphers (first letters of words).
- Digital: **LSB (least significant bit) embedding** in images (changing the lowest bit of pixel colours – invisible to the eye), audio, video, unused fields of network protocols (covert channels), whitespace in text, document metadata; **watermarking** (copyright, tracing leaks – printer yellow dots).
- **Steganalysis** – detecting hidden data (statistical analysis, chi-square attack on LSB).
- Best practice: **encrypt first, then hide** (ciphertext looks random, harder to detect; even if found, unreadable). Steganography also follows Kerckhoffs – security should rely on a stego-key.
- Use cases: censorship circumvention, malware hiding C2 data in images, exfiltration.

### 8.5 The prisoners' problem (Gustavus Simmons, 1983)
- Alice and Bob are in prison and want to plan an escape. They may exchange messages, but **all messages pass through the warden Wendy**, who reads them.
- If Wendy sees **encrypted** messages she gets suspicious and stops the communication (or puts them in solitary). So they must hide the communication inside **innocent-looking messages** → **subliminal channel / steganography**.
- Passive warden (only reads and blocks suspicious messages) vs. **active warden** (may also modify messages to destroy hidden content, e.g. re-compressing images).
- Point: in some contexts, the mere **fact of using encryption reveals something** (traffic analysis, authoritarian regimes) → steganography is needed.

### Answer skeleton
Cryptology = cryptography + cryptanalysis (+ steganography) → basic terms, cipher vs code → 4 goals in table with means (emphasize MAC vs signature for non-repudiation) → Kerckhoffs 6 principles + security by obscurity → steganography (LSB, encrypt-then-hide) → prisoners' problem.

---

[← Previous](07-zakon-o-kyberneticke-bezpecnosti.md) · [Contents](README.md) · [Next →](09-kryptograficka-primitiva-nahodna-cisla.md)
