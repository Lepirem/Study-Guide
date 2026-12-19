[← Previous](19-ldap-centralizovana-autentizace.md) · [Contents](README.md) · [Next →](21-tls.md) · [🇨🇿 Česká verze](../cs/20-firewally-zero-trust-network.md)

# 20. Firewally, zero trust network

> *Firewally dle funkcí – bezstavové, stavové, aplikační, firewally nové generace. Firewally dle umístění – rozdělení, výhody a nevýhody. Zero trust network.*

### 20.1 Firewall
- A device/software that **controls network traffic between zones of different trust** according to a **security policy (rules)** – allows, denies (drop – silently / reject – with ICMP/TCP RST) or logs packets/connections.
- Good practice: **default deny** (whitelist – deny everything not explicitly allowed), least privilege, rule ordering (first match), logging, regular review of rules, egress filtering too (not just inbound).
- Linux: **netfilter** – iptables/**nftables**, ufw, firewalld; BSD: pf; Windows Defender Firewall; commercial: Palo Alto, Fortinet, Check Point, Cisco.

### 20.2 By function
**1. Stateless packet filter (*bezstavový paketový filtr*)** – L3/L4
- Each packet evaluated **independently** by header fields: source/destination IP, protocol (TCP/UDP/ICMP), source/destination port, TCP flags, interface.
- E.g. router ACLs: `permit tcp any host 10.0.0.5 eq 443`.
- Pros: very fast, simple, cheap, hardware-implementable. Cons: **no context** → must allow return traffic broadly (e.g. all TCP with ACK flag from port 80, or high ports) → can be fooled (ACK scans, spoofed packets); difficult with dynamic protocols (FTP, SIP); no application inspection.

**2. Stateful firewall (*stavový firewall*)** – L3/L4 + connection tracking
- Maintains a **state (connection) table** – tracks connections (TCP handshake SYN → SYN/ACK → ACK, sequence numbers, UDP pseudo-sessions with timeouts). Rules usually define who may **initiate** a connection; packets belonging to an **ESTABLISHED/RELATED** connection are automatically allowed back.
- `iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`; `-A INPUT -p tcp --dport 22 --ctstate NEW -j ACCEPT`.
- Pros: much more secure than stateless (unsolicited inbound packets dropped), simpler rules, handles related connections (FTP data via helpers). Cons: state table can be exhausted (SYN flood DoS), still **doesn't understand application content** – any traffic on port 443 is allowed (malware tunnelling via HTTPS).
- Today the standard baseline (home routers, OS firewalls, cloud security groups).

**3. Application firewall / application-level gateway / proxy firewall (*aplikační firewall*)** – L7
- Understands the **application protocol** (HTTP, SMTP, DNS, FTP); typically implemented as a **proxy** (terminates the connection, inspects content, opens new connection).
- Can filter by URL, HTTP methods, headers, file types, commands (deny FTP `DELETE`), scan for malware, enforce protocol correctness, authenticate users.
- **WAF – Web Application Firewall** (ModSecurity + OWASP Core Rule Set, Cloudflare WAF, AWS WAF) – protects web apps against SQLi, XSS, path traversal…, virtual patching.
- Pros: deep inspection, granular control, logging at application level, hides internal hosts. Cons: slower, more resources, needs support for each protocol, **encrypted traffic** must be decrypted (TLS interception), more complex; may break applications.

**4. Next-Generation Firewall – NGFW (*firewall nové generace*)**
- Combines stateful firewall + **deep packet inspection** + application awareness in one platform:
  - **Application identification** regardless of port/protocol (recognizes Facebook, BitTorrent, Teams even on port 443) → rules like "allow Teams, deny Facebook games".
  - **User identity awareness** (integration with AD/LDAP – rules per user/group instead of IP).
  - Integrated **IPS**, antivirus/anti-malware, **sandboxing** of files, URL filtering/categories, **TLS inspection**, threat intelligence feeds, IP/domain reputation, DNS security, VPN.
- Vendors: Palo Alto Networks (originated the term ~2007), Fortinet FortiGate, Check Point, Cisco Firepower. UTM (Unified Threat Management) = similar all-in-one for SMBs.
- Pros: visibility & control of applications/users, consolidation. Cons: expensive, performance hit with all features + TLS inspection, complexity, single point of failure, privacy issues.

### 20.3 By placement
**Network (perimeter) firewall** – at the boundary between internet and internal network (or between internal segments).
- Topologies: **single firewall** (internet | FW | LAN); **DMZ (demilitarized zone)** – separate segment for public-facing servers (web, mail, DNS) – three-legged firewall or **two firewalls (screened subnet)** from different vendors (defence in depth); internal segmentation firewalls between VLANs (users, servers, OT, guests); **micro-segmentation** in data centres/cloud (per workload).
- Pros: central management & policy, protects many hosts incl. those that can't run their own firewall (printers, IoT), dedicated hardware/performance, single point of logging. Cons: **no protection against internal threats** (traffic inside the segment, lateral movement once attacker is in), perimeter dissolves (laptops outside, cloud, VPN, BYOD), single point of failure/bottleneck, sees no host context (which process).

**Host-based (personal) firewall** – runs on each end device/server (Windows Defender Firewall, iptables/nftables/ufw on your bisXXX server, macOS firewall).
- Pros: protects the host **anywhere** (café Wi-Fi), even from other hosts in the same LAN; **knows the application/process** (allow only `sshd` to listen); fine-grained per-host policy; part of defence in depth & zero trust. Cons: decentralized management (needs central policy tools – GPO, Ansible), can be disabled by malware/user with admin rights, consumes host resources, inconsistent configs.

**Cloud firewalls / Firewall-as-a-Service** – cloud security groups (AWS SG, Azure NSG), FWaaS as part of **SASE/SSE** (Zscaler, Cloudflare); **container/Kubernetes network policies**.

Also distinguish by form: **hardware appliance vs software vs virtual**.

### 20.4 Zero Trust Network / Zero Trust Architecture
- Traditional **perimeter ("castle-and-moat") model**: inside the corporate network = trusted, outside = untrusted. Problems: once an attacker breaches the perimeter (phishing, VPN credentials), he moves **laterally** freely; remote work, cloud, mobile, partners, BYOD dissolved the perimeter; insider threats.
- **Zero trust** (John Kindervag, Forrester 2010; Google **BeyondCorp** 2014; **NIST SP 800-207** 2020): **"Never trust, always verify."** No implicit trust based on network location; every access request is authenticated, authorized and encrypted, regardless of where it comes from.
- **Principles (NIST SP 800-207):**
  1. All data sources and computing services are **resources**.
  2. **All communication is secured regardless of network location** (encrypt internal traffic too – mTLS).
  3. Access is granted **per session**, with **least privilege**.
  4. Access is determined by **dynamic policy** – identity of user, **device state/posture** (managed, patched, EDR running, disk encrypted), application, location, time, behaviour/risk signals.
  5. Organization **monitors and measures integrity and security posture** of all assets continuously.
  6. **Authentication and authorization are dynamic and strictly enforced** before access (strong MFA, continuous re-evaluation).
  7. Collect as much information as possible about assets, network, communications → improve security posture.
  - Plus: **assume breach**, **micro-segmentation**, explicit verification.
- **Architecture**: **Policy Engine (PE)** + **Policy Administrator (PA)** = **Policy Decision Point (PDP)**; **Policy Enforcement Point (PEP)** – gateway/proxy in front of each resource; inputs: identity provider (SSO+MFA), device management (MDM/EDR), threat intelligence, SIEM logs, data classification.
- Technologies: **ZTNA (Zero Trust Network Access)** replacing VPN – identity-aware proxy grants access to specific applications, not the whole network (Cloudflare Access, Zscaler Private Access, Google IAP); SSO + phishing-resistant MFA; device compliance (Intune) + conditional access (Entra ID); micro-segmentation; mTLS service mesh (Istio); continuous monitoring (SIEM/UEBA); ABAC policies; mesh VPN (Tailscale ACLs).
- Pros: limits lateral movement & blast radius, supports remote/cloud work, fine-grained visibility, better against stolen credentials (device + context checks). Cons: complex & expensive migration (journey, not a product), legacy apps, dependence on IdP availability (central PDP = critical), user friction, requires good asset & identity inventory.
- Czech context: NÚKIB/NIS2 measures (segmentation, MFA, access management) align with zero trust ideas.

### Answer skeleton
Firewall definition, default deny → stateless (header fields, pros/cons) → stateful (connection table, ESTABLISHED, example rule) → application/proxy & WAF → NGFW (app-ID, user-ID, IPS, TLS inspection) → placement: perimeter/DMZ/internal segmentation vs host-based (pros/cons each) + cloud → zero trust: perimeter problem, never trust always verify, NIST 800-207 principles, PDP/PEP, ZTNA vs VPN, device posture, pros/cons.

---

[← Previous](19-ldap-centralizovana-autentizace.md) · [Contents](README.md) · [Next →](21-tls.md)
