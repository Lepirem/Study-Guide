# Linux a zabezpečení serveru – lekce

Lekce pro ty, kdo na serveru zatím hlavně opisují příkazy z návodu. Každá lekce má stejnou stavbu: co to je => jak to technicky funguje => příkaz rozebraný po částech => jak ověřit, že to zabralo => na co si dát pozor.

**Na čem to platí:** Debian a Ubuntu, tedy distribuce se správcem balíčků `apt`. Na jiných distribucích (Fedora, Rocky) jsou principy stejné, příkazy jiné.

## Obsah

1. Orientace na serveru: shell, sudo, služby
2. Aktualizace systému a restart
3. Automatické bezpečnostní aktualizace
- Příloha A: Tahák – příkazy z lekcí

---

## 1. Orientace na serveru: shell, sudo, služby

> Co se vlastně děje, když se přihlásíš na server a píšeš příkazy.

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **terminál** – okno, ve kterém shell běží; přes SSH je to okno na tvém počítači napojené na shell serveru
- **PID** – číslo běžícího procesu, podle něj ho najdeš v `ps` nebo `top`

**Zkratky:** **SSH** Secure Shell (šifrované vzdálené přihlášení) · **PID** Process ID

</details>

### Shell a příkaz
- **Shell** (obvykle `bash`) = program, který čte, co napíšeš, a spouští podle toho další programy. Po přihlášení přes SSH běží shell na serveru, ty jen vidíš jeho výstup.
- Příkaz má tvar `program přepínače argumenty`, například `ls -l /etc`:
  - `ls` = program (vypiš obsah adresáře),
  - `-l` = přepínač (dlouhý výpis s právy a velikostí),
  - `/etc` = argument (který adresář).
- Nápovědu má skoro každý program: `man ls` (manuál, `q` ukončí) nebo `ls --help`.
- **Návratový kód:** každý program po skončení vrátí číslo, `0` = úspěch, cokoli jiného = chyba. Proto `a && b` spustí `b` jen tehdy, když `a` uspěl.

### Uživatelé, root a sudo
- **root** = správce systému, smí všechno. Běžný uživatel smí měnit jen své soubory.
- **sudo** = spustí *jeden* příkaz s právy roota: `sudo apt upgrade`.
  - Ptá se na *tvoje* heslo, ne na heslo roota. Tím dokazuješ, že u klávesnice opravdu sedíš ty.
  - Kdo smí sudo používat, určuje soubor `/etc/sudoers` (na Ubuntu stačí být ve skupině `sudo`).
  - Každé použití se zapisuje do logu [[https://manpages.debian.org/sudo]] => je dohledatelné, kdo co udělal.
- **Proč ne rovnou pracovat jako root:** překlep jako root (`rm -rf / tmp` místo `rm -rf /tmp`) smaže systém. S `sudo` je oprávnění jen tam, kde ho opravdu chceš.

### Soubory a práva
- Všechno nastavení je v textových souborech, většinou v `/etc` (např. `/etc/ssh/sshd_config`). Logy jsou ve `/var/log`.
- Výpis `ls -l` ukazuje práva, např. `-rw-r----- root adm syslog`:
  - první trojice `rw-` = vlastník (root) smí číst a zapisovat,
  - druhá `r--` = skupina (adm) smí číst,
  - třetí `---` = ostatní nesmí nic.
- Proto běžný uživatel některé logy nepřečte bez `sudo` – a to je dobře, logy obsahují citlivé údaje.

### Služby a systemd
- **Služba (daemon)** = program, který běží na pozadí trvale: webový server, SSH, databáze.
- Spouští a hlídá je **systemd** [[https://manpages.debian.org/systemctl]]. Ovládá se příkazem `systemctl`:
  - `systemctl status apache2` = běží? od kdy? posledních pár řádků logu,
  - `sudo systemctl restart apache2` = zastav a spusť znovu (načte nové nastavení),
  - `sudo systemctl enable apache2` = spouštěj automaticky po startu serveru.
- Log služby: `journalctl -u apache2` (`-e` skočí na konec, `-f` sleduje nové řádky).
- Typický postup po změně nastavení: uprav soubor => zkontroluj syntaxi (např. `sudo apachectl configtest`) => `restart` => `status`. Když syntaxi nezkontroluješ a je v ní chyba, služba po restartu nenaběhne a web nejde.

### Jak poznat, že příkaz udělal, co měl
- Číst výstup, ne ho přeskočit. Řádky `E:` / `error` / `failed` znamenají, že se něco nepovedlo, i když se objeví znovu výzva.
- Ověřit výsledek jiným příkazem: po instalaci `apt policy balík`, po restartu služby `systemctl status`.

### Osnova odpovědi
shell spouští programy → tvar příkazu, man → root × sudo a proč → práva v `ls -l` → služby přes systemctl a journalctl → ověření výsledku.

### Doplňující otázky
- *Proč se sudo ptá na moje heslo, a ne na rootovo?* Ověřuje, že jsi to ty; root přitom heslo vůbec mít nemusí.
- *Jaký je rozdíl mezi `restart` a `enable`?* `restart` působí hned, `enable` až při dalším startu serveru.
- *Kde hledat, proč služba nenaběhla?* `systemctl status` a `journalctl -u služba`.

---

## 2. Aktualizace systému a restart

> Co dělá `apt update` a `apt upgrade`, proč jsou bezpečnostní aktualizace nejdůležitější úkol správce a proč po nich často musí přijít restart.

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **dpkg** – nižší vrstva pod `apt`: instaluje jednotlivé soubory `.deb`, ale neřeší závislosti ani stahování
- **LTS** – verze distribuce s dlouhou podporou; dostává bezpečnostní opravy roky

**Zkratky:** **CVE** Common Vulnerabilities and Exposures (katalog zranitelností) · **LTS** Long Term Support

</details>

### Balíčky a repozitáře
- **Balíček** = program nebo knihovna připravená k instalaci (soubor `.deb`) + informace, na čem závisí.
- **Repozitář** = server distribuce, ze kterého se balíčky stahují. Seznam je v `/etc/apt/sources.list` a `/etc/apt/sources.list.d/`.
- Bezpečnostní opravy jdou ze **samostatného repozitáře** (Ubuntu `…-security`, Debian `…-security`) => dají se instalovat zvlášť a automaticky (téma 3).
- Balíčky jsou **digitálně podepsané** klíčem distribuce => `apt` odmítne balíček, který někdo cestou podvrhl. [[https://debian-handbook.info/browse/stable/sect.apt-get.html]]

### Jak aktualizace probíhá
1. `sudo apt update` = stáhne **seznamy** balíčků z repozitářů. Nic neinstaluje, jen zjistí, co je nového.
2. `apt list --upgradable` = ukáže, které balíčky mají novější verzi.
3. `sudo apt upgrade` = stáhne a nainstaluje nové verze. Nikdy nic neodebere.
   - `sudo apt full-upgrade` smí kvůli změně závislostí i balíček odebrat nebo přidat nový (typicky u nového jádra).
4. Zkontrolovat, jestli je potřeba restart (níže).

- Po `apt update` na Ubuntu uvidíš řádek typu `43 updates can be applied immediately. 43 of these updates are standard security updates.` => tolik oprav čeká.
- Pořadí je důležité: `upgrade` bez předchozího `update` pracuje se starým seznamem a novější verze nenajde.

### Proč na tom tolik záleží
- Chyby v softwaru se hledají neustále. Když se chyba zveřejní (dostane číslo **CVE**), objeví se oprava – ale také návod, jak chybu zneužít.
- Útočníci automaticky skenují internet a hledají servery se známou neopravenou chybou => **server bez aktualizací je snadný cíl**, i když na něm nic zajímavého není.
- Většina úspěšných útoků nevyužívá neznámé chyby, ale známé chyby, na které existuje oprava, jen nebyla nainstalována.

### Proč restart
- Aktualizace přepíše soubory na disku. **Běžící programy ale mají v paměti starou verzi** => chyba je opravená na disku, ale ne v běžícím procesu.
- **Služby** stačí restartovat (`sudo systemctl restart …`). Pomocník `needrestart` [[https://manpages.debian.org/needrestart]] po upgradu sám ukáže, které služby používají staré knihovny, a nabídne restart.
- **Jádro (kernel)** se načítá při startu počítače => nové jádro začne platit až po **restartu serveru**.
  - Ubuntu a Debian vytvoří soubor `/var/run/reboot-required`, když je restart potřeba; `/var/run/reboot-required.pkgs` říká, kvůli kterým balíčkům.
  - `uname -r` = verze jádra, které **běží**. Pokud je nainstalované novější, server ještě nebyl restartován.
- Restart serveru = výpadek služeb na minutu nebo dvě => naplánovat na dobu, kdy server nikdo nepotřebuje, a dát vědět uživatelům.

### Na co si dát pozor
- Před větší aktualizací záloha nebo snapshot (u virtuálního serveru jedním kliknutím) => když se něco rozbije, je kam se vrátit.
- Číst, co `apt` chce udělat: když navrhuje **odebrat** balíčky, zastav se a zjisti proč.
- Při upgradu se může objevit dotaz, zda přepsat upravený konfigurační soubor novou verzí. Výchozí volba (ponechat tvůj) je obvykle správná; pak si porovnej rozdíly.
- Po restartu zkontrolovat, že důležité služby naběhly (`systemctl status`, `systemctl --failed`).

### Osnova odpovědi
balíček, repozitář, podpis → update × upgrade × full-upgrade → proč bezpečnostní opravy (CVE, skenování) → proč restart (stará verze v paměti, jádro) → reboot-required, uname -r → záloha a kontrola po restartu.

### Doplňující otázky
- *Proč `apt update` sám nic neopraví?* Stahuje jen seznamy; instaluje až `upgrade`.
- *Server má nové jádro nainstalované, ale `uname -r` ukazuje staré. Je chráněný?* Není, běží pořád staré jádro, je potřeba restart.
- *Proč nestačí aktualizovat jen „důležité“ programy?* Chyba v knihovně (třeba OpenSSL) zasáhne všechny programy, které ji používají.

---

## 3. Automatické bezpečnostní aktualizace

> Jak nastavit, aby se bezpečnostní opravy instalovaly samy, a jak ověřit, že to opravdu funguje.

<details class="terms"><summary>Vysvětlivky – pojmy a zkratky</summary>

- **časovač systemd (timer)** – moderní náhrada cronu: spustí službu v daný čas a pamatuje si, kdy běžela naposledy
- **livepatch** – technika, která opraví běžící jádro bez restartu; nabízí ji např. Ubuntu Pro

**Zkratky:** **NEXT** sloupec výpisu `list-timers` (kdy časovač poběží příště), není to zkratka

</details>

### Proč automaticky
- Ruční aktualizace závisí na tom, že si na ně správce vzpomene. Studentský nebo malý server se snadno měsíce neaktualizuje => hromadí se známé chyby (téma 2).
- Bezpečnostní opravy z repozitáře `-security` mění jen chybu, ne chování programu => riziko, že něco rozbijí, je malé. Proto se automatizují právě ony, ne všechny aktualizace.

### Jak to funguje technicky
Na Debianu a Ubuntu to dělá balíček **unattended-upgrades** spolu se systemd časovači:
1. **`apt-daily.timer`** jednou denně spustí `apt update` (stažení seznamů).
2. **`apt-daily-upgrade.timer`** potom spustí `unattended-upgrade`, který vybere balíčky z povolených zdrojů a nainstaluje je. [[https://wiki.debian.org/UnattendedUpgrades]]
3. Výsledek zapíše do logu `/var/log/unattended-upgrades/unattended-upgrades.log`.

Řídí to dva konfigurační soubory v `/etc/apt/apt.conf.d/`:
- **`20auto-upgrades`** = vypínač, zda se to má dělat:
  ```
  APT::Periodic::Update-Package-Lists "1";
  APT::Periodic::Unattended-Upgrade "1";
  ```
  `"1"` = každý den, `"0"` = vypnuto. Když tu je `"0"` nebo soubor chybí, automatické aktualizace **neběží**, i když je balíček nainstalovaný.
- **`50unattended-upgrades`** = co a jak:
  - `Unattended-Upgrade::Allowed-Origins` (Ubuntu) / `Origins-Pattern` (Debian) = ze kterých repozitářů smí instalovat; ve výchozím stavu jen bezpečnostní, [[https://help.ubuntu.com/community/AutomaticSecurityUpdates]]
  - `Unattended-Upgrade::Automatic-Reboot "false";` = zda smí server sám restartovat, když to oprava vyžaduje (téma 2),
  - `Unattended-Upgrade::Automatic-Reboot-Time "03:00";` = kdy, pokud ano.

### Zapnutí
- `sudo apt install unattended-upgrades` (na Ubuntu bývá nainstalovaný),
- `sudo dpkg-reconfigure -plow unattended-upgrades` => odpověz *Ano* => příkaz sám zapíše `20auto-upgrades` s hodnotami `"1"`.
  - `dpkg-reconfigure` = znovu spusť nastavovací otázky balíčku, `-plow` = ukaž i méně důležité otázky.

### Ověření, že to opravdu běží
- `cat /etc/apt/apt.conf.d/20auto-upgrades` => obě hodnoty `"1"`.
- `systemctl list-timers 'apt-daily*'` => oba časovače mají naplánovaný další běh (sloupec NEXT).
- `sudo unattended-upgrade --dry-run --debug` => zkušební běh: vypíše, které zdroje povoluje a co by nainstaloval, ale nic nezmění.
- Za den nebo dva: v logu `/var/log/unattended-upgrades/unattended-upgrades.log` přibývají záznamy.

### Restart: automaticky, nebo ručně?
| | `Automatic-Reboot "true"` | `"false"` (výchozí) |
| --- | --- | --- |
| Výhoda | nové jádro začne platit bez zásahu | server se nikdy nerestartuje nečekaně |
| Nevýhoda | krátký výpadek v noci | opravy jádra čekají, až si správce všimne |
| Hodí se | malý server, kde noční výpadek nevadí | server, kde je výpadek potřeba ohlásit |

- Ať zvolíš cokoli, kontroluj `/var/run/reboot-required` – třeba ho nech vypsat po přihlášení (Ubuntu to dělá samo v uvítací zprávě: `*** System restart required ***`).

### Na co si dát pozor
- Automatika nenahrazuje kontrolu: jednou za čas se podívej do logu, jestli neselhává (plný disk, zamčený `apt`, chybný repozitář).
- Do povolených zdrojů nepřidávej všechny aktualizace jen proto, že to jde. Velké změny verzí mají projít člověkem.
- `apt` běží vždy jen jednou: když automatika zrovna instaluje, ruční `apt` napíše, že čeká na zámek (`Could not get lock`). Počkej, nepřerušuj ho.

### Osnova odpovědi
proč automatizovat jen bezpečnostní opravy → časovače apt-daily → 20auto-upgrades (vypínač) a 50unattended-upgrades (co, restart) → dpkg-reconfigure → ověření: soubor, list-timers, dry-run, log → restart automaticky × ručně.

### Doplňující otázky
- *Balíček unattended-upgrades je nainstalovaný, ale nic se neaktualizuje. Kde hledat?* V `20auto-upgrades` (hodnoty `"0"`) a v `systemctl list-timers`.
- *Proč se ve výchozím stavu instalují jen bezpečnostní opravy?* Mění jen chybu, ne funkce, takže riziko rozbití je malé.
- *Jak ověřit nastavení bez čekání na další den?* `sudo unattended-upgrade --dry-run --debug`.

---

## Příloha A: Tahák – příkazy z lekcí

### Orientace
```
man příkaz                        nápověda (q = konec)
sudo příkaz                       spusť jeden příkaz jako root
ls -l /cesta                      obsah adresáře s právy
systemctl status služba           běží? posledních pár řádků logu
sudo systemctl restart služba     zastav a spusť (nové nastavení)
sudo systemctl enable služba      spouštěj po startu serveru
systemctl --failed                které služby selhaly
journalctl -u služba -e           log služby, skok na konec
```

### Aktualizace
```
sudo apt update                   stáhni seznamy balíčků (nic neinstaluje)
apt list --upgradable             co se dá aktualizovat
sudo apt upgrade                  nainstaluj nové verze (nic neodebere)
sudo apt full-upgrade             i se změnou závislostí (nové jádro)
uname -r                          jádro, které právě běží
cat /var/run/reboot-required.pkgs kvůli čemu je potřeba restart
```

### Automatické aktualizace
```
sudo dpkg-reconfigure -plow unattended-upgrades   zapnout
cat /etc/apt/apt.conf.d/20auto-upgrades           oba řádky "1" = zapnuto
systemctl list-timers 'apt-daily*'                kdy poběží příště
sudo unattended-upgrade --dry-run --debug         zkušební běh
/var/log/unattended-upgrades/                     log
```

### Dvojice, které se pletou
| | | |
| --- | --- | --- |
| `apt update` | stáhne seznamy | `apt upgrade` instaluje |
| `upgrade` | nic neodebere | `full-upgrade` smí odebrat |
| `restart` | hned | `enable` při dalším startu |
| restart služby | stačí pro knihovny | restart serveru nutný pro jádro |
