[← Předchozí](09-kryptograficka-primitiva-nahodna-cisla.md) · [Obsah](README.md) · [Další →](11-hasovaci-funkce-overovani-integrity-zprav.md) · [🇬🇧 English version](../en/10-sifrovani-se-sdilenym-klicem.md)

# 10. Šifrování se sdíleným klíčem

> *Proudové šifry, operace XOR, Vernamova šifra. Symetrické šifry blokové, substituce a permutace (transpozice). Módy blokových šifer, inicializační vektor.*

### 10.1 Základy symetrické kryptografie
Stejný klíč pro šifrování i dešifrování (sdílené tajemství). **Rychlá** (hardwarové AES-NI: GB/s), malé klíče (128/256 bitů), používá se pro objemná data. Problém: distribuce klíčů (otázka 2). Dvě rodiny: **proudové** a **blokové** šifry.

### 10.2 XOR
- Výlučné NEBO (*exclusive OR*): `0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0` (bitové sčítání modulo 2).
- Vlastnosti: **sám sobě inverzí** (A⊕K⊕K = A), komutativní, asociativní, A⊕0 = A, A⊕A = 0.
- Proč se používá: šifrování a dešifrování je **stejná operace** (C = P⊕K, P = C⊕K); je-li K rovnoměrně náhodný, je i C rovnoměrně náhodné a o P nic neprozrazuje (každý výstupní bit je stejně pravděpodobný bez ohledu na vstup).
- Nebezpečí: **opakované použití klíče**: C₁⊕C₂ = P₁⊕P₂ → klíč se vyruší, otevřené texty lze získat metodou crib-dragging (statistika jazyka). Také **malleability** (tvárnost): překlopení bitu v C překlopí stejný bit v P → útočník může otevřený text předvídatelně změnit bez znalosti klíče → je potřeba MAC/AEAD.

### 10.3 Vernamova šifra a jednorázová tabulka (*One-Time Pad*)
- **Gilbert Vernam (1917)** – šifra pro dálnopis: bity otevřeného textu se XORují s bity klíčové pásky. **Joseph Mauborgne** doplnil: klíč musí být **náhodný** a **použitý jen jednou** → **One-Time Pad (OTP)**.
- **Claude Shannon (1949)** dokázal, že OTP má **dokonalou bezpečnost** (*perfect secrecy*, informačně-teoretická bezpečnost): šifrový text neposkytuje o otevřeném textu žádnou informaci ani útočníkovi s neomezeným výpočetním výkonem – každý otevřený text stejné délky je stejně pravděpodobný.
- Podmínky (musí platit všechny!): klíč je **skutečně náhodný**, **alespoň tak dlouhý jako zpráva**, **nikdy znovu nepoužitý** (ani částečně), utajený.
- Nepraktické: distribuovat klíč dlouhý jako všechna data, která kdy pošlete – problém distribuce klíčů v nejčistší podobě. Historicky použito pro horkou linku Moskva–Washington, u špionů (číselné stanice). **Projekt Venona** – Sověti tabulky použili opakovaně → USA zprávy dešifrovaly.
- Shannon také ukázal, že dokonalá bezpečnost vyžaduje entropii klíče ≥ entropii zprávy.

### 10.4 Proudové šifry (*stream ciphers*)
- Praktická aproximace OTP: krátký klíč (+ **nonce/IV**) seeduje **generátor proudu klíče** (*keystream generator*, CSPRNG), který produkuje pseudonáhodný proud klíče; **C = P ⊕ keystream**. Šifruje bit po bitu / bajt po bajtu; bez paddingu, délka šifrového textu = délka otevřeného textu, nízká latence, chyba v jednom bitu ovlivní jen tento bit.
- **Synchronní** (proud klíče nezávisí na otevřeném textu – ChaCha20, AES-CTR) vs. samosynchronizující (CFB).
- **Nikdy znovu nepoužívejte dvojici klíč + nonce** (stejný proud klíče → „two-time pad“). Integritu je nutné doplnit zvlášť (Poly1305 → ChaCha20-Poly1305).
- Příklady: **ChaCha20** (Bernstein, návrh ARX, 256bitový klíč, používá se v TLS 1.3, WireGuardu, SSH, linuxovém RNG) – aktuálně doporučená; Salsa20; **RC4** (WEP, rané TLS) – zkreslený proud klíče, **prolomená, zakázaná** (RFC 7465); A5/1 (GSM) prolomená; **bloková šifra v režimu CTR** funguje jako proudová šifra.
- LFSR (lineární posuvné registry se zpětnou vazbou) – staré hardwarové proudové šifry, lineární → samy o sobě nebezpečné.

### 10.5 Blokové šifry (*block ciphers*)
- Šifrují **bloky** pevné velikosti (AES: 128 bitů, DES/3DES: 64 bitů) pomocí klíče; bloková šifra je **pseudonáhodná permutace s klíčem** – každý klíč vybírá jednu permutaci z 2¹²⁸ možných bloků.
- **Shannonovy principy**: **konfuze** (vztah mezi klíčem a šifrovým textem je složitý – dosahuje se **substitucí**, S-boxy, nelineární) a **difuze** (jeden bit otevřeného textu ovlivní mnoho bitů šifrového textu – lavinový efekt – dosahuje se **permutací/transpozicí** a lineárním mícháním).
- **Substituce** – nahrazení každého symbolu/skupiny bitů jiným (Caesarův posun, monoalfabetická substituce – prolomí ji frekvenční analýza; S-boxy v AES/DES).
- **Permutace / transpozice** – přeskupení pozic symbolů bez jejich změny (skytalé, sloupcová transpozice; P-boxy, ShiftRows/MixColumns v AES). Každá zvlášť je slabá; zkombinované v mnoha **kolech** jsou silné (**součinová šifra**, *product cipher*).
- Struktury:
  - **Feistelova síť** (DES, 3DES, Blowfish, Camellia) – blok rozdělený na poloviny, funkce kola se aplikuje na jednu polovinu a XORuje se do druhé; dešifrování = stejná struktura s obráceným pořadím podklíčů; funkce kola nemusí být invertibilní.
  - **SPN – substitučně-permutační síť** (AES) – každé kolo: substituční vrstva + permutační vrstva + přičtení klíče.
- **DES** (1977, IBM/NSA): 64bitový blok, **56bitový klíč** → prolomen hrubou silou (EFF Deep Crack 1998, 56 h). **3DES** (EDE, efektivní bezpečnost 112 bitů, 64bitový blok → útok Sweet32) – zastaralý (NIST zakázal po roce 2023).
- **AES** (Rijndael, Daemen a Rijmen, soutěž NIST 1997–2001): 128bitový blok, klíče **128/192/256** bitů, **10/12/14 kol**; kolo = SubBytes, ShiftRows, MixColumns, AddRoundKey. Žádné praktické útoky; hardwarová akcelerace (AES-NI). Další: Camellia, Twofish, Serpent.
- Na velikosti bloku záleží: u 64bitových bloků vznikají kolize po cca 2³² blocích (32 GB) – narozeninová mez.

### 10.6 Módy blokových šifer (*modes of operation*)
Samotná bloková šifra zašifruje jen jeden blok; **mód** určuje, jak šifrovat zprávy libovolné délky.

| Mód | Jak | Vlastnosti |
|---|---|---|
| **ECB** (Electronic Codebook) | Každý blok šifrován nezávisle: Cᵢ = E(Pᵢ) | **Stejný blok otevřeného textu → stejný blok šifrového textu** → vzory jsou vidět (slavný **ECB tučňák** – obrázek linuxového Tuxe). Deterministický, bez IV. Pro data **nikdy nepoužívat**. |
| **CBC** (Cipher Block Chaining) | Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁), C₀ = **IV** | IV musí být **náhodný a nepředvídatelný** (útok BEAST na předvídatelný IV v TLS 1.0). Sekvenční šifrování, paralelní dešifrování, potřebuje **padding** (PKCS#7) → bez autentizace **padding oracle útoky** (Vaudenay, POODLE, Lucky13). Chyba bitu poškodí 1 blok + 1 bit v následujícím. |
| **CFB** (Cipher Feedback) | Cᵢ = Pᵢ ⊕ E(Cᵢ₋₁) | Samosynchronizující proudový mód, bez paddingu. |
| **OFB** (Output Feedback) | Proud klíče Oᵢ = E(Oᵢ₋₁), Cᵢ = Pᵢ ⊕ Oᵢ | Synchronní proudová šifra; IV se nesmí nikdy opakovat. |
| **CTR** (Counter) | Proud klíče = E(nonce ‖ čítač), Cᵢ = Pᵢ ⊕ E(nonce‖i) | Mění blokovou šifru na **proudovou**; **paralelizovatelný**, náhodný přístup, bez paddingu; **nonce + čítač se pod stejným klíčem nesmí nikdy opakovat**. Základ GCM. |
| **GCM** (Galois/Counter Mode) | Šifrování CTR + autentizační tag GHASH | **AEAD** – důvěrnost + integrita + autenticita; standard v TLS 1.2/1.3; 96bitový nonce musí být unikátní (opakování nonce je katastrofa – prozradí autentizační klíč). |
| Další | CCM (CTR + CBC-MAC, AEAD, IoT/Wi-Fi WPA2), **XTS** (šifrování disků – BitLocker, LUKS, FileVault; „tweakable“, bez prodloužení dat), OCB, SIV (odolný vůči chybnému použití nonce) | |

### 10.7 Inicializační vektor (IV) / nonce
- Doplňkový vstup módu, který zajistí, že **dvojí zašifrování stejného otevřeného textu stejným klíčem dá různé šifrové texty** (sémantická bezpečnost, IND-CPA) – skrývá opakované zprávy.
- **Není tajný** – posílá se spolu se šifrovým textem (obvykle na jeho začátku).
- Požadavky závisí na módu: **CBC → nepředvídatelný (náhodný)**; **CTR/GCM/ChaCha20 → unikátní (nonce = „number used once“)**, může to být čítač, pro stejný klíč se nesmí nikdy opakovat; ECB nemá IV (proto je deterministický).
- Důsledky opakovaného IV: CBC → prozradí, zda zprávy sdílejí společný začátek; CTR/GCM/proudové → opakovaný proud klíče → únik P₁⊕P₂ (+ u GCM získání autentizačního klíče). **WEP** selhal mimo jiné kvůli 24bitovému IV, který se rychle opakuje, + slabinám RC4.

### 10.8 Padding
Blokové módy ECB/CBC potřebují doplnit poslední blok: **PKCS#7** (připojí se n bajtů, každý s hodnotou n). Padding + neautentizované CBC → padding oracle. Proudové módy / CTR / GCM padding nepotřebují.

### Osnova odpovědi
Základy symetrické kryptografie → vlastnosti XOR (+ opakované použití klíče, malleability) → Vernam/OTP, dokonalá bezpečnost, podmínky, Venona → proudové šifry (proud klíče, ChaCha20, prolomená RC4, nonce) → blokové šifry (konfuze/difuze pomocí substituce/permutace, Feistel vs. SPN, DES→3DES→AES) → tabulka módů (ECB tučňák, CBC + IV, CTR, GCM AEAD) → požadavky na IV a co se stane při jeho opakování.

### Pravděpodobné doplňující otázky
- *Proč je ECB nebezpečný?* Je deterministický, prozrazuje vzory.
- *Zaručuje šifrování integritu?* Ne – překlápění bitů u CTR/proudových šifer; je potřeba MAC/AEAD.
- *Co se stane při opakování nonce v GCM?* Opakovaný proud klíče + možnost padělání.

---

[← Předchozí](09-kryptograficka-primitiva-nahodna-cisla.md) · [Obsah](README.md) · [Další →](11-hasovaci-funkce-overovani-integrity-zprav.md)
