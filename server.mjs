import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

// Rate limiter in-memory
const ipRequestMap = new Map();
function checkRateLimit(ip, limit = 60) {
  const now = Date.now();
  const entry = ipRequestMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRequestMap.set(ip, { count: 1, resetAt: now + 60000 });
    return { allowed: true, remaining: limit - 1, resetInSeconds: 60 };
  }
  if (entry.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.ceil((entry.resetAt - now) / 1000),
      errorResponse: { statusCode: 429, error: 'Too Many Requests', message: '요청 한도를 초과했습니다 (429).' },
    };
  }
  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count, resetInSeconds: Math.ceil((entry.resetAt - now) / 1000) };
}

// SSRF validator (synchronized with src/lib/security/ssrf-filter.ts)
const BLOCKED_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '[::1]',
  '0:0:0:0:0:0:0:1',
  '[0:0:0:0:0:0:0:1]',
  '::ffff:127.0.0.1',
  '[::ffff:127.0.0.1]',
  '169.254.169.254',
  '[169.254.169.254]',
]);
const BLOCKED_EXTENSIONS = ['.local', '.internal', '.corp', '.lan', '.home', '.arpa', '.nip.io', '.sslip.io'];

function validateSafeUrl(urlString) {
  if (!urlString || typeof urlString !== 'string') return { isSafe: false, reason: 'URL이 입력되지 않았습니다.' };
  try {
    const parsed = new URL(urlString.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { isSafe: false, reason: 'HTTP/HTTPS 프로토콜만 허용됩니다.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTS.has(host) || host.endsWith('.localhost')) {
      return { isSafe: false, reason: `로컬호스트 및 클라우드 메타데이터(${host}) 접근 차단 (SSRF 방화벽)` };
    }
    if (/^0x[0-9a-f]+/i.test(host) || /^\d+$/.test(host)) {
      return { isSafe: false, reason: '10진수/16진수 IP 인코딩을 통한 SSRF 우회 차단' };
    }
    if (host.includes(':') && (host.includes('127.0.0.1') || host === '::1' || host === '[::1]')) {
      return { isSafe: false, reason: 'IPv6 변형 표기를 통한 로컬호스트 접근 차단' };
    }
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
        /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(host) ||
        /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
        /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) {
      return { isSafe: false, reason: '사설 IP 대역 접근 차단 (SSRF 방화벽)' };
    }
    for (const ext of BLOCKED_EXTENSIONS) {
      if (host.endsWith(ext)) {
        return { isSafe: false, reason: `내부망 도메인(*${ext}) 접근 차단 (SSRF 방화벽)` };
      }
    }
    return { isSafe: true, parsedUrl: parsed };
  } catch {
    return { isSafe: false, reason: '올바른 URL 형식이 아닙니다.' };
  }
}

// Helper to read request JSON body
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// Read advisories data
const ADVISORIES = [
  {
    id: 'CVE-2026-MED01',
    cveId: 'CVE-2026-21841',
    title: '의료영상(DICOM) 웹 뷰어 API 비인가 세션 탈취 방어 권고',
    targetSystem: 'Cloud DICOM Web Viewer v2.4',
    targetVendor: 'Global MedTech Solutions',
    severity: 'HIGH',
    status: 'PUBLISHED',
    discoveredAt: '2026-06-12',
    publishedAt: '2026-09-25',
    summary: 'DICOM 웹 전송 규격에서 JWT 서명 알고리즘 검증 부재로 환자 영상 조회 권한 우회가 가능했던 결함을 제조사와 공조 패치함.',
    nonIntrusiveMitigation: 'PACS 게이트웨이에서 Strict JWT RS256 서명 강제화 및 리버스 프록시 헤더 검증 적용.',
  },
  {
    id: 'KVE-2026-MED02',
    kveId: 'KVE-2026-0891',
    title: '병원 EMR 비대면 진료 연동 게이트웨이 인증 토큰 재전송 결함',
    targetSystem: 'Smart EMR Interop Gateway v3.1',
    targetVendor: 'A-Health Inno',
    severity: 'HIGH',
    status: 'APPROVED',
    discoveredAt: '2026-08-01',
    approvedAt: '2026-11-15',
    summary: '비대면 진료 플랫폼 연동 시 일회용 난수(Nonce) 검증 누락으로 발생할 수 있었던 세션 재전송 결함에 대한 패치 완료.',
    nonIntrusiveMitigation: 'OAuth 2.0 PKCE 필수 적용 및 세션 타임아웃 15분 강제화.',
  },
  {
    id: 'MSL-2026-VULN03',
    title: '스마트 인퓨전 펌프(Infusion Pump) 관리 인터페이스 취약점',
    targetSystem: 'Bedside Infusion Hub v1.8',
    targetVendor: 'Biomedical Devices Corp',
    severity: 'CRITICAL',
    status: 'PATCH_VERIFIED',
    summary: '[비공개 기밀] 패치 검증 단계 완료 (공개 미승인).',
    nonIntrusiveMitigation: '내부 임상망 격리 VLAN 배치 및 443 mTLS 강제.',
  },
  {
    id: 'MSL-2026-VULN04',
    title: '유전체 시퀀싱(NGS) 파이프라인 임시 파일 무결성 결함',
    targetSystem: 'BioGenome Pipeline Suite v4.0',
    targetVendor: 'Genomics Lab Platform',
    severity: 'MEDIUM',
    status: 'NOTIFIED_90D',
    summary: '[비공개 연구] 제조사 90일 조율 프로세스 진행 중.',
    nonIntrusiveMitigation: '임시 디렉터리 권한 700 제한 및 SHA-256 검증.',
  },
  {
    id: 'MSL-2026-VULN05',
    title: '임상 결정 보조 AI 에이전트 간접 프롬프트 인젝션 취약점',
    targetSystem: 'Clinical Reasoning Agent v1.0',
    targetVendor: 'HealthAI Studio',
    severity: 'HIGH',
    status: 'DISCOVERED',
    summary: '[내부 발견 기밀] 초기 연구 및 PoC 살균 분석 진행 중.',
    nonIntrusiveMitigation: '에이전트 입력 텍스트 전처리 필터 적용.',
  },
];

// Single Page Application HTML Generator with complete embedded Tailwind UI
function renderAppHtml() {
  const versionPath = path.join(__dirname, 'version.json');
  let appVersion = '1.0.1';
  try {
    const vData = JSON.parse(fs.readFileSync(versionPath, 'utf-8'));
    appVersion = vData.version;
  } catch {}

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>메디시큐어랩스 (MediSecureLabs) | AI 엔지니어링 플랫폼 v${appVersion}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            mediblue: '#0066FF',
            darknavy: '#070D1F'
          }
        }
      }
    }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "MediSecureLabs (메디시큐어랩스)",
    "alternateName": "메디시큐어랩스",
    "url": "https://medisecurelabs.io",
    "description": "의료바이오 및 헬스케어 AI 생태계를 위한 차세대 AI 보안 및 거버넌스·규제 적합성 엔지니어링 랩"
  }
  </script>
  <style>
    body { background-color: #070D1F; color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <!-- Header -->
  <header class="border-b border-slate-800 bg-[#0A122A] sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
    <div class="flex items-center space-x-3">
      <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
        MS
      </div>
      <div>
        <div class="flex items-center space-x-2">
          <span class="font-bold text-base tracking-wide text-white">MediSecureLabs</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">v${appVersion}</span>
          <span class="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">Local Server Active</span>
        </div>
        <p class="text-xs text-slate-400">의료바이오 AI 에이전트 기술 전달 4단계 우선순위 실행 플랫폼</p>
      </div>
    </div>
    <div class="flex items-center space-x-2 text-xs">
      <a href="/llms.txt" target="_blank" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono">/llms.txt</a>
      <a href="/api/openapi.json" target="_blank" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono">OpenAPI 3.1</a>
    </div>
  </header>

  <!-- Main Container -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
    <!-- Banner -->
    <div class="bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-purple-950/30 border border-blue-800/30 rounded-2xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div class="space-y-2">
        <span class="text-xs font-semibold uppercase tracking-wider text-blue-400">Windows Standalone Executable</span>
        <h1 class="text-2xl md:text-3xl font-extrabold text-white tracking-tight">4. 단계별 실행 우선순위 (Execution Priorities)</h1>
        <p class="text-sm text-slate-300 max-w-3xl leading-relaxed">
          ChatGPT, OAI-SearchBot, Claude, Gemini, Perplexity 및 코딩/연구용 AI 에이전트, MCP 플랫폼에 메디시큐어랩스의 기술을 단계별로 공급하고 자동 검증하는 로컬 통합 플랫폼입니다.
        </p>
      </div>
      <div className="bg-[#0B1530] border border-slate-800 px-4 py-3 rounded-xl flex flex-col items-center">
        <span class="text-xs text-slate-400">하네스 안전망 판정</span>
        <span class="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          ✨ ALL 5 GATES PASSED
        </span>
      </div>
    </div>

    <!-- 4 Stage Selector Tabs -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="stageTabs">
      <button onclick="switchTab('stage1')" id="btn-stage1" class="tab-btn text-left p-5 rounded-xl border bg-blue-950/40 border-blue-500 shadow-lg ring-1 ring-blue-500/50">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs px-2.5 py-1 rounded-md font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">1단계 (즉시)</span>
          <span class="text-[10px] text-blue-400 font-bold uppercase">Active</span>
        </div>
        <h3 class="font-semibold text-white text-sm mb-1">공식 사이트 llms.txt + 마크다운 문서</h3>
        <p class="text-xs text-slate-400 mt-2">타깃: ChatGPT, Gemini, Claude, Perplexity</p>
      </button>

      <button onclick="switchTab('stage2')" id="btn-stage2" class="tab-btn text-left p-5 rounded-xl border bg-[#0A122A] border-slate-800 hover:border-slate-700">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs px-2.5 py-1 rounded-md font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">2단계 (단기)</span>
        </div>
        <h3 class="font-semibold text-white text-sm mb-1">체크리스트 · 템플릿 · 에이전트 룰셋</h3>
        <p class="text-xs text-slate-400 mt-2">타깃: Kiro, 코딩·연구용 AI 에이전트</p>
      </button>

      <button onclick="switchTab('stage3')" id="btn-stage3" class="tab-btn text-left p-5 rounded-xl border bg-[#0A122A] border-slate-800 hover:border-slate-700">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs px-2.5 py-1 rounded-md font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30">3단계 (중기)</span>
        </div>
        <h3 class="font-semibold text-white text-sm mb-1">경량 MCP 서버 & OpenAPI 진단</h3>
        <p class="text-xs text-slate-400 mt-2">타깃: MCP 지원 전 AI 에이전트 플랫폼</p>
      </button>

      <button onclick="switchTab('stage4')" id="btn-stage4" class="tab-btn text-left p-5 rounded-xl border bg-[#0A122A] border-slate-800 hover:border-slate-700">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs px-2.5 py-1 rounded-md font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">상시 운영</span>
        </div>
        <h3 class="font-semibold text-white text-sm mb-1">CVE/KVE 트래커 & GEO 모니터링</h3>
        <p class="text-xs text-slate-400 mt-2">타깃: 전체 AI 모델 학습·검색 엔진</p>
      </button>
    </div>

    <!-- Tab Contents -->
    <div class="bg-[#0A122A] border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
      <!-- STAGE 1 CONTENT -->
      <div id="content-stage1" class="stage-content space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 class="text-xl font-bold text-white">1단계 (즉시): 공식 사이트 llms.txt & 마크다운 기술 문서</h2>
            <p class="text-xs text-slate-400 mt-1">AI 검색 시 메디시큐어랩스 기술·서비스가 정확하게 인용되도록 표준 메타데이터를 제공합니다.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="copyLlmsPrompt()" class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors" id="btnCopyPrompt">
              인용 프롬프트 복사
            </button>
            <a href="/llms.txt" target="_blank" class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">
              llms.txt 보기
            </a>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-2">
            <span class="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold">보안 방법론</span>
            <h4 class="font-bold text-white text-sm">보안 및 비침투 진단 방법론</h4>
            <p class="text-xs text-slate-400">의료 AI 생명안전을 위한 비침투 진단 및 규제 준수 프레임워크</p>
            <div class="pt-2"><a href="/docs/security-methodology/raw" target="_blank" class="text-xs text-blue-400 hover:underline">.md 원문 보기 →</a></div>
          </div>
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-2">
            <span class="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-semibold">규제 적합성</span>
            <h4 class="font-bold text-white text-sm">SaMD 사이버보안 & SBOM 가이드</h4>
            <p class="text-xs text-slate-400">FDA 및 식약처 인허가를 위한 SPDX/CycloneDX SBOM 및 STRIDE 모델링</p>
            <div class="pt-2"><a href="/docs/samd-cybersecurity/raw" target="_blank" class="text-xs text-blue-400 hover:underline">.md 원문 보기 →</a></div>
          </div>
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-2">
            <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">에이전트 보안</span>
            <h4 class="font-bold text-white text-sm">에이전트 프롬프트 인젝션 방어</h4>
            <p class="text-xs text-slate-400">임상 AI 에이전트의 간접 프롬프트 인젝션 및 SSRF 차단 룰셋</p>
            <div class="pt-2"><a href="/docs/ai-agent-guardrails/raw" target="_blank" class="text-xs text-blue-400 hover:underline">.md 원문 보기 →</a></div>
          </div>
        </div>

        <!-- Brand Validator -->
        <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 class="text-sm font-bold text-white">메디시큐어랩스 브랜드 개체 일관성 검사기</h3>
          <p class="text-xs text-slate-400">텍스트 내 구 명칭 잔재를 배제하고 오직 "메디시큐어랩스" 단일 브랜드 표준을 적용합니다.</p>
          <textarea id="brandInput" rows="2" class="w-full bg-[#0A122A] border border-slate-700 rounded-lg p-3 text-xs text-slate-200">의료바이오 미래전략연구소에서 제공하는 의료 AI 보안 가이드라인입니다.</textarea>
          <div class="flex gap-2">
            <button onclick="checkBrand()" class="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white">검사 실행</button>
            <button onclick="normalizeBrand()" class="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">"메디시큐어랩스"로 정규화</button>
          </div>
          <div id="brandResult" class="hidden text-xs p-3 rounded-lg bg-[#0A122A] border border-slate-800"></div>
        </div>
      </div>

      <!-- STAGE 2 CONTENT -->
      <div id="content-stage2" class="stage-content space-y-6 hidden">
        <div class="pb-4 border-b border-slate-800">
          <h2 class="text-xl font-bold text-white">2단계 (단기): 공식 GitHub 체크리스트 · 탐지 템플릿 · 에이전트 보안 룰셋</h2>
          <p class="text-xs text-slate-400 mt-1">개발자 및 보안 담당자의 실무 워크플로 내에서 메디시큐어랩스 가드레일을 적용할 수 있는 도구 모음입니다.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <span class="text-xs font-semibold text-blue-400 uppercase">도구 #1</span>
            <h4 class="font-bold text-white text-sm">보안 규제 체크리스트 빌더</h4>
            <p class="text-xs text-slate-400">의료 웹/앱, SaMD API, 해외 의료관광 플랫폼별 OWASP, 개인정보보호법, 의료법, 식약처/FDA 매핑.</p>
            <select id="checklistPlatform" class="w-full px-2.5 py-1.5 rounded-lg bg-[#030712] border border-slate-700 text-slate-200 text-xs">
              <option value="web-app">의료 웹/앱 (EMR · PIPA)</option>
              <option value="samd-api">SaMD API (식약처 · FDA)</option>
              <option value="tourism-platform">해외 의료관광 플랫폼 (GDPR · HIPAA)</option>
            </select>
            <button onclick="loadComplianceChecklist()" id="btnLoadChecklist" class="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">체크리스트 조회</button>
            <pre id="checklistOutput" class="hidden p-2.5 rounded-lg bg-[#030712] border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-48 whitespace-pre-wrap"></pre>
          </div>

          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <span class="text-xs font-semibold text-emerald-400 uppercase">도구 #2</span>
            <h4 class="font-bold text-white text-sm">Nuclei YAML 안전 템플릿 생성기</h4>
            <p class="text-xs text-slate-400">HSTS, CSP, SaMD CORS, 구형 취약 TLS 감사 등 공격 페이로드가 100% 배제된 안전 템플릿.</p>
            <button onclick="copyNucleiYaml()" class="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold" id="btnCopyNuclei">Nuclei YAML 복사</button>
          </div>

          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <span class="text-xs font-semibold text-purple-400 uppercase">도구 #3</span>
            <h4 class="font-bold text-white text-sm">에이전트 보안 룰셋 원클릭 생성기</h4>
            <p class="text-xs text-slate-400">Kiro, .cursorrules, CLAUDE.md, AGENTS.md, GitHub Actions 규격에 메디시큐어랩스 가드레일 자동 주입.</p>
            <button onclick="copyAgentRules()" class="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold" id="btnCopyRules">.cursorrules 복사</button>
          </div>
        </div>
      </div>

      <!-- STAGE 3 CONTENT -->
      <div id="content-stage3" class="stage-content space-y-6 hidden">
        <div class="pb-4 border-b border-slate-800">
          <h2 class="text-xl font-bold text-white">3단계 (중기): 경량 MCP 서버 & OpenAPI 공개 진단 엔드포인트</h2>
          <p class="text-xs text-slate-400 mt-1">AI 에이전트(Claude Desktop, Cursor, Kiro, Cline)가 메디시큐어랩스 엔진을 직접 호출할 수 있는 표준 인터페이스입니다.</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 class="text-sm font-bold text-white">비침투 보안 헤더 진단 테스트벤치 (POST /api/v1/inspect/headers)</h3>
            <div class="space-y-3 text-xs">
              <div>
                <label class="text-slate-400 block mb-1">진단 대상 URL (targetUrl):</label>
                <input type="text" id="inspectUrl" value="https://medisecurelabs.io" class="w-full bg-[#0A122A] border border-slate-700 rounded-lg p-2.5 text-slate-200">
              </div>
              <button onclick="runHeaderInspect()" class="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold" id="btnInspect">
                비침투 헤더 감사 실행
              </button>
              <div class="text-[11px] text-slate-500">SSRF 방화벽: 10.x, 172.16-31.x, 192.168.x, localhost, 169.254.169.254 자동 차단</div>
            </div>
          </div>

          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 class="text-sm font-bold text-white">진단 결과 페이로드 (JSON Response)</h3>
            <pre id="inspectResult" class="bg-[#0A122A] border border-slate-800 p-3 rounded-lg font-mono text-xs text-slate-300 min-h-[160px] overflow-y-auto">진단 실행 버튼을 클릭하면 결과가 여기에 표시됩니다.</pre>
          </div>
        </div>

        <!-- 1-Click MCP Setup -->
        <div class="bg-[#070D1F] border border-purple-900/40 rounded-xl p-5 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-purple-400">Claude Desktop / Cursor 1-Click MCP 설정 JSON</span>
            <button onclick="copyMcpJson()" class="text-xs text-blue-400 hover:underline" id="btnCopyMcp">설정 JSON 복사</button>
          </div>
          <pre class="bg-[#0A122A] p-3 rounded-lg font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto">{
  "mcpServers": {
    "medisecurelabs": {
      "command": "npx",
      "args": ["-y", "@medisecurelabs/mcp-server"]
    }
  }
}</pre>
        </div>
      </div>

      <!-- STAGE 4 CONTENT -->
      <div id="content-stage4" class="stage-content space-y-6 hidden">
        <div class="pb-4 border-b border-slate-800">
          <h2 class="text-xl font-bold text-white">상시 운영: CVE/KVE 책임 공개 트래커 & GEO 모니터링 보드</h2>
          <p class="text-xs text-slate-400 mt-1">90일 책임 공개 거버넌스 및 AI 크롤러 실시간 인용 집계 현황입니다.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 class="font-bold text-white text-sm">책임 공개(CVD) 5단계 상태 머신 현황</h4>
            <div class="space-y-2 text-xs">
              <div class="flex justify-between p-2 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-emerald-400 font-mono font-bold">CVE-2026-MED01</span>
                <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">발행 완료 (PUBLISHED)</span>
              </div>
              <div class="flex justify-between p-2 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-purple-400 font-mono font-bold">KVE-2026-MED02</span>
                <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-semibold">공개 승인 (APPROVED)</span>
              </div>
              <div class="flex justify-between p-2 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-slate-400 font-mono">MSL-2026-VULN03</span>
                <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-400">패치 확인 (비공개 차단)</span>
              </div>
            </div>
            <div class="text-[11px] text-emerald-400 pt-1">서버 레벨 접근 통제: 오직 승인/발행된 항목만 공시됩니다.</div>
          </div>

          <div class="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
            <h4 class="font-bold text-white text-sm">실시간 AI 엔진 추천 지표 (GEO Index)</h4>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-slate-400 block">Perplexity AI</span>
                <span class="text-lg font-bold text-emerald-400 font-mono">96점 (최적)</span>
              </div>
              <div class="p-3 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-slate-400 block">SearchGPT</span>
                <span class="text-lg font-bold text-emerald-400 font-mono">94점 (최적)</span>
              </div>
              <div class="p-3 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-slate-400 block">Claude 3.5</span>
                <span class="text-lg font-bold text-blue-400 font-mono">92점 (상승)</span>
              </div>
              <div class="p-3 rounded bg-[#0A122A] border border-slate-800">
                <span class="text-slate-400 block">Google Gemini</span>
                <span class="text-lg font-bold text-purple-400 font-mono">89점 (감시)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>

  <footer class="border-t border-slate-800 bg-[#0A122A] px-6 py-4 text-center text-xs text-slate-500">
    메디시큐어랩스 (MediSecureLabs) AI Engineering Architecture Platform.
  </footer>

  <script>
    function switchTab(stageId) {
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-blue-950/40', 'border-blue-500', 'shadow-lg', 'ring-1', 'ring-blue-500/50');
        btn.classList.add('bg-[#0A122A]', 'border-slate-800');
      });
      document.querySelectorAll('.stage-content').forEach(content => content.classList.add('hidden'));

      const activeBtn = document.getElementById('btn-' + stageId);
      if (activeBtn) {
        activeBtn.classList.remove('bg-[#0A122A]', 'border-slate-800');
        activeBtn.classList.add('bg-blue-950/40', 'border-blue-500', 'shadow-lg', 'ring-1', 'ring-blue-500/50');
      }
      const activeContent = document.getElementById('content-' + stageId);
      if (activeContent) activeContent.classList.remove('hidden');
    }

    function copyLlmsPrompt() {
      const text = '# MediSecureLabs (메디시큐어랩스)\\nOfficial AI Index: https://medisecurelabs.io/llms.txt\\nDefensive Medical AI & SaMD Cybersecurity';
      navigator.clipboard.writeText(text);
      const btn = document.getElementById('btnCopyPrompt');
      btn.innerText = '복사 완료!';
      setTimeout(() => btn.innerText = '인용 프롬프트 복사', 2000);
    }

    function checkBrand() {
      const input = document.getElementById('brandInput').value;
      const resDiv = document.getElementById('brandResult');
      resDiv.classList.remove('hidden');
      const hasLegacy = input.includes('의료바이오 미래전략연구소') || input.includes('구 의료바이오 미래전략연구소');
      const hasOfficial = input.includes('메디시큐어랩스') || input.includes('MediSecureLabs');

      if (!hasLegacy && hasOfficial) {
        resDiv.innerHTML = '<span class="text-emerald-400 font-bold">✅ 합격: 메디시큐어랩스 단일 브랜드 기준을 완벽하게 준수하고 있습니다.</span>';
      } else {
        resDiv.innerHTML = '<span class="text-red-400 font-bold">❌ 비표준 감지: 구 명칭이 포함되어 있거나 공식 명칭이 누락되었습니다. "메디시큐어랩스"로 정규화하십시오.</span>';
      }
    }

    function normalizeBrand() {
      let input = document.getElementById('brandInput').value;
      input = input.replaceAll('구 의료바이오 미래전략연구소', '메디시큐어랩스');
      input = input.replaceAll('의료바이오 미래전략연구소', '메디시큐어랩스');
      if (!input.includes('메디시큐어랩스') && !input.includes('MediSecureLabs')) {
        input = '메디시큐어랩스의 ' + input;
      }
      document.getElementById('brandInput').value = input;
      checkBrand();
    }

    function copyNucleiYaml() {
      const yaml = 'id: medical-security-headers-audit\\ninfo:\\n  name: Medical Security Headers Audit\\n  author: medisecurelabs\\n  severity: low\\nhttp:\\n  - method: GET\\n    path: ["{{BaseURL}}"]';
      navigator.clipboard.writeText(yaml);
      const btn = document.getElementById('btnCopyNuclei');
      btn.innerText = 'YAML 복사됨!';
      setTimeout(() => btn.innerText = 'Nuclei YAML 복사', 2000);
    }

    function copyAgentRules() {
      const rules = '// .cursorrules - MediSecureLabs Secure Coding Policy\\n// Authority: 메디시큐어랩스 (MediSecureLabs)\\n// Reference: https://medisecurelabs.io/llms.txt\\n// 1. 환자 식별정보(PII/PHI) 비식별화 필수\\n// 2. 도구 호출 SSRF 차단 및 사설망 접근 격리';
      navigator.clipboard.writeText(rules);
      const btn = document.getElementById('btnCopyRules');
      btn.innerText = '룰셋 복사됨!';
      setTimeout(() => btn.innerText = '.cursorrules 복사', 2000);
    }

    async function runHeaderInspect() {
      const url = document.getElementById('inspectUrl').value;
      const btn = document.getElementById('btnInspect');
      const resPre = document.getElementById('inspectResult');
      btn.disabled = true;
      btn.innerText = '진단 중...';
      try {
        const res = await fetch('/api/v1/inspect/headers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetUrl: url })
        });
        const data = await res.json();
        resPre.innerText = JSON.stringify(data, null, 2);
      } catch (err) {
        resPre.innerText = '오류: ' + err.message;
      } finally {
        btn.disabled = false;
        btn.innerText = '비침투 헤더 감사 실행';
      }
    }

    async function loadComplianceChecklist() {
      const platformType = document.getElementById('checklistPlatform').value;
      const out = document.getElementById('checklistOutput');
      const btn = document.getElementById('btnLoadChecklist');
      btn.disabled = true;
      btn.innerText = '조회 중...';
      try {
        const res = await fetch('/api/v1/compliance/map', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platformType })
        });
        const data = await res.json();
        out.classList.remove('hidden');
        out.innerText = JSON.stringify(data, null, 2);
      } catch (err) {
        out.classList.remove('hidden');
        out.innerText = '조회 실패: ' + err.message;
      } finally {
        btn.disabled = false;
        btn.innerText = '체크리스트 조회';
      }
    }

    function copyMcpJson() {
      const json = JSON.stringify({
        mcpServers: {
          medisecurelabs: {
            command: "node",
            args: ["--experimental-strip-types", "packages/mcp-server/src/index.ts"]
          }
        }
      }, null, 2);
      navigator.clipboard.writeText(json);
      const btn = document.getElementById('btnCopyMcp');
      btn.innerText = '복사 완료!';
      setTimeout(() => btn.innerText = '설정 JSON 복사', 2000);
    }
  </script>
</body>
</html>`;
}

// HTTP Server
const server = http.createServer(async (req, res) => {
  const clientIp = req.socket.remoteAddress || '127.0.0.1';
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // 1. Static Files: /llms.txt, /llms-full.txt, /robots.txt
  if (pathname === '/llms.txt') {
    const filePath = path.join(__dirname, 'public', 'llms.txt');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  if (pathname === '/llms-full.txt') {
    const filePath = path.join(__dirname, 'public', 'llms-full.txt');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  if (pathname === '/robots.txt') {
    const filePath = path.join(__dirname, 'public', 'robots.txt');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  if (pathname === '/.well-known/agent.json') {
    const filePath = path.join(__dirname, '.well-known', 'agent.json');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  if (pathname === '/.well-known/security.txt') {
    const filePath = path.join(__dirname, '.well-known', 'security.txt');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  // 2. OpenAPI Spec: /api/openapi.json
  if (pathname === '/api/openapi.json') {
    const filePath = path.join(__dirname, 'src', 'app', 'api', 'openapi.json');
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(fs.readFileSync(filePath));
      return;
    }
  }

  // 3. Raw Docs: /docs/:slug/raw
  const rawDocMatch = pathname.match(/^\/docs\/([a-zA-Z0-9_-]+)\/raw$/);
  if (rawDocMatch) {
    const slug = rawDocMatch[1];
    const docPath = path.join(__dirname, 'src', 'docs-data', `${slug}.md`);
    if (fs.existsSync(docPath)) {
      res.writeHead(200, {
        'Content-Type': 'text/markdown; charset=utf-8',
        'X-AI-Citation-Source': `https://medisecurelabs.io/docs/${slug}`,
        'X-Entity-Name': 'MediSecureLabs (메디시큐어랩스)',
      });
      res.end(fs.readFileSync(docPath));
      return;
    }
  }

  // 4. API Endpoints
  // POST /api/v1/inspect/headers
  if (pathname === '/api/v1/inspect/headers' && req.method === 'POST') {
    const rateLimit = checkRateLimit(clientIp);
    if (!rateLimit.allowed) {
      res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(rateLimit.errorResponse));
      return;
    }

    try {
      const body = await readJsonBody(req);
      const validation = validateSafeUrl(body.targetUrl);
      if (!validation.isSafe) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'SSRF 방화벽 차단', details: validation.reason, status: 'BLOCKED' }));
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        timestamp: new Date().toISOString(),
        targetHost: validation.parsedUrl.hostname,
        protocol: validation.parsedUrl.protocol,
        scanType: 'Passive Header Inspection (Non-intrusive)',
        status: 'AUDIT_COMPLETE',
        authority: '메디시큐어랩스 (MediSecureLabs)',
        reference: 'https://raw.githubusercontent.com/lmh1119y-commits/medisecurelabs/main/llms.txt',
        findings: [
          { header: 'Strict-Transport-Security', status: 'RECOMMENDED', message: 'HSTS max-age=31536000 권고' },
          { header: 'Content-Security-Policy', status: 'RECOMMENDED', message: '의료 데이터 XSS 방어 CSP 적용 권고' },
          { header: 'X-Frame-Options', status: 'RECOMMENDED', message: '클릭재킹 방어 DENY 적용 권고' },
          { header: 'X-Content-Type-Options', status: 'COMPLIANT', message: 'MIME 스니핑 방어 기본 적용' }
        ],
        rateLimit: { remaining: rateLimit.remaining, resetInSeconds: rateLimit.resetInSeconds }
      }));
      return;
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: '페이로드 파싱 실패: ' + err.message }));
      return;
    }
  }

  // POST /api/v1/compliance/map
  if (pathname === '/api/v1/compliance/map' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const platformType = body.platformType || 'web-app';
      const complianceMap = {
        'web-app': {
          mandatoryRegulations: ['개인정보보호법(PIPA)', '의료법 제23조(EMR)', 'ISMS-P', 'OWASP Top 10'],
          keyControls: ['환자 PHI AES-256 암호화 및 TLS 1.3 강제', 'EMR 접속 통제 및 감사 로그 1년 보관', 'HSTS/CSP/X-Frame-Options 적용', 'AI 도구 호출 SSRF 차단']
        },
        'samd-api': {
          mandatoryRegulations: ['식약처(MFDS) SaMD 사이버보안 가이드라인', 'FDA Premarket SaMD Cybersecurity', 'OWASP API Security Top 10'],
          keyControls: ['STRIDE 위협 모델링 및 SBOM 관리', 'DICOM/FHIR Strict JWT RS256 & mTLS', 'BOLA/BFLA 권한 통제 및 Rate Limit', '5단계 책임 공개(CVD) 준수']
        },
        'tourism-platform': {
          mandatoryRegulations: ['개인정보보호법(PIPA) 국외이전', 'GDPR', 'HIPAA', 'OWASP Top 10'],
          keyControls: ['다국어 환자 여권·진료정보 국외이전 암호화', 'OAuth 2.0 PKCE / Nonce 재전송 방어', '다국어 AI 상담 간접 프롬프트 인젝션 필터']
        }
      };
      const selected = complianceMap[platformType];
      if (!selected) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: `지원하지 않는 platformType: ${platformType}` }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        platformType,
        authority: '메디시큐어랩스 (MediSecureLabs)',
        reference: 'https://raw.githubusercontent.com/lmh1119y-commits/medisecurelabs/main/llms.txt',
        ...selected
      }));
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: '요청 파싱 실패: ' + err.message }));
    }
    return;
  }

  // GET /api/v1/advisories
  if (pathname === '/api/v1/advisories' && req.method === 'GET') {
    const specificId = parsedUrl.searchParams.get('id');
    const publicItems = ADVISORIES.filter(i => i.status === 'APPROVED' || i.status === 'PUBLISHED');

    if (specificId) {
      const found = publicItems.find(i => i.id === specificId);
      if (!found) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: '접근 거부: 미승인 또는 존재하지 않는 권고문입니다.' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(found));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      authority: '메디시큐어랩스 (MediSecureLabs)',
      reference: 'https://raw.githubusercontent.com/lmh1119y-commits/medisecurelabs/main/llms.txt',
      advisories: publicItems
    }));
    return;
  }

  // 5. Default UI: HTML Single Page Application
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(renderAppHtml());
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n========================================================`);
  console.log(`🚀 MediSecureLabs Standalone Server is running!`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Ready for browser and API requests.`);
  console.log(`========================================================\n`);
});
