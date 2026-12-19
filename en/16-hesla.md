[← Previous](15-identita-a-identifikace.md) · [Contents](README.md) · [Next →](17-vicefaktorova-autentizace.md) · [🇨🇿 Česká verze](../cs/16-hesla.md)

# 16. Hesla

> *Přihlašování heslem – výhody a nevýhody, jak ukládat hesla, doporučení pro používání hesel (pro správce, pro uživatele). Vektory útoku na hesla pro webovou aplikaci (např. InSIS). Správce hesel – jaké má mít vlastnosti, jak se má používat, proti kterým útokům pomůže?*

### 16.1 Password authentication – pros and cons
**Advantages:** simple to implement and understand, no hardware needed, cheap, works everywhere (any device, offline), easy to change, can be memorized (no physical theft), user-controlled.

**Disadvantages:** people choose **weak, predictable passwords** (123456, Summer2024!); **reuse** across services (one leak → **credential stuffing** elsewhere); **phishing** – the secret is typed into whatever page asks (not bound to the site); can be shared, observed (shoulder surfing), keylogged; server must store a verifier → leaks of databases; **forgotten passwords** → reset processes (often the weakest point), help-desk cost; the password is **transmitted to the server** at each login (server sees it in plaintext); single factor.

### 16.2 How to store passwords (server side)
- **Never in plaintext**; **never with reversible encryption** (the key would be on the same server); **not with a plain fast hash** (MD5/SHA-1/SHA-256 – GPUs compute billions per second; rainbow tables).
- Correct: **salted, slow, (memory-hard) password hashing function** – **Argon2id** (winner of Password Hashing Competition 2015, recommended by OWASP), **scrypt**, **bcrypt** (cost factor; 72-byte limit), **PBKDF2** (HMAC-SHA256 with ≥600,000 iterations – OWASP; FIPS compliant). yescrypt (modern Linux `/etc/shadow` – `$y$`), SHA-512 crypt (`$6$`).
  - **Salt (*sůl*)** – random unique value (≥ 16 bytes) per user, stored next to the hash. Purpose: same passwords → different hashes; defeats **rainbow tables / precomputation**; attacker must crack each hash separately.
  - **Work factor / cost (key stretching)** – makes each guess slow (~100 ms – 1 s) for the attacker, negligible for one login. Tunable as hardware improves.
  - **Memory-hardness** (Argon2, scrypt) – requires lots of RAM → hinders GPU/ASIC parallel cracking.
  - **Pepper** – optional secret key stored separately (HSM/config), e.g. HMAC before hashing → DB leak alone isn't enough.
- Stored format example: `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>`.
- Verification: recompute with stored salt/params, compare in constant time. Upgrade old hashes on next login.
- Better still: don't store password-equivalents at all (PAKE such as OPAQUE/SRP; passkeys).

### 16.3 Recommendations
**For administrators / developers (NIST SP 800-63B, NÚKIB, OWASP):**
- **Minimum length**: ≥ 8 (with MFA) – better **≥ 12–15** characters; allow long passwords (≥ 64) and **all characters incl. spaces and Unicode** (passphrases); no truncation.
- **No forced composition rules** (must contain uppercase+digit+symbol → leads to "Password1!") and **no periodic forced changes** – change only on suspicion of compromise (NIST, since 2017).
- **Check new passwords against blocklists** – breached passwords (**Have I Been Pwned – Pwned Passwords API with k-anonymity**), dictionaries, context words (service name, username). Strength meters like **zxcvbn** (the course has one at 4bis.vse.cz/…/zxcvbn).
- **Rate limiting / throttling**, progressive delays, temporary lockout (careful – DoS on accounts), CAPTCHA after failures; monitoring & alerting on brute-force/credential stuffing; IP reputation; fail2ban.
- **Offer/enforce MFA** (especially for admins and remote access), support password managers (allow paste, proper `autocomplete` attributes), passkeys.
- **Secure transport** – HTTPS only, HSTS; secure session handling after login (new session ID, HttpOnly/Secure cookies).
- Secure **reset process** – one-time, time-limited random token sent to verified channel; don't reveal whether account exists (generic messages); notify user of changes.
- Proper hashing (above); no default passwords; secure initial password delivery; no "security questions"; log authentication events.
- Disable password login where possible (SSH – your exercise task!).
**For users:**
- **Unique password for every service** (most important!) → only feasible with a **password manager**.
- Long passphrases (e.g. 4–6 random words – diceware ~ 13 bits/word) for things you must remember (master password, OS login).
- Enable **MFA** everywhere, especially e-mail (e-mail = reset key to everything).
- Never share passwords, beware of **phishing** (check the URL; password manager won't autofill on a fake domain), don't type passwords on untrusted devices.
- Check breaches (haveibeenpwned.com), change a password when compromised.
- Don't write passwords on sticky notes (but a paper in a safe at home is better than reuse).

### 16.4 Attack vectors on passwords for a web application (e.g. InSIS)
Think along the whole path **user → device → network → server → database → recovery**:
1. **Guessing / online brute-force** – trying many passwords on the login form; **password spraying** (one common password against many accounts – evades lockout) → mitigations: rate limiting, lockout, MFA, CAPTCHA, monitoring.
2. **Credential stuffing** – using username/password pairs leaked from other sites (reuse) → breached-password checks, MFA, anomaly detection.
3. **Phishing** – fake InSIS/VŠE login page (e-mail "your mailbox is full"), also **AiTM (adversary-in-the-middle) phishing** proxies (Evilginx) stealing passwords and session cookies, even bypassing TOTP → user awareness, phishing-resistant MFA (FIDO2/passkeys), password managers.
4. **Malware on user's device** – keyloggers, infostealers (steal saved browser passwords and session cookies), malicious browser extensions.
5. **Shoulder surfing, social engineering** (calling help desk pretending to be the student), password reuse at the computer lab, unlocked PCs, saved passwords on shared computers.
6. **Network eavesdropping / MITM** – if not HTTPS or SSL stripping (HSTS prevents), rogue Wi-Fi, TLS interception.
7. **Server-side compromise / database leak** – SQL injection, backup leak, insider → **offline cracking** of hashes (dictionary, rules, masks, brute-force, rainbow tables if unsalted – hashcat, John the Ripper) → proper hashing makes it slow.
8. **Logging/leakage** – passwords in server logs, URLs (GET parameters), error messages, analytics.
9. **Weak password reset / account recovery** – predictable reset tokens, reset via e-mail account compromised, security questions, SIM swap for SMS.
10. **Session attacks after login** – session hijacking via XSS (cookie theft), session fixation, CSRF – not password attacks per se but same result.
11. **Default/initial passwords** not changed (initial password based on birth number etc.).
12. **Clickjacking / UI attacks**, malicious autofill in XSS.
→ InSIS mitigations: HTTPS+HSTS, TOTP (InSIS supports TOTP 2FA), NIA login, login notifications, rate limiting.

### 16.5 Password manager (*správce hesel*)
**What it is:** an application storing credentials in an **encrypted vault** (database), protected by a **master password** (→ key derived by a slow KDF – PBKDF2/Argon2) and possibly another factor/device key; generates and auto-fills passwords. Types: local (**KeePass/KeePassXC** – .kdbx file, you sync it), cloud-synced (**Bitwarden**, 1Password, Proton Pass, Dashlane), built into browser/OS (Google Password Manager, iCloud Keychain, Firefox).

**Required properties:**
- Strong encryption (AES-256/ChaCha20) with **end-to-end / zero-knowledge** design – the provider can't decrypt the vault; key derived locally from master password with slow, salted KDF (high iterations / Argon2).
- **Strong random password generator**.
- **Auto-fill bound to the domain/origin** (URL matching) – won't fill on phishing domains; ideally fills only on user action.
- Multi-device sync (encrypted), backup/export, offline access, emergency access/recovery options.
- Support for **MFA on the vault**, TOTP storage (careful – mixing factors), **passkeys** storage.
- Breach monitoring (HIBP integration), reused/weak password reports.
- Open-source / independently audited code, good security track record, secure clipboard handling (auto-clear), auto-lock timeout.
- (LastPass 2022 breach – encrypted vaults stolen, users with weak master passwords/low iterations at risk – example of why KDF and master password matter.)

**How to use it:**
- Choose a **strong, unique master password** (long passphrase) that you never use anywhere else; **enable MFA** for the account.
- Generate **random unique password for every site** (e.g. 20+ chars), store everything in it.
- Let it auto-fill – **if it doesn't auto-fill, be suspicious (phishing)**.
- Keep it updated; lock it when away; protect the device (OS updates, disk encryption, no malware).
- Backup the vault / emergency kit; plan recovery (if master password forgotten → data lost in zero-knowledge design).
- Do not store the master password in it ;) Consider keeping MFA/TOTP for the most important accounts outside.

**Protects against:** password **reuse → credential stuffing**, **weak passwords → guessing/brute force/offline cracking**, **phishing** (domain-bound autofill), shoulder surfing/keylogging (partially – autofill instead of typing), forgetting passwords, writing passwords on paper.
**Does NOT protect against:** malware on the device (it can read the unlocked vault/memory/clipboard), compromised master password, server-side leaks of the target site (but limits damage to one site), AiTM real-time proxy phishing if the user manually copies the password, session hijacking. Creates a **single point of failure** (vault + master password) – hence MFA and strong master password.

### Answer skeleton
Pros/cons → storage (no plaintext/encryption/fast hash; salt, slow KDF, Argon2id/bcrypt/PBKDF2, pepper) → recommendations admins (NIST: length, no composition/expiry, blocklists, rate limiting, MFA) & users (unique, manager, passphrase, MFA) → attack vectors along the path (online guessing, spraying, stuffing, phishing/AiTM, malware, MITM, DB leak + offline cracking, reset) → password manager: properties, usage, what it protects vs. not.

---

[← Previous](15-identita-a-identifikace.md) · [Contents](README.md) · [Next →](17-vicefaktorova-autentizace.md)
