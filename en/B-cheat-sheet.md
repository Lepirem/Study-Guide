[← Previous](A-nia-login.md) · [Contents](README.md) · [🇨🇿 Česká verze](../cs/B-cheat-sheet.md)

# Appendix B – Numbers & facts cheat sheet

- **Security strength**: RSA-2048 = 112 b; RSA-3072 = 128 b; P-256/X25519/Ed25519 = 128 b; AES-128 = 128 b; SHA-256 collision = 128 b. Minimum today 112 b (until 2030), recommended 128 b.
- **Hash collision attack** ≈ 2ⁿ⁄² (birthday); preimage ≈ 2ⁿ.
- **AES**: block 128 b; keys 128/192/256; rounds 10/12/14. **DES**: block 64, key 56. **3DES**: 112-bit effective.
- **TOTP**: 30 s step, 6 digits, HMAC-SHA1 (RFC 6238); HOTP RFC 4226.
- **Ports**: SSH 22, HTTPS 443, LDAP 389, LDAPS 636, SMTP 25, submission 587 (STARTTLS), SMTPS 465, IMAPS 993, POP3S 995, DoT 853, IPsec IKE UDP 500 / NAT-T 4500, OpenVPN 1194, WireGuard 51820 (default).
- **Dates**: DH 1976, RSA 1977, DES 1977, Kerckhoffs 1883, Vernam 1917, Shannon 1949, BLP 1973, Biba 1977, SSH 1995/SSH-2 2006, TLS 1.2 2008, TLS 1.3 2018, AES 2001, SHA-3 2015, eIDAS 910/2014 effective 1.7.2016, eIDAS 2.0 2024/1183, ZKB 181/2014 → new ZKB (NIS2) 264/2025 Sb. effective 1.11.2025, Czech trust services law 297/2016 Sb., e-identification law 250/2017 Sb., NIST PQC standards Aug 2024 (FIPS 203/204/205), NIST SP 800-207 zero trust 2020, SAML 2.0 2005, OAuth 2.0 2012, OIDC 2014.
- **Incident reporting (NIS2)**: 24 h early warning, 72 h notification, 1 month final report.
- **Certificate max validity**: 398 days → 200 (2026) → 100 (2027) → 47 days (2029).
- **BLP**: no read up, no write down (confidentiality). **Biba**: no read down, no write up (integrity).
- **eIDAS LoA**: low / substantial (značná) / high (vysoká). **NIST**: IAL/AAL/FAL 1–3.

*Good luck at the exam!*

---

[← Previous](A-nia-login.md) · [Contents](README.md)
