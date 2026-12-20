# Řešené příklady ze cvičení

*Výpočty z 1. cvičení (hesla, entropie, narozeninový paradox) vlastními slovy, podle řešení vyučujícího (verze 22. 9. 2022) a zadání ze LS 2025/26. Hodí se k otázkám 9, 11, 12 a 16. Čísla rychlostí jsou z doby vzniku zadání (staré GPU/CPU), na postupu výpočtu to ale nic nemění.*

<details class="terms"><summary>Vysvětlivky – vzorce a pojmy</summary>

- **Entropie náhodného hesla**: H = log₂ Nᴸ = L · log₂ N (N = velikost abecedy, L = délka). Pro schéma s různými pozicemi se počty možností násobí.
- **Minimální délka**: L = ⌈H / log₂ N⌉.
- **Doba prolomení**: počet variant / rychlost; **průměrná** doba = polovina.
- **Iterace** hashovací funkce (KDF) zpomalují útočníka: 1000 iterací ≈ −10 b, 5000 ≈ −11,5 b požadované entropie (log₂ počtu iterací).
- **Narozeninový paradox** (pravděpodobnost kolize mezi n náhodnými prvky z H možností): p ≈ 1 − e^(−n² / 2H); obráceně n ≈ √(2H · ln(1/(1 − p))).
- **Sůl** nezpomalí lámání *jednoho* hesla, ale útočník musí každé heslo lámat zvlášť.
- **zxcvbn** – knihovna odhadující entropii hesel zvolených lidmi.

</details>

## a) Jak silné heslo potřebujete?

Požadovaná entropie náhodně vytvořeného hesla podle útočníka a podle počtu iterací hashovací funkce (bez soli na výpočet vliv nemá):

| Schopnosti útočníka (počet hashovacích operací) | 5000 iterací | 1000 iterací | 1 iterace | 5 mil. iterací |
|---|---|---|---|---|
| 2⁷⁰ – NSA za rok (1 mil. USD) | 58,5 | 61 | 71 | 49 |
| 2⁵⁸ – firma za půl roku (server za ~20 tis. USD) | 46,5 | 49 | 59 | 37 |
| 2⁵² – jednotlivec s GPU za měsíc | 41,5 | 43 | 53 | 31 |
| 2⁴² – jednotlivec s CPU za týden | 31,5 | 33 | 43 | 21 |

**Jak se tabulka počítá:** entropie = síla útočníka − log₂(iterace) + 1 (to +1 zajistí, že pravděpodobnost uhodnutí za danou dobu je menší než 50 %). Odhad schopností NSA pochází ze studie Bonneau & Schechter (2014); podle Moorova zákona by to v roce 2020 bylo kolem 2⁷⁴ (s tím počítá novější zadání: NSA 2⁷⁴ → 63 / 65 / 75 b). Sloupec 5 mil. iterací odpovídá nastavení správce hesel KeePass, kde se klíč databáze odvozuje z hlavního hesla.

> Obecné hashovací funkce (MD5, SHA-1, SHA-2, SHA-3) jsou zhruba stejně rychlé. Specializované funkce pro hesla (bcrypt, scrypt, Argon2) se liší, ale nejsou národními standardy, takže mohou komplikovat certifikaci aplikace.

## Minimální délky hesla pro danou entropii

| Požadovaná entropie [b] | číslice (10) | malá písmena (26) | [a-zA-Z0-9] (62) | tisknutelné ASCII (95) | diceware (7776 slov) |
|---|---|---|---|---|---|
| 43 | 13 | 10 | 8 | 7 | 4 |
| 53 | 16 | 12 | 9 | 9 | 5 |
| 59 | 18 | 13 | 10 | 9 | 5 |
| 71 | 22 | 16 | 12 | 11 | 6 |

Příklad: PIN ze 4 číslic = 10⁴ možností → log₂ 10⁴ ≈ **13,29 b**. V Excelu `=LOG(10^4;2)`, délka `=ZAOKR.NAHORU(H/LOG(N;2);0)`.

## b) Počáteční hesla InSIS podle schématu `nnxxxnxxX`

- n = číslice (10), x = malé písmeno (26), X = velké písmeno (26) → 10 · 10 · 26 · 26 · 26 · 10 · 26 · 26 · 26 = **10³ · 26⁶ ≈ 3,09 · 10¹¹** variant.
- Entropie: log₂(10³ · 26⁶) ≈ **38,2 b**.
- Náhodné 9znakové heslo z 62 znaků: log₂(62⁹) ≈ **53,6 b**.
- Rozdíl ≈ 15 b → schéma zkracuje lámání asi **2¹⁵ ≈ 32 000×**. Co útočník u schématu projde za hodinu, by u náhodných 9znakových hesel trvalo zhruba 4 roky.
- **Varianta z aktuálního zadání:** hesla uložená jako sha512crypt (5000 iterací), GPU RTX A4000 zvládne 240 000 hashů/s → 3,09 · 10¹¹ / 240 000 ≈ 1,29 · 10⁶ s ≈ **15 dní** na všechny varianty (v průměru ~7,5 dne na heslo).

## c) Delší heslo, nebo větší abeceda?

8znakové náhodné heslo z [a-zA-Z0-9] s povinným malým, velkým písmenem a číslicí. Co přidá víc variant – 9 znaků, nebo abeceda 95 znaků?
- Hrubě: 62⁹ (≈ 53,6 b) vs. 95⁸ (≈ 52,6 b) → **delší heslo vyhrává**.
- Přesněji (s povinnými skupinami znaků): 10 · 26 · 26 · 62⁶ ≈ 2⁴⁸·⁴ vs. 10 · 26 · 26 · 95⁵ ≈ 2⁴⁵·⁶.
- Když si heslo volí uživatel, z 33 speciálních znaků reálně používá jen 6–10 (tečka, plus, mínus…), v češtině kvůli přepínání klávesnice ještě méně.

## d) Rychlost lámání podle typu uložení

| Algoritmus | John the Ripper, Intel i7 2600 (CPU) | oclHashcat, AMD Radeon HD 7970 (GPU) |
|---|---|---|
| DEScrypt | 18 284 K/s | 65 594 K/s |
| MD5crypt | 66,9 K/s | 3 592 K/s |
| bcrypt | 4,8 K/s | 4,1 K/s |
| LM hash | 88 834 K/s | 2 384 M/s |

Počáteční hesla InSIS (b) na GPU HD 7970:
- **LM hash:** 3,09 · 10¹¹ / 2,384 · 10⁹ ≈ **130 s**. Ve skutečnosti ještě rychleji: LM převede písmena na velká a heslo rozdělí na dvě 7znakové poloviny, každou zvlášť (DES šifruje řetězec „KGS!@#$%“) → zhruba vteřina.
- **bcrypt:** 3,09 · 10¹¹ / 4100 ≈ **872 dní** (≈ 2 roky a 5 měsíců) – ale jen pro jednu sůl. U 600 nových uživatelů: LM (bez soli) všechna hesla za 2–3 minuty; bcrypt v průměru 436 dní na jedno heslo, všech 600 téměř za 1000 let.
- **Poučení:** rozdíl mezi CPU a GPU je u bcryptu malý (je odolný proti GPU), u rychlých hashů obrovský.

## e) MD5crypt – průměrná doba prolomení jednoho náhodného hesla (GPU HD 7970, 3 592 K/s)

| Entropie hesla | Všechny varianty | Průměr [s] | Průměr [dny] |
|---|---|---|---|
| 16 b | 0,018 s | 0,009 | ≈ 0 |
| 32 b | 1 196 s | 598 | 0,007 |
| 40 b | 306 100 s | 153 050 | 1,8 |
| 48 b | 7,8 · 10⁷ s | 3,9 · 10⁷ | ≈ 453 |

**Změní to sůl (48 b)?** Pro *jedno* heslo ne. U 100 hesel bez soli najdete všechna najednou za 0,018 s; s různou solí každé zvlášť (průměr 0,009 s) → všechna za ~0,9 s.

## f) Kolik iterací PBKDF2 nastavit?

Zadání: PBKDF2-HMAC-SHA256 (jedna iterace = 2× SHA-256), minimální skóre zxcvbn 3, ~20 000 účtů, útočník s GPU HD 7970 (1 032 MH/s SHA-256) má získat v průměru nejvýš **1 heslo za den**.

**Skóre zxcvbn:**

| Skóre | Text | Entropie |
|---|---|---|
| 0 | velmi slabé | < 10 |
| 1 | slabé | 10 až < 20 |
| 2 | průměrné | 20 až < 27 |
| 3 | silné | 27 až < 33 |
| 4 | velmi silné | ≥ 33 |

**Výpočet:**
- Útočník za den: (1 032 · 10⁶ / 2) · 86 400 ≈ **4,4 · 10¹³** operací HMAC-SHA-256.
- Minimální entropie hesel 27 b → 2²⁷ variant.
- Iterace = 4,4 · 10¹³ / 2²⁷ ≈ **332 165**. Předpokládá se vlastní dostatečně dlouhá sůl u každého hesla.

**Proč nepočítat s průměrnou entropií (~33 b)?** Vyšlo by jen ~10 000 iterací, ale v databázi by stále byla slabší hesla. Kdyby 5 % hesel mělo 27 b a útočník se zaměřil na ně, získal by jedno v průměru za 23 minut.
- Administrátoři se skóre 4 (33 b) při 332 165 iteracích: 2³³ / 2²⁷ = **64 dní** na heslo (stejná logika jako výše).
- Kdybychom chtěli 1 heslo za 90 dní, iterace × 90 ≈ **30 milionů**.

## g) Kolik přihlášení za sekundu zvládne server?

Intel Xeon E3-1230, 36 mil. SHA-256/s na jádro:
- (36 · 10⁶ / 2) / 332 165 ≈ **54 ověření hesla za sekundu na jádro**. Na 4 jádrech kvůli režii odhadem ~100/s.
- Při 30 mil. iterací: 30 · 10⁶ / 18 · 10⁶ ≈ **1,7 s na jedno přihlášení** na jádro. Na přijímacích testech s 350 studenty by jen přihlašování trvalo ~6 minut → nepoužitelné.
- **Řešení:** vyžadovat silnější hesla, nebo změnit způsob uložení – paměťově náročné funkce (bcrypt, scrypt, **Argon2** – vítěz Password Hashing Competition) zmenšují náskok GPU/ASIC před CPU.

## i) Kolize MAC adres ve VMware (narozeninový paradox)

VMware generuje MAC adresu `00:50:56:xx:xx:xx` – náhodné jsou 3 bajty (H = 2²⁴). Podsíť /22 = 1022 počítačů.
- p ≈ 1 − e^(−1022² / (2 · 2²⁴)) ≈ **3,06 %**.
- Pro připomenutí: ve skupině 23 lidí je pravděpodobnost shodných narozenin ≈ 50,7 %; pro 25 studentů na cvičení ≈ 57 %.

## j) ID klíčů PGP a velikost soli

- **PGP (32bitové ID klíče, 20 000 uživatelů):** p ≈ 1 − e^(−20 000² / (2 · 2³²)) ≈ **4,55 %**, že dva klíče na škole mají stejné krátké ID. Proto se používají celé otisky (fingerprints).
- **Sůl pro 20 000 hesel, kolize < 1 %:** 32 b → 4,55 %; 33 b → 2,30 %; 34 b → 1,16 %; **35 b → 0,58 %**. Stačí tedy **≥ 35 bitů**; v praxi se doporučuje **64 b**, bcrypt používá **128 b**.

| Bitů soli | Pravděpodobnost kolize (20 000 hesel) |
|---|---|
| 28 | 52,5 % |
| 30 | 17,0 % |
| 32 | 4,55 % |
| 34 | 1,16 % |
| 35 | 0,58 % |
| 40 | 0,018 % |
| 48 | 0,00007 % |

## Kolik náhodných PINů do kolize?

n ≈ √(2H · ln(1/(1 − p))), 4místný PIN → H = 10 000:
- p = 95 % → **≈ 245 PINů**;
- p = 50 % → **≈ 118 PINů**.
- Na předmětu bylo 126 studentů → kdyby každý vymyslel náhodný PIN, je pravděpodobnost shody ≈ 55 %. Lidé ale nejsou dobré generátory náhodných čísel.

## Další úlohy ze zadání (k procvičení)

- **Počet iterací:** 25 000 hesel, minimální entropie 33 b, útočník smí za 30 dní získat nejvýš 1 heslo – postupujte jako v f).
- **Rate limiting v InSIS:** 10 neúspěšných pokusů jednoho uživatele za 10 min → blok IP na 15 min; 100 různých uživatelů za 60 min → blok na 60 min. Kolik hesel útočník vyzkouší za den? Lze tím zablokovat jiného uživatele (DoS)?
- **TOTP + limit:** jak dlouho trvá uhodnout 6místný kód (10⁶ možností, platnost 30 s ± 1 okno) z jedné IP a přes 20 proxy?
- **Případ obnovy hesla:** studentka v zahraničí, poslední změna hesla z Nizozemí, bez kontaktního e-mailu – co může helpdesk udělat a nemůže jít o podvodníka?
