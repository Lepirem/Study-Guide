[← Předchozí](16-hesla.md) · [Obsah](README.md) · [Další →](18-autorizace-modely-pristupu-acl.md) · [🇬🇧 English version](../en/17-vicefaktorova-autentizace.md)

# 17. Vícefaktorová autentizace

> *Autentizace – faktory, metody vícefaktorové autentizace. Password-less autentizace. TOTP, autentizace veřejným klíčem (SSH, WebAuthn/FIDO2/passkey, autentizace certifikátem). Úrovně záruky systémů elektronické identifikace dle eIDAS.*

### 17.1 Autentizační faktory
1. **Něco, co znáte (znalost)** – heslo, PIN, passphrase, odpovědi na bezpečnostní otázky, gesto (vzor).
2. **Něco, co máte (vlastnictví)** – telefon (TOTP aplikace, push, SMS), hardwarový token (YubiKey), čipová karta (eObčanka, firemní karta), soubor se soukromým klíčem, seznam OTP (grid karta).
3. **Něco, čím jste (vlastnost, biometrie)** – otisk prstu, obličej, duhovka, hlas, (behaviorální: rytmus psaní, chůze). Biometrii nelze po úniku změnit, je pravděpodobnostní (FAR/FRR), obvykle se používá **lokálně k odemčení** klíče (Face ID odemyká passkey), nikoli k odeslání na server.
- Další kontext („někde, kde jste“ – poloha/IP, „něco, co děláte“, čas) – používá se v rizikově řízené / adaptivní autentizaci, nejde o skutečné faktory.

**MFA (vícefaktorová autentizace)** = kombinace **alespoň dvou faktorů z různých kategorií**. Dvě hesla = jeden faktor (dvoukroková, ale ne dvoufaktorová autentizace). Logika: útočník by musel kompromitovat nezávislé věci (ukrást telefon + znát PIN). **2FA**.

### 17.2 Metody MFA (od nejslabší po nejsilnější)
| Metoda | Jak | Slabiny |
|---|---|---|
| **SMS / hlasové OTP** | Kód poslaný SMS | **SIM swap**, odposlech přes SS7, malware čtoucí SMS, náchylné k phishingu; u NIST „restricted“ |
| **E-mailové OTP / magic link** | Kód/odkaz do schránky | Závisí na zabezpečení schránky; náchylné k phishingu |
| **HOTP** (RFC 4226) | OTP založené na čítači: HMAC(K, čítač) zkrácené na 6 číslic | Rozsynchronizování; náchylné k phishingu |
| **TOTP** (RFC 6238) | Založené na čase (viz níže) – Google/Microsoft Authenticator, Aegis, 2FA v InSIS | Náchylné k phishingu (předávání v reálném čase), sdílené tajemství uložené na serveru (může uniknout), ztráta zařízení |
| **Push notifikace** | Schválení přihlášení v aplikaci (Microsoft Authenticator) | **MFA fatigue / push bombing** (Uber 2022) → zmírňuje **number matching** (opisování čísla) |
| **Čipová karta / certifikát** | Soukromý klíč na kartě, PIN | Potřebuje čtečku, správu PKI |
| **Bezpečnostní klíče FIDO2 / WebAuthn, passkeys** | Výzva–odpověď s veřejným klíčem, vázaná na origin | **Odolné proti phishingu**; ztráta zařízení → potřeba záložních klíčů |
| Biometrie | Obvykle lokální odemčení výše uvedeného | |

Záložní/obnovovací kódy, důvěryhodná zařízení („zapamatovat toto zařízení“) a procesy obnovy musí být stejně bezpečné jako hlavní metoda.

### 17.3 TOTP – Time-based One-Time Password (RFC 6238)
- **Registrace**: server vygeneruje náhodné **sdílené tajemství K** (např. 160 bitů), zobrazí ho jako **QR kód** (`otpauth://totp/VSE:xname00?secret=BASE32…&issuer=…&period=30&digits=6&algorithm=SHA1`); uživatel ho naskenuje do autentizační aplikace; server uloží K (musí být chráněno – je to symetrické tajemství, ne haš!).
- **Generování**: T = floor((aktuální unixový čas − T0) / 30 s); **kód = Truncate(HMAC-SHA1(K, T)) mod 10⁶** (dynamické zkrácení → 6 číslic). Obě strany spočítají stejnou hodnotu nezávisle – token nepotřebuje síťové připojení.
- **Ověření**: server spočítá kódy pro aktuální okno (± 1 okno kvůli posunu hodin); měl by zabránit opakovanému použití stejného kódu (replay v rámci okna).
- Vlastnosti: jednorázové, krátká platnost → zachycený kód je po cca 30–60 s k ničemu; odolává credential stuffingu / přehrání starých kódů.
- Slabiny: **phishing v reálném čase** (AiTM proxy kód okamžitě předá), **sdílené tajemství** na serveru (únik DB → útočník může generovat kódy), tajemství v telefonu lze vytáhnout/naklonovat (zálohovací aplikace), nutná synchronizace hodin, ztráta telefonu → obnovovací kódy.
- HOTP = totéž, ale s čítačem místo času.

### 17.4 Autentizace veřejným klíčem
Obecný princip: **výzva–odpověď** – server ukládá jen **veřejný klíč** (nic tajného, co by mohlo uniknout!); klient prokazuje držení **soukromého klíče** tím, že **podepíše náhodnou výzvu** (nebo data specifická pro relaci). Soukromý klíč nikdy neopustí klienta (ideálně je chráněn hardwarově).

**Autentizace veřejným klíčem v SSH** (viz otázka 22): `ssh-keygen -t ed25519`, veřejný klíč v `~/.ssh/authorized_keys` na serveru, klient podepisuje data včetně **identifikátoru relace** (exchange hash) → nelze je přehrát v jiné relaci; soukromý klíč chráněný passphrase; ssh-agent. Úkol v předmětu: **vypnout přihlašování heslem** (`PasswordAuthentication no` v sshd_config), předtím ověřit přihlášení klíčem.

**Autentizace certifikátem (klientský certifikát)**:
- Autentizace klienta v TLS (mutual TLS) – server pošle CertificateRequest; klient pošle svůj certifikát a **CertificateVerify** (podpis nad přepisem handshaku soukromým klíčem); server ověří řetězec certifikátů proti důvěryhodným CA a namapuje subjekt na účet. (Předmět: přihlášení certifikátem na https://4bis.vse.cz:8443/.)
- Čipové karty (PIV, eObčanka, firemní karty – přihlášení čipovou kartou do Windows přes Kerberos PKINIT), SSH certifikáty.
- Výhody: silná, do jisté míry odolná proti phishingu, identitu potvrzuje CA; nevýhody: správa PKI, špatné uživatelské rozhraní v prohlížečích, revokace.

**FIDO2 = WebAuthn (API prohlížeče od W3C) + CTAP2 (protokol mezi prohlížečem/OS a autentizátorem)**:
- **Registrace**: web (Relying Party) pošle výzvu + RP ID (doménu) + údaje o uživateli → autentizátor vygeneruje **nový pár klíčů specifický pro dané RP ID** (a uživatele) → vrátí **veřejný klíč + ID credentialu** (+ volitelně atestaci modelu autentizátoru) → server uloží veřejný klíč.
- **Autentizace**: server pošle **náhodnou výzvu** → prohlížeč ji předá spolu s **originem** autentizátoru → uživatel se ověří (**user presence** – dotyk; **user verification** – PIN/biometrie lokálně) → autentizátor **podepíše výzvu + haš RP ID + příznaky + čítač podpisů** (clientDataJSON obsahuje origin) → server ověří podpis uloženým veřejným klíčem.
- **Odolnost proti phishingu**: skutečný **origin** vkládá sám prohlížeč; credential pro `vse.cz` nelze použít na `vse-login.cz`; neposílá se nic znovupoužitelného (žádné sdílené tajemství). Na serveru navíc není žádné tajemství, které by mohlo uniknout; klíče pro každý web zvlášť → žádné sledování napříč weby.
- Typy autentizátorů: **přenosné** (*roaming*; bezpečnostní klíče USB/NFC/BLE – YubiKey, Titan) vs. **platformní** (*platform*; zabudované v zařízení – Windows Hello, Touch ID, Android s TPM/secure enclave).
- **Passkeys** = **discoverable credentials** FIDO2 (resident keys – uživatel nemusí zadávat uživatelské jméno), typicky **synchronizované** mezi zařízeními přes správce hesel / platformu (iCloud Keychain, Správce hesel Google, Bitwarden, 1Password) – řeší problém ztráty zařízení, o něco slabší než klíče vázané na zařízení (záleží na zabezpečení cloudového účtu). **Autentizace z jiného zařízení** přes QR kód + blízkost přes Bluetooth (hybrid transport). (Alternativní úkol v předmětu: synchronizovatelný passkey v Microsoft 365.)
- Kombinuje vlastnictví (zařízení) + biometrii/znalost (lokálně biometrie/PIN) → MFA jedním gestem.

### 17.5 Autentizace bez hesla (*password-less*)
- Autentizace **bez hesla** – uživatel si nepamatuje ani nezadává žádné sdílené tajemství.
- Metody: **passkeys/FIDO2** (nejlepší – odolné proti phishingu), Windows Hello for Business, čipové karty/certifikáty, **magic links** (odkaz v e-mailu – závisí na schránce, slabší), schválení push notifikací v aplikaci (Microsoft Authenticator bez hesla s number matchingem), biometrie odemykající klíč vázaný na zařízení, přihlášení QR kódem z přihlášeného telefonu.
- Přínosy: žádné heslo, které by šlo vylákat, opakovaně použít, vyzradit nebo zapomenout; nižší náklady na helpdesk; často silnější i pohodlnější.
- Výzvy: ztráta zařízení a **obnova účtu** (záložní postup často znovu zavádí slabé metody), více zařízení, uzamčení v ekosystému, starší systémy, sdílené počítače.

### 17.6 Úrovně záruky systémů elektronické identifikace dle eIDAS
(Viz také otázka 15.) **Nízká / Značná / Vysoká** – prováděcí nařízení 2015/1502:
- **Nízká** – alespoň **jeden faktor**; identitu osoby lze rozumně předpokládat (např. deklarovaná samotným uživatelem) – heslo splňující požadavky (nelze snadno uhodnout, ukládá se hašované + osolené).
- **Značná** – **alespoň dva faktory z různých kategorií**; identita ověřená autoritativními doklady; autentizační mechanismus chrání proti **útočníkům se středním potenciálem útoku** (dynamická autentizace – např. OTP nebo podpis výzvy). Př.: Bank iD, NIA ID s SMS, Mobilní klíč eGovernmentu.
- **Vysoká** – dva faktory, **autentizační prostředek chráněný proti duplikaci a manipulaci** (hardware, např. čip v občanském průkazu), odolný proti **vysokému potenciálu útoku**, identita ověřená osobně nebo rovnocenně; Př.: **eObčanka s čipem + PIN**.
- Odpovídá NIST AAL1 (jeden faktor), **AAL2** (dva faktory, např. TOTP), **AAL3** (hardwarově založené, odolné proti phishingu – klíč FIDO2, čipová karta) a ISO 29115 LoA2/3/4.
- InSIS / veřejný sektor vyžaduje přes NIA minimálně úroveň **značnou** (Příloha A).

### Osnova odpovědi
Faktory (3 + kontext) → definice MFA (různé kategorie!) → tabulka metod se slabinami (SMS, TOTP, push fatigue, FIDO2) → TOTP podrobně (tajemství v QR, HMAC(K, čas/30), okno, náchylné k phishingu) → autentizace veřejným klíčem: princip (výzva–odpověď, server ukládá veřejný klíč), SSH, klientské certifikáty, FIDO2/WebAuthn registrace a autentizace, vazba na origin = odolnost proti phishingu, passkeys (synchronizované, discoverable) → bez hesla (přínosy, problém obnovy) → úrovně záruky eIDAS (nízká/značná/vysoká + příklady) a NIST AAL.

### Pravděpodobné doplňující otázky
- *Proč je FIDO2 odolné proti phishingu a TOTP ne?* Vazba na origin vs. kód opisovaný uživatelem.
- *Je heslo + bezpečnostní otázka MFA?* Ne – obojí je znalost.
- *Co se ukládá na serveru u TOTP a co u FIDO2?* Sdílené tajemství vs. veřejný klíč.

---

[← Předchozí](16-hesla.md) · [Obsah](README.md) · [Další →](18-autorizace-modely-pristupu-acl.md)
