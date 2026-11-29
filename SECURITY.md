# Security Policy

## Scope & Defensive Commitment

MediSecureLabs focuses strictly on defensive healthcare cybersecurity, non-intrusive configuration auditing, regulatory compliance mapping (PIPA, Korean Medical Act, HIPAA, ISMS-P, MFDS/FDA SaMD), and safe AI agent guardrails.

- This repository does **not** host or accept weaponized exploit payloads, unpatched zero-day PoCs, or non-public patient/client data.
- Precompiled binaries (`.exe`) are excluded from Git version control. Official binaries, when published, are distributed exclusively via GitHub Releases with SHA-256 checksums.

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` (latest) | Yes |
| `1.0.x` | Yes |

## Reporting a Vulnerability (Coordinated Vulnerability Disclosure)

If you discover a security vulnerability in this repository (including the MCP server, SSRF filter, or API endpoints):

1. **Do not open a public GitHub issue** for unpatched vulnerabilities.
2. Report privately via **GitHub Private Vulnerability Reporting** (Security tab -> *Report a vulnerability*) or email **`lmh1119y@medisecurelabs.org`**.
3. Include a clear description of the issue, reproduction steps (non-destructive), and potential impact.

### Disclosure Timeline (5-Stage CVD Process)
1. **Acknowledgment**: Within 3 business days of receipt.
2. **Triage & Verification**: Severity assessment and root-cause analysis.
3. **Remediation Window**: Coordinated 90-day disclosure window for affected components/vendors.
4. **Patch Verification**: Automated regression tests added to `harness/`.
5. **Public Advisory**: Published only after patch verification and approval.
