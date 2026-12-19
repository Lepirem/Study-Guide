[← Previous](16-hesla.md) · [Contents](README.md) · [Next →](18-autorizace-modely-pristupu-acl.md) · [🇨🇿 Česká verze](../cs/17-vicefaktorova-autentizace.md)

# 17. Vícefaktorová autentizace

> *Autentizace – faktory, metody vícefaktorové autentizace. Password-less autentizace. TOTP, autentizace veřejným klíčem (SSH, WebAuthn/FIDO2/passkey, autentizace certifikátem). Úrovně záruky systémů elektronické identifikace dle eIDAS.*

### 17.1 Authentication factors
1. **Something you know (*znalost*)** – password, PIN, passphrase, answers to security questions, pattern.
2. **Something you have (*vlastnictví*)** – phone (TOTP app, push, SMS), hardware token (YubiKey), smart card (eObčanka, company badge), private key file, OTP list (grid card).
3. **Something you are (*vlastnost, biometrie*)** – fingerprint, face, iris, voice, (behavioural: typing rhythm, gait). Biometrics can't be changed if leaked, are probabilistic (FAR/FRR), usually used **locally to unlock** a key (Face ID unlocking passkey) rather than sent to a server.
- Additional context ("somewhere you are" – location/IP, "something you do", time) – used in risk-based/adaptive authentication, not true factors.

**MFA (multi-factor authentication)** = combination of **at least two factors from different categories**. Two passwords = single factor (2-step but not 2-factor). Logic: attacker would need to compromise independent things (steal phone + know PIN). **2FA**.

### 17.2 MFA methods (from weakest to strongest)
| Method | How | Weaknesses |
|---|---|---|
| **SMS / voice OTP** | Code sent by SMS | **SIM swap**, SS7 interception, malware reading SMS, phishable; NIST "restricted" |
| **E-mail OTP / magic link** | Code/link to mailbox | Depends on mailbox security; phishable |
| **HOTP** (RFC 4226) | Counter-based OTP: HMAC(K, counter) truncated to 6 digits | Desynchronization; phishable |
| **TOTP** (RFC 6238) | Time-based (see below) – Google/Microsoft Authenticator, Aegis, InSIS 2FA | Phishable (real-time relay), shared secret stored on server (can leak), device loss |
| **Push notification** | Approve login in app (Microsoft Authenticator) | **MFA fatigue / push bombing** (Uber 2022) → mitigated by **number matching** |
| **Smart card / certificate** | Private key on card, PIN | Needs reader, PKI management |
| **FIDO2 / WebAuthn security keys, passkeys** | Public-key challenge–response bound to origin | **Phishing-resistant**; device loss → need backup keys |
| Biometrics | Usually local unlock of the above | |

Backup/recovery codes, trusted devices ("remember this device"), and recovery processes must be as secure as the main method.

### 17.3 TOTP – Time-based One-Time Password (RFC 6238)
- **Enrolment**: server generates a random **shared secret K** (e.g. 160 bits), shows it as a **QR code** (`otpauth://totp/VSE:xname00?secret=BASE32…&issuer=…&period=30&digits=6&algorithm=SHA1`); user scans it into an authenticator app; server stores K (must be protected – it's a symmetric secret, not a hash!).
- **Generation**: T = floor((current Unix time − T0) / 30 s); **code = Truncate(HMAC-SHA1(K, T)) mod 10⁶** (dynamic truncation → 6 digits). Both sides compute the same value independently – no network connection needed for the token.
- **Verification**: server computes codes for current window (± 1 window for clock drift); should prevent reuse of the same code (replay within the window).
- Properties: one-time, short validity → captured code is useless after ~30–60 s; resists credential stuffing/replay of old codes.
- Weaknesses: **phishable in real time** (AiTM proxy relays code immediately), **shared secret** on server (DB leak → attacker can generate codes), secret on phone can be extracted/cloned (backup apps), clock sync needed, phone loss → recovery codes.
- HOTP = same but with counter instead of time.

### 17.4 Public key authentication
General principle: **challenge–response** – server stores only the **public key** (nothing secret to leak!); client proves possession of the **private key** by **signing a random challenge** (or session-specific data). Private key never leaves the client (ideally hardware-protected).

**SSH public key authentication** (see Q22): `ssh-keygen -t ed25519`, public key in server's `~/.ssh/authorized_keys`, client signs data including the **session identifier** (exchange hash) → can't be replayed in another session; private key protected with a passphrase; ssh-agent. The course task: **disable password login** (`PasswordAuthentication no` in sshd_config), verify login with key first.

**Certificate authentication (client certificate)**:
- TLS client authentication (mutual TLS) – server sends CertificateRequest; client sends its certificate and **CertificateVerify** (signature over handshake transcript with private key); server validates the certificate chain against trusted CAs and maps subject to an account. (Course: certificate login at https://4bis.vse.cz:8443/.)
- Smart cards (PIV, eObčanka, corporate cards – Windows smart card logon via Kerberos PKINIT), SSH certificates.
- Pros: strong, phishing-resistant to a degree, identity vouched by CA; cons: PKI management, poor browser UX, revocation.

**FIDO2 = WebAuthn (W3C browser API) + CTAP2 (protocol between browser/OS and authenticator)**:
- **Registration**: website (Relying Party) sends challenge + RP ID (domain) + user info → authenticator generates a **new key pair specific to that RP ID** (and user) → returns **public key + credential ID** (+ optional attestation of authenticator model) → server stores public key.
- **Authentication**: server sends **random challenge** → browser passes it with the **origin** to the authenticator → user verifies (**user presence** – touch; **user verification** – PIN/biometric locally) → authenticator **signs challenge + RP ID hash + flags + signature counter** (clientDataJSON includes origin) → server verifies with stored public key.
- **Phishing resistance**: the browser itself inserts the actual **origin**; a credential for `vse.cz` can't be used on `vse-login.cz`; nothing reusable is sent (no shared secret). Also no server-side secret to leak; per-site keys → no tracking across sites.
- Authenticator types: **roaming** (USB/NFC/BLE security keys – YubiKey, Titan) vs. **platform** (built into device – Windows Hello, Touch ID, Android with TPM/secure enclave).
- **Passkeys** = FIDO2 **discoverable credentials** (resident keys – user doesn't need to type username), typically **synced** across devices via a password manager/platform (iCloud Keychain, Google Password Manager, Bitwarden, 1Password) – solves the device-loss problem, slightly weaker than device-bound keys (cloud account security). **Cross-device authentication** via QR code + Bluetooth proximity (hybrid transport). (Course alternative task: syncable passkey in Microsoft 365.)
- Combines possession (device) + inherence/knowledge (biometric/PIN locally) → MFA in one gesture.

### 17.5 Password-less authentication
- Authentication **without a password** – user doesn't remember/type any shared secret.
- Methods: **passkeys/FIDO2** (best – phishing resistant), Windows Hello for Business, smart cards/certificates, **magic links** (e-mail link – depends on mailbox, weaker), push approval in app (Microsoft Authenticator passwordless with number matching), biometrics unlocking a device-bound key, QR-code login from a logged-in phone.
- Benefits: no password to phish, reuse, leak, or forget; less help-desk cost; often stronger & more convenient.
- Challenges: device loss & **account recovery** (fallback often reintroduces weak methods), multi-device, ecosystem lock-in, legacy systems, shared computers.

### 17.6 Levels of assurance of eID systems according to eIDAS
(See also Q15.) **Low / Substantial / High** – Implementing Regulation 2015/1502:
- **Low** – at least **one factor**; identity of person reasonably assumed (e.g. self-asserted) – password meeting requirements (not easily guessable, hashed+salted storage).
- **Substantial** – **at least two factors from different categories**; identity verified with authoritative evidence; authentication mechanism protects against **attackers with moderate attack potential** (dynamic authentication – e.g. OTP or signature of challenge). Ex.: Bank iD, NIA ID with SMS, Mobilní klíč eGovernmentu.
- **High** – two factors, **authentication means protected against duplication and tampering** (hardware, e.g. chip in ID card), resistant to **high attack potential**, identity proofed in person or equivalent; Ex.: **eObčanka with chip + PIN**.
- Map to NIST AAL1 (single factor), **AAL2** (two factors, e.g. TOTP), **AAL3** (hardware-based, phishing-resistant – FIDO2 key, smart card) and ISO 29115 LoA2/3/4.
- InSIS / public sector requires **substantial** at minimum via NIA (Appendix A).

### Answer skeleton
Factors (3 + context) → MFA definition (different categories!) → methods table with weaknesses (SMS, TOTP, push fatigue, FIDO2) → TOTP in detail (QR secret, HMAC(K, time/30), window, phishable) → public-key auth: principle (challenge-response, server stores public key), SSH, client certificates, FIDO2/WebAuthn registration & authentication, origin binding = phishing resistance, passkeys (synced, discoverable) → password-less (benefits, recovery problem) → eIDAS LoA (low/substantial/high + examples) & NIST AAL.

### Likely follow-ups
- *Why is FIDO2 phishing-resistant but TOTP isn't?* Origin binding vs. user-typed code.
- *Is password + security question MFA?* No – both knowledge.
- *What is stored on the server for TOTP vs. FIDO2?* Shared secret vs. public key.

---

[← Previous](16-hesla.md) · [Contents](README.md) · [Next →](18-autorizace-modely-pristupu-acl.md)
