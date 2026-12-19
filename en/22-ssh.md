[← Previous](21-tls.md) · [Contents](README.md) · [Next →](A-nia-login.md) · [🇨🇿 Česká verze](../cs/22-ssh.md)

# 22. SSH

> *SSH – historie, použití, struktura protokolu. Autentizace serveru (model důvěry). Autentizace uživatele pomocí hesla a klíče, porovnání, výhody a nevýhody.*

*(Course literature: https://4bis.vse.cz/texty/20_ssh.html and 26_ssh_server.html – read them; the examiner likes references to the exercise where you set up key login and disabled password login on bisXXX.vse.cz.)*

### 22.1 History
- **1995 – SSH-1** by **Tatu Ylönen** (Helsinki University of Technology) after a password-sniffing attack on the university network; replacement for insecure **telnet, rlogin, rsh, rcp, FTP** (all sent passwords in plaintext; rsh trusted IP addresses/hostnames). Founded SSH Communications Security.
- SSH-1 had design flaws (CRC-32 integrity → insertion attacks) → **SSH-2 (2006, RFC 4250–4254)** – redesigned, incompatible, IETF standard. SSH-1 is obsolete/removed.
- **OpenSSH (1999, OpenBSD project)** – free implementation, dominant today; in Windows 10/11 as built-in client/server since 2018. Others: PuTTY (Windows client – uses .ppk keys), Dropbear (embedded), libssh, Bitvise.
- Modern developments: Ed25519 keys (2014), FIDO/U2F hardware-backed keys (`ed25519-sk`, 2020), deprecation of `ssh-rsa` with SHA-1 signatures (OpenSSH 8.8, 2021 – rsa-sha2-256/512 still OK), post-quantum hybrid key exchange (`sntrup761x25519-sha512` default since 9.0, **`mlkem768x25519-sha256` default since OpenSSH 10.0, 2025**), **DSA removed** (10.0), Terrapin attack (2023, prefix truncation, fixed with "strict kex").

### 22.2 Uses
- **Remote shell / command execution** (`ssh user@bis123.vse.cz`, `ssh host 'uptime'`) – server administration.
- **File transfer**: **SCP**, **SFTP** (SSH File Transfer Protocol – subsystem), rsync over SSH, sshfs.
- **Port forwarding / tunnelling**: local `-L 8080:internal:80` (access internal service through SSH server), remote `-R` (expose local service to the server side), dynamic `-D 1080` (SOCKS proxy), `-J` **jump host/bastion** (ProxyJump), X11 forwarding (`-X`), agent forwarding (`-A` – risky on untrusted servers).
- **Git** over SSH (GitHub/GitLab), automation (Ansible), backups, **signing** git commits and files with SSH keys (`ssh-keygen -Y sign`), VPN-like tunnels (`-w`).

### 22.3 Protocol structure (SSH-2 – three layers over TCP port 22)
1. **Transport Layer Protocol (RFC 4253)** – runs over TCP:
   - **Version exchange** (`SSH-2.0-OpenSSH_9.6`).
   - **Algorithm negotiation** (KEXINIT) – key exchange (curve25519-sha256, mlkem768x25519…), host key algorithms (ssh-ed25519, ecdsa-sha2-nistp256, rsa-sha2-512), ciphers (chacha20-poly1305@openssh.com, aes256-gcm, aes128-ctr), MACs (hmac-sha2-256-etm), compression.
   - **Key exchange** – ephemeral **Diffie–Hellman / ECDH** → shared secret K and **exchange hash H** (hash of all exchanged values) → **H = session identifier**. Server **signs H with its host private key** → **server authentication** (+ forward secrecy).
   - Derivation of encryption & integrity keys; then all traffic encrypted & authenticated (binary packet protocol: length, padding, payload, MAC; sequence numbers). Periodic **rekeying** (after 1 GB / 1 h).
2. **User Authentication Protocol (RFC 4252)** – runs over the encrypted transport (`ssh-userauth` service): methods **publickey**, **password**, **keyboard-interactive** (OTP/PAM challenge – e.g. TOTP via PAM), **hostbased**, **gssapi-with-mic** (Kerberos), none. Server tells which methods can continue; multiple methods can be required (`AuthenticationMethods publickey,keyboard-interactive` → MFA).
3. **Connection Protocol (RFC 4254)** – multiplexes multiple logical **channels** over one connection: interactive session (shell, pty), exec (command), subsystems (sftp), port forwarding (direct-tcpip, forwarded-tcpip), X11, agent forwarding; flow control (window sizes), signals, exit status.

### 22.4 Server authentication – trust model
- Server has a **host key pair** (`/etc/ssh/ssh_host_ed25519_key` + `.pub`, also ECDSA/RSA) generated at installation.
- During key exchange the server signs the exchange hash with its host private key; client verifies the signature with the host public key → proves the server holds the private key. **But is this public key really the key of `bis123.vse.cz`?** → trust model:
- **TOFU – Trust On First Use** (default): at the first connection the client shows the **fingerprint**:
  ```
  The authenticity of host 'bis123.vse.cz (146.102.x.x)' can't be established.
  ED25519 key fingerprint is SHA256:abc123....
  Are you sure you want to continue connecting (yes/no/[fingerprint])?
  ```
  → user should **verify the fingerprint out-of-band** (admin gives it, web page over HTTPS, console `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`); on "yes" the key is saved in **`~/.ssh/known_hosts`** (hashed hostnames optionally). Later connections compare; if the key **changes**: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! … someone could be eavesdropping on you right now (man-in-the-middle attack)` → connection refused (StrictHostKeyChecking). Legit reasons: server reinstalled, key rotation, IP reused.
  - Weakness: **first connection** is vulnerable to MITM; users blindly type "yes" (and ignore warnings by deleting the line).
- **Better alternatives**: centrally distributed `/etc/ssh/ssh_known_hosts` (managed by admins/Ansible); **SSHFP DNS records** + DNSSEC (`VerifyHostKeyDNS yes`); **SSH certificates** – an internal SSH CA signs host keys (`@cert-authority *.vse.cz ssh-ed25519 AAAA…` in known_hosts) – hierarchical trust like PKI but simpler (no X.509); `UpdateHostKeys` (server announces new keys for rotation).
- No global CA in SSH by default → contrast with TLS (hierarchical PKI) — good point to compare.

### 22.5 User authentication
**Password authentication**
- Password sent **inside the encrypted channel** to the server, which verifies it against `/etc/shadow` (PAM). (Unlike telnet – not visible on the network.)
- Pros: nothing to set up or carry, works from any device, easy for beginners, familiar.
- Cons: **brute-force / dictionary attacks** from the internet (every public SSH server gets thousands of attempts per day – see `/var/log/auth.log`, `journalctl -u ssh`; mitigation fail2ban, rate limits); weak/reused passwords; **the server receives the plaintext password** → if you connect to a fake/compromised server (MITM after accepting wrong host key) the password is stolen and reusable elsewhere; phishing; can be shoulder-surfed/keylogged; automation requires storing passwords in scripts; no MFA by itself.

**Public key authentication**
- Generate key pair on the client: `ssh-keygen -t ed25519 -C "david@laptop"` → `~/.ssh/id_ed25519` (private, protect with **passphrase** – encrypted on disk) and `~/.ssh/id_ed25519.pub`.
- Put the public key on the server into `~/.ssh/authorized_keys` (`ssh-copy-id user@host`, or manually; permissions 700/600). Options per key: `from="IP"`, `command="…"`, `no-port-forwarding`, `restrict`, `expiry-time`.
- Protocol: client offers the public key → server checks it's in authorized_keys → client **signs data containing the session identifier H** (+ username, service) with the **private key** → server verifies signature with the stored public key. The signature is bound to this session → can't be replayed; private key **never leaves** the client.
- **ssh-agent** keeps decrypted keys in memory (enter passphrase once; `ssh-add`); **agent forwarding** convenient but risky (root on the remote server can use your agent).
- **Hardware-backed keys**: `ssh-keygen -t ed25519-sk` (FIDO2 security key – private key can't be extracted, requires touch), smart cards/PIV (PKCS#11), TPM.
- **SSH user certificates**: SSH CA signs user keys with validity & principals → no need to distribute authorized_keys to every server; short-lived certs.
- Pros: **resistant to brute force** (keys 256-bit+ security, not guessable), **nothing reusable is sent to the server** → a malicious server can't steal a credential usable elsewhere; one key for many servers without reuse risk; convenient (no typing with agent) & **automation** (scripts, git, Ansible – with restricted keys); can be combined: key + passphrase (two factors: have + know), hardware tokens; easy revocation per server (remove line).
- Cons: **private key file can be stolen** (malware, backups, lost laptop) – unencrypted key without passphrase = full access; key management at scale (who has keys where, offboarding, orphaned keys in authorized_keys, no expiry by default) → SSH CA; initial setup harder for beginners; lost key → locked out (need backup key/console); agent forwarding risk.

**Comparison summary:**
| | Password | Public key |
|---|---|---|
| Secret sent to server | Yes (encrypted channel, but server sees it) | No – only a signature |
| Brute-force | Vulnerable | Practically impossible |
| Phishing / fake server | Password stolen & reusable | Signature useless elsewhere (session-bound) |
| Theft | Guess/observe/keylog | Steal key file (+ passphrase) |
| Usability | Anywhere, no setup | Needs key on device, setup |
| Automation | Bad (stored passwords) | Good |
| Management | Central password policies via PAM/LDAP | Key distribution/rotation challenge; SSH CA |
| Server stores | Password hash | Public key (not secret) |

**Recommended server hardening (your exercise task):** in `/etc/ssh/sshd_config` (or a file in `/etc/ssh/sshd_config.d/`): `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin prohibit-password` (or `no`), `PubkeyAuthentication yes`, optionally `AllowUsers`, `AuthenticationMethods`; test with `sshd -t`; restart/reload `systemctl restart ssh(d)`; **test the key login in a new window before closing the current session**; verify by removing keys from agent – client should say *"Permission denied (publickey)"* with no password prompt. Plus fail2ban, keep OpenSSH updated, modern algorithms only (ssh-audit tool to test).

### Answer skeleton
History (Ylönen 1995 → SSH-2 2006, OpenSSH, replaces telnet/rsh; recent PQ kex) → uses (shell, SCP/SFTP, tunnels -L/-R/-D, jump hosts, git) → 3-layer structure (transport: negotiation, DH, exchange hash = session ID, host key signature, encryption/MAC; user auth methods; connection channels) → server authentication: host keys, TOFU + known_hosts, warning on change, verification options (SSHFP, SSH CA) vs TLS PKI → user auth: password (how, pros/cons) vs key (keygen, authorized_keys, signature over session ID, agent, passphrase, FIDO keys) → comparison table → hardening from exercise.

### Likely follow-ups
- *What does the client sign during key authentication?* Data containing session identifier (exchange hash), username, service, public key.
- *Why does a key not leak to a malicious server?* Only a signature bound to the session is sent.
- *What happens when the host key changes?* Warning, connection refused; verify before updating known_hosts.
- *How did you verify that password login is disabled?*

---

[← Previous](21-tls.md) · [Contents](README.md) · [Next →](A-nia-login.md)
