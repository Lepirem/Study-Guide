[← Předchozí](21-tls.md) · [Obsah](README.md) · [Další →](A-nia-login.md) · [🇬🇧 English version](../en/22-ssh.md)

# 22. SSH

> *SSH – historie, použití, struktura protokolu. Autentizace serveru (model důvěry). Autentizace uživatele pomocí hesla a klíče, porovnání, výhody a nevýhody.*

*(Literatura předmětu: https://4bis.vse.cz/texty/20_ssh.html a 26_ssh_server.html – přečtěte si je; zkoušející ocení odkazy na cvičení, kde jste na bisXXX.vse.cz nastavovali přihlášení klíčem a vypínali přihlašování heslem.)*

### 22.1 Historie
- **1995 – SSH-1** od **Tatu Ylönena** (Helsinská technická univerzita) po útoku, při kterém byla v univerzitní síti odposlouchávána hesla; náhrada za nebezpečné **telnet, rlogin, rsh, rcp, FTP** (všechny posílaly hesla v otevřené podobě; rsh důvěřoval IP adresám / jménům hostitelů). Založil SSH Communications Security.
- SSH-1 mělo chyby v návrhu (integrita přes CRC-32 → útoky vkládáním) → **SSH-2 (2006, RFC 4250–4254)** – přepracované, nekompatibilní, standard IETF. SSH-1 je zastaralé/odstraněné.
- **OpenSSH (1999, projekt OpenBSD)** – svobodná implementace, dnes dominantní; ve Windows 10/11 je od roku 2018 vestavěný klient/server. Další: PuTTY (klient pro Windows – používá klíče .ppk), Dropbear (vestavěná zařízení), libssh, Bitvise.
- Moderní vývoj: klíče Ed25519 (2014), hardwarově chráněné klíče FIDO/U2F (`ed25519-sk`, 2020), ukončení podpory `ssh-rsa` s podpisy SHA-1 (OpenSSH 8.8, 2021 – rsa-sha2-256/512 je stále v pořádku), postkvantová hybridní výměna klíčů (`sntrup761x25519-sha512` výchozí od 9.0, **`mlkem768x25519-sha256` výchozí od OpenSSH 10.0, 2025**), **odstranění DSA** (10.0), útok Terrapin (2023, zkrácení prefixu, opraveno režimem „strict kex“).

### 22.2 Použití
- **Vzdálený shell / spouštění příkazů** (`ssh user@bis123.vse.cz`, `ssh host 'uptime'`) – správa serverů.
- **Přenos souborů**: **SCP**, **SFTP** (SSH File Transfer Protocol – subsystém), rsync přes SSH, sshfs.
- **Přesměrování portů / tunelování**: lokální `-L 8080:internal:80` (přístup k internímu serveru přes SSH server), vzdálené `-R` (zpřístupnění lokální služby na straně serveru), dynamické `-D 1080` (SOCKS proxy), `-J` **jump host / bastion** (ProxyJump), přesměrování X11 (`-X`), přesměrování agenta (`-A` – riskantní na nedůvěryhodných serverech).
- **Git** přes SSH (GitHub/GitLab), automatizace (Ansible), zálohy, **podepisování** git commitů a souborů SSH klíči (`ssh-keygen -Y sign`), tunely podobné VPN (`-w`).

### 22.3 Struktura protokolu (SSH-2 – tři vrstvy nad TCP portem 22)
1. **Transport Layer Protocol (RFC 4253)** – běží nad TCP:
   - **Výměna verzí** (`SSH-2.0-OpenSSH_9.6`).
   - **Vyjednání algoritmů** (KEXINIT) – výměna klíčů (curve25519-sha256, mlkem768x25519…), algoritmy klíče hostitele (ssh-ed25519, ecdsa-sha2-nistp256, rsa-sha2-512), šifry (chacha20-poly1305@openssh.com, aes256-gcm, aes128-ctr), MAC (hmac-sha2-256-etm), komprese.
   - **Výměna klíčů** – efemérní **Diffie–Hellman / ECDH** → sdílené tajemství K a **exchange hash H** (haš všech vyměněných hodnot) → **H = identifikátor relace**. Server **podepíše H svým soukromým klíčem hostitele** → **autentizace serveru** (+ dopředná bezpečnost).
   - Odvození klíčů pro šifrování a integritu; poté je veškerý provoz šifrovaný a autentizovaný (binary packet protocol: délka, padding, payload, MAC; pořadová čísla). Pravidelná **výměna klíčů** (*rekeying*; po 1 GB / 1 h).
2. **User Authentication Protocol (RFC 4252)** – běží nad šifrovaným transportem (služba `ssh-userauth`): metody **publickey**, **password**, **keyboard-interactive** (OTP/výzva přes PAM – např. TOTP přes PAM), **hostbased**, **gssapi-with-mic** (Kerberos), none. Server sděluje, kterými metodami lze pokračovat; lze vyžadovat více metod (`AuthenticationMethods publickey,keyboard-interactive` → MFA).
3. **Connection Protocol (RFC 4254)** – multiplexuje více logických **kanálů** v jednom spojení: interaktivní relace (shell, pty), exec (příkaz), subsystémy (sftp), přesměrování portů (direct-tcpip, forwarded-tcpip), X11, přesměrování agenta; řízení toku (velikosti oken), signály, návratový kód.

### 22.4 Autentizace serveru – model důvěry
- Server má **pár klíčů hostitele** (*host key*; `/etc/ssh/ssh_host_ed25519_key` + `.pub`, také ECDSA/RSA) vygenerovaný při instalaci.
- Při výměně klíčů server podepíše exchange hash svým soukromým klíčem hostitele; klient ověří podpis veřejným klíčem hostitele → prokazuje, že server drží soukromý klíč. **Je ale tento veřejný klíč opravdu klíčem `bis123.vse.cz`?** → model důvěry:
- **TOFU – Trust On First Use** (výchozí): při prvním připojení klient zobrazí **otisk** (*fingerprint*):
  ```
  The authenticity of host 'bis123.vse.cz (146.102.x.x)' can't be established.
  ED25519 key fingerprint is SHA256:abc123....
  Are you sure you want to continue connecting (yes/no/[fingerprint])?
  ```
  → uživatel by měl **otisk ověřit jiným kanálem** (sdělí ho správce, webová stránka přes HTTPS, konzole `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`); po „yes“ se klíč uloží do **`~/.ssh/known_hosts`** (volitelně s hašovanými jmény hostitelů). Další připojení se s ním porovnávají; pokud se klíč **změní**: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! … someone could be eavesdropping on you right now (man-in-the-middle attack)` → spojení je odmítnuto (StrictHostKeyChecking). Legitimní důvody: přeinstalovaný server, rotace klíčů, znovu použitá IP.
  - Slabina: **první připojení** je zranitelné vůči MITM; uživatelé slepě píšou „yes“ (a varování ignorují tím, že řádek smažou).
- **Lepší alternativy**: centrálně distribuovaný `/etc/ssh/ssh_known_hosts` (spravovaný správci/Ansiblem); **DNS záznamy SSHFP** + DNSSEC (`VerifyHostKeyDNS yes`); **SSH certifikáty** – interní SSH CA podepisuje klíče hostitelů (`@cert-authority *.vse.cz ssh-ed25519 AAAA…` v known_hosts) – hierarchická důvěra jako u PKI, ale jednodušší (bez X.509); `UpdateHostKeys` (server oznamuje nové klíče kvůli rotaci).
- SSH ve výchozím stavu nemá žádnou globální CA → kontrast s TLS (hierarchická PKI) — dobrý bod pro srovnání.

### 22.5 Autentizace uživatele
**Autentizace heslem**
- Heslo se posílá **uvnitř šifrovaného kanálu** na server, který ho ověří proti `/etc/shadow` (PAM). (Na rozdíl od telnetu není v síti vidět.)
- Výhody: není co nastavovat ani nosit s sebou, funguje z jakéhokoli zařízení, snadné pro začátečníky, známé.
- Nevýhody: **brute-force / slovníkové útoky** z internetu (každý veřejný SSH server dostává tisíce pokusů denně – viz `/var/log/auth.log`, `journalctl -u ssh`; zmírnění fail2ban, rate limiting); slabá/opakovaně používaná hesla; **server dostává heslo v otevřené podobě** → pokud se připojíte k falešnému/kompromitovanému serveru (MITM po přijetí špatného klíče hostitele), heslo je ukradeno a lze ho použít jinde; phishing; lze ho odpozorovat / zachytit keyloggerem; automatizace vyžaduje ukládání hesel ve skriptech; samo o sobě bez MFA.

**Autentizace veřejným klíčem**
- Vygenerujte pár klíčů na klientovi: `ssh-keygen -t ed25519 -C "david@laptop"` → `~/.ssh/id_ed25519` (soukromý, chraňte ho **passphrase** – na disku je pak zašifrovaný) a `~/.ssh/id_ed25519.pub`.
- Veřejný klíč vložte na serveru do `~/.ssh/authorized_keys` (`ssh-copy-id user@host` nebo ručně; oprávnění 700/600). Volby pro jednotlivé klíče: `from="IP"`, `command="…"`, `no-port-forwarding`, `restrict`, `expiry-time`.
- Protokol: klient nabídne veřejný klíč → server zkontroluje, že je v authorized_keys → klient **podepíše data obsahující identifikátor relace H** (+ uživatelské jméno, službu) **soukromým klíčem** → server ověří podpis uloženým veřejným klíčem. Podpis je vázán na tuto relaci → nelze ho přehrát; soukromý klíč klienta **nikdy neopustí**.
- **ssh-agent** drží dešifrované klíče v paměti (passphrase zadáte jednou; `ssh-add`); **přesměrování agenta** je pohodlné, ale riskantní (root na vzdáleném serveru může vašeho agenta použít).
- **Hardwarově chráněné klíče**: `ssh-keygen -t ed25519-sk` (bezpečnostní klíč FIDO2 – soukromý klíč nelze vytáhnout, vyžaduje dotyk), čipové karty/PIV (PKCS#11), TPM.
- **Uživatelské SSH certifikáty**: SSH CA podepisuje klíče uživatelů s platností a principals → není nutné distribuovat authorized_keys na každý server; krátkodobé certifikáty.
- Výhody: **odolné proti hrubé síle** (klíče s bezpečností 256+ bitů, nelze je uhodnout), **na server se neposílá nic znovupoužitelného** → škodlivý server nemůže ukrást údaj použitelný jinde; jeden klíč pro mnoho serverů bez rizika opakovaného použití; pohodlné (s agentem se nic nepíše) a vhodné pro **automatizaci** (skripty, git, Ansible – s omezenými klíči); lze kombinovat: klíč + passphrase (dva faktory: vlastnictví + znalost), hardwarové tokeny; snadná revokace pro jednotlivý server (smazat řádek).
- Nevýhody: **soubor se soukromým klíčem lze ukrást** (malware, zálohy, ztracený notebook) – nešifrovaný klíč bez passphrase = plný přístup; správa klíčů ve velkém (kdo má klíče kde, odchody zaměstnanců, zapomenuté klíče v authorized_keys, ve výchozím stavu bez expirace) → SSH CA; počáteční nastavení je pro začátečníky obtížnější; ztracený klíč → zablokovaný přístup (je potřeba záložní klíč/konzole); riziko přesměrování agenta.

**Shrnutí srovnání:**
| | Heslo | Veřejný klíč |
|---|---|---|
| Tajemství posíláno na server | Ano (šifrovaným kanálem, ale server ho vidí) | Ne – jen podpis |
| Hrubá síla | Zranitelné | Prakticky nemožné |
| Phishing / falešný server | Heslo ukradeno a znovu použitelné | Podpis je jinde k ničemu (vázán na relaci) |
| Krádež | Uhodnout/odpozorovat/keylogger | Ukrást soubor s klíčem (+ passphrase) |
| Použitelnost | Kdekoli, bez nastavení | Vyžaduje klíč v zařízení, nastavení |
| Automatizace | Špatná (uložená hesla) | Dobrá |
| Správa | Centrální politiky hesel přes PAM/LDAP | Výzva v distribuci/rotaci klíčů; SSH CA |
| Server ukládá | Haš hesla | Veřejný klíč (není tajný) |

**Doporučené zabezpečení serveru (váš úkol ze cvičení):** v `/etc/ssh/sshd_config` (nebo v souboru v `/etc/ssh/sshd_config.d/`): `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin prohibit-password` (nebo `no`), `PubkeyAuthentication yes`, volitelně `AllowUsers`, `AuthenticationMethods`; otestovat pomocí `sshd -t`; restart/reload `systemctl restart ssh(d)`; **přihlášení klíčem otestujte v novém okně, než zavřete aktuální relaci**; ověřte to odebráním klíčů z agenta – klient by měl napsat *„Permission denied (publickey)“* bez výzvy k zadání hesla. Navíc fail2ban, aktualizované OpenSSH, jen moderní algoritmy (k testování nástroj ssh-audit).

### Osnova odpovědi
Historie (Ylönen 1995 → SSH-2 2006, OpenSSH, nahrazuje telnet/rsh; nedávná PQ výměna klíčů) → použití (shell, SCP/SFTP, tunely -L/-R/-D, jump hosty, git) → třívrstvá struktura (transport: vyjednání, DH, exchange hash = ID relace, podpis klíčem hostitele, šifrování/MAC; metody autentizace uživatele; kanály spojení) → autentizace serveru: klíče hostitele, TOFU + known_hosts, varování při změně, možnosti ověření (SSHFP, SSH CA) vs. PKI v TLS → autentizace uživatele: heslo (jak, výhody/nevýhody) vs. klíč (keygen, authorized_keys, podpis nad ID relace, agent, passphrase, klíče FIDO) → srovnávací tabulka → zabezpečení ze cvičení.

### Pravděpodobné doplňující otázky
- *Co klient při autentizaci klíčem podepisuje?* Data obsahující identifikátor relace (exchange hash), uživatelské jméno, službu, veřejný klíč.
- *Proč klíč neunikne škodlivému serveru?* Posílá se jen podpis vázaný na relaci.
- *Co se stane, když se klíč hostitele změní?* Varování, spojení odmítnuto; před úpravou known_hosts je nutné ověřit.
- *Jak jste ověřili, že je přihlašování heslem vypnuté?*

---

[← Předchozí](21-tls.md) · [Obsah](README.md) · [Další →](A-nia-login.md)
