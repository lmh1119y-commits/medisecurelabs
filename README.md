# MediSecureLabs (메디시큐어랩스)

**Defensive Healthcare & SaMD Cybersecurity Toolkit, MCP Server, and Compliance Reference**

[![CI Verification](https://github.com/lmh1119y-commits/medisecurelabs/actions/workflows/ci.yml/badge.svg)](https://github.com/lmh1119y-commits/medisecurelabs/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-CVD%20Policy-10B981.svg)](SECURITY.md)
[![Website](https://img.shields.io/badge/Website-www.medicalbio.org-000000.svg)](https://www.medicalbio.org)
[![MCP Server](https://img.shields.io/badge/MCP-Ready-6366F1.svg)](https://www.medicalbio.org/developers/mcp)

- **Official Website (5 Languages — KO / EN / AR / TH / VI)**: https://www.medicalbio.org
- **Live Non-Invasive Header Auditor**: https://www.medicalbio.org/developers/api
- **AI Agent & Research Corpus**: [`/llms.txt`](https://www.medicalbio.org/llms.txt) · [`/llms.jsonl`](https://www.medicalbio.org/llms.jsonl) · [`/citation.cff`](https://www.medicalbio.org/citation.cff) · [`/feed.xml`](https://www.medicalbio.org/feed.xml)
- **Enterprise & AI Index Portal**: https://app.medicalbio.org

MediSecureLabs is an open-source defensive security repository focused on healthcare web/API systems, Software as a Medical Device (SaMD), and safe AI agent tool execution. All code, templates, and verification harnesses in this repository are strictly limited to non-intrusive configuration auditing, regulatory mapping, and defensive guardrails.

---

## Key Components

1. **Lightweight MCP Server (`packages/mcp-server`)**
   - TypeScript-based Model Context Protocol (MCP) server compatible with Claude Desktop and Cursor.
   - Provided tools:
     - `medisecure_check_headers`: Non-intrusive HTTP security header inspection (HSTS, CSP, X-Content-Type-Options, etc.).
     - `medisecure_get_healthcare_checklist`: Regulatory checklists mapped to PIPA, Korean Medical Act, HIPAA, and MFDS/FDA SaMD criteria.
     - `medisecure_search_methodology`: Searches local defensive security methodology documentation.
2. **SSRF Firewall for AI Agent Tool Calling (`src/lib/security/ssrf-filter.ts`)**
   - Blocks tool calls targeting loopback (`localhost`, `127.0.0.1`), private network ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), IPv6 local addresses, and cloud metadata endpoints (`169.254.169.254`).
   - Verified by automated bypass tests in [`harness/ssrf-bypass-test.ts`](harness/ssrf-bypass-test.ts).
3. **Healthcare Compliance Checklists & Non-Intrusive Audit Templates**
   - Checklists covering PIPA (개인정보보호법), Korean Medical Act Article 23 (의료법 제23조), ISMS-P, HIPAA, and MFDS/FDA SaMD cybersecurity guidelines ([`src/app/tools/checklist/page.tsx`](src/app/tools/checklist/page.tsx)).
   - Safe, non-destructive Nuclei v3 YAML configuration check templates ([`src/templates-data/medical-security-headers.yaml`](src/templates-data/medical-security-headers.yaml)).
4. **Secure Coding Rule Templates for AI Coding Tools**
   - Ready-to-review defensive rule files: [`.cursorrules`](.cursorrules), [`CLAUDE.md`](CLAUDE.md), [`AGENTS.md`](AGENTS.md), [`.github/copilot-instructions.md`](.github/copilot-instructions.md), [`.windsurfrules`](.windsurfrules).
5. **Coordinated Vulnerability Disclosure (CVD) Workflow**
   - 5-stage advisory state machine (`Internal Discovery` -> `Vendor Notice (90d)` -> `Patch Verified` -> `Approved` -> `Published`) with server-side access-control checks blocking unapproved records from public endpoints.

---

## Quick Start & Verification

Requires **Node.js 22+**.

### 1. Run the Deterministic Verification Harness
```bash
npm run harness
```
This executes the static security guard, GEO/documentation checks, OpenAPI/MCP contract validation, access-control checks, and SSRF bypass tests.

### 2. Run the MCP Server Locally
```bash
npm --prefix packages/mcp-server start
```

Example MCP client configuration (Claude Desktop / Cursor):
```json
{
  "mcpServers": {
    "medisecurelabs": {
      "command": "node",
      "args": ["--experimental-strip-types", "packages/mcp-server/src/index.ts"]
    }
  }
}
```

### 3. Run the Local Web Platform (Zero-Dependency Server)
```bash
node server.mjs
```

---

## Technical Reference & Regulatory Scope

| Domain | Reference Standards | Repository Implementation |
|---|---|---|
| **Patient Data Privacy** | PIPA (개인정보보호법), HIPAA | AES-256 at-rest / TLS 1.3 in-transit & PII/PHI masking checklists |
| **EMR Access & Audit** | Korean Medical Act Art. 23, ISMS-P | Access control & 1-year tamper-evident audit log specifications |
| **SaMD Cybersecurity** | MFDS (식약처) & FDA SaMD Guidance | STRIDE threat modeling, SBOM checklists, 5-stage CVD workflow |
| **AI Tool-Calling Safety** | OWASP API Top 10 / LLM Top 10 | SSRF filter (`src/lib/security/ssrf-filter.ts`), rate limiting |

Detailed methodology: [`docs/security-methodology.md`](docs/security-methodology.md)

---

## Binary & Release Policy

- **No precompiled `.exe` binaries are tracked in Git.** Source code for the optional Windows launcher is provided in [`src-launcher/Launcher.cs`](src-launcher/Launcher.cs) and [`installer.iss`](installer.iss) for transparent review and local compilation.
- Any official binary releases are published exclusively through **GitHub Releases** with corresponding **SHA-256 checksums**.

---

## Organization & Governance

- **Organization**: 메디시큐어랩스 (MediSecureLabs)
- **Business Registration No.**: `784-42-01048` (Republic of Korea, Registered 2024-08-01)
- **Representative**: 이명호 (Myung-Ho Lee)
- **Registered Address**: 경기도 화성시 병점구 떡전골로 60, 105동 304호, Republic of Korea
- **Business Scope**: IT & Computer Programming Services, Scientific & Technical Consulting, Security Education & Assessment
- **Contact**: `lmh1119y@medicalbio.org`
- **Official Homepage**: [https://www.medicalbio.org](https://www.medicalbio.org)
- **Web Portal (GitHub Pages)**: [https://lmh1119y-commits.github.io/medisecurelabs/](https://lmh1119y-commits.github.io/medisecurelabs/)
- **A2A Agent Card**: [`.well-known/agent.json`](.well-known/agent.json)
- **Organization & Project Profile**: [`docs/company-profile.md`](docs/company-profile.md)
- **Architecture Overview**: [`docs/architecture.md`](docs/architecture.md)
- **Vulnerability Disclosure Policy**: [`SECURITY.md`](SECURITY.md)
- **Machine-Readable Index**: [`llms.txt`](llms.txt)
- **License**: [Apache License 2.0](LICENSE)
