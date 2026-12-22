# Řešené příklady – 4IZ238 XML

Test se píše rukou, tak si ke každé úloze vezmi papír a teprve potom rozbal řešení. Všechna řešení jsou ověřená skutečným parserem, validátorem nebo procesorem.

Není-li řečeno jinak, vstupem je půjčovna her z úvodu průvodce:

```xml
<pujcovna>
  <hra id="h1"><nazev>Ostrovy</nazev><zanr>strategie</zanr><cena mena="CZK">890</cena></hra>
  <hra id="h2"><nazev>Hádej slovo</nazev><zanr>párty</zanr><cena mena="CZK">350</cena></hra>
  <hra id="h3"><nazev>Karavana</nazev><zanr>strategie</zanr><cena mena="CZK">1290</cena></hra>
  <hra id="h4"><nazev>Věže</nazev><zanr>párty</zanr><cena mena="EUR">90</cena></hra>
</pujcovna>
```

## 1. Najdi chyby v syntaxi

Proč není dokument well-formed? Najdi pět chyb. (téma 1)

```
<Obchod>
  <zbozi kod=12>Káva & čaj</zbozi>
  <2druh>Kakao</2druh>
  <popis><b>Akce<i>dnes</b></i></popis>
</obchod>
```

<details><summary>Řešení</summary>

1. `kod=12` – hodnota atributu musí být v uvozovkách.
2. `&` v textu – musí být `&amp;`.
3. `<2druh>` – název nesmí začínat číslicí.
4. `<b>…<i>…</b></i>` – elementy se kříží.
5. `<Obchod>` a `</obchod>` – velikost písmen nesouhlasí.

```xml r1.xml
<obchod>
  <zbozi kod="12">Káva &amp; čaj</zbozi>
  <druh2>Kakao</druh2>
  <popis><b>Akce<i>dnes</i></b></popis>
</obchod>
```

</details>

## 2. Kdo patří do kterého jmenného prostoru

Urči jmenný prostor elementů `a`, `b`, `c` a atributů `x`, `y`. (téma 2)

```xml r2.xml
<a xmlns="urn:jedna" xmlns:d="urn:dva" x="1">
  <d:b d:y="2"/>
  <c xmlns=""/>
</a>
```

<details><summary>Řešení</summary>

| Uzel | Jmenný prostor | Proč |
|---|---|---|
| `a` | `urn:jedna` | bez prefixu => výchozí prostor |
| `x` | žádný | atribut bez prefixu výchozí prostor nepřebírá |
| `b` | `urn:dva` | prefix `d` |
| `y` | `urn:dva` | prefix `d` |
| `c` | žádný | `xmlns=""` výchozí prostor zrušilo |

</details>

## 3. Napiš DTD

Recept má název, volitelný popis, jednu nebo víc surovin a aspoň jeden krok. Surovina má povinný atribut `mnozstvi`. (téma 3)

<details><summary>Řešení</summary>

```dtd r3.dtd
<!ELEMENT recept (nazev, popis?, surovina+, krok+)>
<!ELEMENT nazev (#PCDATA)>
<!ELEMENT popis (#PCDATA)>
<!ELEMENT surovina (#PCDATA)>
<!ELEMENT krok (#PCDATA)>
<!ATTLIST surovina mnozstvi CDATA #REQUIRED>
```

</details>

## 4. Napiš XML Schema

Napiš schéma pro tento dokument. `mesto` je povinné, `mereni` je jedno nebo víc, `teplota` je desetinné číslo od −60 do 60, atribut `den` je povinné datum. (téma 4)

```xml r4.xml
<pocasi>
  <mesto>Praha</mesto>
  <mereni den="2026-12-20"><teplota>-3.5</teplota></mereni>
  <mereni den="2026-12-21"><teplota>1</teplota></mereni>
</pocasi>
```

<details><summary>Řešení</summary>

```xml r4.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:simpleType name="teplotaTyp">
    <xs:restriction base="xs:decimal">
      <xs:minInclusive value="-60"/>
      <xs:maxInclusive value="60"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:element name="pocasi">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="mesto" type="xs:string"/>
        <xs:element name="mereni" maxOccurs="unbounded">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="teplota" type="teplotaTyp"/>
            </xs:sequence>
            <xs:attribute name="den" type="xs:date" use="required"/>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

Postup: `complexType` všude, kde je podelement nebo atribut. `minOccurs` psát nemusíš, výchozí je 1. Atribut patří až za `sequence`.

</details>

## 5. Element s textem i atributem

Napiš deklaraci elementu `<delka jednotka="cm">120</delka>`. Hodnota je kladné celé číslo, jednotka jen `cm` nebo `m`. (téma 4)

<details><summary>Řešení</summary>

```xml r5.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="delka">
    <xs:complexType>
      <xs:simpleContent>
        <xs:extension base="xs:positiveInteger">
          <xs:attribute name="jednotka" use="required">
            <xs:simpleType>
              <xs:restriction base="xs:string">
                <xs:enumeration value="cm"/>
                <xs:enumeration value="m"/>
              </xs:restriction>
            </xs:simpleType>
          </xs:attribute>
        </xs:extension>
      </xs:simpleContent>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

Atribut => typ musí být komplexní. Uvnitř je ale jen text => `simpleContent` a `extension`.

</details>

## 6. Klíč a cizí klíč

Každá kniha má jedinečné `isbn`, výpůjčka na ni odkazuje atributem `kniha`. Doplň do deklarace elementu `knihovna` omezení, která to ohlídají. (téma 5)

```xml r6.xml
<knihovna>
  <kniha isbn="111"/>
  <kniha isbn="222"/>
  <vypujcka kniha="222"/>
</knihovna>
```

<details><summary>Řešení</summary>

```xml r6.xsd
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="knihovna">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="kniha" maxOccurs="unbounded">
          <xs:complexType><xs:attribute name="isbn" type="xs:string"/></xs:complexType>
        </xs:element>
        <xs:element name="vypujcka" minOccurs="0" maxOccurs="unbounded">
          <xs:complexType><xs:attribute name="kniha" type="xs:string"/></xs:complexType>
        </xs:element>
      </xs:sequence>
    </xs:complexType>

    <!-- tohle je odpověď -->
    <xs:key name="isbnKlic">
      <xs:selector xpath="kniha"/>
      <xs:field xpath="@isbn"/>
    </xs:key>
    <xs:keyref name="knihaExistuje" refer="isbnKlic">
      <xs:selector xpath="vypujcka"/>
      <xs:field xpath="@kniha"/>
    </xs:keyref>
  </xs:element>
</xs:schema>
```

</details>

## 7. Pravidla ve Schematronu

Napiš pravidla: rezervace musí mít `od` dřív než `do` a nesmí mít víc než 6 osob. (téma 3)

```xml r7.xml
<rezervace osob="8"><od>2027-01-10</od><do>2027-01-08</do></rezervace>
```

<details><summary>Řešení</summary>

```xml r7.sch
<schema xmlns="http://purl.oclc.org/dsdl/schematron" queryBinding="xslt2">
  <ns prefix="xs" uri="http://www.w3.org/2001/XMLSchema"/>
  <pattern>
    <rule context="rezervace">
      <assert test="xs:date(od) &lt; xs:date(do)">Začátek musí být před koncem.</assert>
      <report test="@osob &gt; 6">Víc než 6 osob nejde rezervovat.</report>
    </rule>
  </pattern>
</schema>
```

Ukázkový dokument poruší obojí: `assert` se ohlásí, protože podmínka neplatí, `report`, protože platí.

</details>

## 8. Přečti XPath

Co vrátí výrazy nad půjčovnou? (téma 7)

1. `/pujcovna/hra[2]/nazev`
2. `//hra[cena/@mena='EUR']/@id`
3. `count(//hra[zanr='párty'])`
4. `//hra[cena > 1000 or zanr='párty']/nazev`
5. `/hra`
6. `//zanr[1]`
7. `(//zanr)[1]`
8. `//hra[@id='h3']/preceding-sibling::hra[1]/@id`

<details><summary>Řešení</summary>

1. Hádej slovo
2. h4
3. 2
4. Hádej slovo, Karavana, Věže
5. **nic** – pod uzlem dokumentu je jen `pujcovna`
6. **čtyři** elementy `zanr`, první v každé hře
7. jeden element `zanr` s textem strategie
8. h2 – zpětná osa čísluje od aktuálního uzlu

</details>

## 9. Napiš XPath

Napiš výraz pro půjčovnu. (téma 7)

1. Názvy strategií levnějších než 1000.
2. Průměrná cena her v korunách.
3. Poslední hra v dokumentu.
4. Hry, které mají v názvu mezeru.
5. Id všech her kromě první.

<details><summary>Řešení</summary>

1. `//hra[zanr='strategie' and cena < 1000]/nazev` => Ostrovy
2. `avg(//cena[@mena='CZK'])` => 843,33…
3. `/pujcovna/hra[last()]` => h4
4. `//hra[contains(nazev, ' ')]` => h2
5. `/pujcovna/hra[position() > 1]/@id` => h2, h3, h4

</details>

## 10. Co vypíše styl

Vstup je `<osoba><jmeno>Eva</jmeno><vek>30</vek></osoba>`. Co vypíše styl, když obsahuje jen uvedené šablony? (téma 8)

- **A:** žádná šablona
- **B:** `<xsl:template match="vek"/>`
- **C:** `<xsl:template match="osoba"><p><xsl:value-of select="jmeno"/></p></xsl:template>`
- **D:** `<xsl:template match="jmeno"><b><xsl:apply-templates/></b></xsl:template>`

<details><summary>Řešení</summary>

- **A:** `Eva30` – zabudované šablony projdou strom a vypíšou texty.
- **B:** `Eva` – prázdná šablona věk zahodí.
- **C:** `<p>Eva</p>` – na děti už se nepokračuje, `value-of` vypsal jen jméno.
- **D:** `<b>Eva</b>30` – věk vypsala zabudovaná šablona.

</details>

## 11. Napiš styl: tabulka

Převeď půjčovnu na HTML tabulku s názvem a cenou i s měnou, od nejdražší. Id hry dej do atributu `id` řádku. (téma 9)

<details><summary>Řešení</summary>

```xml r11.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:output method="html" encoding="UTF-8"/>

  <xsl:template match="/">
    <html>
      <head><title>Ceník</title></head>
      <body>
        <table>
          <xsl:apply-templates select="pujcovna/hra">
            <xsl:sort select="cena" data-type="number" order="descending"/>
          </xsl:apply-templates>
        </table>
      </body>
    </html>
  </xsl:template>

  <xsl:template match="hra">
    <tr id="{@id}">
      <td><xsl:value-of select="nazev"/></td>
      <td><xsl:value-of select="cena, cena/@mena"/></td>
    </tr>
  </xsl:template>
</xsl:stylesheet>
```

Bez `data-type="number"` by byla první hra za 90 a poslední za 1290, protože by se porovnával text.

</details>

## 12. Napiš styl: seskupení

Vypiš každý žánr jako nadpis `h2` a pod ním seznam her. Žánry i hry seřaď podle abecedy. (téma 9)

<details><summary>Řešení</summary>

```xml r12.xsl
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="2.0">
  <xsl:template match="/pujcovna">
    <div>
      <xsl:for-each-group select="hra" group-by="zanr">
        <xsl:sort select="current-grouping-key()" lang="cs"/>
        <h2><xsl:value-of select="current-grouping-key()"/></h2>
        <ul>
          <xsl:for-each select="current-group()">
            <xsl:sort select="nazev" lang="cs"/>
            <li><xsl:value-of select="nazev"/></li>
          </xsl:for-each>
        </ul>
      </xsl:for-each-group>
    </div>
  </xsl:template>
</xsl:stylesheet>
```

</details>

## 13. Napiš XSL-FO

Napiš nejmenší dokument FO, který na stránku A5 vypíše tučný nadpis „Faktura“ a pod něj odstavec „Děkujeme.“ (téma 10)

<details><summary>Řešení</summary>

```xml r13.fo
<fo:root xmlns:fo="http://www.w3.org/1999/XSL/Format">
  <fo:layout-master-set>
    <fo:simple-page-master master-name="A5" page-width="14.8cm" page-height="21cm" margin="1.5cm">
      <fo:region-body/>
    </fo:simple-page-master>
  </fo:layout-master-set>
  <fo:page-sequence master-reference="A5">
    <fo:flow flow-name="xsl-region-body">
      <fo:block font-weight="bold">Faktura</fo:block>
      <fo:block>Děkujeme.</fo:block>
    </fo:flow>
  </fo:page-sequence>
</fo:root>
```

Pořadí je vždy stejné: šablona stránky => posloupnost stránek => `flow` => `block`.

</details>

## 14. Tiskové CSS

Stránky A4 s okrajem 2 cm, dole uprostřed číslo strany a každý `h1` na nové stránce. (téma 11)

<details><summary>Řešení</summary>

```css
@page {
  size: A4;
  margin: 2cm;
  @bottom-center { content: counter(page); }
}
h1 { page-break-before: always; }
```

</details>

## 15. Napiš XQuery

Pro každý žánr vypiš `<zanr nazev="…" prumer="…"/>` s průměrnou cenou, od nejdražšího žánru. (téma 12)

<details><summary>Řešení</summary>

```xquery r15.xq
for $h in doc("pujcovna.xml")//hra
group by $z := $h/zanr
let $p := avg($h/cena)
order by $p descending
return <zanr nazev="{$z}" prumer="{$p}"/>
```

Výsledek: strategie 1090, párty 220. (Měny se tu pro jednoduchost míchají.)

</details>

## 16. Vyber technologii

Co použiješ a proč? (téma 13)

1. Kniha je rozdělená do deseti souborů a chceš z ní jeden dokument.
2. Příjemce si musí ověřit, že objednávku nikdo nezměnil.
3. V objednávce má být nečitelné jen číslo karty.
4. Poznámka má ukazovat na třetí odstavec cizího dokumentu.
5. Dva dokumenty se liší jen pořadím atributů a chceš poznat, že jsou stejné.

<details><summary>Řešení</summary>

1. **XInclude** – vloží obsah souborů.
2. **XML Signature** – podpis dokazuje původ a neporušenost.
3. **XML Encryption** – zašifruje jen vybraný element nebo jeho obsah.
4. **XLink + XPointer** – odkaz na část dokumentu.
5. **Kanonické XML** – porovnají se kanonické podoby.

</details>
