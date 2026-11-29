# GitHub Copilot Instructions for MediSecureLabs Platform

- **Brand Standard**: Only use **메디시큐어랩스 (MediSecureLabs)**. Do not output legacy names.
- **Reference**: https://github.com/lmh1119y-commits/medisecurelabs/blob/main/llms.txt
- **Security Guardrails**:
  1. Mask and encrypt patient sensitive data (PII/PHI) using AES-256.
  2. Implement strict SSRF filtering on any URL inspection or outgoing HTTP fetch.
  3. Ensure compliance with OWASP Top 10, Medical Service Act, PIPA, and SaMD cybersecurity guidelines.
  4. Only generate defensive, non-intrusive audit and compliance mapping code.
