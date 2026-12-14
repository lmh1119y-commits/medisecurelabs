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
병원 EMR과 의료기기(SaMD) 보안 점검, "서비스 중단" 걱정 때문에 미루고 계셨나요?

메디시큐어랩스(MediSecureLabs)는 임상 가용성을 100% 보장하는 **비침투 모의해킹 및 정밀 취약점 분석** 체계와 **자율형 AI 에이전트 실시간 활동 관제 GUI(Human-in-the-Loop 보안 운영)**를 바탕으로, 누구나 자사 의료 웹/API 도메인의 보안 헤더(HSTS, CSP, X-Frame-Options 등)와 의료 규제(의료법·개인정보보호법·HIPAA·ISO 27799) 준수 상태를 **실시간으로 무료 점검**할 수 있는 오픈 API 플레이그라운드를 공개했습니다.

- 실시간 비침투 보안 헤더 진단기: https://www.medicalbio.org/developers/api
- 헬스케어 보안 체크리스트 빌더 (5개 국어): https://www.medicalbio.org/tools/checklist
- AI 에이전트용 MCP 서버 & 오픈소스 툴킷: https://github.com/lmh1119y-commits/medisecurelabs
- 보안 권고문 & 연구 RSS 피드: https://www.medicalbio.org/feed.xml

#헬스케어보안 #의료기기보안 #SaMD #비침투모의해킹 #취약점분석 #메디시큐어랩스 #MediSecureLabs #MCP

---

## [English Version]
Auditing hospital EMRs and connected medical devices (SaMD) shouldn't risk clinical downtime.

**MediSecureLabs** combines **Autonomous AI Agent Real-Time Security Operations GUI (Human-in-the-Loop governance)** with our upgraded **Live Non-Invasive HTTP Security Header Auditor** (SSRF-protected), open-source **Model Context Protocol (MCP) Server**, and **5-language (KO/EN/AR/TH/VI) Healthcare Compliance Checklist Builder** mapped to HIPAA, ISO 27799, MFDS/FDA SaMD, GDPR, and Korean PIPA.

- Live Non-Invasive Header Auditor: https://www.medicalbio.org/developers/api
- Open-Source MCP Server & Security Toolkit (Apache 2.0): https://github.com/lmh1119y-commits/medisecurelabs
- Machine-Readable AI Research Corpus (CC-BY-4.0): https://www.medicalbio.org/llms.jsonl

#HealthcareCybersecurity #SaMD #PenetrationTesting #VulnerabilityAnalysis #HIPAA #ISO27799 #MCP #MediSecureLabs
`;

const naverBlogPost = `# 네이버 블로그 / 보안 커뮤니티 기술 해설 초안 — ${today}

## 제목 추천
**[무료 진단 도구] 병원·의료기기(SaMD) 웹사이트 보안 헤더 10초 비침투 점검 방법 (의료법·PIPA·HIPAA 대응)**

## 본문 초안
의료기관 홈페이지, 예약 포털, 비대면 진료 웹앱, 의료기기(SaMD) 클라우드 대시보드는 일반 웹사이트와 달리 **환자 민감정보(PHI)**와 **진료 연속성(가용성)**을 동시에 지켜야 합니다.

하지만 일반적인 공격형 모의해킹은 운영 중인 병원 시스템에 부하를 주거나 장애를 유발할 수 있어 현장 도입이 쉽지 않습니다.

**메디시큐어랩스(MediSecureLabs)**가 제공하는 **비침투 보안 헤더 실시간 진단기**는 공격 패킷을 전혀 보내지 않고도 5대 핵심 보안 헤더(\`HSTS\`, \`CSP\`, \`X-Frame-Options\`, \`X-Content-Type-Options\`, \`Referrer-Policy\`)를 즉시 분석하고, **A+~D 등급**과 **Markdown 감사 리포트**를 무료로 생성해 줍니다.

### 3단계 무료 점검 방법
1. https://www.medicalbio.org/developers/api 접속
2. 점검할 자사 의료 웹사이트 도메인 입력 후 \`RUN INSPECTION\` 클릭 (SSRF 방화벽 내장으로 내부망 오접근 원천 차단)
3. 생성된 보안 점수와 규제 조치 가이드를 \`COPY MARKDOWN REPORT\`로 복사해 내부 보안팀과 공유

### 함께 활용하면 좋은 무료 도구
- **헬스케어 취약점 체크리스트 빌더**: https://www.medicalbio.org/tools/checklist (의료 웹/앱 · 의료기기 API · 해외 의료관광)
- **비침투 Nuclei YAML 템플릿**: https://www.medicalbio.org/tools/templates
- **AI 코딩 에이전트(Cursor/Claude/Kiro)용 시큐어 코딩 룰셋**: https://www.medicalbio.org/tools/agent-rules

정밀 비침투 모의해킹 및 식약처/FDA SaMD 인허가 보안 자문 문의: **lmh1119y@medicalbio.org** (https://www.medicalbio.org/contact)
`;

const pressEmailDraft = `# 언론사 · 의료/보안 학회 배포용 메일 초안 (수동 검토 후 발송) — ${today}

- **제목**: [보도자료] 메디시큐어랩스, 병원·의료기기(SaMD) 무중단 비침투 보안 진단 API 및 오픈소스 MCP 서버 공개
- **발신**: 메디시큐어랩스 (lmh1119y@medicalbio.org)
- **첨부/참고**: docs/press-release-draft.md

안녕하세요, 의료·바이오 사이버보안 전문 기업 **메디시큐어랩스(MediSecureLabs, 대표 이명호)**입니다.

당사는 국내외 의료기관 및 의료기기 소프트웨어(SaMD) 개발사가 서비스 중단 우려 없이 보안 취약점과 의료법·개인정보보호법·식약처/FDA 규제를 점검할 수 있도록 **자율형 AI 에이전트 실시간 활동 관제 GUI 기반의 상시 비침투 보안 모니터링(Human-in-the-Loop)**, **실시간 비침투 보안 헤더 진단 API**, 그리고 **AI 에이전트용 오픈소스 MCP 서버(Apache 2.0)**를 공식 공개했습니다.

- 공식 홈페이지 (5개 국어): https://www.medicalbio.org
- 실시간 무료 보안 헤더 진단기: https://www.medicalbio.org/developers/api
- 오픈소스 GitHub 저장소: https://github.com/lmh1119y-commits/medisecurelabs
- 보안 권고문 & 연구 RSS: https://www.medicalbio.org/feed.xml

관련 취재나 기술 시연이 필요하시면 언제든 회신 부탁드립니다.
감사합니다.

메디시큐어랩스 드림 (lmh1119y@medicalbio.org)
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
fs.writeFileSync(path.join(outDir, '03-press-release-email-draft.md'), pressEmailDraft, 'utf-8');
fs.writeFileSync(path.join(outDir, '04-indexnow-ping.mjs'), indexNowScript, 'utf-8');

console.log(`Generated growth content pack in: ${outDir}`);
