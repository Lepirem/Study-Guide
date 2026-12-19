[← Předchozí](11-hasovaci-funkce-overovani-integrity-zprav.md) · [Obsah](README.md) · [Další →](13-certifikaty-infrastruktura-verejnych-klicu-pki.md) · [🇬🇧 English version](../en/12-asymetricka-kryptografie.md)

# 12. Asymetrická kryptografie

> *Matematické problémy: faktorizace velkých čísel, diskrétní logaritmus, diskrétní logaritmus nad eliptickými křivkami. Základní užití asymetrické kryptografie: šifrování, digitální podpisy (včetně autentizace), výměna klíčů. Používané algoritmy a délky klíčů. Síla zabezpečení (security strength).*

### 12.1 Princip
- Každý účastník má **pár klíčů**: **soukromý klíč** (*private key*, tajný) a **veřejný klíč** (*public key*, zveřejněný). Vypočítat soukromý klíč z veřejného musí být výpočetně nemožné.
- Založeno na **jednosměrných funkcích se zadními vrátky** (*trapdoor one-way functions*) – snadno spočitatelné jedním směrem, obtížně invertovatelné, pokud neznáte tajemství (zadní vrátka).
- Veřejně vynalezeno **Diffiem a Hellmanem (1976)** („New Directions in Cryptography“), **RSA (Rivest, Shamir, Adleman 1977)**; tajně dříve v GCHQ (Ellis, Cocks, Williamson cca 1970–74).
- Pomalá (100–1000× pomalejší než symetrická) → používá se pro klíče a podpisy, ne pro objemná data (hybridní schéma).

### 12.2 Těžké matematické problémy
**1. Faktorizace velkých čísel** (*integer factorization*) – RSA
- Snadné: vynásobit dvě velká prvočísla p·q = n. Těžké: pro dané n (2048+ bitů) najít p a q.
- Nejlepší klasický algoritmus: obecné číselné síto (*General Number Field Sieve*, subexponenciální). Rekord: RSA-250 (829 bitů) faktorizováno v roce 2020. 1024 bitů je považováno za dosažitelné pro státní aktéry → zastaralé.
- **RSA:** zvolit prvočísla p, q; n = p·q; φ(n) = (p−1)(q−1); veřejný exponent e (obvykle 65537) nesoudělný s φ(n); soukromý d = e⁻¹ mod φ(n). Veřejný klíč (n, e), soukromý klíč d.
  - Šifrování: c = mᵉ mod n; dešifrování: m = cᵈ mod n.
  - Podpis: s = H(m)ᵈ mod n; ověření: sᵉ mod n = H(m)?
  - **Učebnicové RSA je nebezpečné** (deterministické, tvárné) → je nutné použít **padding**: pro šifrování **OAEP** (šifrovací padding PKCS#1 v1.5 → Bleichenbacherův útok, ROBOT); pro podpisy **PSS** (nebo podpisový PKCS#1 v1.5, stále v pořádku).

**2. Problém diskrétního logaritmu – DLP** – DH, DSA, ElGamal
- V multiplikativní grupě modulo prvočíslo p s generátorem g: pro dané y = gˣ mod p najít x. Snadné: modulární umocňování (square-and-multiply). Těžké: inverze (nejlepší: číselné síto, subexponenciální) → podobné délky klíčů jako u RSA (p o 2048+ bitech).
- Algoritmy: výměna klíčů **Diffie–Hellman**, šifrování/podpisy **ElGamal**, **DSA** (Digital Signature Algorithm, ve FIPS 186-5 zastaralý).
- Logjam (2015) – slabý 512bitový „exportní“ DH, předvýpočet nad běžnými 1024bitovými prvočísly.

**3. Problém diskrétního logaritmu nad eliptickými křivkami – ECDLP** – ECDH, ECDSA, EdDSA
- Eliptická křivka nad konečným tělesem: y² = x³ + ax + b (mod p); body tvoří grupu se „sčítáním bodů“. Skalární násobení Q = k·G je snadné (double-and-add); pro dané Q a G najít k = ECDLP – **známé jsou jen exponenciální útoky (obecné √n, Pollardova rho metoda)** → **mnohem kratší klíče**: 256bitová EC ≈ 3072bitové RSA.
- Křivky: **NIST P-256, P-384, P-521** (secp256r1…), **Curve25519 / X25519** (výměna klíčů), **Ed25519 / Ed448** (podpisy EdDSA – deterministická nonce, rychlé, odolné proti chybnému použití), secp256k1 (Bitcoin), Brainpool (EU).
- Výhody: kratší klíče i podpisy, rychlejší, menší nároky na přenos/energii (čipové karty, mobily). Úskalí ECDSA: nonce k musí být tajné a unikátní (hack PS3); EdDSA ho odvozuje deterministicky.

**Kvantová hrozba:** **Shorův algoritmus** na velkém kvantovém počítači řeší faktorizaci i oba diskrétní logaritmy v polynomiálním čase → RSA, DH i ECC jsou prolomené. **Groverův algoritmus** symetrickou bezpečnost jen půlí (AES-256 → 128 bitů) → symetrická kryptografie s delšími klíči přežije. **Postkvantová kryptografie (PQC)**, standardy NIST ze srpna 2024: **ML-KEM** (Kyber, FIPS 203 – zapouzdření klíče, mřížky), **ML-DSA** (Dilithium, FIPS 204 – podpisy, mřížky), **SLH-DSA** (SPHINCS+, FIPS 205 – podpisy založené na hašování), připravuje se FN-DSA (Falcon); HQC vybrán v roce 2025 jako záložní KEM. **„Harvest now, decrypt later“** → hybridní výměna klíčů se nasazuje už nyní (X25519MLKEM768 v TLS, mlkem768x25519 jako výchozí v OpenSSH 10).

### 12.3 Použití
1. **Šifrování (důvěrnost)** – šifruje se **veřejným klíčem** příjemce, dešifruje **soukromým klíčem**. V praxi jen k zašifrování symetrického klíče (**hybridní šifrování**, KEM). RSA-OAEP, ECIES, ElGamal, ML-KEM.
2. **Digitální podpisy (integrita, autenticita, neodmítnutelnost)** – **haš** zprávy se podepíše **soukromým klíčem**; ověřit ho může kdokoli **veřejným klíčem**. RSA-PSS/PKCS#1 v1.5, ECDSA, Ed25519, ML-DSA. Používají se v certifikátech, při podepisování kódu, dokumentů (eIDAS), aktualizací softwaru, v DNSSEC, JWT (RS256/ES256).
   - **Autentizace pomocí podpisu (výzva–odpověď)**: ověřovatel pošle náhodnou **výzvu** (*challenge*, nonce); dokazovatel ji podepíše soukromým klíčem; ověřovatel ji zkontroluje veřejným klíčem → prokáže držení soukromého klíče, aniž by ho prozradil. Používá se v **autentizaci veřejným klíčem v SSH**, v **TLS** (server podepisuje přepis handshaku v CertificateVerify; klientské certifikáty), ve **FIDO2/WebAuthn/passkeys**, u čipových karet.
3. **Výměna klíčů / domlouvání klíčů** – **DH, ECDH (X25519)**, efemérní → dopředná bezpečnost; autentizováno podpisy. KEM (ML-KEM). Také přenos klíče (zašifrování relačního klíče pomocí RSA – bez PFS).

Podpis vs. šifrování: **šifruje se veřejným klíčem příjemce**; **podepisuje se vlastním soukromým klíčem**. (Neříkejte „podepisování = šifrování soukromým klíčem“ – platí jen pro učebnicové RSA a je to zavádějící.)

### 12.4 Algoritmy a délky klíčů

| Síla zabezpečení (bity) | Symetrické | RSA / DH (modul) | ECC (velikost klíče) | Haš (kolize) | Stav |
|---|---|---|---|---|---|
| 80 | 2TDEA | 1024 | 160 | SHA-1 | **Zakázáno** |
| **112** | 3TDEA | **2048** | 224 | SHA-224 | Minimum přijatelné do roku **2030** |
| **128** | **AES-128** | **3072** | **256** (P-256, X25519, Ed25519) | SHA-256 | Doporučeno, dlouhodobě |
| 192 | AES-192 | 7680 | 384 (P-384) | SHA-384 | Vysoká |
| 256 | AES-256 | 15360 | 512+ (P-521) | SHA-512 | Nejvyšší |

(NIST SP 800-57 Part 1; podobná doporučení vydávají ENISA, BSI, NÚKIB; srovnání najdete na keylength.com.)
- Plán NIST (IR 8547): po roce 2030 označit 112bitové RSA/ECC za zastaralé a **po roce 2035 zakázat všechny algoritmy zranitelné kvantovými počítači (RSA, ECDSA, ECDH)**.

### 12.5 Síla zabezpečení (*security strength*)
- **Počet operací (jako mocnina dvou) potřebný k prolomení algoritmu nejlepším známým útokem**: „síla zabezpečení *n* bitů“ = cca **2ⁿ** operací. Definováno v NIST SP 800-57.
- U ideální symetrické šifry je síla = délka klíče (hrubá síla přes 2ᵏ klíčů). U asymetrických je kvůli struktuře mnohem nižší než délka klíče (faktorizace je subexponenciální) → RSA 3072 ≈ 128 bitů. U ECC ≈ polovina velikosti klíče (Pollardova rho, √). U hašů: kolize n/2, vzor n.
- **Systém je jen tak silný jako jeho nejslabší součást**: relační klíč AES-256 vyměněný pomocí RSA-2048 → celkem cca 112 bitů. Volte součásti odpovídající síly (např. sada TLS s X25519 + AES-128-GCM + SHA-256 = 128 bitů).
- Síla závisí i na **entropii klíčů** (256bitový klíč odvozený ze 6znakového hesla má cca 30 bitů bezpečnosti!) – otázka 16 / entropie hesel, zxcvbn.
- Pro představu: 2¹²⁸ operací je daleko za hranicí jakéhokoli proveditelného výpočtu (i se všemi počítači na Zemi po dobu stáří vesmíru); 2⁸⁰ je na hranici možností států (bitcoinová síť ≈ 2⁹⁵ hašů ročně).
- Zvažte také **dobu, po kterou musí být data chráněna** (data, která musí zůstat chráněná do roku 2040, by měla už dnes používat 128+ bitů a PQC).

### Osnova odpovědi
Princip (pár klíčů, zadní vrátka, historie) → 3 těžké problémy (u každého: co je snadné/těžké, algoritmus, velikosti; vzorce RSA; kratší klíče u ECC) → kvantová hrozba a PQC → 3 použití (šifrování/hybridní, podpisy + autentizace výzva–odpověď, výměna klíčů/PFS) → tabulka délek klíčů → definice síly zabezpečení, nejslabší článek, entropie.

### Pravděpodobné doplňující otázky
- *Proč mohou být klíče EC kratší?* Pro ECDLP neexistuje subexponenciální algoritmus.
- *Jakým klíčem šifruji zprávu pro Boba? Jakým podepisuji?*
- *Jakou sílu zabezpečení má RSA-2048?* 112 bitů.
- *Co prolomí kvantový počítač?* RSA/DH/ECC (Shor); AES na polovinu (Grover).

---

[← Předchozí](11-hasovaci-funkce-overovani-integrity-zprav.md) · [Obsah](README.md) · [Další →](13-certifikaty-infrastruktura-verejnych-klicu-pki.md)
