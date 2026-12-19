[← Previous](03-single-sign-on.md) · [Contents](README.md) · [Next →](05-vpn.md) · [🇨🇿 Česká verze](../cs/04-proxy-servery-ids-a-ips.md)

# 4. Proxy servery, IDS a IPS

> *Forwarding a reverse proxy servery. Rozdíl mezi proxy a NAT. IDS na síti a počítačích (HIDS), IPS. Jak pracuje antivirový program?*

### 4.1 Proxy server
An intermediary that **terminates the connection** from the client and **opens a new connection** to the target on the client's behalf, working at the **application layer** (L7) – it understands the protocol (HTTP, SMTP, DNS…).

**Forward proxy (*dopředná proxy*)** – sits in front of **clients** (company/school network), clients connect to the internet through it.
- Uses: content filtering (blocking categories, malware sites), **caching** (Squid), access control & authentication of users, logging/auditing, **hiding internal addresses**, bandwidth control, DLP, antivirus scanning of downloads.
- Explicit (configured in browser/PAC/WPAD) vs. **transparent** (traffic redirected by router/firewall).
- HTTPS: proxy sees only `CONNECT host:443` (domain via SNI) unless it does **TLS interception** (MITM with a company root CA installed on clients) – privacy & security trade-off.
- Anonymizing proxies (hide client IP from server).

**Reverse proxy (*reverzní proxy*)** – sits in front of **servers**, clients on the internet think they talk to the server.
- Uses: **TLS termination** (certificates in one place), **load balancing**, caching/CDN (Cloudflare, Akamai), **WAF** (web application firewall – ModSecurity), hiding the backend topology, compression, DDoS mitigation, single entry point for many backend apps (routing by path/host), authentication gateway.
- Examples: nginx, HAProxy, Apache mod_proxy, Traefik, Cloudflare.

### 4.2 Proxy vs. NAT
| | Proxy | NAT |
|---|---|---|
| Layer | Application (L7) (SOCKS ≈ session L5) | Network/transport (L3/L4) |
| Connection | **Two separate connections** (client–proxy, proxy–server); proxy terminates TCP | **One connection**, packets are just rewritten (IP addresses/ports in headers) |
| Protocol awareness | Understands the protocol, can inspect/modify content, cache, authenticate users, log URLs | Doesn't understand content (except ALG helpers like FTP) |
| Client config | Often explicit configuration | Transparent to clients |
| Purpose | Security, filtering, caching | Primarily address saving (IPv4 shortage), side effect hides internal hosts |
| Performance | Heavier | Very fast |

NAT types: SNAT/masquerading (many internal → one public IP, PAT), DNAT/port forwarding (publish internal server). **NAT is not a security mechanism by design**, though it blocks unsolicited inbound connections as a side effect (stateful tracking).

### 4.3 IDS / IPS
- **IDS – Intrusion Detection System**: *monitors* and **alerts** (passive). Receives a copy of traffic (SPAN/mirror port, TAP) → no impact on network if it fails, but can't stop the attack.
- **IPS – Intrusion Prevention System**: **inline**, can **block/drop** packets, reset connections, block IP. Risk: false positives block legitimate traffic, latency, must be highly available (fail-open vs. fail-closed).

**By location:**
- **NIDS** (network-based) – analyses network traffic on a segment (Snort, **Suricata**, Zeek/Bro). Can't see inside encrypted traffic (only metadata, JA3/JA4 TLS fingerprints, SNI).
- **HIDS** (host-based) – runs on the host: monitors logs, **file integrity** (hashes of system files – AIDE, Tripwire, OSSEC/Wazuh), system calls, processes, registry, login attempts. Sees decrypted data and local events. Example from exercises: **fail2ban** (reads auth logs, bans IPs with many failed SSH logins – actually a simple HIPS).
- Modern: **EDR/XDR** (Endpoint Detection & Response), **SIEM** (central log correlation – Splunk, Elastic, Wazuh), SOC.

**Detection methods:**
1. **Signature-based (misuse detection)** – patterns of known attacks (byte strings, regexes, Snort rules). Precise, few false positives, but can't detect **zero-day** / modified attacks; needs updates.
2. **Anomaly-based (behavioural)** – learns a baseline of normal behaviour (traffic volumes, protocols, times) and alerts on deviations (statistics, ML). Detects unknown attacks, but **many false positives**, learning period, attacker can slowly poison baseline.
3. **Stateful protocol analysis / specification-based** – checks conformance to protocol specs.
4. **Reputation-based** – IP/domain blocklists (lecture: IP reputation, AbuseIPDB, Spamhaus).
- Errors: **false positive** (alarm without attack), **false negative** (missed attack – worse). Evasion: fragmentation, encryption, obfuscation, low-and-slow.

### 4.4 How does an antivirus work?
1. **Signature detection** – database of hashes/byte patterns of known malware; scanning files on access (on-access/real-time), on demand, scheduled; fast and reliable for known samples, useless against new or **polymorphic/metamorphic** malware (changes its code on every infection; encrypted body with changing decryptor).
2. **Heuristic analysis** – static: looks for suspicious code structures, instructions, packers, imports (e.g. code that writes into other executables, disables security); generic signatures for malware families.
3. **Behavioural / dynamic analysis** – monitors running programs (API calls: mass file encryption → ransomware, injecting into processes, changing autorun registry keys, keylogging hooks); may stop the process and roll back.
4. **Sandboxing / emulation** – runs suspicious file in an isolated virtual environment and observes behaviour before allowing it.
5. **Cloud reputation & ML** – file hash sent to vendor cloud, reputation by prevalence/age, machine-learning classifiers; **AMSI** scans scripts (PowerShell) after deobfuscation.
6. Actions: quarantine, cleaning/disinfection, deletion; also scans e-mail, web traffic, removable media, memory, boot sectors.
- Limits: zero-days, fileless malware, false positives, the AV itself has high privileges → attack surface; malware tries to disable it. Modern successor = **EDR**.

### Answer skeleton
Proxy definition (L7, two connections) → forward (uses, transparent, TLS interception) → reverse (TLS termination, LB, WAF) → proxy vs NAT table → IDS vs IPS (passive/inline) → NIDS/HIDS (+examples, fail2ban) → detection methods + FP/FN → antivirus methods.

### Likely follow-ups
- *Can IDS analyse HTTPS?* Only metadata unless TLS is intercepted / runs on host.
- *Why IPS false positive is worse than for IDS?* It blocks legitimate traffic.
- *Is NAT a firewall?* No, but provides implicit inbound filtering.

---

[← Previous](03-single-sign-on.md) · [Contents](README.md) · [Next →](05-vpn.md)
