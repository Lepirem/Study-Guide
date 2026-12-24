// Nastavení dovednosti „Linux a zabezpečení serveru“ (sekce Dovednosti na hubu); stránky generuje tools/predmet.js
'use strict';
module.exports = {
  CODE: 'Linux', DIR: 'linux', NAME: 'Linux a zabezpečení serveru', kod: true, dovednost: true,
  tahak: 'Tahák: příkazy',
  pruvodceDesc: ': co dělají běžné příkazy na serveru a proč.',
  desc: 'lekce o správě a zabezpečení linuxového serveru, cvičení s výpisy, kvíz a tahák.',
  kvizLead: 'jedna správná odpověď, víc správných odpovědí a zápis příkazu.',
  kvizTypy: [['volba', 'jedna odpověď'], ['vice', 'víc odpovědí'], ['zapis', 'zápis příkazu']],
  uvod: `<p class="lead">Lekce pro ty, kdo na serveru zatím hlavně opisují příkazy z návodu. Každá lekce vysvětlí, co příkaz dělá, proč na tom záleží a jak ověřit, že to zabralo.</p>
<p class="note"><strong>Pro koho:</strong> hodí se ke 4SA313 a ke každému předmětu, kde spravuješ vlastní server. Příklady jsou pro Debian a Ubuntu (správce balíčků <code>apt</code>).</p>`,
  karty: `  <a class="card" href="pruvodce.html"><strong>{{ikona:book-open}} Průvodce</strong>Všechny lekce na jedné stránce.<span class="meta">Vhodné pro tisk / uložení do PDF</span></a>
  <a class="card" href="priklady.html"><strong>{{ikona:terminal}} Cvičení s výpisy</strong>Co ti server vypsal a co s tím udělat. Řešení k rozbalení.</a>
  <a class="card" href="kviz.html"><strong>{{ikona:list-checks}} Kvíz</strong>Porozumění příkazům a výpisům. Pamatuje si, co zopakovat.</a>
  <a class="card" href="temata/A-tahak.html"><strong>{{ikona:pin}} Tahák</strong>Příkazy z lekcí na jednom místě.</a>`,
  literatura: `<ul>
<li><a href="https://help.ubuntu.com/community/AutomaticSecurityUpdates" rel="noopener">Ubuntu: Automatic Security Updates</a></li>
<li><a href="https://wiki.debian.org/UnattendedUpgrades" rel="noopener">Debian Wiki: UnattendedUpgrades</a></li>
<li>Manuálové stránky přímo na serveru: <code>man apt</code>, <code>man sudo</code>, <code>man systemctl</code></li>
</ul>`,
};
