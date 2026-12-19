[← Předchozí](03-single-sign-on.md) · [Obsah](README.md) · [Další →](05-vpn.md) · [🇬🇧 English version](../en/04-proxy-servery-ids-a-ips.md)

# 4. Proxy servery, IDS a IPS

> *Forwarding a reverse proxy servery. Rozdíl mezi proxy a NAT. IDS na síti a počítačích (HIDS), IPS. Jak pracuje antivirový program?*

### 4.1 Proxy server
Prostředník, který **ukončí spojení** od klienta a jeho jménem **otevře nové spojení** k cíli; pracuje na **aplikační vrstvě** (L7) – rozumí protokolu (HTTP, SMTP, DNS…).

**Dopředná proxy** (*forward proxy*) – stojí před **klienty** (firemní/školní síť), klienti se přes ni připojují do internetu.
- Použití: filtrování obsahu (blokování kategorií, webů s malwarem), **cachování** (Squid), řízení přístupu a autentizace uživatelů, logování/audit, **skrytí interních adres**, řízení šířky pásma, DLP, antivirová kontrola stahovaných souborů.
- Explicitní (nastavená v prohlížeči/PAC/WPAD) vs. **transparentní** (provoz přesměruje router/firewall).
- HTTPS: proxy vidí jen `CONNECT host:443` (doménu přes SNI), pokud neprovádí **TLS interception** (MITM s firemní kořenovou CA nainstalovanou na klientech) – kompromis mezi soukromím a bezpečností.
- Anonymizační proxy (skrývají IP klienta před serverem).

**Reverzní proxy** (*reverse proxy*) – stojí před **servery**, klienti z internetu si myslí, že komunikují přímo se serverem.
- Použití: **ukončení TLS** (certifikáty na jednom místě), **rozkládání zátěže** (*load balancing*), cachování/CDN (Cloudflare, Akamai), **WAF** (web application firewall – ModSecurity), skrytí topologie backendu, komprese, zmírnění DDoS, jediný vstupní bod pro mnoho backendových aplikací (směrování podle cesty/hostitele), autentizační brána.
- Příklady: nginx, HAProxy, Apache mod_proxy, Traefik, Cloudflare.

### 4.2 Proxy vs. NAT
| | Proxy | NAT |
|---|---|---|
| Vrstva | Aplikační (L7) (SOCKS ≈ relační L5) | Síťová/transportní (L3/L4) |
| Spojení | **Dvě samostatná spojení** (klient–proxy, proxy–server); proxy ukončuje TCP | **Jedno spojení**, pakety se jen přepisují (IP adresy/porty v hlavičkách) |
| Znalost protokolu | Rozumí protokolu, může zkoumat/měnit obsah, cachovat, autentizovat uživatele, logovat URL | Obsahu nerozumí (kromě pomocníků ALG, např. pro FTP) |
| Konfigurace klienta | Často explicitní konfigurace | Pro klienty transparentní |
| Účel | Bezpečnost, filtrování, cachování | Hlavně šetření adres (nedostatek IPv4), vedlejším efektem je skrytí interních hostitelů |
| Výkon | Náročnější | Velmi rychlý |

Typy NAT: SNAT/maškaráda (mnoho interních → jedna veřejná IP, PAT), DNAT/přesměrování portů (zpřístupnění interního serveru). **NAT není ze své podstaty bezpečnostní mechanismus**, i když vedlejším efektem blokuje nevyžádaná příchozí spojení (stavové sledování).

### 4.3 IDS / IPS
- **IDS – Intrusion Detection System**: *monitoruje* a **upozorňuje** (pasivní). Dostává kopii provozu (SPAN/mirror port, TAP) → při jeho selhání nemá dopad na síť, ale útok zastavit nedokáže.
- **IPS – Intrusion Prevention System**: **inline**, může **blokovat/zahazovat** pakety, resetovat spojení, blokovat IP. Riziko: falešné poplachy blokují legitimní provoz, latence, musí být vysoce dostupný (fail-open vs. fail-closed).

**Podle umístění:**
- **NIDS** (síťový) – analyzuje síťový provoz v segmentu (Snort, **Suricata**, Zeek/Bro). Do šifrovaného provozu nevidí (jen metadata, otisky TLS JA3/JA4, SNI).
- **HIDS** (hostitelský) – běží na hostiteli: sleduje logy, **integritu souborů** (haše systémových souborů – AIDE, Tripwire, OSSEC/Wazuh), systémová volání, procesy, registry, pokusy o přihlášení. Vidí dešifrovaná data a lokální události. Příklad ze cvičení: **fail2ban** (čte autentizační logy, banuje IP s mnoha neúspěšnými SSH přihlášeními – vlastně jednoduchý HIPS).
- Moderní: **EDR/XDR** (Endpoint Detection & Response), **SIEM** (centrální korelace logů – Splunk, Elastic, Wazuh), SOC.

**Metody detekce:**
1. **Na základě signatur** (*misuse detection*) – vzory známých útoků (sekvence bajtů, regulární výrazy, pravidla Snortu). Přesné, málo falešných poplachů, ale nedetekuje **zero-day** / upravené útoky; vyžaduje aktualizace.
2. **Na základě anomálií** (behaviorální) – naučí se základní úroveň normálního chování (objemy provozu, protokoly, časy) a upozorní na odchylky (statistika, ML). Odhalí neznámé útoky, ale **mnoho falešných poplachů**, období učení, útočník může základní úroveň pomalu „otrávit“.
3. **Stavová analýza protokolů / na základě specifikace** – kontroluje soulad se specifikacemi protokolů.
4. **Na základě reputace** – blocklisty IP/domén (přednáška: reputace IP, AbuseIPDB, Spamhaus).
- Chyby: **false positive** (poplach bez útoku), **false negative** (přehlédnutý útok – horší). Obcházení detekce: fragmentace, šifrování, obfuskace, „low-and-slow“.

### 4.4 Jak pracuje antivirový program?
1. **Detekce signatur** – databáze hašů/bajtových vzorů známého malwaru; kontrola souborů při přístupu (on-access/real-time), na vyžádání, plánovaně; rychlé a spolehlivé u známých vzorků, bezmocné proti novému nebo **polymorfnímu/metamorfnímu** malwaru (při každé infekci mění svůj kód; zašifrované tělo s měnícím se dešifrátorem).
2. **Heuristická analýza** – statická: hledá podezřelé struktury kódu, instrukce, packery, importy (např. kód, který zapisuje do jiných spustitelných souborů, vypíná zabezpečení); generické signatury pro rodiny malwaru.
3. **Behaviorální / dynamická analýza** – sleduje běžící programy (volání API: hromadné šifrování souborů → ransomware, vkládání kódu do procesů, změny klíčů autorun v registrech, keyloggerové hooky); může proces zastavit a změny vrátit.
4. **Sandboxing / emulace** – spustí podezřelý soubor v izolovaném virtuálním prostředí a před povolením sleduje jeho chování.
5. **Cloudová reputace a ML** – haš souboru se pošle do cloudu výrobce, reputace podle rozšířenosti/stáří, klasifikátory strojového učení; **AMSI** kontroluje skripty (PowerShell) po deobfuskaci.
6. Akce: karanténa, léčení/dezinfekce, smazání; kontroluje také e-maily, webový provoz, výměnná média, paměť, boot sektory.
- Omezení: zero-day útoky, bezsouborový (*fileless*) malware, falešné poplachy, samotný AV má vysoká oprávnění → útočná plocha; malware se ho snaží vypnout. Moderní nástupce = **EDR**.

### Osnova odpovědi
Definice proxy (L7, dvě spojení) → dopředná (použití, transparentní, TLS interception) → reverzní (ukončení TLS, LB, WAF) → tabulka proxy vs. NAT → IDS vs. IPS (pasivní/inline) → NIDS/HIDS (+ příklady, fail2ban) → metody detekce + FP/FN → metody antiviru.

### Pravděpodobné doplňující otázky
- *Dokáže IDS analyzovat HTTPS?* Jen metadata, pokud se TLS nezachytává / IDS neběží na hostiteli.
- *Proč je falešný poplach u IPS horší než u IDS?* Blokuje legitimní provoz.
- *Je NAT firewall?* Ne, ale poskytuje implicitní filtrování příchozího provozu.

---

[← Předchozí](03-single-sign-on.md) · [Obsah](README.md) · [Další →](05-vpn.md)
