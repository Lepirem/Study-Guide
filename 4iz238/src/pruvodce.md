# 4IZ238 – XML: průvodce k závěrečnému testu

Třináct témat podle programu přednášek. Každé má stejnou stavbu: co to je => jak to funguje => ukázka => na co si dát pozor.

**Jak test vypadá:** píše se rukou na papír, otázky jsou z témat přednášek, maximum je 30 bodů a potřebuješ aspoň 18. [[https://4iz238.gitlab.io/zakonceni/test/]] Kód proto zkoušej psát i bez editoru, úlohy jsou v řešených příkladech.

Ukázky většinou pracují se stejným dokumentem, půjčovnou her:

```xml pujcovna.xml
<?xml version="1.0" encoding="UTF-8"?>
<pujcovna>
  <hra id="h1"><nazev>Ostrovy</nazev><zanr>strategie</zanr><cena mena="CZK">890</cena></hra>
  <hra id="h2"><nazev>Hádej slovo</nazev><zanr>párty</zanr><cena mena="CZK">350</cena></hra>
  <hra id="h3"><nazev>Karavana</nazev><zanr>strategie</zanr><cena mena="CZK">1290</cena></hra>
  <hra id="h4"><nazev>Věže</nazev><zanr>párty</zanr><cena mena="EUR">90</cena></hra>
</pujcovna>
```

## Obsah

1. Syntaxe XML
2. Jmenné prostory
3. Schémata a schémové jazyky
4. XML Schema: datové typy a obsah elementů
5. XML Schema: stavba schématu, klíče a návrh dokumentu
6. Stylové jazyky a CSS
7. XPath
8. XSLT: šablony
9. XSLT: podmínky, řazení, výstup a funkce
10. XSL-FO
11. CSS Print
12. Ukládání a dotazování XML
13. Další XML technologie
- Příloha A: Tahák – zápisy a rozdíly na poslední opakování

---

## 1. Syntaxe XML

> Z čeho se skládá dokument XML, kdy je správně strukturovaný a jak se zapisují znaky.

### Co je XML
- **XML** = textový formát pro strukturovaná data a dokumenty. Pevně daná je jen syntaxe, **názvy značek si určuje autor**. [[http://www.kosek.cz/vyuka/4iz238/slidy/xml.pdf]]
- XML popisuje **význam** údajů, ne jejich vzhled. Vzhled dodá až styl (téma 6).
- Dokument si představ jako **strom**: nahoře uzel dokumentu, pod ním jeden kořenový element, v něm další elementy, atributy a text.

### Stavební kameny

| Co | Zápis | K čemu |
|---|---|---|
| Element | `<cena>890</cena>` | základní jednotka: počáteční tag, obsah, ukončovací tag |
| Prázdný element | `<foto/>` | totéž co `<foto></foto>` |
| Atribut | `mena="CZK"` | doplňující údaj v počátečním tagu |
| Komentář | `<!-- text -->` | poznámka; uvnitř nesmí být `--` |
| Instrukce pro zpracování | `<?cíl data?>` | pokyn pro aplikaci, třeba připojení stylu |
| Sekce CDATA | `<![CDATA[ … ]]>` | text, ve kterém `<` a `&` nemají zvláštní význam |
| Deklarace XML | `<?xml version="1.0" encoding="UTF-8"?>` | verze a kódování; jen na úplném začátku |

- **Smíšený obsah** = text promíchaný s elementy: `<p>Hra <b>Ostrovy</b> je půjčená.</p>`
- **Bílé znaky** (mezery, konce řádků) mezi elementy jsou taky textové uzly. Parser je předá aplikaci.

### Well-formed: pravidla
Dokument je **well-formed** (správně strukturovaný), když:
- má **právě jeden kořenový element**,
- každý počáteční tag má ukončovací (nebo je element prázdný),
- elementy se **nekříží**: `<b><i>x</b></i>` je chyba,
- hodnoty atributů jsou v uvozovkách nebo apostrofech,
- atribut se u jednoho elementu neopakuje,
- velikost písmen v názvech souhlasí: `<Hra>` a `<hra>` jsou dva různé elementy,
- název začíná písmenem, podtržítkem nebo dvojtečkou, **ne číslicí ani pomlčkou**.

Když dokument pravidla poruší, parser skončí s chybou. Nic „neopraví“ jako prohlížeč u HTML.

**Well-formed není validní.** Well-formed = správná syntaxe. **Validní** = navíc odpovídá schématu (téma 3).

### Vyhrazené znaky
Znaky se zvláštním významem se zapisují entitami:

| Znak | `<` | `>` | `&` | `'` | `"` |
|---|---|---|---|---|---|
| Entita | `&lt;` | `&gt;` | `&amp;` | `&apos;` | `&quot;` |

- Libovolný znak jde zapsat jeho číslem v Unicode: `&#65;` (desítkově) = `&#x41;` (šestnáctkově) = A.
- CDATA se hodí na delší ukázky kódu. Nesmí obsahovat `]]>`. Pro aplikaci je výsledek stejný jako zápis entitami:

```xml cdata.xml
<ukazky>
  <kod><![CDATA[if (a < b && b < c)]]></kod>
  <kod>if (a &lt; b &amp;&amp; b &lt; c)</kod>
</ukazky>
```

### Kódování
- XML používá znakovou sadu **Unicode** (ISO 10646). Kódování říká, jak se znaky uloží do bajtů.
- **UTF-8** = 1 až 4 bajty na znak, kompatibilní s ASCII. **UTF-16** = jedno 16bitové slovo, pro méně běžné znaky dvě (surrogates).
- Každá aplikace musí umět **UTF-8 a UTF-16**. Jiné kódování se musí uvést v deklaraci XML.
- `standalone="yes"` = ke zpracování není potřeba externí DTD. Výchozí je `no`.

### Verze a binární data
- V praxi se používá XML **1.0**. Verze 1.1 se neujala.
- Binární data XML neumí. Možnosti: překódovat do textu (**Base64**, výsledek je větší), uložit vedle a dát do XML jen **odkaz**, nebo zabalit vše do jednoho **archivu** (tak fungují soubory Office).

### URI, URL, URN
- **URI** = identifikátor zdroje. Dělí se na dva druhy:
- **URL** říká, **kde** zdroj je a jak se k němu dostat (`https://example.org/a.xml`).
- **URN** zdroj **pojmenuje** nezávisle na umístění (`urn:isbn:…`).

### Časté chyby
- Mezera nebo prázdný řádek před `<?xml …?>` => dokument není well-formed.
- Zapomenuté `&amp;` v textu nebo v adrese (`?a=1&b=2`).
- Pokus vložit komentář do komentáře.

---

## 2. Jmenné prostory

> Jak odlišit stejně pojmenované elementy z různých jazyků a jak se jmenné prostory zapisují.

### Proč existují
- V jednom dokumentu se často míchá víc „sad značek“: HTML s obrázkem SVG, XSLT styl s HTML kódem. Element `title` pak může znamenat dvě různé věci.
- **Jmenný prostor** = skupina názvů označená adresou **URI**. Úplné jméno elementu tvoří **jmenný prostor + lokální název**. [[http://www.kosek.cz/vyuka/4iz238/slidy/xml.pdf]]
- URI je tu **jen identifikátor**. Na adrese nemusí nic být a parser ji nestahuje.

### Zápis
**S prefixem.** Prefix je zkratka, platí v elementu s deklarací a ve všem uvnitř:

```xml ns-prefix.xml
<p:pujcovna xmlns:p="urn:x-hub:pujcovna">
  <p:hra p:stav="volna">Ostrovy</p:hra>
</p:pujcovna>
```

**Výchozí (implicitní) jmenný prostor.** Platí pro elementy bez prefixu:

```xml ns-vychozi.xml
<pujcovna xmlns="urn:x-hub:pujcovna">
  <hra stav="volna">Ostrovy</hra>
</pujcovna>
```

- V obou ukázkách jsou elementy `pujcovna` a `hra` pro aplikaci **stejné**. Na zvoleném prefixu nezáleží, rozhoduje URI.
- Vnitřní deklarace překryje vnější. `xmlns=""` výchozí prostor zruší.
- **QName** (kvalifikované jméno) = prefix + lokální název, třeba `p:hra`.

### Atributy jsou výjimka
- **Atribut bez prefixu nepatří do žádného jmenného prostoru**, ani když jeho element leží ve výchozím. Ve druhé ukázce je `hra` v prostoru `urn:x-hub:pujcovna`, ale `stav` ne.
- K elementu ale pořád patří. Do prostoru ho dostaneš jen prefixem (`p:stav` v první ukázce).

### Jmenný prostor a schéma
- Jmenný prostor **není schéma**. Neříká, jaké elementy v něm jsou ani jak se skládají. K většině prostorů ale někdo schéma napsal.
- **DTD jmenné prostory nezná**, XML Schema a RELAX NG ano (téma 3).

### Prostory, které je dobré poznat

| Jazyk | URI |
|---|---|
| XHTML | `http://www.w3.org/1999/xhtml` |
| SVG | `http://www.w3.org/2000/svg` |
| XML Schema | `http://www.w3.org/2001/XMLSchema` |
| XSLT | `http://www.w3.org/1999/XSL/Transform` |
| XSL-FO | `http://www.w3.org/1999/XSL/Format` |

### Časté chyby
- Myslet si, že dva dokumenty s různými prefixy jsou různé. Porovnávají se URI.
- XPath `/pujcovna/hra` nad dokumentem s výchozím prostorem **nic nenajde**. Dotaz potřebuje prefix nebo `xpath-default-namespace` (téma 9).
- Rozdíl v jediném znaku URI (lomítko na konci, `http` a `https`) = jiný jmenný prostor.

---

## 3. Schémata a schémové jazyky

> K čemu je schéma, čím se liší DTD, XML Schema, RELAX NG a Schematron a kdy se kombinují.

### K čemu je schéma
- **Schéma** = formální popis, jak smí dokument vypadat: povolené elementy a atributy, jejich pořadí a počet, datové typy, další omezení. Podobá se schématu databáze. [[http://www.kosek.cz/vyuka/4iz238/slidy/xsd.pdf]]
- **Validace** = ověření, že dokument schématu odpovídá.
- Přínosy: aplikace nemusí vstup kontrolovat sama, editor napovídá, ze schématu jde vygenerovat dokumentace nebo třídy (data-binding) a jazyky jako XQuery z něj znají datové typy.

### Čtyři jazyky vedle sebe

| | DTD | XML Schema (XSD) | RELAX NG | Schematron |
|---|---|---|---|---|
| Princip | gramatika | gramatika | gramatika | **pravidla v XPathu** |
| Zápis | vlastní, ne XML | XML | XML i kompaktní | XML |
| Jmenné prostory | ne | ano | ano | ano |
| Datové typy | ne | **ano, vlastní** | ano, půjčuje si je z XSD | jen přes XPath |
| Hodí se na | jednoduché dokumenty | výměnu dat, komerční nástroje | čitelná schémata | vztahy mezi hodnotami |

**Jak vybrat:** stačí ti struktura bez typů a prostorů => DTD. Potřebuješ typy a prostory => RELAX NG, a pokud to vyžadují nástroje velkých firem, XML Schema. Kontroluješ souvislosti => přidej Schematron.

### DTD

```dtd pujcovna.dtd
<!ELEMENT pujcovna (hra+)>
<!ELEMENT hra (nazev, zanr?, cena)>
<!ELEMENT nazev (#PCDATA)>
<!ELEMENT zanr (#PCDATA)>
<!ELEMENT cena (#PCDATA)>
<!ATTLIST hra id ID #REQUIRED>
<!ATTLIST cena mena CDATA #IMPLIED>
```

- Počet opakování: nic = právě jednou, `?` = 0–1, `*` = 0 a víc, `+` = 1 a víc. Čárka = v tomto pořadí, `|` = nebo.
- `#PCDATA` = text. `#REQUIRED` = povinný atribut, `#IMPLIED` = nepovinný.
- K dokumentu se připojí přes `<!DOCTYPE pujcovna SYSTEM "pujcovna.dtd">`.

### RELAX NG (kompaktní zápis)

```rnc pujcovna.rnc
element pujcovna {
  element hra {
    attribute id { xsd:ID },
    element nazev { text },
    element zanr { text }?,
    element cena { attribute mena { "CZK" | "EUR" }, xsd:decimal }
  }+
}
```

V XML zápisu odpovídají znakům `?`, `*`, `+` elementy `optional`, `zeroOrMore`, `oneOrMore`.

### Schematron
Gramatika neumí říct „součet musí být menší než…“ nebo „když je tohle, musí být i tamto“. Schematron ano, protože je to sada podmínek v XPathu:

```xml pujcovna.sch
<schema xmlns="http://purl.oclc.org/dsdl/schematron">
  <pattern>
    <rule context="hra">
      <assert test="cena &gt; 0">Hra musí mít kladnou cenu.</assert>
      <report test="cena/@mena = 'EUR'">Hra <value-of select="nazev"/> má cenu v eurech.</report>
    </rule>
  </pattern>
</schema>
```

- `rule context` = pro které uzly se pravidlo kontroluje.
- **`assert`** = co **má platit**; hlášení se vypíše, když podmínka **neplatí**.
- **`report`** = opačně; hlášení se vypíše, když podmínka **platí**.
- Bez vlastního nástroje jde schéma převést na XSLT styl a spustit ho nad dokumentem.

### Kombinování
- Každý jazyk umí něco jiného, proto se spojují: **XSD + Schematron** (Schematron se vloží do `xs:appinfo`) nebo **RELAX NG + Schematron**.
- **NVDL** rozdělí složený dokument podle jmenných prostorů a každou část pošle jejímu schématu (XHTML do `xhtml.xsd`, SVG do `svg.rng`).

### Časté chyby
- Splést si `assert` a `report`.
- Tvrdit, že DTD hlídá číslo nebo datum. V DTD je obsah jen text.

---

## 4. XML Schema: datové typy a obsah elementů

> Jednoduché a komplexní typy, odvozování, omezení, sequence / choice / all, smíšený obsah a atributy.

### Jednoduchý a komplexní typ
- **Jednoduchý typ** (`simpleType`) = jen jedna hodnota: text, číslo, datum. Mají ho **všechny atributy** a elementy, které obsahují jen text.
- **Komplexní typ** (`complexType`) = element má **podelementy nebo atributy**. [[http://www.kosek.cz/vyuka/4iz238/slidy/xsd.pdf]]
- Časté vestavěné typy: `xs:string`, `xs:integer`, `xs:decimal`, `xs:boolean`, `xs:date` (RRRR-MM-DD), `xs:dateTime`, `xs:anyURI`, `xs:base64Binary`.

### Vlastní jednoduchý typ
Vznikne třemi způsoby: **restrikcí** (zúžení), **seznamem** (`xs:list`) nebo **sjednocením** (`xs:union`).

```xml typy.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">

  <xs:simpleType name="castkaTyp">
    <xs:restriction base="xs:decimal">
      <xs:minInclusive value="0"/>
      <xs:fractionDigits value="2"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:simpleType name="menaTyp">
    <xs:restriction base="xs:string">
      <xs:enumeration value="CZK"/>
      <xs:enumeration value="EUR"/>
    </xs:restriction>
  </xs:simpleType>

  <!-- číslo + atribut: rozšíření jednoduchého obsahu -->
  <xs:element name="cena">
    <xs:complexType>
      <xs:simpleContent>
        <xs:extension base="castkaTyp">
          <xs:attribute name="mena" type="menaTyp" use="required"/>
        </xs:extension>
      </xs:simpleContent>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

Omezení (facety):
- **text:** `length`, `minLength`, `maxLength`, `pattern`, `enumeration`, `whiteSpace`
- **čísla:** `minInclusive`, `maxInclusive`, `minExclusive`, `maxExclusive`, `totalDigits`, `fractionDigits`

**Zapamatuj si vzor z ukázky:** element s textem **a** atributem je komplexní typ => `complexType` / `simpleContent` / `extension`.

### Lexikální a hodnotový prostor
- **Lexikální prostor** = znaky, jak jsou zapsané. **Hodnotový prostor** = co znamenají.
- `3.5` a `3.500` jsou jako `xs:decimal` **stejná hodnota**, jako `xs:string` dvě různé.
- Většina omezení pracuje s hodnotou, **`pattern` se zapsaným textem**. Vzor pro PSČ: `[0-9]{3} [0-9]{2}`. Musí odpovídat celá hodnota.
- Před kontrolou se bílé znaky sloučí a okraje oříznou. Neplatí to pro `xs:string` a `xs:normalizedString`.

### Obsah komplexního typu

| Zápis | Význam |
|---|---|
| `xs:sequence` | všechny elementy **v daném pořadí** |
| `xs:choice` | **jeden** z uvedených |
| `xs:all` | všechny v **libovolném pořadí**, každý nejvýš jednou |

- Počet: `minOccurs` a `maxOccurs`, **výchozí hodnota obou je 1**. Neomezeně = `maxOccurs="unbounded"`. Nepovinný = `minOccurs="0"`.
- Skládají se do sebe. `xs:choice` s `maxOccurs="unbounded"` = libovolná směs uvedených elementů.

```xml hra.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="hra">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="nazev" type="xs:string"/>
        <xs:element name="autor" type="xs:string" minOccurs="0" maxOccurs="unbounded"/>
        <xs:choice>
          <xs:element name="cena" type="xs:decimal"/>
          <xs:element name="zdarma" type="xs:boolean"/>
        </xs:choice>
      </xs:sequence>
      <xs:attribute name="id" type="xs:ID" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

### Další druhy obsahu
- **Prázdný element** = `complexType` jen s atributy, bez `sequence`.
- **Smíšený obsah** = `<xs:complexType mixed="true">`. Text smí být mezi podelementy, ty ale pořád musí odpovídat definici.

### Atributy
- Zapisují se **až za** `sequence` / `choice` / `all`.
- `use="required"` = povinný, `optional` = nepovinný (**výchozí**), `prohibited` = zakázaný.
- `default="…"` = hodnota, která se doplní, když atribut chybí.

### Časté chyby
- Zapomenout, že bez `minOccurs="0"` je element povinný.
- Dát atribut před `xs:sequence`.
- Číst `xs:choice` jako „libovolné z uvedených“. Bez opakování je to právě jeden.

---

## 5. XML Schema: stavba schématu, klíče a návrh dokumentu

> Globální a lokální deklarace, cílový jmenný prostor, připojení schématu, tři styly návrhu, klíče, prázdné hodnoty a volba mezi elementem a atributem.

### Globální a lokální deklarace
- **Globální** = přímo pod `xs:schema`. Jde na ni odkázat (`ref`, `type`), použít ji z jiného schématu a globální element může být kořenem dokumentu.
- **Lokální** = uvnitř jiné deklarace, znovu použít nejde. Typ bez jména je **anonymní**. [[http://www.kosek.cz/vyuka/4iz238/slidy/xsd.pdf]]

### Cílový jmenný prostor
- `targetNamespace` = do kterého prostoru patří to, co schéma definuje.
- **Standardně tam patří jen globální elementy.** Lokální zůstanou bez prostoru, což skoro nikdy nechceš.
- `elementFormDefault="qualified"` => patří tam i lokální elementy. Dávej ho do každého schématu s `targetNamespace`.

```xml kniha.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           targetNamespace="urn:x-hub:kniha" xmlns="urn:x-hub:kniha"
           elementFormDefault="qualified">
  <xs:element name="kniha">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="titul" type="xs:string"/>
        <xs:element name="vraceno" type="xs:date" nillable="true"/>
      </xs:sequence>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

### Připojení schématu k dokumentu

```xml kniha.xml
<kniha xmlns="urn:x-hub:kniha"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:schemaLocation="urn:x-hub:kniha kniha.xsd">
  <titul>XML v kostce</titul>
  <vraceno xsi:nil="true"/>
</kniha>
```

- **S prostorem:** `xsi:schemaLocation="prostor soubor"`, tedy **dvojice** oddělené mezerou.
- **Bez prostoru:** `xsi:noNamespaceSchemaLocation="soubor.xsd"`.
- Schéma jde také vybrat ručně nebo automaticky podle jmenného prostoru.

### Tři styly návrhu

| Styl | Co je globální | Plus | Minus |
|---|---|---|---|
| **Matrjoška** | jen kořenový element | krátké, kompaktní | nic nejde znovu použít |
| **Salámová kolečka** | všechny elementy, skládají se přes `ref` | elementy jdou znovu použít | kořenem může být cokoli; element má všude stejný obsah |
| **Slepý Benátčan** (Venetian Blind) | typy, elementy jsou lokální | znovupoužití i volnost | nejdelší zápis |

### Prázdná hodnota
- `<vraceno/>` typu `xs:date` je chyba, prázdný text není datum.
- Řešení: v schématu `nillable="true"`, v dokumentu `xsi:nil="true"`. Element pak musí být prázdný. Funguje jen pro elementy, ne pro atributy.

### Klíče

```xml klice.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="firma">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="osoba" maxOccurs="unbounded">
          <xs:complexType>
            <xs:attribute name="cislo" type="xs:integer"/>
            <xs:attribute name="sef" type="xs:integer"/>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
    </xs:complexType>
    <xs:key name="osobaKlic">
      <xs:selector xpath="osoba"/>
      <xs:field xpath="@cislo"/>
    </xs:key>
    <xs:keyref name="sefExistuje" refer="osobaKlic">
      <xs:selector xpath="osoba"/>
      <xs:field xpath="@sef"/>
    </xs:keyref>
  </xs:element>
</xs:schema>
```

- `selector` = **které uzly** se hlídají, `field` = **která hodnota** v nich je klíčem.
- **`xs:unique`** = hodnoty se neopakují, ale mohou chybět. **`xs:key`** = neopakují se a **musí být uvedené**. **`xs:keyref`** = cizí klíč, hodnota musí existovat v odkazovaném klíči (nebo v `unique`).
- Zapisují se do deklarace společného předka, až za jeho typ.

### Objektové rysy
Typy se dají **dědit** (rozšíření, restrikce), existují **abstraktní typy** (nejdou použít přímo v dokumentu) a **substituční skupiny** (element smí nahradit jiný). Další dědění jde zakázat.

### Element, nebo atribut?
- **Element**, když se údaj opakuje, může se v budoucnu dál členit, nebo je to text v přirozeném jazyce.
- **Atribut** se hodí na krátké údaje, které se neopakují, nečlení a mají známý obor hodnot: měna, datum, kód.
- Když váháš, zvol element. Tím nic nepokazíš.
- **Jemnost značkování:** označuj jen to, co opravdu využiješ. Rozdělit ulici na typ, název a číslo většinou jen zdražuje pořízení dat.
- **Vztah 1:N** vyjádři nejpřirozeněji **zanořením** (faktura obsahuje položky), jinak klíčem a odkazem jako v databázi.

### Časté chyby
- Zapomenuté `elementFormDefault="qualified"` => dokument s výchozím prostorem neprojde.
- `xsi:schemaLocation` jen se jménem souboru, bez jmenného prostoru.

---

## 6. Stylové jazyky a CSS

> Proč oddělovat obsah od vzhledu, jak se styl připojí k dokumentu a co umí a neumí CSS.

### Oddělení obsahu od vzhledu
- **Dokument XML = obsah, styl = vzhled** celé třídy dokumentů. [[http://www.kosek.cz/vyuka/4iz238/slidy/styly-css/frames.html]]
- Výhody:
  - jednotný vzhled mnoha dokumentů,
  - změna vzhledu na jednom místě,
  - z jedné předlohy víc podob: web, tisk, mobil.

### Dva hlavní jazyky

| | CSS | XSL |
|---|---|---|
| Co to je | pravidla „selektor + vlastnosti“ | **XSLT** (transformace) + **XSL-FO** (popis stránky) |
| Zápis | vlastní | XML |
| Umí dokument přeskládat | **ne** | **ano** |
| Typické použití | vzhled HTML na webu | převod XML na HTML, XML, text nebo PDF |

### Připojení stylu
Instrukcí pro zpracování, která patří **před kořenový element**:

```xml styl.xml
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet href="obrazovka.css" type="text/css" media="screen"?>
<?xml-stylesheet href="tisk.css" type="text/css" media="print"?>
<pujcovna/>
```

- `media` = pro jaké zařízení styl platí. `alternate="yes"` a `title` = alternativní styly, mezi kterými si čtenář vybere.
- Pro XSLT se uvádí `type="text/xsl"`.

### CSS nad XML
CSS nezná tvoje elementy, takže u každého musíš určit, jak se zobrazí:

```css pujcovna.css
hra    { display: block; margin: 1em; }
nazev  { display: block; font-weight: bold; }
cena   { display: inline; }
cena::after { content: " Kč"; }
hra[id="h1"] > nazev { color: green; }
```

- `display: block` = samostatný odstavec, `display: inline` = součást řádku.

### Selektory

| Selektor | Vybere |
|---|---|
| `*` | všechny elementy |
| `hra nazev` | `nazev` kdekoli uvnitř `hra` (potomek) |
| `hra > nazev` | `nazev` přímo v `hra` (dítě) |
| `nadpis + p` | `p` hned za `nadpis` |
| `p:first-child` | `p`, které je prvním dítětem |
| `cena[mena]` | `cena` s atributem `mena` |
| `cena[mena="EUR"]` | `cena` s danou hodnotou atributu |
| `*[os~="Linux"]` | atribut `os` obsahuje slovo Linux |
| `hra#h1` | `hra` s ID `h1` |

### Co CSS nezvládne
- Změnit pořadí údajů, seřadit je, spočítat součet nebo vytvořit obsah.
- Proto se v praxi XML nejdřív převede pomocí **XSLT do HTML** a CSS se použije až na HTML.

### Časté chyby
- Zaměnit mezeru (libovolný potomek) a `>` (přímé dítě).
- Čekat, že prohlížeč ví, že `nazev` je nadpis. Bez `display` je všechno inline.

---

## 7. XPath

> Jak se z dokumentu vybírají uzly: cesta, osy, testy, predikáty, posloupnosti, operátory a funkce.

### Co to je
- **XPath** = dotazovací jazyk nad **stromem** dokumentu. Sám nic nevytváří, jen vybírá a počítá. [[http://www.kosek.cz/vyuka/4iz238/slidy/xslt2.pdf]]
- Používá se uvnitř jiných jazyků: XSLT, XQuery, Schematron, klíče v XML Schema.
- Výsledkem je vždy **posloupnost** uzlů nebo hodnot (číslo, text, logická hodnota). Jedna hodnota = posloupnost délky 1.
- **Typy uzlů:** dokument, element, atribut, text, komentář, instrukce pro zpracování.

### Stavba cesty
`/pujcovna/hra[cena > 500]/nazev`

- Cesta se skládá z kroků oddělených `/`. Každý krok má tři části: **osa::test[predikát]**.
- Uzly vybrané jedním krokem jsou výchozím bodem pro další krok.
- Začíná-li cesta `/`, jde se **od kořene dokumentu**. Jinak od **aktuálního uzlu**.

### Osy

| Osa | Vybere | Zkratka |
|---|---|---|
| `child::` | děti | nic (výchozí osa) |
| `attribute::` | atributy | `@` |
| `parent::` | rodiče | `..` = `parent::node()` |
| `self::` | aktuální uzel | `.` = `self::node()` |
| `descendant::` | všechny potomky | |
| `descendant-or-self::` | uzel a potomky | `//` = `/descendant-or-self::node()/` |
| `ancestor::` | rodiče a další předky | |
| `following-sibling::`, `preceding-sibling::` | sourozence za / před | |
| `following::`, `preceding::` | vše za koncem / před začátkem uzlu | |

- `following` a `preceding` nezahrnují potomky ani předky.
- **Zpětné osy** (`ancestor`, `preceding`, `preceding-sibling`) číslují **od aktuálního uzlu**: `preceding-sibling::*[1]` je nejbližší předchozí sourozenec.

### Test uzlu
`nazev` = daný název, `*` = jakýkoli element (na ose atributů atribut), `text()` = textové uzly, `comment()`, `processing-instruction()`, `node()` = jakýkoli uzel, `p:*` = vše z daného jmenného prostoru, `*:hra` = `hra` v libovolném prostoru.

### Predikát
Filtr v hranatých závorkách:
- **číslo** = pozice, **počítá se od 1**: `hra[1]`, `hra[last()]`,
- **cesta** = uzel existuje: `hra[zanr]`, `hra[not(zanr)]`,
- **podmínka:** `hra[cena > 500]`, `hra[@id = 'h2']`.
- Na pořadí záleží: `hra[zanr='párty'][1]` = první z párty her. `hra[1][zanr='párty']` = první hra, ale jen když je párty (tady nic).

### Příklady nad půjčovnou

| Výraz | Výsledek |
|---|---|
| `/pujcovna/hra[zanr='strategie']/nazev` | Ostrovy, Karavana |
| `//hra[cena > 500]/@id` | h1, h3 |
| `count(//hra)` | 4 |
| `sum(//cena[@mena='CZK'])` | 2530 |
| `//cena[@mena='EUR']/../nazev` | Věže |
| `//hra[last()]/preceding-sibling::hra[1]/nazev` | Karavana |
| `distinct-values(//zanr)` | strategie, párty |
| `//hra[nazev[starts-with(., 'K')]]/cena` | 1290 |

### Posloupnosti a výrazy
- Zápis: `(1, 2, 3)`, `1 to 5`. Posloupnost je uspořádaná a může mít duplicity. **Cesta** ale vrací uzly v pořadí dokumentu a **bez duplicit**.
- Cyklus: `for $h in //hra return $h/cena * 2`
- Podmínka: `if (cena > 500) then 'drahá' else 'levná'` (`else` je povinné)
- Kvantifikátory: `some $c in //cena satisfies $c > 1000`, `every $c in //cena satisfies $c > 0`

### Operátory
- Počítání: `+`, `-`, `*`, **`div`**, `mod`. Lomítko dělení neznamená, odděluje kroky cesty.
- **Obecné porovnání** `=`, `!=`, `<`, `>`: u posloupností stačí, aby vyhověla **jedna dvojice**. Proto `//cena != 890` platí, i když jedna cena 890 je. Opak rovnosti zapiš `not(//cena = 890)`.
- **Porovnání hodnot** `eq`, `ne`, `lt`, `le`, `gt`, `ge`: vždy právě dvě hodnoty.
- Uzly: `|` nebo `union` (sjednocení), `intersect` (průnik), `except` (rozdíl), `is` (tentýž uzel), `<<` a `>>` (pořadí v dokumentu).

### Funkce, které se vyplatí umět
- **uzly:** `position()`, `last()`, `count()`, `name()`, `local-name()`
- **text:** `concat()`, `contains()`, `starts-with()`, `substring()`, `string-length()`, `normalize-space()`, `upper-case()`, `string-join()`
- **regulární výrazy:** `matches()`, `replace()`, `tokenize()`
- **čísla:** `sum()`, `avg()`, `min()`, `max()`, `round()`
- **posloupnosti:** `distinct-values()`, `empty()`, `exists()`, `reverse()`
- **ostatní:** `not()`, `doc()`, `current-date()`

### Časté chyby
- **`//nazev[1]`** nevrátí jeden uzel, ale první `nazev` **v každém rodiči** (tady čtyři). První v celém dokumentu je `(//nazev)[1]`.
- Predikát `hra[id='h1']` hledá podelement. Atribut je `hra[@id='h1']`.
- `text()` vrací jen přímé textové uzly, ne text uvnitř podelementů.

---

## 8. XSLT: šablony

> Princip transformace, šablony a jejich volání, zabudované šablony, režimy, priority a dva přístupy k psaní stylu.

### Co je XSLT
- **XSLT** = jazyk pro převod XML na **XML, HTML, XHTML nebo text**. Spolu s XSL-FO (téma 10) tvoří **XSL**. [[http://www.kosek.cz/vyuka/4iz238/slidy/xslt2.pdf]]
- Styl je sám dokument XML. Míchají se v něm **instrukce** (jmenný prostor XSLT, prefix `xsl:`) a **značky výstupu**, které se opíšou.
- **Procesor** (třeba Saxon) vezme vstup a styl, prochází strom vstupu a skládá strom výstupu. Teprve nakonec ho zapíše jako text (serializace).
- Prohlížeče se dostaly jen k XSLT 1.0, na novější verze je potřeba samostatný procesor. Verze 2.0 přidala seskupování, vlastní funkce, výstup do více souborů a regulární výrazy.

### Základní styl

```xml vypis.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:output method="html" encoding="UTF-8"/>

  <xsl:template match="/">
    <html>
      <head><title>Půjčovna</title></head>
      <body>
        <h1>Hry</h1>
        <ul><xsl:apply-templates select="pujcovna/hra"/></ul>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="hra">
    <li><xsl:value-of select="nazev"/>: <xsl:apply-templates select="cena"/></li>
  </xsl:template>

  <xsl:template match="cena">
    <b><xsl:value-of select="."/></b>
  </xsl:template>
</xsl:stylesheet>
```

Krok za krokem:
1. Procesor začne u uzlu dokumentu a najde šablonu `match="/"`. Ta vypíše kostru HTML.
2. `xsl:apply-templates select="pujcovna/hra"` vybere čtyři hry a pro **každou** hledá šablonu.
3. Vyhoví `match="hra"`. Aktuálním uzlem je teď konkrétní hra, takže `nazev` je její název.
4. Pro `cena` se zavolá poslední šablona a obalí číslo do `<b>`.

### Tři klíčové instrukce

| Instrukce | Co dělá |
|---|---|
| `xsl:template match="vzor"` | říká, co udělat s uzlem, který odpovídá vzoru |
| `xsl:apply-templates` | vybere uzly a **předá je šablonám**; bez `select` všechny děti (ne atributy) |
| `xsl:value-of select="…"` | vypíše **text**, další šablony nevolá |

- Ve verzi 1.0 vypsalo `value-of` jen první uzel. Od 2.0 vypíše celou posloupnost, oddělenou mezerou (jde změnit atributem `separator`).
- V `match` smí být jen **vzor**, tedy zjednodušený XPath: osy `child`, `attribute` a `//`. Ostatní osy jen v predikátu.

### Zabudované šablony
Když pro uzel žádná šablona není, použije se zabudovaná:
- **dokument a element** => nic nevypíše, pokračuje na děti,
- **text a atribut** => vypíše hodnotu,
- **komentář a instrukce pro zpracování** => nic.

Co z toho plyne:

| Styl nad `<hra>Ostrovy</hra>` | Výsledek |
|---|---|
| žádná šablona | `Ostrovy` (jen text) |
| `<xsl:template match="hra"/>` | **nic**, prázdná šablona element zahodí |
| `<xsl:template match="hra"><p/></xsl:template>` | `<p/>`, text se ztratí, chybí `apply-templates` |
| `<xsl:template match="hra"><p><xsl:apply-templates/></p></xsl:template>` | `<p>Ostrovy</p>` |

Prázdná šablona je proto běžný způsob, jak něco z výstupu **vynechat**.

### Režimy
Stejný uzel jde zpracovat víckrát pokaždé jinak, třeba jednou do obsahu a jednou do textu:

```xml rezimy.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:template match="/">
    <div>
      <ol><xsl:apply-templates select="//hra" mode="obsah"/></ol>
      <xsl:apply-templates select="//hra"/>
    </div>
  </xsl:template>
  <xsl:template match="hra" mode="obsah"><li><xsl:value-of select="nazev"/></li></xsl:template>
  <xsl:template match="hra"><h2><xsl:value-of select="nazev"/></h2></xsl:template>
</xsl:stylesheet>
```

Zvláštní hodnoty: `#all` (všechny režimy), `#default` (bez režimu), `#current` (ten, ve kterém právě jsem).

### Konflikt šablon
Vyhoví-li uzlu víc šablon, vyhraje ta s vyšší **prioritou**:

| Vzor | Výchozí priorita |
|---|---|
| obecný: `*`, `text()`, `node()` | −0,5 |
| jméno: `hra`, `@id` | 0 |
| cokoli přesnějšího: `pujcovna/hra`, `hra[@id]` | 0,5 |

- Ručně: `priority="10"`. Při shodě se obvykle použije **poslední** šablona ve stylu.

### Šablony, nebo cyklus

| `xsl:apply-templates` | `xsl:for-each` |
|---|---|
| procesor sám hledá šablonu pro každý uzel | uzly vybírám a zpracuju na místě |
| hodí se, když je výstup stavěný podobně jako vstup, a na smíšený obsah | hodí se na tabulky a výstup s jinou stavbou |

V těle `for-each` se aktuální uzel mění, `position()` vrací pořadí a `last()` počet průchodů. Oba přístupy jde kombinovat.

### Časté chyby
- Ve výstupu se objeví **text navíc**. Přidaly ho zabudované šablony => napiš `select` nebo prázdnou šablonu.
- V těle šablony cesta od kořene: `/pujcovna/hra/nazev` vypíše **všechny** názvy, správně je `nazev`.
- `<xsl:value-of select="."/>` u smíšeného obsahu zahodí vnořené značky, potřebuješ `apply-templates`.

---

## 9. XSLT: podmínky, řazení, výstup a funkce

> Podmínky, řazení, seskupování, generování atributů, výstupní metody, proměnné, parametry, funkce a formátování.

### Podmínky
- **`xsl:if test="…"`** = provede se, když podmínka platí. **Nemá větev „jinak“.**
- **`xsl:choose`** = víc větví: `xsl:when test="…"` a nakonec `xsl:otherwise`. Použije se **první** splněná. [[http://www.kosek.cz/vyuka/4iz238/slidy/xslt2.pdf]]

```xml tabulka.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:output method="html"/>
  <xsl:template match="/">
    <table>
      <xsl:for-each select="//hra">
        <xsl:sort select="cena" data-type="number" order="descending"/>
        <tr id="{@id}">
          <xsl:if test="position() mod 2 = 0">
            <xsl:attribute name="class">suda</xsl:attribute>
          </xsl:if>
          <td><xsl:value-of select="nazev"/></td>
          <td>
            <xsl:choose>
              <xsl:when test="cena &gt; 1000">drahá</xsl:when>
              <xsl:when test="cena &gt; 300">střední</xsl:when>
              <xsl:otherwise>levná</xsl:otherwise>
            </xsl:choose>
          </td>
        </tr>
      </xsl:for-each>
    </table>
  </xsl:template>
</xsl:stylesheet>
```

### Řazení
- `xsl:sort` se píše jako **první** dovnitř `xsl:for-each`, `xsl:apply-templates`, `xsl:for-each-group` nebo `xsl:perform-sort`. Jinde nesmí být.
- Bez `data-type="number"` se řadí **jako text**: 1290, 350, 890, 90. S ním číselně: 90, 350, 890, 1290.
- `order="descending"` = sestupně, `lang="cs"` = česká abeceda. Víc `xsl:sort` za sebou = další kritéria při shodě.

### Seskupování

```xml skupiny.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:template match="/">
    <zanry>
      <xsl:for-each-group select="//hra" group-by="zanr">
        <zanr nazev="{current-grouping-key()}" pocet="{count(current-group())}">
          <xsl:value-of select="current-group()/nazev" separator=", "/>
        </zanr>
      </xsl:for-each-group>
    </zanry>
  </xsl:template>
</xsl:stylesheet>
```

- `current-group()` = všechny prvky skupiny, `current-grouping-key()` = jejich společná hodnota.
- Druhy: `group-by` (stejná hodnota kdekoli), `group-adjacent` (stejná hodnota **vedle sebe**), `group-starting-with` a `group-ending-with` (skupinu určuje první / poslední uzel).

### Vytváření výstupu
- **AVT** (šablona hodnoty atributu) = výraz ve složených závorkách uvnitř atributu výstupu: `<a href="{@id}.html">`. V textu elementu závorky nefungují, tam patří `value-of`.
- `xsl:attribute` a `xsl:element` = když jméno nebo vznik atributu či elementu závisí na podmínce. `xsl:attribute` musí přijít **před obsahem** elementu.
- `xsl:text` = přesná kontrola mezer: `<xsl:text> </xsl:text>`.
- `xsl:number` = číslování, `level="multiple"` umí i 1.2.3.
- `xsl:copy` zkopíruje jen uzel samotný, `xsl:copy-of` uzel **i s obsahem**.

### Výstupní metoda
`<xsl:output method="…"/>` určuje, jak se výsledek zapíše:

| Metoda | Zvláštnost |
|---|---|
| `xml` | výchozí |
| `html` | píše `<br>` místo `<br/>`; zvolí se sama, když je kořenem výstupu `html` |
| `xhtml` | pravidla XML, ale čitelné i pro parser HTML |
| `text` | jen textové uzly |

Další atributy: `encoding`, `indent`, `doctype-public`, `doctype-system`.

**Víc souborů:** `<xsl:result-document href="{@id}.html">` uloží svůj obsah do samostatného souboru. Jedinečné jméno nebo kotvu dodá `generate-id()`: pro stejný uzel vrací v jednom běhu vždy totéž.

### Proměnné, parametry, funkce

```xml funkce.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:f="urn:x-hub:funkce"
    exclude-result-prefixes="xs f">
  <xsl:param name="mena" select="'CZK'"/>
  <xsl:variable name="hry" select="//hra[cena/@mena = $mena]"/>

  <xsl:function name="f:s-dph" as="xs:decimal">
    <xsl:param name="castka" as="xs:decimal"/>
    <xsl:sequence select="$castka * 1.21"/>
  </xsl:function>

  <xsl:template name="radek">
    <xsl:param name="popis"/>
    <p><xsl:value-of select="$popis"/></p>
  </xsl:template>

  <xsl:template match="/">
    <div>
      <xsl:call-template name="radek">
        <xsl:with-param name="popis" select="concat('Počet: ', count($hry))"/>
      </xsl:call-template>
      <p><xsl:value-of select="format-number(f:s-dph(1290), '#,##0.00')"/></p>
    </div>
  </xsl:template>
</xsl:stylesheet>
```

- **Proměnná** (`xsl:variable`) se po přiřazení **nedá změnit**. Čte se přes `$jmeno`. Globální platí v celém stylu, lokální jen ve svém bloku.
- **Parametr** (`xsl:param`) = proměnná s výchozí hodnotou, kterou může přepsat ten, kdo styl nebo šablonu volá.
- **Pojmenovaná šablona** se volá přes `xsl:call-template` a **ponechá si aktuální uzel** volajícího.
- **Vlastní funkce** (`xsl:function`) se volá přímo v XPathu, musí mít **vlastní jmenný prostor** a aktuální uzel **nedostane**, všechno jí předej parametrem.
- `as="xs:decimal"` určuje typ => chyba se najde dřív.

### Formátování
- **Čísla:** `format-number(1234.5, '#,##0.00')` => `1,234.50`. `0` = číslice vždy, `#` = jen když je potřeba, `,` = oddělovač tisíců, `%` = vynásobí stem. Desetinnou čárku nastaví `xsl:decimal-format`.
- **Datum:** `format-date(xs:date('2027-01-05'), '[D]. [M]. [Y]')` => `5. 1. 2027`.

### Vstup s jmenným prostorem
Má-li vstup výchozí jmenný prostor, `match="hra"` nic nenajde. Buď deklaruj prefix a piš `p:hra`, nebo dej do kořene stylu `xpath-default-namespace="urn:…"`. `exclude-result-prefixes` zabrání, aby se pomocné prostory opsaly do výstupu.

### Časté chyby
- Řazení čísel bez `data-type="number"`.
- Pokus přičítat do proměnné v cyklu. Místo toho `sum()`, `count()` nebo `position()`.
- `<` v atributu `test` není povolené, piš `&lt;`.

---

## 10. XSL-FO

> K čemu jsou formátovací objekty, jak vzniká PDF, stavba dokumentu a nejdůležitější objekty a vlastnosti.

### Co to je
- **XSL-FO** = jazyk XML, který popisuje **vzhled stránek**: rozměry, okraje, odstavce, tabulky. Určený hlavně pro tisk a PDF. [[http://www.kosek.cz/vyuka/4iz238/slidy/xsl.pdf]]
- Ručně se skoro nepíše. Vygeneruje ho XSLT:

```
XML  --(XSLT styl, např. Saxon)-->  FO  --(FO procesor: FOP, XEP)-->  PDF
```

- FO je **prostředník**: říká, co má kde být, a procesor sám rozdělí text do řádků a stránek.

### Kostra dokumentu

```xml hry.fo
<fo:root xmlns:fo="http://www.w3.org/1999/XSL/Format">
  <fo:layout-master-set>
    <fo:simple-page-master master-name="A4" page-width="21cm" page-height="29.7cm" margin="2cm">
      <fo:region-body margin-bottom="1.5cm"/>
      <fo:region-after extent="1cm"/>
    </fo:simple-page-master>
  </fo:layout-master-set>

  <fo:page-sequence master-reference="A4">
    <fo:static-content flow-name="xsl-region-after">
      <fo:block text-align="center">Strana <fo:page-number/></fo:block>
    </fo:static-content>
    <fo:flow flow-name="xsl-region-body">
      <fo:block font-size="18pt" font-weight="bold" space-after="6pt">Hry</fo:block>
      <fo:block>Hra <fo:inline font-style="italic">Ostrovy</fo:inline> je volná.</fo:block>
    </fo:flow>
  </fo:page-sequence>
</fo:root>
```

- **`layout-master-set`** = šablony stránek (rozměry, okraje, oblasti).
- **`page-sequence`** = skutečné stránky, přes `master-reference` si vybere šablonu.
- **`flow`** = text, který **teče** přes tolik stránek, kolik je potřeba.
- **`static-content`** = opakuje se na každé stránce (záhlaví, zápatí). Musí být **před** `flow`.
- Oblasti stránky: `region-body` (střed), `region-before` (nahoře), `region-after` (dole), `region-start` a `region-end` (strany).

### Nejdůležitější objekty

| Objekt | K čemu |
|---|---|
| `fo:block` | odstavec, nadpis (jako `div`) |
| `fo:inline` | změna uvnitř řádku (jako `span`) |
| `fo:external-graphic` | obrázek: `src="url(foto.jpg)"` |
| `fo:list-block` > `list-item` > `list-item-label` + `list-item-body` | seznam |
| `fo:table` > `table-body` > `table-row` > `table-cell` | tabulka; v buňce musí být `block` |
| `fo:footnote` | poznámka pod čarou |
| `fo:float` | plovoucí objekt |
| `fo:leader` | výplň, třeba tečky v obsahu |
| `fo:basic-link` | odkaz: `internal-destination` nebo `external-destination` |
| `fo:page-number`, `fo:page-number-citation` | číslo této stránky / stránky s daným objektem |
| `fo:marker`, `fo:retrieve-marker` | živé záhlaví, třeba název právě probírané kapitoly |

### Vlastnosti
- **Písmo:** `font-family`, `font-size`, `font-weight`, `font-style`, `color`, `background-color`
- **Odstavec:** `text-align`, `text-align-last`, `text-indent`, `space-before`, `space-after`
- **Zlomy stránek:** `break-before="page"`, `keep-together="always"` (nedělit), `keep-with-next="always"` (nadpis drží s dalším odstavcem)
- **Dělení slov:** `hyphenate="true"` a `language="cs"`. Procesor k tomu potřebuje vzory dělení pro daný jazyk.

### Obsah s čísly stran
Trik je ve společném identifikátoru: cíl dostane `id`, obsah se na něj odkáže.

```xml obsah-fo.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0"
                xmlns:fo="http://www.w3.org/1999/XSL/Format">
  <!-- řádek obsahu -->
  <xsl:template match="hra" mode="obsah">
    <fo:block text-align-last="justify">
      <fo:basic-link internal-destination="{generate-id()}"><xsl:value-of select="nazev"/></fo:basic-link>
      <fo:leader leader-pattern="dots"/>
      <fo:page-number-citation ref-id="{generate-id()}"/>
    </fo:block>
  </xsl:template>

  <!-- samotná hra, na kterou obsah ukazuje -->
  <xsl:template match="hra">
    <fo:block id="{generate-id()}" break-before="page"><xsl:value-of select="nazev"/></fo:block>
  </xsl:template>
</xsl:stylesheet>
```

`text-align-last="justify"` roztáhne řádek a `leader` vyplní mezeru tečkami.

### Časté chyby
- Text přímo ve `fo:flow` nebo v `fo:table-cell` bez `fo:block`.
- Zaměnit `region-before` / `region-after` s levou a pravou stranou. Je to **nahoře** a **dole**.

---

## 11. CSS Print

> Jak připravit tiskový výstup jen pomocí HTML a CSS a v čem se to liší od XSL-FO.

### Myšlenka
- Obsah stejně často končí v HTML. Proč ho nepoužít i na **PDF**? Stačí přidat CSS pro stránky a nemusíš se učit FO. [[http://www.kosek.cz/vyuka/4iz238/slidy/cssprint/]]
- Cesta z XML: **XML => XSLT => HTML => tiskové CSS => PDF**.
- XSLT je potřeba dál, protože CSS neumí vytvořit obsah ani rejstřík.

### Styl jen pro tisk
`@media print { … }` nebo `<link rel="stylesheet" media="print" href="tisk.css">`

### Co je navíc proti CSS v prohlížeči

```css tisk.css
@page {
  size: A4;
  margin: 2cm;
  @top-left     { content: string(kapitola); }   /* živé záhlaví */
  @bottom-right { content: counter(page); }      /* číslo strany */
}
@page :first { @top-left { content: none; } }

h2 {
  string-set: kapitola content();        /* zapamatuj text pro záhlaví */
  counter-increment: kapitola;           /* automatické číslování */
  bookmark-level: 1;                     /* záložka v PDF */
  page-break-after: avoid;               /* nenechat nadpis dole */
}
h2::before { content: counter(kapitola) ". "; }

.obsah a::after {                        /* tečky a číslo strany cíle */
  content: leader(dotted) " " target-counter(attr(href url), page);
}
.poznamka { float: footnote; }           /* poznámka pod čarou */
html { hyphens: auto; }                  /* dělení slov, jazyk určí lang="cs" */
```

| Potřebuju | CSS |
|---|---|
| velikost a okraje stránky | `@page { size; margin }` |
| první, levá, pravá stránka | `@page :first`, `:left`, `:right` |
| záhlaví a zápatí | `@top-left`, `@bottom-right`… uvnitř `@page` |
| číslo strany | `counter(page)` |
| zlomy | `page-break-before`, `-after`, `-inside` s hodnotami `always`, `avoid` |
| číslo strany, kam vede odkaz | `target-counter()` |

### CSS Print a XSL-FO

| | CSS Print | XSL-FO |
|---|---|---|
| Vstup | HTML | XML ve slovníku FO |
| Učení | CSS už většinou znáš | nový jazyk |
| Možnosti | neumí všechno co FO | bohatší sazba |
| Slabina | standard vzniká pomalu, volně dostupné nástroje zaostávají za placenými | upovídaný zápis |
| Nástroje | Prince, Antenna House, WeasyPrint, paged.js | FOP, XEP, Antenna House |

### Časté chyby
- Čekat, že běžný prohlížeč zvládne vše. Poznámky pod čarou nebo `target-counter` potřebují specializovaný nástroj.
- Myslet si, že CSS samo **vytvoří** obsah. Umí jen doplnit čísla stran k odkazům, které už v HTML jsou.

---

## 12. Ukládání a dotazování XML

> Soubory, nativní XML databáze, relační databáze a dotazovací jazyky XPath, XSLT, XQuery a SQL/XML.

### Kam XML uložit

| Způsob | Plus | Minus |
|---|---|---|
| **Soubory** | nic speciálního nepotřebuješ | pracuje se s celým dokumentem, nejde indexovat ani rozumně hledat |
| **Nativní XML databáze** (BaseX, eXist, MarkLogic) | kolekce dokumentů, práce s částmi, indexy, XQuery | další systém navíc |
| **Relační databáze** | firma ji už má | záleží na způsobu uložení, viz níže |

V nativní databázi dokumenty v jedné kolekci **nemusí** mít společné schéma. [[http://www.kosek.cz/vyuka/4iz238/slidy/ql.pdf]]

### XML v relační databázi
- **Jako CLOB/BLOB** (jeden velký text) => jednoduché, ale dokument se čte celý a hledá se v něm špatně.
- **Rozložení do tabulek** => rychlé obyčejné SQL dotazy, ale hierarchie se do tabulek převádí těžko a skládání zpět je pomalé. Mapování se popisuje anotacemi ve schématu.
- **Objektově-relační mapování** => pracuje se po částech, databáze musí hlídat pořadí dětí.
- **Nativní typ XML** ve sloupci => databáze XML rozumí, umí ho indexovat i dotazovat. Nejpohodlnější.

### Čím se ptát

| Jazyk | Síla | Omezení |
|---|---|---|
| **XPath** | rychlý výběr, součty a počty | nevytvoří novou strukturu |
| **XSLT** | umí všechno | upovídané, hůř se optimalizuje |
| **XQuery** | navržený na dotazy nad XML | další jazyk |
| **SQL/XML** | spojí tabulky a XML | syntaxe se mezi databázemi liší |

### XQuery
**XQuery = XPath + výrazy FLWOR + vytváření elementů + vlastní funkce.**

**FLWOR** (čti „flower“) je obdoba příkazu SELECT:

| Klauzule | Co dělá | V SQL |
|---|---|---|
| `for` | postupně bere prvky posloupnosti | FROM |
| `let` | uloží hodnotu do proměnné | – |
| `where` | filtruje | WHERE |
| `group by` | seskupí | GROUP BY |
| `order by` | seřadí | ORDER BY |
| `return` | co vypsat pro každý výsledek | SELECT |

```xquery drahe.xq
<drahe>{
  for $h in doc("pujcovna.xml")//hra
  let $c := xs:decimal($h/cena)
  where $c > 300
  order by $c descending
  return <hra cena="{$c}">{ $h/nazev/text() }</hra>
}</drahe>
```

Výsledek:

```xml drahe-vysledek.xml
<drahe><hra cena="1290">Karavana</hra><hra cena="890">Ostrovy</hra><hra cena="350">Hádej slovo</hra></drahe>
```

- Složené závorky `{ }` = „teď zase počítej“. Bez nich by se výraz opsal jako text.
- **Spojení dvou dokumentů** = dva `for` a podmínka ve `where`.
- Seskupení:

```xquery zanry.xq
for $h in doc("pujcovna.xml")//hra
group by $z := $h/zanr
order by $z
return <zanr nazev="{$z}" pocet="{count($h)}"/>
```

Po `group by` obsahuje `$h` **všechny** hry skupiny, ne jednu.

### SQL a XML
- **SQL/XML** = rozšíření standardu SQL. Funkce `XMLELEMENT` vyrobí z řádků tabulky XML, `XMLQUERY` spustí XQuery nad sloupcem s XML.
- Kromě standardu mají databáze i vlastní zápisy, třeba `FOR XML` v MS SQL Serveru.

### Časté chyby
- Zapomenout `{ }` kolem výrazu uvnitř elementu.
- V `let` psát `=` místo `:=`.
- Řadit nebo porovnávat text místo čísla. Bez schématu jsou data netypovaná => `xs:decimal(…)` nebo `number(…)`.

---

## 13. Další XML technologie

> Odkazy uvnitř a mezi dokumenty, skládání dokumentů, Infoset, kanonizace, podpis a šifrování.

### Přehled

| Technologie | K čemu |
|---|---|
| **ID / IDREF, `xml:id`** | odkazy uvnitř jednoho dokumentu |
| **XLink** | odkazy mezi dokumenty |
| **XPointer** | ukáže na **část** cizího dokumentu |
| **XML Base** | základní adresa pro relativní odkazy |
| **XInclude** | složí dokument z více souborů |
| **XML Infoset** | abstraktní model: co dokument obsahuje, bez ohledu na zápis |
| **Kanonické XML** | jednotný zápis, aby šly dokumenty porovnat |
| **XML Signature** | elektronický podpis |
| **XML Encryption** | šifrování celku nebo části |

### ID a IDREF
- Atribut typu **ID** element jednoznačně pojmenuje, **IDREF** na něj ukazuje (IDREFS na víc najednou). Validace ohlídá, že cíl existuje. [[http://www.kosek.cz/vyuka/4iz238/slidy/xmisc.pdf]]
- Typ musí určit DTD nebo schéma. Výjimka je **`xml:id`**, které je ID vždycky.

### XLink
- **Jednoduchý odkaz** = jako `a href` v HTML: `<viz xlink:href="hry.xml">hry</viz>`
  - `xlink:show`: kde se cíl zobrazí (`new`, `replace`, `embed`)
  - `xlink:actuate`: kdy se odkaz spustí (`onRequest`, `onLoad`)
- **Rozšířený odkaz** (`xlink:type="extended"`) spojuje **víc zdrojů**: `locator` = vzdálený zdroj, `resource` = místní, `arc` = **směr přechodu** mezi nimi (`from` => `to` podle návěstí `label`). Může ležet i mimo dokumenty, které spojuje.
- Podpora v praxi je slabá, používá ho třeba SVG nebo DocBook.

### XPointer
- Připíše se za `#`: `hry.xml#h1` nebo `hry.xml#xpointer(//hra[2])`.
- Schéma `xpointer` používá rozšířený XPath a umí i rozsah v textu. Schéma `element` jen počítá děti: `element(/1/2)` = druhé dítě kořene.

### XML Base
`xml:base="http://example.org/hry/"` => relativní odkaz `a.xml` uvnitř elementu znamená `http://example.org/hry/a.xml`. Obdoba `base` v HTML, jde zanořovat.

### XInclude

```xml katalog.xml
<katalog xmlns:xi="http://www.w3.org/2001/XInclude">
  <xi:include href="pujcovna.xml"/>
  <xi:include href="poznamka.txt" parse="text"/>
</katalog>
```

- Procesor nahradí `xi:include` obsahem souboru. `parse="text"` vloží soubor jako obyčejný text.
- Rozdíl proti XLinku: XLink na zdroj **odkazuje**, XInclude ho opravdu **vloží**.

### Infoset a PSVI
- **Infoset** = stromový popis obsahu dokumentu. `<a/>` a `<a></a>` mají stejný infoset.
- **PSVI** = infoset **po validaci**, doplněný o datové typy ze schématu. Hodí se třeba pro XQuery.

### Kanonické XML
- Stejný obsah jde zapsat různě (pořadí atributů, uvozovky, `<a/>`). Podpis ale počítá hash z **bajtů**, takže by se rozbil.
- Kanonizace převede zápis na jednotnou podobu: UTF-8, bez deklarace XML, atributy **seřazené** a ve dvojitých uvozovkách, prázdný element jako dvojice tagů, číselné odkazy a CDATA nahrazené znaky.
- Mezery **v obsahu** elementů zůstávají.

Vstup a výsledek:

```xml c14n-vstup.xml
<hra   stav='volna' id="&#104;1"><foto/></hra>
```

```xml c14n-vysledek.xml
<hra id="h1" stav="volna"><foto></foto></hra>
```

### XML Signature
- Podpis je zapsaný **v XML** (element `Signature`) a může ležet přímo v podepsaném dokumentu. Jde podepsat i **jen část**.
- Postup: vybraná data => kanonizace => hash (`DigestValue`) => popis s hashem (`SignedInfo`) se podepíše soukromým klíčem (`SignatureValue`). `KeyInfo` nese certifikát.
- Ověření: přepočítá se hash dat **a zároveň** se veřejným klíčem ověří podpis.

### XML Encryption
- Zašifrovat jde celý dokument, jeden element, nebo jen jeho obsah. Místo něj se vloží `EncryptedData` se šifrovaným textem.
- Výhoda: v jedné objednávce může být číslo karty tajné a zbytek čitelný pro toho, kdo ji zpracovává.

### Časté chyby
- Zaměnit XLink (odkaz), XPointer (místo v dokumentu) a XInclude (vložení).
- Zaměnit podpis a šifrování: podpis **neskrývá** obsah, dokazuje původ a neporušenost.

---

## Příloha A: Tahák – zápisy a rozdíly na poslední opakování

### Kostry, které musíš napsat zpaměti

```xml
<!-- XML Schema -->
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="a">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="b" type="xs:string" minOccurs="0" maxOccurs="unbounded"/>
      </xs:sequence>
      <xs:attribute name="c" type="xs:integer" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>

<!-- text + atribut -->
<xs:complexType><xs:simpleContent><xs:extension base="xs:decimal">
  <xs:attribute name="mena" type="xs:string"/>
</xs:extension></xs:simpleContent></xs:complexType>

<!-- XSLT -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:template match="/"> … <xsl:apply-templates/> … </xsl:template>
</xsl:stylesheet>
```

FO: `root` > `layout-master-set` > `simple-page-master` > `region-body`; pak `page-sequence` > `flow` > `block`.

XQuery: `for $x in … let $y := … where … group by … order by … return …`

### Dvojice, které se pletou

| | | |
|---|---|---|
| **well-formed** = správná syntaxe | × | **validní** = navíc odpovídá schématu |
| **URL** = kde to je | × | **URN** = jak se to jmenuje |
| **`assert`** hlásí, když podmínka neplatí | × | **`report`** hlásí, když platí |
| **`sequence`** = v pořadí | × | **`choice`** = jeden z, **`all`** = libovolné pořadí |
| **`unique`** = smí chybět | × | **`key`** = musí být uvedený |
| **`//a[1]`** = první v každém rodiči | × | **`(//a)[1]`** = první v dokumentu |
| **`=`** stačí jedna shoda v posloupnosti | × | **`eq`** právě dvě hodnoty |
| **`value-of`** vypíše text | × | **`apply-templates`** zavolá šablony |
| **`xsl:copy`** jen uzel | × | **`xsl:copy-of`** i s obsahem |
| **`call-template`** má aktuální uzel | × | **funkce** ho nemá |
| **`flow`** teče přes stránky | × | **`static-content`** se opakuje |
| **XLink** odkazuje | × | **XInclude** vkládá |

### Výchozí hodnoty
- `minOccurs` a `maxOccurs` = **1**, atribut ve schématu = **nepovinný**
- `xsl:sort` řadí **jako text, vzestupně**; `xsl:output` = **xml** (nebo html, když je kořen `html`)
- `xsl:apply-templates` bez `select` = **všechny děti**, bez atributů
- priorita šablon: `*` **−0,5**, jméno **0**, přesnější **0,5**
- atribut bez prefixu = **žádný jmenný prostor**
- bez `elementFormDefault="qualified"` = lokální elementy **bez prostoru**

### Entity a jmenné prostory
- `&lt;` `&gt;` `&amp;` `&apos;` `&quot;`, číslem `&#65;` nebo `&#x41;`
- XML Schema `http://www.w3.org/2001/XMLSchema`, XSLT `http://www.w3.org/1999/XSL/Transform`, XSL-FO `http://www.w3.org/1999/XSL/Format`
- `xsi` = `http://www.w3.org/2001/XMLSchema-instance` (`schemaLocation`, `noNamespaceSchemaLocation`, `nil`)
