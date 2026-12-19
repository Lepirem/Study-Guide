[← Předchozí](19-ldap-centralizovana-autentizace.md) · [Obsah](README.md) · [Další →](21-tls.md) · [🇬🇧 English version](../en/20-firewally-zero-trust-network.md)

# 20. Firewally, zero trust network

> *Firewally dle funkcí – bezstavové, stavové, aplikační, firewally nové generace. Firewally dle umístění – rozdělení, výhody a nevýhody. Zero trust network.*

### 20.1 Firewall
- Zařízení/software, které **řídí síťový provoz mezi zónami s různou mírou důvěry** podle **bezpečnostní politiky (pravidel)** – pakety/spojení povolí, zakáže (drop – potichu / reject – s ICMP/TCP RST) nebo zaloguje.
- Dobrá praxe: **výchozí zákaz** (*default deny*; whitelist – zakázat vše, co není výslovně povoleno), minimální oprávnění, pořadí pravidel (první shoda), logování, pravidelná revize pravidel, filtrování i odchozího provozu (*egress*), nejen příchozího.
- Linux: **netfilter** – iptables/**nftables**, ufw, firewalld; BSD: pf; Windows Defender Firewall; komerční: Palo Alto, Fortinet, Check Point, Cisco.

### 20.2 Podle funkcí
**1. Bezstavový paketový filtr** (*stateless packet filter*) – L3/L4
- Každý paket se vyhodnocuje **samostatně** podle polí hlavičky: zdrojová/cílová IP, protokol (TCP/UDP/ICMP), zdrojový/cílový port, TCP příznaky, rozhraní.
- Např. ACL na routeru: `permit tcp any host 10.0.0.5 eq 443`.
- Výhody: velmi rychlý, jednoduchý, levný, implementovatelný v hardwaru. Nevýhody: **žádný kontext** → zpětný provoz je nutné povolit široce (např. veškeré TCP s příznakem ACK z portu 80, nebo vysoké porty) → lze ho oklamat (ACK skeny, podvržené pakety); obtížné u dynamických protokolů (FTP, SIP); žádná kontrola aplikací.

**2. Stavový firewall** (*stateful firewall*) – L3/L4 + sledování spojení
- Udržuje **tabulku stavů (spojení)** – sleduje spojení (TCP handshake SYN → SYN/ACK → ACK, pořadová čísla, UDP pseudo-relace s časovými limity). Pravidla obvykle určují, kdo smí spojení **navázat**; pakety patřící ke spojení ve stavu **ESTABLISHED/RELATED** jsou automaticky povoleny zpět.
- `iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`; `-A INPUT -p tcp --dport 22 --ctstate NEW -j ACCEPT`.
- Výhody: mnohem bezpečnější než bezstavový (nevyžádané příchozí pakety se zahazují), jednodušší pravidla, zvládá související spojení (datové spojení FTP přes pomocníky). Nevýhody: tabulku stavů lze vyčerpat (DoS pomocí SYN flood), stále **nerozumí obsahu aplikací** – povolí jakýkoli provoz na portu 443 (malware tunelující přes HTTPS).
- Dnes standardní základ (domácí routery, firewally v OS, security groups v cloudu).

**3. Aplikační firewall / aplikační brána / proxy firewall** – L7
- Rozumí **aplikačnímu protokolu** (HTTP, SMTP, DNS, FTP); typicky implementován jako **proxy** (ukončí spojení, zkontroluje obsah, otevře nové spojení).
- Může filtrovat podle URL, HTTP metod, hlaviček, typů souborů, příkazů (zakázat FTP `DELETE`), kontrolovat malware, vynucovat správnost protokolu, autentizovat uživatele.
- **WAF – Web Application Firewall** (ModSecurity + OWASP Core Rule Set, Cloudflare WAF, AWS WAF) – chrání webové aplikace proti SQLi, XSS, path traversal…, virtuální záplatování (*virtual patching*).
- Výhody: hloubková kontrola, jemné řízení, logování na úrovni aplikace, skrývá interní hostitele. Nevýhody: pomalejší, více prostředků, potřebuje podporu každého protokolu, **šifrovaný provoz** je nutné dešifrovat (TLS interception), složitější; může rozbít aplikace.

**4. Firewall nové generace – NGFW** (*Next-Generation Firewall*)
- Kombinuje stavový firewall + **hloubkovou inspekci paketů** (*deep packet inspection*) + znalost aplikací v jedné platformě:
  - **Identifikace aplikací** bez ohledu na port/protokol (rozpozná Facebook, BitTorrent, Teams i na portu 443) → pravidla typu „povol Teams, zakaž hry na Facebooku“.
  - **Znalost identity uživatele** (integrace s AD/LDAP – pravidla pro uživatele/skupiny místo IP).
  - Integrované **IPS**, antivirus/anti-malware, **sandboxing** souborů, filtrování URL/kategorií, **TLS inspekce**, zdroje threat intelligence, reputace IP/domén, zabezpečení DNS, VPN.
- Výrobci: Palo Alto Networks (pojem zavedl kolem roku 2007), Fortinet FortiGate, Check Point, Cisco Firepower. UTM (Unified Threat Management) = podobné řešení „vše v jednom“ pro menší firmy.
- Výhody: přehled o aplikacích/uživatelích a jejich řízení, konsolidace. Nevýhody: drahé, pokles výkonu při zapnutí všech funkcí + TLS inspekce, složitost, jediný bod selhání, otázky soukromí.

### 20.3 Podle umístění
**Síťový (perimetrový) firewall** – na hranici mezi internetem a interní sítí (nebo mezi interními segmenty).
- Topologie: **jeden firewall** (internet | FW | LAN); **DMZ (demilitarizovaná zóna)** – samostatný segment pro veřejně dostupné servery (web, pošta, DNS) – firewall se třemi rozhraními nebo **dva firewally (screened subnet)** od různých výrobců (ochrana do hloubky); interní segmentační firewally mezi VLAN (uživatelé, servery, OT, hosté); **mikrosegmentace** v datových centrech/cloudu (pro jednotlivé workloady).
- Výhody: centrální správa a politika, chrání mnoho hostitelů včetně těch, které nemohou provozovat vlastní firewall (tiskárny, IoT), dedikovaný hardware/výkon, jediné místo logování. Nevýhody: **žádná ochrana proti interním hrozbám** (provoz uvnitř segmentu, laterální pohyb, jakmile je útočník uvnitř), perimetr se rozpouští (notebooky mimo síť, cloud, VPN, BYOD), jediný bod selhání / úzké hrdlo, nevidí kontext hostitele (který proces).

**Hostitelský (osobní) firewall** – běží na každém koncovém zařízení/serveru (Windows Defender Firewall, iptables/nftables/ufw na vašem serveru bisXXX, firewall v macOS).
- Výhody: chrání hostitele **kdekoli** (Wi-Fi v kavárně), i před ostatními hostiteli ve stejné LAN; **zná aplikaci/proces** (naslouchat smí jen `sshd`); jemná politika pro každého hostitele; součást ochrany do hloubky a zero trust. Nevýhody: decentralizovaná správa (potřebuje nástroje pro centrální politiku – GPO, Ansible), může ho vypnout malware/uživatel s administrátorskými právy, spotřebovává prostředky hostitele, nekonzistentní konfigurace.

**Cloudové firewally / Firewall-as-a-Service** – security groups v cloudu (AWS SG, Azure NSG), FWaaS jako součást **SASE/SSE** (Zscaler, Cloudflare); **síťové politiky kontejnerů/Kubernetes**.

Rozlišujte i podle formy: **hardwarová appliance vs. software vs. virtuální**.

### 20.4 Zero Trust Network / Zero Trust Architecture
- Tradiční **perimetrový model („hrad s příkopem“)**: uvnitř firemní sítě = důvěryhodné, venku = nedůvěryhodné. Problémy: jakmile útočník prolomí perimetr (phishing, přihlašovací údaje k VPN), pohybuje se **laterálně** bez omezení; práce na dálku, cloud, mobilní zařízení, partneři a BYOD perimetr rozpustily; interní hrozby.
- **Zero trust** (John Kindervag, Forrester 2010; Google **BeyondCorp** 2014; **NIST SP 800-207** 2020): **„Nikdy nedůvěřuj, vždy ověřuj.“** Žádná implicitní důvěra založená na umístění v síti; každý požadavek na přístup je autentizován, autorizován a šifrován bez ohledu na to, odkud přichází.
- **Principy (NIST SP 800-207):**
  1. Všechny datové zdroje a výpočetní služby jsou **zdroje** (*resources*).
  2. **Veškerá komunikace je zabezpečena bez ohledu na umístění v síti** (šifruje se i interní provoz – mTLS).
  3. Přístup se uděluje **pro každou relaci zvlášť** s **minimálním oprávněním**.
  4. O přístupu rozhoduje **dynamická politika** – identita uživatele, **stav zařízení** (*device posture*; spravované, aktualizované, běží EDR, šifrovaný disk), aplikace, místo, čas, signály chování/rizika.
  5. Organizace průběžně **sleduje a měří integritu a bezpečnostní stav** všech aktiv.
  6. **Autentizace a autorizace jsou dynamické a před přístupem striktně vynucované** (silné MFA, průběžné přehodnocování).
  7. Sbírat co nejvíce informací o aktivech, síti a komunikaci → zlepšovat bezpečnostní stav.
  - Navíc: **předpokládej narušení** (*assume breach*), **mikrosegmentace**, explicitní ověřování.
- **Architektura**: **Policy Engine (PE)** + **Policy Administrator (PA)** = **Policy Decision Point (PDP)**; **Policy Enforcement Point (PEP)** – brána/proxy před každým zdrojem; vstupy: poskytovatel identity (SSO + MFA), správa zařízení (MDM/EDR), threat intelligence, logy ze SIEM, klasifikace dat.
- Technologie: **ZTNA (Zero Trust Network Access)** nahrazující VPN – proxy znalá identity uděluje přístup ke konkrétním aplikacím, ne k celé síti (Cloudflare Access, Zscaler Private Access, Google IAP); SSO + MFA odolné proti phishingu; shoda zařízení s politikou (Intune) + podmíněný přístup (Entra ID); mikrosegmentace; service mesh s mTLS (Istio); průběžný monitoring (SIEM/UEBA); politiky ABAC; mesh VPN (ACL v Tailscale).
- Výhody: omezuje laterální pohyb a rozsah škod, podporuje práci na dálku / v cloudu, detailní přehled, lepší proti ukradeným přihlašovacím údajům (kontroly zařízení + kontextu). Nevýhody: složitá a drahá migrace (cesta, ne produkt), starší aplikace, závislost na dostupnosti IdP (centrální PDP = kritický), komplikace pro uživatele, vyžaduje dobrou evidenci aktiv a identit.
- Český kontext: opatření NÚKIB/NIS2 (segmentace, MFA, řízení přístupu) jsou v souladu s myšlenkami zero trust.

### Osnova odpovědi
Definice firewallu, výchozí zákaz → bezstavový (pole hlavičky, výhody/nevýhody) → stavový (tabulka spojení, ESTABLISHED, příklad pravidla) → aplikační/proxy a WAF → NGFW (app-ID, user-ID, IPS, TLS inspekce) → umístění: perimetr/DMZ/interní segmentace vs. hostitelský (výhody/nevýhody každého) + cloud → zero trust: problém perimetru, nikdy nedůvěřuj – vždy ověřuj, principy NIST 800-207, PDP/PEP, ZTNA vs. VPN, stav zařízení, výhody/nevýhody.

---

[← Předchozí](19-ldap-centralizovana-autentizace.md) · [Obsah](README.md) · [Další →](21-tls.md)
