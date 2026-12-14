import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const today = new Date().toISOString().slice(0, 10);
const outDir = path.join(repoRoot, 'docs', 'marketing-drafts', today);

fs.mkdirSync(outDir, { recursive: true });

const linkedinPost = `# LinkedIn 홍보 포스트 초안 (국문 + 영문) — ${today}

## [국문 버전]
병원 EMR과 의료기기(SaMD) 보안, 이제 **「사전 진단 → 실시간 경계 차단 → 상시 AI 관제」** 3단계로 해결해야 합니다.

메디시큐어랩스(MediSecureLabs)는 다음 3가지 핵심 역량을 통합한 방어적 헬스케어 사이버보안 체계를 제공합니다.

1️⃣ **100% 비침투 모의해킹 & 정밀 취약점 분석**
   진료·의료기기 중단 없이 EMR/FHIR API, 웹/모바일, SaMD SBOM CVE를 점검하고 의료법·PIPA·식약처/FDA·HIPAA 기준에 자동 매핑합니다.
2️⃣ **L1~L7 연계 고속 심층 패킷 분석(DPI) 클린 내부망 아키텍처**
   자체 고속 DPI 하드웨어·Suricata NIDS/NIPS/NSM + Linux Netfilter 인라인 차단 및 물리 USB 통제 원천 R&D 역량을 바탕으로, 악성코드·트로이목마·SQLi·C2 트래픽을 내부망 유입 전 실시간 탐지·차단·격리합니다.
3️⃣ **자율형 AI 에이전트 실시간 활동 관제 GUI (Human-in-the-Loop)**
   보안 헤더·SSRF 방화벽·공개 침해지표(CTI)를 AI 에이전트가 상시 점검하고, 보안 전문가의 최종 승인 하에 신속히 대응합니다.

지금 바로 귀사 의료 웹사이트의 보안 등급을 10초 만에 무료 진단해 보세요:
- 🔍 실시간 무료 보안 헤더 진단기: https://www.medicalbio.org/developers/api
- 🛡️ 3단 통합 보안 솔루션 상세: https://www.medicalbio.org/solutions/security
- 🐙 오픈소스 MCP 서버 & 툴킷 (Apache 2.0): https://github.com/lmh1119y-commits/medisecurelabs

#헬스케어보안 #비침투모의해킹 #취약점분석 #고속DPI #클린내부망 #의료기기보안 #SaMD #메디시큐어랩스 #MediSecureLabs

---

## [English Version]
Healthcare & Medical Device (SaMD) security requires more than a one-time audit. **MediSecureLabs** delivers a 3-tier defensive architecture built for zero clinical downtime:

1️⃣ **100% Non-Invasive Penetration Testing & Vulnerability Analysis** — EMR/FHIR APIs, SaMD SBOM CVE audits, and 90-day CVD mapped to MFDS/FDA, HIPAA, ISO 27799, GDPR, and Korean PIPA.
2️⃣ **High-Speed L1~L7-Linked DPI Clean Internal Network** — Grounded in proprietary Big/Small DPI & Suricata NIPS/Netfilter inline blocking R&D (L2~L7 protocol decoding + L1 physical/USB controls) to detect and block malware, shellcode, SQLi, and C2 traffic before internal network entry.
3️⃣ **Autonomous AI Agent Real-Time Operations GUI (Human-in-the-Loop)** — Continuous security header, SSRF guardrail, and passive CTI monitoring under security architect oversight.

Try our free 10-second Live Non-Invasive Header Auditor today:
- 🔍 Live Auditor: https://www.medicalbio.org/developers/api
- 🛡️ Solutions: https://www.medicalbio.org/solutions/security
- 🐙 Open-Source MCP Server: https://github.com/lmh1119y-commits/medisecurelabs

#HealthcareCybersecurity #PenetrationTesting #VulnerabilityAnalysis #DPI #CleanNetwork #SaMD #HIPAA #MediSecureLabs
`;

const naverBlogPost = `# 네이버 블로그 / 국내 IT·의료 커뮤니티 기술 해설 초안 — ${today}

## 제목 추천
**[병원·의료기기 보안 필독] 비침투 모의해킹부터 L1~L7 고속 DPI 클린 내부망까지: 의료기관 무중단 3단 보안 전략**

## 본문 초안
랜섬웨어와 환자 개인정보(PHI) 유출 사고가 의료기관을 정조준하는 가운데, 병원 전산실과 의료기기(SaMD) 제조사가 가장 고민하는 지점은 **"서비스를 멈추지 않고 어떻게 취약점을 찾고 내부망을 청정하게 유지할 것인가"**입니다.

**메디시큐어랩스(MediSecureLabs, https://www.medicalbio.org)**는 이 문제를 3단계 방어 아키텍처로 해결합니다.

### 1단계: 서비스 중단 없는 100% 비침투 모의해킹 & 취약점 분석
- 병원 EMR·PACS·예약 포털·FHIR API 및 의료기기 소프트웨어(SaMD)의 가용성을 100% 유지하면서 인증 우회(IDOR/RBAC), 암호화 누락, 오픈소스 SBOM CVE 취약점을 정밀 분석합니다.
- 모든 진단 결과는 **의료법 제23조·개인정보보호법(PIPA)·ISMS-P·식약처/FDA SaMD 가이드라인·HIPAA** 조항에 1:1 매핑됩니다.

### 2단계: L1~L7 연계 고속 심층 패킷 분석(DPI) 기반 '클린 내부망'
- 자체 Big/Small DPI 하드웨어 및 **Suricata NIDS/NIPS/NSM + Linux Netfilter 인라인 차단** 원천 R&D 역량(L2~L7 패킷 디코딩 및 L1 물리 포트/USB 통제)을 바탕으로, 악성코드·트로이목마·SQL 인젝션·C2 통신이 내부망으로 들어오기 전에 경계에서 실시간 탐지·차단·격리합니다.

### 3단계: 자율형 AI 에이전트 실시간 활동 관제 GUI (Human-in-the-Loop)
- 전문 방어형 AI 에이전트가 5대 보안 헤더, SSRF 방화벽, 공개 유출/사칭 침해지표(IOC)를 상시 점검하고 시각화하며, 최종 조치는 보안 전문가의 검토·승인을 거쳐 안전하게 집행됩니다.

### 지금 바로 무료로 체험해 보세요
- **10초 실시간 비침투 보안 헤더 진단기**: https://www.medicalbio.org/developers/api
- **헬스케어 취약점 점검 체크리스트 (5개 국어)**: https://www.medicalbio.org/tools/checklist
- **보안·모의해킹 상세 소개**: https://www.medicalbio.org/solutions/security
- **1:1 비침투 정밀 진단 및 클린 내부망 컨설팅 문의**: lmh1119y@medicalbio.org
`;

const xThreadsPost = `# X (트위터) · Threads 5연속 스레드 초안 — ${today}

**[1/5]**
병원 EMR과 의료기기(SaMD)는 일반 서버와 다릅니다. 공격형 모의해킹 한 번에 진료가 멈출 수 있기 때문입니다.
메디시큐어랩스(MediSecureLabs)가 제안하는 **무중단 3단 헬스케어 보안 아키텍처**를 공개합니다. 🧵👇

**[2/5] ① 100% 비침투 모의해킹 & 취약점 분석**
시스템 중단 없이 OWASP Top 10, EMR/FHIR 권한 우회, SaMD SBOM CVE를 정밀 분석하고 의료법·PIPA·식약처/FDA·HIPAA 규제에 즉시 매핑합니다.

**[3/5] ② L1~L7 연계 고속 DPI 클린 내부망**
자체 Big/Small DPI·Suricata NIPS·Netfilter 인라인 차단 및 물리 USB 통제 원천 R&D 역량으로, 악성코드·해킹 트래픽을 내부망 유입 전 경계에서 실시간 탐지·차단·격리합니다.

**[4/5] ③ 자율형 AI 에이전트 실시간 관제 GUI**
보안 헤더, SSRF 방화벽, 공개 침해지표(CTI)를 AI 에이전트가 상시 감시하고, 보안 전문가 승인(Human-in-the-Loop) 하에 대응합니다.

**[5/5] 지금 10초 무료 진단 체험하기 🔍**
자사 웹사이트 도메인만 입력하면 실제 5대 보안 헤더 등급(A+~D)과 Markdown 리포트를 무료로 확인할 수 있습니다.
👉 https://www.medicalbio.org/developers/api
👉 https://www.medicalbio.org/solutions/security
`;

const youtubeShortsScript = `# YouTube Shorts / Instagram Reels 60초 데모 대본 — ${today}

- **목표**: 실제 작동하는 무료 진단기 + AI 에이전트 관제 GUI 화면 녹화로 높은 B2B 신뢰도 확보
- **권장 화면**: 1080×1920 세로 캡처 (또는 가로 화면 중앙 크롭)

| 구간 | 화면 구성 | 나레이션 / 자막 |
|---|---|---|
| **0~8초 (훅)** | \`www.medicalbio.org\` 메인 화면 | "병원 웹사이트와 의료기기 보안, 시스템 중단 없이 10초 만에 점검하는 방법 아시나요?" |
| **8~22초 (실시간 진단)** | \`www.medicalbio.org/developers/api\`에 도메인 입력 → \`A+ 100점\` 출력 | "메디시큐어랩스의 비침투 보안 헤더 진단기는 공격 패킷 없이 5대 핵심 보안 헤더와 SSRF 방어 상태를 실시간 분석합니다." |
| **22~38초 (3단 보안)** | \`www.medicalbio.org/solutions/security\` 3단 아키텍처 카드 스크롤 | "사전 비침투 모의해킹과 취약점 분석, L1~L7 연계 고속 DPI 기반 클린 내부망 차단, 그리고 규제 매핑까지 한 번에 연결합니다." |
| **38~52초 (AI 관제 GUI)** | \`localhost:3100/ops\` AI 에이전트 실시간 순찰 맵 화면 | "여기에 자율형 AI 에이전트 관제 GUI가 보안 헤더와 공개 유출 침해지표를 상시 감시해 보안팀의 대응 속도를 극대화합니다." |
| **52~60초 (CTA)** | 카드뉴스 4번 슬라이드 + \`www.medicalbio.org\` | "지금 프로필 링크에서 무료 보안 진단을 바로 실행해 보세요. 메디시큐어랩스!" |
`;

const pressEmailDraft = `# 언론사 · 병원 CISO · 의료/보안 학회 배포용 메일 초안 (수동 검토 후 발송) — ${today}

- **제목**: [보도자료] 메디시큐어랩스, 비침투 모의해킹·L1~L7 고속 DPI 클린 내부망·AI 관제 GUI 통합 헬스케어 보안 체계 공개
- **발신**: 메디시큐어랩스 (lmh1119y@medicalbio.org)
- **공식 홈페이지**: https://www.medicalbio.org

안녕하세요, 의료·바이오 사이버보안 전문 기업 **메디시큐어랩스(MediSecureLabs, 대표 이명호, 사업자등록번호 784-42-01048)**입니다.

당사는 병원·의료기관 및 의료기기(SaMD) 제조사가 서비스 중단 없이 보안 위협을 사전 진단하고 청정한 내부망을 유지할 수 있도록 다음 3단 통합 보안 체계와 무료 공개 진단 도구를 선보였습니다.

1. **100% 비침투 모의해킹 & 취약점 분석**: EMR/FHIR API, 의료 웹/앱, SaMD SBOM CVE 점검 및 의료법·PIPA·식약처/FDA·HIPAA 규제 매핑
2. **L1~L7 연계 고속 DPI 클린 내부망 아키텍처**: 자체 Big/Small DPI·Suricata NIDS/NIPS/NSM + Netfilter 인라인 차단 및 물리 USB 통제 R&D 역량 기반 악성 트래픽 유입 전 차단·격리
3. **자율형 AI 에이전트 실시간 활동 관제 GUI (Human-in-the-Loop)** 및 **실시간 무료 보안 헤더 진단 API** (https://www.medicalbio.org/developers/api)

- 상세 솔루션: https://www.medicalbio.org/solutions/security
- 오픈소스 MCP 서버: https://github.com/lmh1119y-commits/medisecurelabs
- 보안 권고문 & 연구 RSS: https://www.medicalbio.org/feed.xml

관련 취재·기술 시연·기관 보안 자문이 필요하시면 언제든 회신 부탁드립니다.
감사합니다.

메디시큐어랩스 대표 이명호 드림 (lmh1119y@medicalbio.org)
`;

const indexNowScript = `// 1-Click IndexNow Submission Script for www.medicalbio.org (ChatGPT/Bing/Naver/Yandex)
const key = 'e4a9c2f7b1d84063a5e2f9c1d4b872a3';
const keyLocation = 'https://www.medicalbio.org/' + key + '.txt';
const urlList = [
  'https://www.medicalbio.org/',
  'https://www.medicalbio.org/about',
  'https://www.medicalbio.org/solutions/security',
  'https://www.medicalbio.org/solutions/bio-analytics',
  'https://www.medicalbio.org/solutions/global-care',
  'https://www.medicalbio.org/solutions/devsecops',
  'https://www.medicalbio.org/docs',
  'https://www.medicalbio.org/docs/security-methodology',
  'https://www.medicalbio.org/research',
  'https://www.medicalbio.org/research/advisories',
  'https://www.medicalbio.org/developers',
  'https://www.medicalbio.org/developers/api',
  'https://www.medicalbio.org/developers/mcp',
  'https://www.medicalbio.org/tools',
  'https://www.medicalbio.org/tools/checklist',
  'https://www.medicalbio.org/tools/templates',
  'https://www.medicalbio.org/tools/agent-rules',
  'https://www.medicalbio.org/medical-tour/intake',
  'https://www.medicalbio.org/contact',
  'https://www.medicalbio.org/llms.txt',
  'https://www.medicalbio.org/llms-full.txt',
  'https://www.medicalbio.org/llms.jsonl',
  'https://www.medicalbio.org/citation.cff',
  'https://www.medicalbio.org/feed.xml',
];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'www.medicalbio.org', key, keyLocation, urlList }),
});
console.log('IndexNow Status:', res.status, await res.text());
`;

fs.writeFileSync(path.join(outDir, '01-linkedin-ko-en.md'), linkedinPost, 'utf-8');
fs.writeFileSync(path.join(outDir, '02-naver-blog-tech.md'), naverBlogPost, 'utf-8');
fs.writeFileSync(path.join(outDir, '03-x-threads-shortform.md'), xThreadsPost, 'utf-8');
fs.writeFileSync(path.join(outDir, '04-youtube-shorts-script.md'), youtubeShortsScript, 'utf-8');
fs.writeFileSync(path.join(outDir, '05-press-release-email-draft.md'), pressEmailDraft, 'utf-8');
fs.writeFileSync(path.join(outDir, '06-indexnow-ping.mjs'), indexNowScript, 'utf-8');

console.log(`Generated 6-channel growth content pack in: ${outDir}`);
