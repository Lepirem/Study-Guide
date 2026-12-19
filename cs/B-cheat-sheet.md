[← Předchozí](A-nia-login.md) · [Obsah](README.md) · [🇬🇧 English version](../en/B-cheat-sheet.md)

# Příloha B – Tahák: čísla a fakta

- **Síla zabezpečení**: RSA-2048 = 112 b; RSA-3072 = 128 b; P-256/X25519/Ed25519 = 128 b; AES-128 = 128 b; kolize SHA-256 = 128 b. Dnešní minimum 112 b (do roku 2030), doporučeno 128 b.
- **Útok na kolizi haše** ≈ 2ⁿ⁄² (narozeniny); vzor ≈ 2ⁿ.
- **AES**: blok 128 b; klíče 128/192/256; kola 10/12/14. **DES**: blok 64, klíč 56. **3DES**: efektivně 112 bitů.
- **TOTP**: krok 30 s, 6 číslic, HMAC-SHA1 (RFC 6238); HOTP RFC 4226.
- **Porty**: SSH 22, HTTPS 443, LDAP 389, LDAPS 636, SMTP 25, submission 587 (STARTTLS), SMTPS 465, IMAPS 993, POP3S 995, DoT 853, IPsec IKE UDP 500 / NAT-T 4500, OpenVPN 1194, WireGuard 51820 (výchozí).
- **Data**: DH 1976, RSA 1977, DES 1977, Kerckhoffs 1883, Vernam 1917, Shannon 1949, BLP 1973, Biba 1977, SSH 1995 / SSH-2 2006, TLS 1.2 2008, TLS 1.3 2018, AES 2001, SHA-3 2015, eIDAS 910/2014 účinné od 1. 7. 2016, eIDAS 2.0 2024/1183, ZKB 181/2014 → nový ZKB (NIS2) 264/2025 Sb. účinný od 1. 11. 2025, český zákon o službách vytvářejících důvěru 297/2016 Sb., zákon o elektronické identifikaci 250/2017 Sb., standardy NIST PQC srpen 2024 (FIPS 203/204/205), NIST SP 800-207 zero trust 2020, SAML 2.0 2005, OAuth 2.0 2012, OIDC 2014.
- **Hlášení incidentů (NIS2)**: prvotní hlášení do 24 h, hlášení do 72 h, závěrečná zpráva do 1 měsíce.
- **Maximální platnost certifikátů**: 398 dní → 200 (2026) → 100 (2027) → 47 dní (2029).
- **BLP**: no read up, no write down (důvěrnost). **Biba**: no read down, no write up (integrita).
- **Úrovně záruky eIDAS**: nízká / značná / vysoká. **NIST**: IAL/AAL/FAL 1–3.

*Hodně štěstí u zkoušky!*

---

[← Předchozí](A-nia-login.md) · [Obsah](README.md)
