[← Předchozí](10-sifrovani-se-sdilenym-klicem.md) · [Obsah](README.md) · [Další →](12-asymetricka-kryptografie.md) · [🇬🇧 English version](../en/11-hasovaci-funkce-overovani-integrity-zprav.md)

# 11. Hašovací funkce, ověřování integrity zpráv

> *Kryptografické hašovací funkce – vlastnosti, používané protokoly. Integrita přenášených zpráv. Kód ověření zprávy (MAC). Integrita zašifrovaných zpráv. AEAD.*

### 11.1 Kryptografické hašovací funkce
Funkce **h = H(m)**, která zobrazuje vstup **libovolné délky** na výstup **pevné délky** (*digest*, otisk, haš); deterministická, rychle spočitatelná, **bez klíče**.

**Bezpečnostní vlastnosti** (znejte přesně všechny tři + cenu útoku):
1. **Odolnost vůči nalezení vzoru** (*preimage resistance*, jednosměrnost) – pro dané h je výpočetně nemožné najít jakékoli m takové, že H(m) = h. Cena obecného útoku ≈ **2ⁿ**.
2. **Odolnost vůči nalezení druhého vzoru** (*second preimage resistance*, slabá bezkoliznost) – pro dané m₁ je nemožné najít m₂ ≠ m₁ takové, že H(m₁) = H(m₂). ≈ **2ⁿ**.
3. **Odolnost vůči kolizím** (*collision resistance*, silná bezkoliznost) – je nemožné najít **jakoukoli** dvojici m₁ ≠ m₂ takovou, že H(m₁) = H(m₂). Kvůli **narozeninovému paradoxu** stojí obecný útok jen ≈ **2ⁿ⁄²** → SHA-256 dává 128bitovou bezpečnost proti kolizím.
- Navíc: **lavinový efekt** (změna 1 bitu → změní se cca 50 % výstupních bitů), pseudonáhodnost, pevná délka výstupu.
- Kolize vždy *existují* (Dirichletův princip – nekonečně mnoho vstupů, konečně mnoho výstupů); jde o to, že je nelze *najít*.

**Narozeninový paradox**: ve skupině 23 lidí je P(dva mají narozeniny ve stejný den) > 50 %. Obecně stačí cca √N vzorků k nalezení kolize mezi N hodnotami.

**Algoritmy:**
| Algoritmus | Výstup | Stav |
|---|---|---|
| MD5 | 128 b | **Prolomený** – kolize za sekundy (malware Flame podvrhl certifikát Microsoftu 2012, falešná CA 2008). Nepoužívat. |
| SHA-1 | 160 b | **Prolomený** – SHAttered (Google 2017, první kolize – dva PDF soubory), kolize s volitelným prefixem 2020 („SHA-1 is a Shambles“). Zastaralý (git stále přechází jinam). |
| **SHA-2** (SHA-224/256/384/512) | 224–512 b | Bezpečný, nejpoužívanější (TLS certifikáty, Bitcoin, podepisování kódu). Konstrukce Merkle–Damgård → **length extension útok** (proto nepoužívat `H(klíč‖zpráva)` jako MAC). |
| **SHA-3** (Keccak, 2015) | 224–512 b, + SHAKE XOF | Bezpečný; **houbová konstrukce** (*sponge*), odlišný návrh → záloha za SHA-2, bez length extension. |
| BLAKE2/BLAKE3 | proměnný | Bezpečné, rychlé (WireGuard, Argon2). |

**Použití:** kontrola integrity (kontrolní součty stahovaných souborů – jen pokud haš pochází z důvěryhodného zdroje!), **digitální podpisy** (nejdřív hašovat, pak podepsat), **HMAC**, **ukládání hesel** (se solí + pomalou KDF – otázka 16), **KDF**, commitmenty, **Merkleovy stromy** (git, blockchain, Certificate Transparency), proof-of-work, deduplikace, otisky klíčů/certifikátů (SSH fingerprint SHA256:…), digitální forenzní analýza, PRNG, **časová razítka** (TSA razítkuje haš), integrita souborů v HIDS.

**Protokoly využívající haše:** TLS (haš přepisu handshaku, HKDF, podpisy, HMAC v ≤ 1.2), SSH (exchange hash, HMAC), IPsec, PGP, certifikáty X.509 (algoritmus podpisu sha256WithRSAEncryption), DNSSEC, Bitcoin, git, SRI (Subresource Integrity v HTML).

### 11.2 Integrita přenášených zpráv
- **Náhodné chyby** (šum) – kontrolní součty, **CRC**, parita – ty jsou ale lineární a **bez klíče**, útočník může data změnit a součet přepočítat (WEP používal CRC-32 – triviálně padělatelné).
- **Samotný haš proti aktivnímu útočníkovi nestačí**: když Mallory zprávu změní, prostě haš přepočítá. Haš chrání integritu jen tehdy, je-li sám doručen **autentickým kanálem** (např. zveřejněn na webu s HTTPS, podepsán).
- Proti úmyslné změně je potřeba **tajemství** (MAC – symetrický klíč) nebo **soukromý klíč** (digitální podpis).

### 11.3 MAC – kód ověření zprávy (*Message Authentication Code*)
- **tag = MAC(K, m)**; příjemce se stejným klíčem tag přepočítá a porovná (**v konstantním čase** – kvůli časovým útokům).
- Poskytuje **integritu + autentizaci původu dat** (tag mohl vytvořit jen někdo, kdo zná K).
- **Neposkytuje** **neodmítnutelnost** (K mají obě strany) ani důvěrnost.
- Bezpečnostní vlastnost: **nepadělatelnost** (EUF-CMA) – bez K je nemožné vytvořit platný tag pro novou zprávu, ani po zhlédnutí mnoha dvojic zpráva–tag.
- Replay: samotný MAC opakovanému přehrání nebrání → přidat pořadová čísla / časová razítka / nonce.
- Konstrukce:
  - **HMAC** (RFC 2104): `HMAC(K,m) = H((K ⊕ opad) ‖ H((K ⊕ ipad) ‖ m))` – vnořené hašování, odolné proti length extension; HMAC-SHA256 se používá v TLS 1.2, JWT (HS256), TOTP (dokonce HMAC-SHA1 je stále v pořádku – HMAC nepotřebuje odolnost vůči kolizím), IPsec, SSH.
  - **CMAC / CBC-MAC** – založené na blokové šifře (AES-CMAC).
  - **GMAC** (z GCM), **Poly1305** (jednorázový MAC spolu s ChaCha20), KMAC (SHA-3).
- Proč ne `H(K‖m)`? Length extension u hašů typu Merkle–Damgård umožní útočníkovi připojit data a spočítat platný tag.

### 11.4 Integrita zašifrovaných zpráv
Šifrování ≠ integrita (malleability, padding oracle). Kombinace šifrování + MAC – tři přístupy:
1. **Encrypt-then-MAC (EtM)**: C = E(K₁, P), T = MAC(K₂, C). Příjemce ověří tag **před** dešifrováním → upravený šifrový text odmítne, aniž by se ho dotkl. **Prokazatelně bezpečné, doporučené** (IPsec ESP, RFC 7366 pro TLS).
2. **MAC-then-Encrypt (MtE)**: T = MAC(P), C = E(P ‖ T). Používáno v TLS ≤ 1.2 (sady s CBC) → umožnilo **padding oracle útoky** (Lucky13, POODLE).
3. **Encrypt-and-MAC (E&M)**: C = E(P), T = MAC(P) posílané zvlášť – MAC otevřeného textu může prozradit informace (deterministický MAC prozradí shodné zprávy). Původně používáno v SSH.
- Pro šifrování a MAC používejte **oddělené klíče**.

### 11.5 AEAD – Authenticated Encryption with Associated Data
- Jediné primitivum/mód poskytující **důvěrnost + integritu + autenticitu**, navržené tak, aby se těžko používalo chybně.
- Rozhraní: `Encrypt(K, nonce, plaintext, AD) → (ciphertext, tag)`; `Decrypt(K, nonce, ciphertext, AD, tag) → plaintext nebo ⊥ (FAIL)`. Dešifrování **celé selže**, pokud bylo cokoli změněno.
- **Asociovaná data (AD)** – data, která musí být **autentizována, ale ne šifrována** – např. hlavičky paketů, pořadová čísla, verze protokolu, směrovací informace (musí je umět číst routery, ale manipulace s nimi musí být odhalena).
- Algoritmy: **AES-GCM** (nejrozšířenější, HW akcelerace), **ChaCha20-Poly1305** (rychlý softwarově, mobily; TLS 1.3, WireGuard, SSH), AES-CCM (IoT, WPA2), AES-OCB, AES-GCM-SIV (odolný vůči chybnému použití nonce), AEGIS, Ascon (standard NIST pro lehkou kryptografii 2023).
- **TLS 1.3 povoluje jen AEAD šifry**: TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256.
- Úskalí: **unikátnost nonce** je kritická.

### Osnova odpovědi
Definice haše → 3 vlastnosti (s cenami 2ⁿ / 2ⁿ⁄², narozeninový paradox) → algoritmy a jejich stav (MD5/SHA-1 prolomené, SHA-2, SHA-3) → použití a protokoly → integrita: CRC vs. haš vs. s klíčem → MAC (definice, vzorec HMAC, vlastnosti, žádná neodmítnutelnost) → kombinace se šifrováním (EtM nejlepší, MtE padding oracle) → AEAD (rozhraní, význam AD, GCM, ChaCha20-Poly1305, TLS 1.3).

### Pravděpodobné doplňující otázky
- *Proč je cena nalezení kolize 2ⁿ⁄²?* Narozeninový paradox.
- *Rozdíl mezi MAC a podpisem?* Symetrický vs. asymetrický; podpis = neodmítnutelnost, ověřit ho může kdokoli s veřejným klíčem.
- *Co jsou asociovaná data v TLS?* Hlavička záznamu (typ, verze, délka) / pořadové číslo.

---

[← Předchozí](10-sifrovani-se-sdilenym-klicem.md) · [Obsah](README.md) · [Další →](12-asymetricka-kryptografie.md)
