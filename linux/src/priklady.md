# Cvičení s výpisy – Linux a zabezpečení serveru

Server ti něco vypsal. Zkus nejdřív sama nebo sám říct, co to znamená a co uděláš, a teprve potom rozbal řešení. Výpisy jsou vymyšlené, ale vypadají jako skutečné.

## 1. Uvítací zpráva po přihlášení

Přihlásíš se přes SSH a uvidíš:

```
43 updates can be applied immediately.
43 of these updates are standard security updates.
To see these additional updates run: apt list --upgradable

*** System restart required ***
```

Co to říká o serveru a co uděláš, v jakém pořadí? (téma 2)

<details><summary>Řešení</summary>

- Čeká 43 bezpečnostních oprav => server má známé neopravené chyby.
- Navíc už dřív byla nainstalovaná oprava, která potřebuje restart (nejčastěji nové jádro), a restart neproběhl.
- Postup:
  1. `sudo apt update` – čerstvé seznamy,
  2. `sudo apt upgrade` – nainstalovat opravy, číst, jestli něco neodebírá,
  3. `cat /var/run/reboot-required.pkgs` – kvůli čemu restart,
  4. ohlásit krátký výpadek a `sudo reboot`,
  5. po startu `systemctl --failed` a kontrola webu.
- A protože se opravy nahromadily, je čas zapnout automatické aktualizace (téma 3).

</details>

## 2. Jádro po aktualizaci

```
$ uname -r
6.8.0-45-generic
$ ls /boot | grep vmlinuz
vmlinuz-6.8.0-45-generic
vmlinuz-6.8.0-51-generic
```

Je server chráněný opravami v novém jádře? (téma 2)

<details><summary>Řešení</summary>

Není. Nainstalované je jádro 6.8.0-51, ale `uname -r` ukazuje, že **běží** 6.8.0-45. Nové jádro se načte až při startu => je potřeba restart serveru.

</details>

## 3. Automatické aktualizace „nefungují“

Kolega tvrdí, že má automatické aktualizace, protože je balíček nainstalovaný. Ty zjistíš:

```
$ cat /etc/apt/apt.conf.d/20auto-upgrades
APT::Periodic::Update-Package-Lists "0";
APT::Periodic::Unattended-Upgrade "0";
$ ls /var/log/unattended-upgrades/
$
```

Co je špatně a jak to opravíš a ověříš? (téma 3)

<details><summary>Řešení</summary>

- Hodnoty `"0"` = vypnuto. Balíček je nainstalovaný, ale nikdy se nespustí; prázdný log to potvrzuje.
- Oprava: `sudo dpkg-reconfigure -plow unattended-upgrades` a odpovědět *Ano* (nebo přepsat obě hodnoty na `"1"`).
- Ověření:
  - `cat /etc/apt/apt.conf.d/20auto-upgrades` => obě `"1"`,
  - `sudo unattended-upgrade --dry-run --debug` => vypíše povolené zdroje a co by instaloval,
  - za den: v `/var/log/unattended-upgrades/` přibude log.

</details>

## 4. Služba po změně nastavení nenaběhla

Upravíš nastavení Apache a spustíš restart:

```
$ sudo systemctl restart apache2
Job for apache2.service failed because the control process exited with error code.
See "systemctl status apache2.service" and "journalctl -xeu apache2.service" for details.
```

Co uděláš? Jak se tomu příště vyhnout? (téma 1)

<details><summary>Řešení</summary>

- Web teď neběží. Hledat příčinu: `systemctl status apache2` a `journalctl -xeu apache2` – v logu bude řádek s chybou a číslem řádku v konfiguraci.
- Rychle ověřit syntaxi: `sudo apachectl configtest` => ukáže soubor a řádek chyby. Opravit, znovu `configtest`, pak `restart` a `status`.
- Příště: **nejdřív `configtest`, potom `restart`**. Případně `reload`, který při chybné konfiguraci nechá běžet starou verzi.

</details>

## 5. Zámek apt

```
$ sudo apt upgrade
Waiting for cache lock: Could not get lock /var/lib/dpkg/lock-frontend.
It is held by process 1234 (unattended-upgr)
```

Co se děje a co uděláš? (téma 3)

<details><summary>Řešení</summary>

Automatické aktualizace právě instalují balíčky a `apt` smí běžet jen jednou. Počkat, až doběhnou (případně sledovat `/var/log/unattended-upgrades/`). Proces nezabíjet a zámek ručně nemazat – přerušená instalace může nechat balíčky rozbité.

</details>
