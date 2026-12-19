[← Předchozí](08-cile-kryptografie-steganografie.md) · [Obsah](README.md) · [Další →](10-sifrovani-se-sdilenym-klicem.md) · [🇬🇧 English version](../en/09-kryptograficka-primitiva-nahodna-cisla.md)

# 9. Kryptografická primitiva, náhodná čísla

> *Kryptografická primitiva, kryptografické protokoly. Generátory náhodných čísel – typy generátorů, využití v kryptografii.*

### 9.1 Kryptografická primitiva (*cryptographic primitives*)
Základní, přesně definované nízkoúrovňové algoritmy používané jako **stavební kameny** kryptografických systémů. Každé má přesně definovanou bezpečnostní vlastnost; kombinují se do schémat a protokolů.
- **Symetrické šifry** – blokové šifry (AES, 3DES, Camellia), proudové šifry (ChaCha20, RC4 – prolomená).
- **Hašovací funkce** – SHA-2 (SHA-256/512), SHA-3, BLAKE2/3; (MD5, SHA-1 prolomené).
- **MAC** – HMAC, CMAC, Poly1305, GMAC.
- **Asymetrické šifrování / KEM** – RSA-OAEP, ECIES, ML-KEM.
- **Digitální podpisy** – RSA-PSS / PKCS#1 v1.5, ECDSA, EdDSA (Ed25519), ML-DSA.
- **Domlouvání klíčů** – DH, ECDH (X25519).
- **Generátory náhodných čísel** (CSPRNG).
- **KDF** – HKDF; hašování hesel (PBKDF2, bcrypt, scrypt, Argon2).
- **AEAD** – AES-GCM, ChaCha20-Poly1305 (často se považuje za primitivum/schéma).
- Další: commitment schémata, sdílení tajemství (Shamir), důkazy s nulovou znalostí (*zero-knowledge proofs*), oblivious transfer.

Vlastnosti primitiv: jednosměrnost, odolnost proti kolizím, pseudonáhodnost, nerozlišitelnost (IND-CPA/IND-CCA), nepadělatelnost (EUF-CMA).

Přednáška zmiňuje i klasické stavební prvky: **substituce** (nahrazování symbolů – Caesar, monoalfabetická, polyalfabetická Vigenèrova), **transpozice/permutace** (přeskupení symbolů – skytalé, sloupcová), **kódová kniha** (*codebook*). Moderní blokové šifry = opakovaná kola substituce (S-boxy, konfuze) a permutace (P-boxy, difuze) – Shannon.

### 9.2 Kryptografické protokoly (*cryptographic protocols*)
- **Protokol** = distribuovaný algoritmus: definovaná posloupnost zpráv vyměňovaných mezi dvěma či více stranami s využitím primitiv za účelem dosažení bezpečnostního cíle (autentizovaná výměna klíčů, autentizace entity, zabezpečený kanál, e-volby atd.).
- Příklady: **TLS**, **SSH**, **IPsec/IKE**, **Kerberos**, **Signal protocol**, **WireGuard (Noise)**, autentizace výzva–odpověď, **OAuth/OIDC/SAML**, **FIDO2/WebAuthn**, **Diffie–Hellman**, protokoly s nulovou znalostí, sdílení tajemství.
- **Bezpečná primitiva nezaručují bezpečný protokol!** Útoky na úrovni protokolu: **MITM**, **replay** (opětovné odeslání staré platné zprávy – brání se mu nonce, časová razítka, pořadová čísla), **reflection**, **downgrade** (vynucení slabší verze/šifry – např. FREAK, Logjam, POODLE), padding oracle, interleaving útoky, unknown key share.
- Principy návrhu: používat nonce/čerstvost, svázat všechny zprávy (haš přepisu komunikace, *transcript hash*), autentizovat výměnu klíčů, explicitní identity, formální verifikace (ProVerif, Tamarin – TLS 1.3 byl formálně analyzován).
- **Kryptografická agilita** – schopnost měnit algoritmy (verze, vyjednávání šifrovacích sad) – vyjednávání ale umožňuje downgrade útoky.

### 9.3 Generátory náhodných čísel
Náhodnost je v kryptografii zásadní: **klíče** (symetrické, soukromé), **nonce**, **IV**, **soli** (*salts*), **ID relací, tokeny, CSRF tokeny**, výzvy (*challenges*), padding, efemérní DH klíče, **nonce k v ECDSA** (opakované nebo předvídatelné k prozradí soukromý klíč – **hack Sony PS3 2010**), generování hesel. Slabá náhodnost = předvídatelné klíče = prolomený systém bez ohledu na algoritmus.

**Typy:**
1. **TRNG – True (hardwarový/fyzikální) Random Number Generator** – založený na fyzikálních **nedeterministických** jevech: tepelný/elektronický šum, radioaktivní rozpad, jitter oscilátorů, lavinový šum, chování fotonů (kvantový RNG), časování vstupů uživatele, Lavarand (lávové lampy Cloudflare). Instrukce CPU **Intel RDRAND/RDSEED**, TPM, HSM. Vlastnosti: skutečně nepředvídatelný, ale **pomalý**, může být **zkreslený** (*biased*; potřebuje post-processing/whitening, testy zdraví), může tiše selhat, obtížně se audituje (důvěra ve výrobce hardwaru).
2. **PRNG – Pseudo-Random Number Generator** – **deterministický algoritmus**: z počáteční hodnoty (**seed**, semínko) generuje dlouhou posloupnost, která vypadá náhodně; stejné semínko → stejná posloupnost; periodický. Příklady: lineární kongruenční generátor, **Mersenne Twister** (`rand()`, Python `random`, JS `Math.random`) – rychlý a statisticky dobrý pro simulace, ale **předvídatelný** – pozorování dostatku výstupů odhalí vnitřní stav → **v kryptografii se NESMÍ používat**.
3. **CSPRNG – Cryptographically Secure PRNG** (také DRBG – *Deterministic Random Bit Generator*) – PRNG s dalšími vlastnostmi:
   - **next-bit test / nepředvídatelnost**: při znalosti předchozích výstupů nelze další bit předpovědět s pravděpodobností lepší než 1/2;
   - **odolnost proti zpětnému dohledání** (*backtracking resistance*, forward secrecy): kompromitace aktuálního stavu neprozradí minulé výstupy;
   - **odolnost proti predikci** (*prediction resistance*): po opětovném naseedování čerstvou entropií jsou budoucí výstupy nepředvídatelné, i když byl stav kompromitován.
   - Sestavené z primitiv: **Hash_DRBG, HMAC_DRBG, CTR_DRBG** (NIST SP 800-90A), založené na ChaCha20 (Linux), Fortuna, Yarrow. **Dual_EC_DRBG** – zadní vrátka NSA (Snowden 2013) – slavný příklad, proč používat důvěryhodné návrhy.
   - Seedovaný ze **zdroje entropie** (TRNG, časování přerušení, události disku/sítě); pravidelně se přeseedovává.
- **Hybridní řešení v praxi (správná odpověď):** OS sbírá entropii z hardwaru do **entropy poolu** → ten seeduje CSPRNG → aplikace si žádají náhodné bajty.
  - Linux: `/dev/random`, `/dev/urandom`, systémové volání `getrandom()` (od verze 5.6 oba používají stejný CSPRNG na bázi ChaCha20; `/dev/random` blokuje jen do prvotního naseedování).
  - Windows: `BCryptGenRandom` / CryptGenRandom. Jazyky: Python `secrets`/`os.urandom`, Java `SecureRandom`, JS `crypto.getRandomValues()`.
- **Entropie** – míra nepředvídatelnosti v bitech; 128bitový klíč potřebuje ≥ 128 bitů entropie (Shannonova entropie H = −Σ p log₂ p).
- Testování: sady statistických testů (NIST SP 800-22, Dieharder, TestU01) – úspěšné absolvování kryptografickou bezpečnost nedokazuje.
- Slavná selhání: **Debian OpenSSL 2006–2008** (odstraněný řádek → jen 32 768 možných klíčů, všechny SSH/TLS klíče předvídatelné), Netscape SSL 1995 (seed z času a PID), PS3 ECDSA, slabé RSA klíče se sdílenými prvočísly na vestavěných zařízeních (málo entropie při startu → „Mining your Ps and Qs“ 2012), bitcoinové peněženky na Androidu 2013.

### Osnova odpovědi
Definice primitiva + výčet podle kategorií → definice protokolu, příklady, útoky na protokoly (MITM, replay, downgrade), bezpečná primitiva ≠ bezpečný protokol → proč na náhodnosti záleží (klíče, nonce, IV, sůl, k v ECDSA) → TRNG vs. PRNG vs. CSPRNG (vlastnosti) → implementace v OS (/dev/urandom) → selhání (Debian, Dual_EC, PS3).

---

[← Předchozí](08-cile-kryptografie-steganografie.md) · [Obsah](README.md) · [Další →](10-sifrovani-se-sdilenym-klicem.md)
