[← Previous](04-proxy-servery-ids-a-ips.md) · [Contents](README.md) · [Next →](06-bezpecnost-informaci-analyza-rizik.md) · [🇨🇿 Česká verze](../cs/05-vpn.md)

# 5. VPN

> *Základní typy VPN – Remote access, Public VPN, Site-to-Site, Mesh VPN. Protokoly pro VPN. VPN a soukromí na internetu. Tor network.*

### 5.1 What is a VPN
**Virtual Private Network** – an encrypted (and authenticated) **tunnel** over an untrusted network (internet) that makes remote devices/networks behave as if they were connected to the same private network. Provides **confidentiality, integrity, authentication of endpoints**, and access to internal resources. Tunnelling = encapsulating packets of one network inside packets of another.

### 5.2 Types
1. **Remote access VPN** – individual users (laptop, phone) connect to the corporate/school network (VŠE VPN, home office). VPN client on the device ↔ VPN concentrator/gateway. Full tunnel (all traffic via company) vs. **split tunnel** (only company subnets). User authentication (password+MFA, certificate).
2. **Site-to-site VPN** – connects whole networks (branch office ↔ headquarters) router-to-router/firewall-to-firewall; users don't run any client. Typically IPsec. Hub-and-spoke topology.
3. **Public / commercial VPN (consumer VPN)** – services like NordVPN, ProtonVPN, Mullvad: user's traffic goes through the provider's server to the internet. Purpose: hide traffic from the local network/ISP, change apparent IP/location (geo-blocking), protect on public Wi-Fi. *Not* for accessing a private network.
4. **Mesh VPN (peer-to-peer overlay)** – every node can talk directly to every other node; coordination server distributes keys and handles NAT traversal, data goes directly peer-to-peer. Examples: **Tailscale**, ZeroTier, Nebula, Netmaker (often on WireGuard). Good for zero-trust style networks, no central bottleneck.

### 5.3 VPN protocols
| Protocol | Layer | Notes |
|---|---|---|
| **IPsec** | L3 (network) | IETF standard. **IKEv2** (key exchange, authentication by certificates/PSK/EAP), **ESP** (encryption+integrity), AH (integrity only, incompatible with NAT). Modes: **transport** (protects payload host-to-host) and **tunnel** (whole original IP packet encapsulated – site-to-site). Complex, NAT traversal via UDP 4500. Built into OSs. |
| **OpenVPN** | user space, TLS-based | Uses TLS for key exchange/auth (certificates), custom data channel; UDP or TCP (can run on 443 to pass firewalls); tun (L3) / tap (L2). Mature, flexible, slower. |
| **WireGuard** | L3, UDP | Modern, ~4000 lines of code, in Linux kernel; fixed crypto (Curve25519, ChaCha20-Poly1305, BLAKE2s, Noise protocol framework); keys like SSH (public key per peer); fast, simple; stateless-looking, no built-in user auth/dynamic IP assignment. |
| **SSL/TLS VPN** | | Cisco AnyConnect/OpenConnect, Fortinet, GlobalProtect – over HTTPS, also clientless (web portal). |
| **L2TP/IPsec** | L2 tunnel + IPsec | L2TP itself has no encryption. Legacy. |
| **PPTP** | | **Broken** (MS-CHAPv2) – never use. |
| **SSH tunnels** | | `ssh -L/-R/-D` port forwarding, SOCKS proxy; poor man's VPN. |
| GRE, VXLAN | | Tunnels without encryption (often combined with IPsec). |

### 5.4 VPN and privacy on the internet
- VPN **moves trust** from your ISP/local network to the **VPN provider** – the provider sees all your (unencrypted) traffic metadata and your real IP. "No-logs" claims must be trusted (audits, jurisdiction).
- Protects against: local Wi-Fi eavesdroppers, ISP seeing visited domains, IP-based geolocation by websites.
- Does **not** protect against: tracking by cookies, browser fingerprinting, logged-in accounts (Google knows it's you), malware, phishing; DNS/WebRTC/IPv6 leaks if misconfigured; the VPN provider itself. **VPN ≠ anonymity.**
- With HTTPS everywhere, the extra value of VPN on public Wi-Fi is smaller (metadata/DNS only).

### 5.5 Tor (The Onion Router)
- Anonymity network, volunteer-run relays (~7000). **Onion routing**: client chooses a **circuit of 3 relays** – **guard (entry)**, **middle**, **exit** – and encrypts the data in 3 layers (onion), each relay removes one layer with its own key (negotiated via ntor DH handshake per hop).
  - Guard knows your IP but not destination; exit knows destination but not you; middle knows neither. **No single relay knows both.**
  - Circuits change ~every 10 min; directory authorities publish the consensus of relays.
- **Onion services** (.onion, v3 – address = ed25519 public key): server is hidden too; rendezvous point, end-to-end encrypted, self-authenticating addresses.
- **Tor Browser** – hardened Firefox: uniform fingerprint, no plugins, NoScript, isolates circuits per site, clears data.
- **Bridges / pluggable transports** (obfs4, Snowflake, meek) – circumvent censorship of Tor.
- Limitations: **exit node sees unencrypted traffic** (use HTTPS); slow; **traffic correlation by a global adversary** who sees both ends (timing analysis); user mistakes (logging in to personal accounts, downloading documents opened outside Tor); exit IPs often blocked/CAPTCHAs; malicious relays.
- VPN vs. Tor: VPN = one trusted provider, fast, privacy from local network; Tor = distributed trust, anonymity, slower.

### Answer skeleton
Definition (tunnel, CIA) → 4 types with examples → protocols (IPsec modes/IKE/ESP, OpenVPN, WireGuard, legacy PPTP) → privacy: moves trust, what it does/doesn't protect → Tor: 3 relays, onion encryption, who knows what, onion services, limits.

### Likely follow-ups
- *Difference IPsec transport vs tunnel mode?*
- *Why does Tor use 3 hops and not 1 or 2?* 1 = relay knows both; 2 = guard and exit could be correlated easily/exit learns guard; 3 is compromise between anonymity and latency.
- *Does VPN make me anonymous?* No.

---

[← Previous](04-proxy-servery-ids-a-ips.md) · [Contents](README.md) · [Next →](06-bezpecnost-informaci-analyza-rizik.md)
