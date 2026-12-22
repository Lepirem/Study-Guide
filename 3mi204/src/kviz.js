// Otázky kvízu 3MI204. Typy:
//  volba: { t: téma, q, o: [správná, špatné…], e: vysvětlení, g: ['graf', panel]? }   – správná je VŽDY první, pořadí se míchá až v prohlížeči
//  výpočet: { t, q, num: výsledek, tol: tolerance, unit, e }
//  nákres: { t, q, draw: 'graf', e }                                                – nakresli na papír, porovnej, ohodnoť se
// Nové otázky přidávej na konec tématu: pořadí v tématu určuje id, pod kterým je uložený postup.
'use strict';
module.exports = [
  // 1
  { t: 1, q: 'Která veličina je stavová?', o: ['státní dluh', 'schodek státního rozpočtu', 'HDP', 'export'], e: 'Stav se měří k určitému dni. Schodek, HDP i export se měří za období, jsou to toky.' },
  { t: 1, q: 'Všechny domácnosti začnou najednou víc spořit. Co se v krátkém období stane s produktem?', o: ['klesne, protože klesne spotřeba', 'vzroste, protože je víc úspor', 'nezmění se', 'vzroste o multiplikátor'], e: 'Paradox spořivosti: co je rozumné pro jednoho, sníží poptávku, když to udělají všichni.' },
  { t: 1, q: 'Centrální banka zvýšila sazbu ze 4 % na 5 %. O kolik vzrostla?', o: ['o 1 procentní bod', 'o 1 procento', 'o 5 procent', 'o 0,25 procentního bodu'], e: 'Rozdíl dvou procent se udává v procentních bodech. V procentech je to růst o 25 %.' },
  // 2
  { t: 2, q: 'Co se započítá do letošního HDP Česka?', o: ['mzda Slováka pracujícího v Brně', 'starobní důchod', 'prodej deset let starého auta mezi sousedy', 'nákup akcií ČEZ'], e: 'Produkt vznikl na území Česka, na občanství nezáleží. Důchod je transfer, ojetina se započítala už v roce výroby, akcie jsou převod majetku.' },
  { t: 2, q: 'Nominální HDP vzrostl o 5 %, ceny o 7 %. Co platí?', o: ['reálný HDP klesl', 'reálný HDP vzrostl o 12 %', 'reálný HDP vzrostl o 2 %', 'deflátor klesl'], e: 'Růst reálného ≈ 5 − 7 = −2 %. Vyrobilo se méně, jen za vyšší ceny.' },
  { t: 2, q: 'Nominální HDP je 4 200, deflátor 105. Kolik je reálný HDP?', num: 4000, tol: 1, e: 'Reálný = 4 200 / 105 × 100 = 4 000.' },
  { t: 2, q: 'V zemi sídlí hodně zahraničních firem, které posílají zisky domů. Jaký je vztah HDP a HND?', o: ['HND je nižší než HDP', 'HND je vyšší než HDP', 'jsou vždy stejné', 'nelze říct nic, záleží na inflaci'], e: 'Zisky vznikly na našem území (jsou v HDP), ale patří cizincům (nejsou v HND).' },
  { t: 2, q: 'Mzdy 2 000, renty 200, úroky 100, zisky 400, odpisy 150, nepřímé daně minus dotace 50, transfery 300. Kolik je HDP?', num: 2900, tol: 0.5, e: '2 000 + 200 + 100 + 400 + 150 + 50 = 2 900. Transfery do HDP nepatří.' },
  // 3
  { t: 3, q: 'Domácnosti ztratí důvěru v budoucnost. Co udělá spotřební funkce?', o: ['posune se rovnoběžně dolů', 'posune se rovnoběžně nahoru', 'otočí se směrem dolů', 'nic, jen se po ní posuneme'], e: 'Očekávání mění autonomní spotřebu Ca, sklon zůstává stejný.' },
  { t: 3, q: 'Mezní sklon k úsporám je 0,2, žádná vláda ani zahraničí. Kolik je multiplikátor?', num: 5, tol: 0.01, e: 'c = 0,8 => 1 / (1 − 0,8) = 5. Ve dvou sektorech je to vlastně 1 / s.' },
  { t: 3, q: 'Produkt je nižší než plánované výdaje (Y < AE). Co se stane?', o: ['zásoby klesají a firmy zvýší výrobu', 'zásoby rostou a firmy sníží výrobu', 'ceny klesnou', 'nic, je to rovnováha'], e: 'Lidé kupují víc, než se vyrobí. Firmy prodávají ze skladu a pak přidají výrobu.' },
  { t: 3, q: 'c = 0,8; t = 0,25; m = 0,1. Vláda zvýší transfery o 50. O kolik se změní rovnovážný produkt?', num: 80, tol: 0.5, e: 'α = 1 / (1 − 0,8 · 0,75 + 0,1) = 2. ΔA = 0,8 · 50 = 40 => ΔY = 80.' },
  { t: 3, q: 'Co zvýší výdajový multiplikátor?', o: ['růst mezního sklonu ke spotřebě', 'růst sazby důchodové daně', 'růst mezního sklonu k importu', 'růst autonomních daní'], e: 'Čím víc z každé koruny lidé utratí doma, tím delší řetěz. Daně a import z něj ubírají, autonomní daně multiplikátor nemění.' },
  { t: 3, q: 'Nakresli model 45° a ukaž, co udělá růst vládních nákupů. Popiš osy a obě rovnováhy.', draw: 'model45', e: 'AE se posune nahoru o ΔG, produkt vzroste o víc: ΔY = α · ΔG.' },
  // 4
  { t: 4, q: 'Která událost odpovídá grafu?', g: ['trh-penez', 0], o: ['růst reálného HDP', 'nákup cenných papírů centrální bankou', 'snížení povinných minimálních rezerv', 'pokles cenové hladiny'], e: 'Posunula se poptávka MD doprava: vyšší důchod znamená víc nákupů, a tedy víc potřebných peněz.' },
  { t: 4, q: 'Centrální banka koupí dluhopisy za 6 mld., PMR je 3 %. O kolik mld. vzroste peněžní zásoba?', num: 200, tol: 0.5, unit: 'mld.', e: '6 / 0,03 = 200 mld. (bez hotovosti a bez rezerv navíc). Rezervy vzrostou jen o 6 mld.' },
  { t: 4, q: 'Tržní cena dluhopisů roste. Co se děje s jejich výnosem?', o: ['klesá', 'roste', 'nemění se, kupón je pevný', 'záleží na inflaci'], e: 'Za stejnou pevnou výplatu zaplatíš víc => procentní výnos je nižší.' },
  { t: 4, q: 'Co patří do M2, ale ne do M1?', o: ['termínované vklady', 'bankovky v oběhu', 'zůstatky na běžných účtech', 'státní dluhopisy'], e: 'M1 = oběživo + běžné účty. M2 přidává termínované vklady a vklady s výpovědní lhůtou.' },
  { t: 4, q: 'Peněžní zásoba roste o 7 %, reálný HDP o 2 %, rychlost peněz se nemění. Kolik % je inflace podle kvantitativní rovnice?', num: 5, tol: 0.2, unit: '%', e: '%M + %V = %P + %Y => 7 + 0 = %P + 2 => 5 %.' },
  // 5
  { t: 5, q: 'Která událost odpovídá grafu?', g: ['sok-ad-minus', 0], o: ['pokles exportu', 'růst ceny ropy', 'snížení daní', 'příchod zahraničních pracovníků'], e: 'Doleva šla AD. Export je její složkou. Ropa by posunula SAS.' },
  { t: 5, q: 'Která událost odpovídá grafu?', g: ['sok-sas-minus', 0], o: ['prudké zdražení energií', 'růst vládních nákupů', 'boom na burze', 'zlevnění dovážených surovin'], e: 'SAS doleva = dražší vstupy. Produkt klesl a ceny vzrostly, tedy stagflace.' },
  { t: 5, q: 'Ekonomika je na potenciálu a vzroste export. Jak se liší dlouhodobá rovnováha od výchozí?', o: ['produkt stejný, cenová hladina vyšší', 'produkt i cenová hladina vyšší', 'produkt vyšší, cenová hladina stejná', 'obojí stejné jako předtím'], e: 'Po čase vzrostou mzdy, SAS jde doleva a produkt se vrátí na Y*. Zůstanou vyšší ceny.' },
  { t: 5, q: 'Koruna se znehodnotí. Co se stane?', o: ['AD doprava a SAS doleva', 'AD doleva a SAS doprava', 'AD i SAS doprava', 'AD i SAS doleva'], e: 'Export zlevní pro cizinu (NX roste), ale dovážené vstupy zdraží.' },
  { t: 5, q: 'Klesne cenová hladina a nic dalšího se nezmění. Co udělá AD?', o: ['nic, posuneme se po ní dolů', 'posune se doprava', 'posune se doleva', 'bude strmější'], e: 'Cenová hladina je na ose, takže její změna znamená pohyb po křivce.' },
  { t: 5, q: 'Nakresli krátkodobé (KO) a dlouhodobé (DO) dopady růstu vládních nákupů v AD-AS.', draw: 'sok-ad-plus', e: 'AD doprava => KO nad potenciálem. Pak SAS doleva => DO na Y* s vyšší P.' },
  { t: 5, q: 'Nakresli krátkodobé (KO) a dlouhodobé (DO) dopady poklesu exportu v AD-AS.', draw: 'sok-ad-minus', e: 'AD doleva => KO pod potenciálem. Pak SAS doprava => DO na Y* s nižší P.' },
  { t: 5, q: 'Nakresli vliv znehodnocení koruny na SAS a na AD (dva grafy).', draw: 'mena-adas', e: 'SAS doleva (dražší dovezené vstupy), AD doprava (vyšší čistý export).' },
  // 6
  { t: 6, q: 'Co posune LAS doprava?', o: ['nové technologie', 'růst peněžní zásoby', 'růst nominálních mezd', 'vyšší transfery'], e: 'LAS závisí jen na zdrojích a technologiích. Mzdy hýbou SAS, peníze a transfery AD.' },
  { t: 6, q: 'Kapitál +5 %, práce +2 %, technologie +1 %, podíl práce 60 %. Kolik % roste potenciální produkt?', num: 4.2, tol: 0.05, unit: '%', e: '1 + 0,4 · 5 + 0,6 · 2 = 4,2 %.' },
  { t: 6, q: 'Růst HDP zpomalil ze 4 % na 1 %. Je to recese?', o: ['ne, produkt stále roste', 'ano, růst klesl', 'ano, pokud to trvá dvě čtvrtletí', 'ne, recese se pozná podle inflace'], e: 'V recesi klesá samotný produkt. Tady jen roste pomaleji.' },
  { t: 6, q: 'Produkt klesá a ceny zároveň rostou. O jaký šok jde?', o: ['záporný nabídkový', 'záporný poptávkový', 'kladný poptávkový', 'kladný nabídkový'], e: 'U nabídkových šoků jdou produkt a ceny opačným směrem, u poptávkových stejným.' },
  // 7
  { t: 7, q: 'Kdo je nezaměstnaný ve smyslu statistiky?', o: ['absolventka, která posílá životopisy a může hned nastoupit', 'student denního studia, který práci nehledá', 'člověk, který hledání před rokem vzdal', 'rodič na rodičovské dovolené'], e: 'Musí být bez práce, aktivně hledat a moci nastoupit. Ostatní jsou ekonomicky neaktivní.' },
  { t: 7, q: 'Zaměstnaných je 4,75 mil., pracovní síla 5 mil., obyvatel 10 mil. Kolik % je míra nezaměstnanosti?', num: 5, tol: 0.05, unit: '%', e: '0,25 / 5 = 5 %. Celé obyvatelstvo se do vzorce nedosazuje.' },
  { t: 7, q: 'Zavřou se doly a horníci nemají kvalifikaci na volná místa v IT. Jaká je to nezaměstnanost?', o: ['strukturální', 'frikční', 'cyklická', 'sezonní'], e: 'Místa existují, ale dovednosti nesedí. Pomáhá rekvalifikace, ne vyšší poptávka.' },
  { t: 7, q: 'Potenciální produkt je 4 000, u* = 5 %, u = 8 %. Odhadni produkt (1 bod = 2 %).', num: 3760, tol: 1, e: 'Mezera 3 body => −6 % => 4 000 · 0,94 = 3 760.' },
  { t: 7, q: 'Nakresli trh práce s minimální mzdou nad rovnováhou a vyznač nezaměstnanost.', draw: 'trh-prace', e: 'Nezaměstnanost je vodorovná vzdálenost mezi poptávkou a nabídkou práce při mzdě w1.' },
  // 8
  { t: 8, q: 'CPI byl 110 a letos je 114,4. Kolik % je meziroční inflace?', num: 4, tol: 0.05, unit: '%', e: '(114,4 − 110) / 110 = 4 %, ne 4,4 ani 14,4 %.' },
  { t: 8, q: 'Inflace klesla z 8 % na 3 %. Jak se to jmenuje?', o: ['dezinflace', 'deflace', 'stagflace', 'reflace'], e: 'Ceny dál rostou, jen pomaleji. Deflace by znamenala zápornou inflaci.' },
  { t: 8, q: 'Kdo vydělá na nečekaně vysoké inflaci?', o: ['člověk s hypotékou s pevnou sazbou', 'střadatel s penězi na účtu', 'banka, která půjčila za pevný úrok', 'důchodce s nevalorizovaným důchodem'], e: 'Dlužník splácí penězi, které mají menší hodnotu.' },
  { t: 8, q: 'Ve kterém bodě SPC vždy protíná LPC?', o: ['přirozená nezaměstnanost a očekávaná inflace', 'skutečná nezaměstnanost a skutečná inflace', 'přirozená nezaměstnanost a nulová inflace', 'nulová nezaměstnanost a očekávaná inflace'], e: 'Když je inflace přesně taková, jakou lidé čekali, nezaměstnanost je na přirozené míře.' },
  { t: 8, q: 'Nakresli SPC a LPC pro u* = 5 %, u = 3 %, očekávanou inflaci 3 % a skutečnou 6 %.', draw: 'phillips', e: 'Levý graf: LPC svisle v 5, SPC body [5; 3] a [3; 6].' },
  { t: 8, q: 'Nakresli v AD-AS poptávkovou a nabídkovou inflaci.', draw: 'inflace-typy', e: 'Poptávková: AD doprava, Y roste. Nabídková: SAS doleva, Y klesá.' },
  // 9
  { t: 9, q: 'Kurz se změnil z 25 na 24 CZK/EUR. Co se stalo?', o: ['koruna posílila', 'koruna oslabila', 'euro posílilo', 'český export zlevnil'], e: 'Za euro stačí méně korun. Pro cizince je naopak české zboží dražší.' },
  { t: 9, q: 'Domácí inflace 7 %, zahraniční 4 %. O kolik % se změní kurz CZK/EUR podle relativní PPP?', num: 3, tol: 0.1, unit: '%', e: '7 − 4 = +3 % => kurz vzroste, koruna se znehodnotí.' },
  { t: 9, q: 'ČNB zvýší sazby, v eurozóně se nemění. Co čekáš od koruny?', o: ['posílí, protože přiteče kapitál', 'oslabí, protože je dražší úvěr', 'nezmění se', 'oslabí kvůli vyšší inflaci'], e: 'Vyšší výnos láká zahraniční investory, ti poptávají koruny.' },
  { t: 9, q: 'Která událost odpovídá grafu?', g: ['menovy-trh', 0], o: ['růst českého exportu', 'růst českého importu', 'odliv kapitálu z Česka', 'víc dovolených v Itálii'], e: 'Vzrostla nabídka eur: exportéři mají víc eur a mění je za koruny. Kurz klesl, koruna posílila.' },
  // 10
  { t: 10, q: 'Kam patří dividenda, kterou česká pobočka vyplatí německé matce?', o: ['běžný účet, prvotní důchody', 'finanční účet, přímé investice', 'kapitálový účet', 'běžný účet, služby'], e: 'Je to důchod z kapitálu. Do finančního účtu by patřil sám nákup podílu ve firmě.' },
  { t: 10, q: 'Země má schodek běžného účtu. Co z toho plyne?', o: ['financuje ho půjčkami nebo prodejem majetku zahraničí', 'má schodek státního rozpočtu', 'její platební bilance není vyrovnaná', 'je v recesi'], e: 'Celá bilance je účetně vždy vyrovnaná. Schodek na běžném účtu vyrovná finanční účet.' },
  { t: 10, q: 'Jaký je rozdíl mezi státním a zahraničním dluhem?', o: ['státní dluží stát komukoli, zahraniční dluží kdokoli z Česka cizině', 'je to totéž', 'zahraniční je část státního', 'státní je v korunách, zahraniční v eurech'], e: 'Do zahraničního dluhu patří i závazky firem a bank. Státní dluhopisy zase drží i domácí investoři.' },
  // 11
  { t: 11, q: 'Co udělá centrální banka, když chce snížit inflaci?', o: ['zvýší repo sazbu', 'nakoupí dluhopisy', 'sníží povinné minimální rezervy', 'zvýší DPH'], e: 'Restrikce: dražší peníze => méně C a I => AD doleva. DPH je v rukou vlády.' },
  { t: 11, q: 'Jaký je inflační cíl ČNB?', o: ['2 % ± 1 procentní bod', '0 %', '3 % ± 2 procentní body', 'co nejnižší inflace'], e: 'Mírně kladná inflace nechává odstup od deflace.' },
  { t: 11, q: 'Proč sazby špatně řeší nabídkovou inflaci?', o: ['sníží poptávku, ale vstupy nezlevní, takže produkt klesne ještě víc', 'na ceny nemají žádný vliv', 'centrální banka je při ní nesmí měnit', 'zvýší LAS'], e: 'Šok už produkt snížil a posun AD doleva ho sníží znovu.' },
  { t: 11, q: 'Nakresli měnovou expanzi v recesi: trh peněz a AD-AS.', draw: 'menova-politika', e: 'MS doprava => i klesá => C a I rostou => AD doprava k potenciálu.' },
  // 12
  { t: 12, q: 'Y = 3 000, Y* = 3 200, t = 0,2. Kolik je cyklické saldo?', num: -40, tol: 0.1, e: '0,2 · (3 000 − 3 200) = −40. Pod potenciálem je vždy záporné.' },
  { t: 12, q: 'Která změna posune křivku salda BS rovnoběžně nahoru?', o: ['pokles vládních nákupů', 'růst HDP', 'růst sazby důchodové daně', 'růst transferů'], e: 'Růst HDP je pohyb po křivce, sazba t ji otočí, transfery ji posunou dolů.' },
  { t: 12, q: 'Co je vestavěný stabilizátor?', o: ['podpora v nezaměstnanosti', 'jednorázový kompenzační bonus schválený parlamentem', 'snížení repo sazby', 'stavba dálnice proti krizi'], e: 'Funguje automaticky, bez nového rozhodnutí: v recesi ji dostane víc lidí.' },
  { t: 12, q: 'Vláda zvýší výdaje, tím vzrostou úrokové sazby a firmy omezí investice. Jak se to jmenuje?', o: ['vytěsňovací efekt', 'paradox spořivosti', 'past na likviditu', 'dvojí deficit'], e: 'Část účinku fiskální expanze se ztratí v nižších soukromých investicích.' },
  { t: 12, q: 'Nakresli křivku salda rozpočtu a ukaž pokles G a pak růst sazby daně t.', draw: 'saldo', e: 'Pokles G: rovnoběžně nahoru. Růst t: otočení kolem průsečíku se svislou osou.' },
  // 13
  { t: 13, q: 'Kdo by v recesi doporučil zvýšit vládní výdaje?', o: ['Keynes', 'Say', 'Friedman', 'Hayek'], e: 'Keynes: poptávka je příliš nízká a sama se dost rychle nevrátí.' },
  { t: 13, q: '„Inflace je vždy a všude peněžní jev.“ Který směr to říká?', o: ['monetarismus', 'keynesiánství', 'merkantilismus', 'marxismus'], e: 'Milton Friedman, opřeno o rovnici M · V = P · Y se stabilní rychlostí peněz.' },
  { t: 13, q: 'Jaký tvar má agregátní nabídka v extrémním keynesovském pojetí?', o: ['vodorovný', 'svislý', 'klesající', 'rostoucí jen na potenciálu'], e: 'Ceny jsou pevné, poptávka mění jen produkt. Svislá je u klasiků.' },
  { t: 13, q: 'Co zpochybnilo původní Phillipsovu křivku?', o: ['stagflace 70. let', 'velká hospodářská krize', 'zavedení eura', 'pandemie'], e: 'Vysoká inflace i nezaměstnanost najednou: do vysvětlení musela přibýt očekávání.' },
  // doplněno podle přednášek 5EN107 (počítají se na konec svého tématu)
  { t: 1, q: 'Do kterého sektoru patří stavebnictví?', o: ['sekundárního', 'primárního', 'terciárního', 'kvartérního'], e: 'Primární = zemědělství a těžba, sekundární = průmysl a stavebnictví, terciární = služby.' },
  { t: 2, q: 'Co z toho statistici do HDP započítají, i když jen odhadem?', o: ['výrobu a prodej drog', 'vaření pro vlastní rodinu', 'prodej staršího bytu', 'vyplacené důchody'], e: 'HDP zahrnuje odhad nezjištěné ekonomiky, i nelegální. Práce pro vlastní domácnost, starý majetek a transfery do něj nepatří.' },
  { t: 2, q: 'C = 1 500, čisté investice 600, odpisy 250, G = 700, NX = −50. Kolik je HDP?', num: 3000, tol: 0.5, e: 'Do HDP patří hrubé investice: 600 + 250 = 850. 1 500 + 850 + 700 − 50 = 3 000.' },
  { t: 2, q: 'Co přičítá ukazatel NEW (čistý ekonomický blahobyt) k HDP?', o: ['práci pro sebe a kladné externality', 'transfery a dotace', 'odpisy a nepřímé daně', 'důchody ze zahraničí'], e: 'Záporné externality (třeba znečištění) naopak odečítá.' },
  { t: 3, q: 'Firmám se neplánovaně hromadí zásoby. Co platí?', o: ['Y > AE a úspory jsou vyšší než plánované investice', 'Y < AE a úspory jsou nižší než plánované investice', 'Y = AE', 'multiplikátor je nulový'], e: 'Vyrobilo se víc, než se prodalo. Neplánované investice jsou kladné a firmy výrobu omezí.' },
  { t: 3, q: 'Co je kapacitotvorný efekt investic?', o: ['po dokončení vzroste výrobní kapacita, tedy nabídka', 'už během stavby rostou důchody a poptávka', 'klesne úroková míra', 'vzroste mezní sklon ke spotřebě'], e: 'Růst důchodů během stavby je efekt důchodotvorný.' },
  { t: 4, q: 'Kam v rozvaze komerční banky patří vklady klientů?', o: ['do pasiv, banka je klientům dluží', 'do aktiv, banka je má k dispozici', 'do rezerv', 'v rozvaze nejsou'], e: 'Aktiva jsou rezervy, úvěry a cenné papíry. Vklad je dluh banky vůči klientovi.' },
  { t: 4, q: 'Co tvrdí endogenní teorie peněz?', o: ['peníze vznikají uvnitř ekonomiky, když banky poskytují úvěry', 'množství peněz určuje jen zásoba zlata', 'peníze tiskne vláda podle potřeby', 'peníze nemají na ekonomiku žádný vliv'], e: 'Exogenní pohled naopak říká, že peníze přicházejí zvenku: dřív zlato, dnes centrální banka.' },
  { t: 5, q: 'Jak se jmenuje efekt: nižší P => vyšší M/P => nižší úroková míra => vyšší I a C?', o: ['Keynesův', 'Pigouův', 'zahraniční', 'vytěsňovací'], e: 'Pigouův je efekt bohatství (za stejné peníze koupíš víc), zahraniční jde přes čistý export.' },
  { t: 5, q: 'Co je peněžní iluze?', o: ['lidé považují růst nominální mzdy za růst reálné', 'lidé čekají vyšší inflaci, než přijde', 'lidé drží hotovost kvůli nízkým sazbám', 'firmy nevidí růst cen'], e: 'Kvůli ní krátkodobě pracují víc. Když zjistí, že ceny také vzrostly, produkt se vrátí na Y*.' },
  { t: 5, q: 'Nakresli tři pojetí krátkodobé nabídky: klasické, keynesovské a monetaristické.', draw: 'as-pojeti', e: 'Klasikové svisle na Y*, Keynes nejdřív plochá a u Y* strmá, monetaristé rostoucí SAS, která se po čase posune zpět.' },
  { t: 6, q: 'Firma najme víc stejně kvalifikovaných lidí na stejné stroje. Jaký je to zdroj růstu?', o: ['extenzivní', 'intenzivní', 'technologický', 'nominální'], e: 'Přibylo množství zdroje, ne jeho kvalita. Intenzivní růst stojí na kvalifikaci a technologiích.' },
  { t: 6, q: 'Nakresli recesní a inflační mezeru v AD-AS.', draw: 'mezery', e: 'Recesní: průsečík AD a SAS vlevo od LAS. Inflační: vpravo.' },
  { t: 7, q: 'Co patří do aktivní politiky zaměstnanosti?', o: ['rekvalifikace', 'podpora v nezaměstnanosti', 'dávky v hmotné nouzi', 'starobní důchod'], e: 'Aktivní politika pomáhá práci najít, pasivní jen zmírňuje dopady.' },
  { t: 7, q: 'Od kdy se nezaměstnanost označuje jako dlouhodobá?', o: ['když trvá déle než 1 rok', 'když trvá déle než 1 měsíc', 'když trvá déle než 3 měsíce', 'když trvá déle než 5 let'], e: 'S délkou roste ztráta návyků a kontaktu s oborem, návrat je těžší.' },
  { t: 8, q: 'Mzdy rostou o 7 %, produktivita práce o 3 %. Kolik % je cenová inflace podle upravené Phillipsovy křivky?', num: 4, tol: 0.05, unit: '%', e: 'Cenová inflace = růst mezd − růst produktivity = 7 − 3 = 4 %.' },
  { t: 8, q: 'Co je taxflace?', o: ['inflace zvedne nominální mzdu a ta spadne do vyššího daňového pásma', 'zdražení kvůli vyšší DPH', 'inflace vyvolaná snížením daní', 'pokles daňových výnosů při recesi'], e: 'Reálně člověk nevydělává víc, ale platí vyšší sazbu.' },
  { t: 8, q: 'Jaká je hlavní nevýhoda zmrazení cen a mezd?', o: ['problém jen odloží a ceny přestanou ukazovat vzácnost', 'okamžitě zvýší peněžní zásobu', 'zvýší očekávanou inflaci na nekonečno', 'zvýší přirozenou míru nezaměstnanosti na dvojnásobek'], e: 'Proto se bere nanejvýš jako doplněk měnové a fiskální restrikce.' },
  { t: 11, q: 'Kdo jmenuje členy bankovní rady ČNB?', o: ['prezident', 'vláda', 'Poslanecká sněmovna', 'ministr financí'], e: 'Na 6 let, nejvýš dvakrát. Delší období než volební chrání nezávislost.' },
  { t: 11, q: 'Banka se dostane do nouze a nikdo jiný jí nepůjčí. V jaké roli jí pomůže centrální banka?', o: ['věřitel poslední instance', 'banka státu', 'správce devizových rezerv', 'emisní banka'], e: 'Půjčka má zabránit panice, která by zasáhla i zdravé banky.' },
  { t: 12, q: 'Centrální banka nakoupí dluhopisy přímo od státu. Jak se to jmenuje a čím hrozí?', o: ['monetizace dluhu, hrozí vysoká inflace', 'dluhová brzda, hrozí recese', 'vytěsňovací efekt, hrozí deflace', 'fiskální restrikce, hrozí nezaměstnanost'], e: 'Je to jako tisk nových peněz. V Česku je přímý nákup od státu zakázaný.' },
  { t: 12, q: 'Všichni platí stejnou částku bez ohledu na příjem. Jaká je to daň?', o: ['daň z hlavy', 'rovná daň', 'progresivní daň', 'nepřímá daň'], e: 'Rovná daň je stejné procento, tedy u vyššího příjmu vyšší částka.' },
  { t: 12, q: 'Nakresli Lafferovu křivku a vyznač zakázanou zónu.', draw: 'laffer', e: 'Výnos roste do sazby t1, pak klesá. Zakázaná zóna je vpravo od t1.' },
];
