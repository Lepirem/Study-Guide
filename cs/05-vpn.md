[← Předchozí](04-proxy-servery-ids-a-ips.md) · [Obsah](README.md) · [Další →](06-bezpecnost-informaci-analyza-rizik.md) · [🇬🇧 English version](../en/05-vpn.md)

# 5. VPN

> *Základní typy VPN – Remote access, Public VPN, Site-to-Site, Mesh VPN. Protokoly pro VPN. VPN a soukromí na internetu. Tor network.*

### 5.1 Co je VPN
**Virtual Private Network** – šifrovaný (a autentizovaný) **tunel** přes nedůvěryhodnou síť (internet), díky kterému se vzdálená zařízení/sítě chovají, jako by byla připojena do stejné privátní sítě. Poskytuje **důvěrnost, integritu, autentizaci koncových bodů** a přístup k interním zdrojům. Tunelování = zapouzdření paketů jedné sítě do paketů jiné sítě.

### 5.2 Typy
1. **Remote access VPN** – jednotliví uživatelé (notebook, telefon) se připojují do firemní/školní sítě (VPN VŠE, home office). VPN klient na zařízení ↔ VPN koncentrátor/brána. Full tunnel (veškerý provoz přes firmu) vs. **split tunnel** (jen firemní podsítě). Autentizace uživatele (heslo + MFA, certifikát).
2. **Site-to-site VPN** – propojuje celé sítě (pobočka ↔ centrála) mezi routery/firewally; uživatelé nespouštějí žádného klienta. Typicky IPsec. Topologie hub-and-spoke.
3. **Veřejná / komerční VPN (spotřebitelská)** – služby jako NordVPN, ProtonVPN, Mullvad: provoz uživatele jde přes server poskytovatele do internetu. Účel: skrýt provoz před lokální sítí/ISP, změnit zdánlivou IP/polohu (geo-blocking), ochrana na veřejné Wi-Fi. *Neslouží* k přístupu do privátní sítě.
4. **Mesh VPN (peer-to-peer overlay)** – každý uzel může komunikovat přímo s každým; koordinační server distribuuje klíče a řeší průchod přes NAT, data jdou přímo peer-to-peer. Příklady: **Tailscale**, ZeroTier, Nebula, Netmaker (často nad WireGuardem). Vhodné pro sítě ve stylu zero trust, žádné centrální úzké hrdlo.

### 5.3 Protokoly pro VPN
| Protokol | Vrstva | Poznámky |
|---|---|---|
| **IPsec** | L3 (síťová) | Standard IETF. **IKEv2** (výměna klíčů, autentizace certifikáty/PSK/EAP), **ESP** (šifrování + integrita), AH (jen integrita, nekompatibilní s NAT). Režimy: **transportní** (chrání payload mezi dvěma hostiteli) a **tunelový** (zapouzdřen celý původní IP paket – site-to-site). Složitý, průchod NAT přes UDP 4500. Zabudovaný v OS. |
| **OpenVPN** | uživatelský prostor, nad TLS | Používá TLS pro výměnu klíčů/autentizaci (certifikáty), vlastní datový kanál; UDP nebo TCP (může běžet na portu 443 kvůli průchodu firewally); tun (L3) / tap (L2). Vyzrálý, flexibilní, pomalejší. |
| **WireGuard** | L3, UDP | Moderní, cca 4000 řádků kódu, v jádře Linuxu; pevně daná kryptografie (Curve25519, ChaCha20-Poly1305, BLAKE2s, Noise protocol framework); klíče jako u SSH (veřejný klíč pro každého peera); rychlý, jednoduchý; navenek bezstavový, bez vestavěné autentizace uživatelů / dynamického přidělování IP. |
| **SSL/TLS VPN** | | Cisco AnyConnect/OpenConnect, Fortinet, GlobalProtect – přes HTTPS, také bez klienta (webový portál). |
| **L2TP/IPsec** | L2 tunel + IPsec | Samotné L2TP nešifruje. Zastaralé. |
| **PPTP** | | **Prolomené** (MS-CHAPv2) – nikdy nepoužívat. |
| **SSH tunely** | | `ssh -L/-R/-D` přesměrování portů, SOCKS proxy; „VPN pro chudé“. |
| GRE, VXLAN | | Tunely bez šifrování (často kombinované s IPsec). |

### 5.4 VPN a soukromí na internetu
- VPN **přesouvá důvěru** z vašeho ISP / lokální sítě na **poskytovatele VPN** – ten vidí metadata veškerého vašeho (nešifrovaného) provozu i vaši skutečnou IP. Tvrzením „no-logs“ je nutné věřit (audity, jurisdikce).
- Chrání proti: odposlechu na lokální Wi-Fi, ISP vidícímu navštívené domény, geolokaci podle IP ze strany webů.
- **Nechrání** proti: sledování pomocí cookies, fingerprintingu prohlížeče, přihlášeným účtům (Google ví, že jste to vy), malwaru, phishingu; únikům DNS/WebRTC/IPv6 při chybné konfiguraci; samotnému poskytovateli VPN. **VPN ≠ anonymita.**
- Při všudypřítomném HTTPS je přidaná hodnota VPN na veřejné Wi-Fi menší (jen metadata/DNS).

### 5.5 Tor (The Onion Router)
- Anonymizační síť, relaye provozované dobrovolníky (cca 7000). **Cibulové směrování** (*onion routing*): klient zvolí **okruh ze 3 relayů** – **guard (vstupní)**, **middle (prostřední)**, **exit (výstupní)** – a data zašifruje ve 3 vrstvách (cibule), každý relay odstraní jednu vrstvu svým klíčem (dojednaným pomocí DH handshaku ntor pro každý skok).
  - Guard zná vaši IP, ale ne cíl; exit zná cíl, ale ne vás; middle nezná ani jedno. **Žádný jednotlivý relay nezná obojí.**
  - Okruhy se mění zhruba každých 10 minut; adresářové autority zveřejňují konsenzus relayů.
- **Onion služby** (.onion, v3 – adresa = veřejný klíč ed25519): skrytý je i server; rendezvous bod, šifrování end-to-end, samoautentizující adresy.
- **Tor Browser** – zabezpečený Firefox: jednotný otisk, žádné pluginy, NoScript, izoluje okruhy pro jednotlivé weby, maže data.
- **Bridges / pluggable transports** (obfs4, Snowflake, meek) – obcházení cenzury Toru.
- Omezení: **výstupní uzel vidí nešifrovaný provoz** (používejte HTTPS); pomalé; **korelace provozu globálním protivníkem**, který vidí oba konce (časová analýza); chyby uživatelů (přihlášení do osobních účtů, stažené dokumenty otevřené mimo Tor); výstupní IP jsou často blokované / CAPTCHA; škodlivé relaye.
- VPN vs. Tor: VPN = jeden důvěryhodný poskytovatel, rychlá, soukromí vůči lokální síti; Tor = rozložená důvěra, anonymita, pomalejší.

### Osnova odpovědi
Definice (tunel, CIA) → 4 typy s příklady → protokoly (IPsec režimy/IKE/ESP, OpenVPN, WireGuard, zastaralé PPTP) → soukromí: přesouvá důvěru, co chrání / nechrání → Tor: 3 relaye, cibulové šifrování, kdo co ví, onion služby, omezení.

### Pravděpodobné doplňující otázky
- *Rozdíl mezi transportním a tunelovým režimem IPsec?*
- *Proč Tor používá 3 skoky, a ne 1 nebo 2?* 1 = relay zná obojí; 2 = guard a exit lze snadno korelovat / exit se dozví guard; 3 je kompromis mezi anonymitou a latencí.
- *Udělá mě VPN anonymním?* Ne.

---

[← Předchozí](04-proxy-servery-ids-a-ips.md) · [Obsah](README.md) · [Další →](06-bezpecnost-informaci-analyza-rizik.md)
