[← Předchozí](07-zakon-o-kyberneticke-bezpecnosti.md) · [Obsah](README.md) · [Další →](09-kryptograficka-primitiva-nahodna-cisla.md) · [🇬🇧 English version](../en/08-cile-kryptografie-steganografie.md)

# 8. Cíle kryptografie, steganografie

> *Kryptologie jako věda, její součásti. Jaké jsou základní způsoby dosažení cílů kryptografie: důvěrnosti, autentizace, integrity dat a neodmítnutelnosti? Kerckhoffsovy principy. Steganografie, problém vězňů.*

### 8.1 Kryptologie jako věda
- **Kryptologie** (*cryptology*) = věda o utajené komunikaci; skládá se z:
  - **Kryptografie** (*cryptography*) – návrh metod/algoritmů na ochranu informací (šifrování, podpisy, haše, protokoly).
  - **Kryptoanalýzy** (*cryptanalysis*) – prolamování/analýza kryptografických systémů (hledání slabin, získání klíčů/otevřeného textu). Modely útoků: pouze se znalostí šifrového textu (*ciphertext-only*), se znalostí otevřeného textu (*known-plaintext*), s volbou otevřeného textu (*chosen-plaintext*), s volbou šifrového textu (*chosen-ciphertext*); hrubá síla, postranní kanály (čas, spotřeba, elektromagnetické vyzařování), sociální inženýrství („rubber-hose“).
  - Někdy se vedle nich uvádí i **steganografie** (skrývání samotné existence zprávy) a **steganalýza**.
- Základní pojmy: **otevřený text** (*plaintext*), **šifrový text** (*ciphertext*), **klíč**, **šifrování/dešifrování**, **šifra** (*cipher* – algoritmus) vs. **kód** (*code* – nahrazuje slova/fráze pomocí kódové knihy, např. „orel přistál“).
- Historie: klasická (Caesar, substituce, Vigenère, transpozice), mechanická (Enigma), moderní (DES 1977, Diffie–Hellman 1976, RSA 1977, AES 2001), postkvantová (NIST 2024).

### 8.2 Cíle kryptografie a jak jich dosáhnout
| Cíl | Význam | Prostředky |
|---|---|---|
| **Důvěrnost** (*confidentiality*) | Obsah mohou číst jen oprávněné strany | **Šifrování** – symetrické (AES, ChaCha20), asymetrické (RSA-OAEP, ECIES), hybridní |
| **Integrita dat** (*data integrity*) | Odhalit jakoukoli neoprávněnou změnu | **Hašovací funkce** (jen proti náhodným změnám, nebo je-li haš doručen bezpečně), **MAC** (HMAC, Poly1305), **digitální podpisy**, **AEAD** (AES-GCM) |
| **Autentizace** (*authentication*) | **Autentizace entity** – ověření identity komunikující strany; **autentizace původu dat** – ověření, kdo zprávu vytvořil | Hesla, protokoly výzva–odpověď (*challenge–response*), MAC (sdílený klíč → prokazuje původ druhé straně), **digitální podpisy**, certifikáty |
| **Neodmítnutelnost, nepopiratelnost** (*non-repudiation*) | Autor nemůže později popřít, že zprávu vytvořil/odeslal; prokazatelné **třetí straně** (soudci) | **Digitální podpis** (asymetrický) – vytvořit ho mohl jen držitel soukromého klíče. **MAC neodmítnutelnost poskytnout nemůže** (obě strany sdílejí klíč, vytvořit ho mohla kterákoli). Navíc **časová razítka** a certifikáty/PKI k prokázání *kdy* a *kdo*. |

Klíčový bod: **MAC poskytuje integritu + autenticitu mezi dvěma stranami, ale ne neodmítnutelnost; digitální podpis poskytuje všechny tři.** Samotné šifrování integritu **nezaručuje** (*malleability* – např. překlápění bitů u proudových šifer / CTR).

### 8.3 Kerckhoffsovy principy (Auguste Kerckhoffs, 1883, „La cryptographie militaire“)
Šest původních principů:
1. Systém musí být prakticky, ne-li matematicky, **nerozluštitelný**.
2. **Nesmí vyžadovat utajení a musí být schopen padnout do rukou nepřítele bez újmy** ← ten slavný: *bezpečnost musí záviset pouze na utajení klíče, nikoli na utajení algoritmu*.
3. Klíč musí být sdělitelný a zapamatovatelný bez písemných poznámek a libovolně měnitelný.
4. Musí být použitelný pro telegrafickou korespondenci.
5. Musí být přenosný a ovladatelný jedinou osobou.
6. Musí být snadno použitelný, bez duševního vypětí či znalosti mnoha pravidel.

- **Shannonova maxima**: „nepřítel zná systém“.
- Opak: **security through obscurity** (bezpečnost utajením) – skrývání algoritmu; špatné, protože algoritmy uniknou (reverzní inženýrství), nemohou projít veřejnou revizí a nelze je snadno změnit (klíč ano). Příklady selhání: GSM A5/1, Mifare Classic Crypto1, CSS na DVD.
- Moderní důsledek: používat **veřejné, standardizované, recenzované algoritmy** (soutěž AES, soutěž SHA-3, soutěž NIST PQC), tajné držet jen klíče.

### 8.4 Steganografie
- **Skrývání samotné existence** zprávy (oproti kryptografii, která skrývá *obsah*, ale komunikace je viditelná). Řecky *steganos* = zakrytý.
- Historie: tetování na oholené hlavě (Hérodotos), neviditelný inkoust, mikrotečky (2. světová válka), nulové šifry (první písmena slov).
- Digitální: **vkládání do LSB** (*least significant bit*) v obrázcích (změna nejnižšího bitu barev pixelů – okem neviditelné), zvuk, video, nevyužitá pole síťových protokolů (skryté kanály, *covert channels*), bílé znaky v textu, metadata dokumentů; **vodoznaky** (*watermarking*; autorská práva, dohledání úniků – žluté tečky tiskáren).
- **Steganalýza** – odhalování skrytých dat (statistická analýza, chí-kvadrát útok na LSB).
- Dobrá praxe: **nejdřív zašifrovat, pak skrýt** (šifrový text vypadá náhodně, hůř se odhaluje; i když se najde, je nečitelný). I steganografie se řídí Kerckhoffsem – bezpečnost má záviset na stego-klíči.
- Použití: obcházení cenzury, malware skrývající C2 data v obrázcích, exfiltrace.

### 8.5 Problém vězňů (Gustavus Simmons, 1983)
- Alice a Bob jsou ve vězení a chtějí naplánovat útěk. Mohou si vyměňovat zprávy, ale **všechny zprávy procházejí přes dozorkyni Wendy**, která je čte.
- Pokud Wendy uvidí **zašifrované** zprávy, pojme podezření a komunikaci zastaví (nebo je dá na samotku). Musí proto komunikaci skrýt do **nevinně vypadajících zpráv** → **podprahový kanál** (*subliminal channel*) / **steganografie**.
- Pasivní dozorce (jen čte a blokuje podezřelé zprávy) vs. **aktivní dozorce** (může zprávy i měnit, aby zničil skrytý obsah, např. překomprimováním obrázků).
- Pointa: v některých kontextech už samotný **fakt, že se používá šifrování, něco prozrazuje** (analýza provozu, autoritářské režimy) → je potřeba steganografie.

### Osnova odpovědi
Kryptologie = kryptografie + kryptoanalýza (+ steganografie) → základní pojmy, šifra vs. kód → 4 cíle v tabulce s prostředky (zdůraznit MAC vs. podpis u neodmítnutelnosti) → 6 Kerckhoffsových principů + security by obscurity → steganografie (LSB, nejdřív šifrovat, pak skrýt) → problém vězňů.

---

[← Předchozí](07-zakon-o-kyberneticke-bezpecnosti.md) · [Obsah](README.md) · [Další →](09-kryptograficka-primitiva-nahodna-cisla.md)
