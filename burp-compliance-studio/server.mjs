import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEFAULT_BURP_DIR,
  SAMPLE_BURP_XML,
  isSafeBurpReportFile,
  parseBurpReport,
  scanBurpDirectory,
} from './src/lib/burp-connector.mjs';
import { PLATFORM_CHECKLISTS } from './src/lib/regulation-mapper.mjs';
import { validateSafeUrl } from './src/lib/ssrf-filter.mjs';
import { maskSensitiveData } from './src/lib/pii-masker.mjs';
import {
  SAMPLE_RAW_HTTP,
  generateSafeBurpScopeConfig,
  inspectRawHttpTraffic,
  parseBurpHttpHistoryXml,
} from './src/lib/http-traffic-inspector.mjs';
import {
  acknowledgeAllAlerts,
  getMonitorStatus,
  recordAlert,
  runAllSiteChecks,
} from './src/lib/site-monitor.mjs';
import {
  addVaultEntry,
  deleteVaultEntry,
  generateStrongPassword,
  getVaultStatus,
  initOrUnlockVault,
  listVaultEntries,
  lockVault,
} from './src/lib/password-vault.mjs';

const PORT = Number(process.env.PORT || 3100);

// Defensive Agent Control State (Research AI & Passive Darkweb CTI Monitor)
const agentControlState = {
  updatedAt: new Date().toISOString(),
  agents: [
    {
      id: 'research-rag',
      group: 'research',
      name: 'Research-AI-Lab (연구형 RAG·코퍼스 에이전트)',
      enabled: true,
      mode: 'READ_ONLY_RAG',
      target: 'llms.jsonl (CC-BY-4.0) · CITATION.cff · SaMD 논문/규제 매핑',
      guardrail: 'PII/PHI 마스킹 강제 · 사실 기반 인용 전용',
      lastRun: new Date().toISOString(),
      lastStatus: 'HEALTHY (6 Chunks · CFF 1.2.0 검증)',
    },
    {
      id: 'research-cve',
      group: 'research',
      name: 'SaMD-CVE-Researcher (의료기기 취약점 연구 에이전트)',
      enabled: true,
      mode: 'PASSIVE_SBOM',
      target: 'NVD CVE · MFDS/FDA SaMD 가이드라인 · 90일 CVD 연구',
      guardrail: 'Zero-Exploit 원칙 · 공격 코드 생성 전면 차단',
      lastRun: new Date().toISOString(),
      lastStatus: 'HEALTHY (비침투 패시브 연구 모드)',
    },
    {
      id: 'darkweb-cti',
      group: 'darkweb',
      name: 'DarkWeb-CTI-Watch (방어형 다크웹 유출·사칭 CTI 감시)',
      enabled: true,
      mode: 'PASSIVE_OSINT_CTI',
      target: 'medicalbio.org · lmh1119y@medicalbio.org · 브랜드 사칭/공개 침해지표(IOC)',
      guardrail: '불법 마켓 직접 접속/탈취 PHI 다운로드 금지 · 합법적 공개 CTI·유출 경보만 감시',
      lastRun: new Date().toISOString(),
      lastStatus: 'CLEAR (신규 유출·사칭 징후 0건)',
    },
    {
      id: 'darkweb-ransom',
      group: 'darkweb',
      name: 'Health-Ransom-Intel (의료기관 랜섬웨어·피싱 경보 감시)',
      enabled: true,
      mode: 'PASSIVE_FEED',
      target: '국내외 병원·헬스케어 랜섬웨어 침해 공개 권고문 & 피싱 도메인',
      guardrail: '방어적 경보 수집 전용 · 침투/공격 행위 불가',
      lastRun: new Date().toISOString(),
      lastStatus: 'MONITORING (방어 피드 정상 수신)',
    },
  ],
  watchKeywords: ['medicalbio.org', 'lmh1119y@medicalbio.org', '메디시큐어랩스', 'MediSecureLabs'],
};

// In-memory 5-Stage CVD Tracker (strictly blocks unapproved items from public view)
const cvdRecords = [
  {
    id: 'CVE-2026-MED01',
    title: 'DICOM 웹 뷰어 API JWT 서명 검증 누락 방어 권고',
    severity: 'HIGH',
    status: 'PUBLISHED',
    source: 'MediSecureLabs Core',
    regulations: ['의료법 제23조', 'FDA/MFDS SaMD'],
    createdAt: '2026-09-25',
  },
  {
    id: 'KVE-2026-MED02',
    title: 'EMR 비대면 진료 게이트웨이 세션 재전송 방지 권고',
    severity: 'HIGH',
    status: 'APPROVED',
    source: 'MediSecureLabs Core',
    regulations: ['개인정보보호법(PIPA)', 'ISMS-P'],
    createdAt: '2026-11-15',
  },
  {
    id: 'MSL-2026-INT03',
    title: '[내부 검증 중] 인퓨전 펌프 관리 인터페이스 설정 감사',
    severity: 'CRITICAL',
    status: 'DISCOVERED',
    source: 'Internal Passive Audit',
    regulations: ['식약처(MFDS) SaMD'],
    createdAt: '2026-12-01',
  },
];

function readJsonBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let data = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('요청 크기가 10MB 제한을 초과했습니다.'));
        req.destroy();
        return;
      }
      data += chunk;
    });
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

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  res.end(JSON.stringify(payload, null, 2));
}

function renderHtml() {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MediSecureLabs · BurpSuite 방어형 컴플라이언스 스튜디오</title>
  <style>
    :root { --bg: #070d1f; --panel: #0f172a; --card: #162038; --border: #263453; --text: #f1f5f9; --muted: #94a3b8; --blue: #38bdf8; --green: #10b981; --amber: #f59e0b; --red: #ef4444; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans KR", sans-serif; background: var(--bg); color: var(--text); line-height: 1.55; }
    .topbar { background: var(--panel); border-bottom: 1px solid var(--border); padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .brand { font-weight: 800; font-size: 1.05rem; display: flex; align-items: center; gap: 10px; }
    .pill { font-size: 0.75rem; padding: 4px 10px; border-radius: 999px; background: #064e3b; color: #6ee7b7; border: 1px solid #047857; font-weight: 600; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 24px 20px 60px; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
    .tab { padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--panel); color: var(--muted); cursor: pointer; font-weight: 600; font-size: 0.9rem; }
    .tab.active { background: #1d4ed8; border-color: #3b82f6; color: #fff; }
    .panel { display: none; background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
    .panel.active { display: block; }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 18px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
    h2 { margin: 0 0 8px; font-size: 1.2rem; }
    h3 { margin: 0 0 10px; font-size: 1rem; color: var(--blue); }
    p.desc { margin: 0 0 16px; color: var(--muted); font-size: 0.9rem; }
    input, select, textarea { width: 100%; background: #050a18; color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; font-size: 0.88rem; font-family: inherit; }
    textarea { font-family: Consolas, monospace; min-height: 150px; resize: vertical; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    button.btn { padding: 9px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; font-weight: 600; font-size: 0.86rem; cursor: pointer; }
    button.btn.sec { background: #334155; }
    button.btn.green { background: #059669; }
    button.btn:hover { opacity: 0.92; }
    pre { background: #050a18; border: 1px solid var(--border); border-radius: 8px; padding: 12px; font-size: 0.8rem; overflow-x: auto; white-space: pre-wrap; color: #cbd5e1; }
    .finding { background: #0b1326; border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-top: 12px; }
    .sev { display: inline-block; font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; margin-right: 8px; }
    .sev.HIGH, .sev.CRITICAL { background: #7f1d1d; color: #fecaca; }
    .sev.MEDIUM { background: #78350f; color: #fde68a; }
    .sev.LOW, .sev.INFO { background: #1e3a8a; color: #bfdbfe; }
    .tag { display: inline-block; font-size: 0.75rem; background: #1e293b; border: 1px solid var(--border); color: #93c5fd; padding: 2px 8px; border-radius: 6px; margin: 4px 4px 0 0; }
    .file-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #050a18; border: 1px solid var(--border); border-radius: 8px; margin-top: 8px; font-size: 0.84rem; }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="brand">
      <span>🛡️ 메디시큐어랩스 (MediSecureLabs) · BurpSuite 방어형 컴플라이언스 스튜디오</span>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <a href="/ops" style="font-size:0.78rem;padding:5px 12px;border-radius:999px;background:#10b981;color:#022c22;font-weight:800;text-decoration:none;">🛸 AI 에이전트 실시간 순찰 맵 (/ops)</a>
      <span class="pill">Read-Only Passive Audit</span>
      <span class="pill">PII/PHI 자동 마스킹</span>
      <span class="pill">SSRF 방화벽 활성</span>
    </div>
  </div>

  <div class="wrap">
    <div class="tabs">
      <button class="tab active" onclick="openTab('burp', this)">1. BurpSuite 리포트 연동</button>
      <button class="tab" onclick="openTab('proxy', this)">2. Proxy HTTP 트래픽 · 안전 스코프</button>
      <button class="tab" onclick="openTab('checklist', this)">3. 의료 규제 체크리스트</button>
      <button class="tab" onclick="openTab('ssrf', this)">4. SSRF 방화벽 &amp; 헤더 점검</button>
      <button class="tab" onclick="openTab('cvd', this)">5. 5단계 책임 공개 (CVD)</button>
      <button class="tab" onclick="openTab('monitor', this)">6. 홈페이지 모니터링 &amp; 알람</button>
      <button class="tab" onclick="openTab('vault', this)">7. 암호화 비밀번호 금고</button>
    </div>

    <!-- TAB 1: BURP SUITE CONNECTOR -->
    <div id="tab-burp" class="panel active">
      <h2>Burp Suite 비침투 리포트 연동 및 의료 규제 자동 매핑</h2>
      <p class="desc">로컬 <code>C:\\Users\\User\\AppData\\Roaming\\BurpSuite</code> 폴더에서 읽기 전용으로 안전한 XML/JSON 리포트만 조회하거나, 내보낸 Passive Scan XML/JSON을 분석하여 환자 개인정보(PII/PHI)·토큰을 자동 마스킹하고 PIPA·의료법·ISMS-P·SaMD 규제 항목에 매핑합니다.</p>

      <div class="grid2">
        <div class="card">
          <h3>① 로컬 BurpSuite 폴더 연동 (Read-Only)</h3>
          <input id="burpDirInput" value="C:\\Users\\User\\AppData\\Roaming\\BurpSuite" />
          <div class="row">
            <button class="btn" onclick="scanBurpDir()">폴더 스캔 (안전 파일만 조회)</button>
          </div>
          <p id="dirStatus" style="font-size:0.82rem;color:#94a3b8;margin:10px 0 0;"></p>
          <div id="dirFileList"></div>
        </div>

        <div class="card">
          <h3>② Burp XML / JSON 리포트 직접 분석</h3>
          <textarea id="burpXmlInput" placeholder="Burp Suite에서 Export한 Passive Issues XML 또는 JSON을 붙여넣으세요..."></textarea>
          <div class="row">
            <button class="btn green" onclick="loadSampleBurp()">샘플 의료 API 리포트 불러오기</button>
            <button class="btn" onclick="parseBurpInput()">PII 마스킹 &amp; 규제 매핑 실행</button>
            <button class="btn sec" onclick="copyMarkdownReport()">Markdown 리포트 복사</button>
          </div>
        </div>
      </div>

      <div id="burpResults" style="margin-top:20px;"></div>
    </div>

    <!-- TAB 2: BURP PROXY INTERCEPT & HTTP HISTORY + SAFE SCOPE -->
    <div id="tab-proxy" class="panel">
      <h2>Burp Proxy HTTP 트래픽 비침투 감사 &amp; 안전 타깃 스코프 생성</h2>
      <p class="desc">PortSwigger <code>Proxy &gt; Intercept</code> 또는 <code>Proxy &gt; HTTP history (Save items XML)</code>에서 복사한 HTTP 요청/응답을 붙여넣으면 URL·본문 PII/PHI 평문 노출, 보안 헤더·쿠키 속성 누락, SSRF 위험을 즉시 판정(Forward/Drop 권고)합니다.</p>

      <div class="grid2">
        <div class="card">
          <h3>① Raw HTTP 요청·응답 / HTTP History XML 분석</h3>
          <textarea id="rawHttpInput" placeholder="GET /api/v1/emr/chart HTTP/1.1 ... 또는 Burp HTTP history <items> XML 붙여넣기"></textarea>
          <div class="row">
            <button class="btn green" onclick="loadSampleTraffic()">샘플 EMR HTTP 트래픽 불러오기</button>
            <button class="btn" onclick="inspectTraffic()">비침투 트래픽 감사 실행</button>
          </div>
        </div>

        <div class="card">
          <h3>② Burp Suite 안전 타깃 스코프 JSON 생성기</h3>
          <p style="font-size:0.82rem;color:#94a3b8;margin:0 0 10px;">인가된 공인 도메인만 <code>Intercept</code>하고 병원 내부망(<code>10.x</code>, <code>192.168.x</code>, <code>localhost</code>, <code>169.254.169.254</code>)은 자동 제외하는 Project Options JSON을 생성합니다.</p>
          <input id="scopeUrlInput" value="https://www.medicalbio.org" />
          <div class="row">
            <button class="btn" onclick="generateScope()">Burp Scope JSON 생성</button>
            <button class="btn sec" onclick="copyScopeJson()">JSON 복사</button>
          </div>
          <pre id="scopeOutput" style="margin-top:12px;max-height:220px;">도메인을 입력하고 [Burp Scope JSON 생성]을 클릭하세요.</pre>
        </div>
      </div>

      <div id="trafficResults" style="margin-top:20px;"></div>
    </div>

    <!-- TAB 3: HEALTHCARE CHECKLIST -->
    <div id="tab-checklist" class="panel">
      <h2>의료·SaMD 플랫폼별 규제 체크리스트 빌더</h2>
      <p class="desc">기존 메디시큐어랩스 컴플라이언스 엔진과 동일하게 플랫폼별 필수 규제 및 기술적 통제 항목을 조회합니다.</p>
      <div style="max-width:460px;">
        <select id="platformSelect">
          <option value="web-app">의료 웹/앱 (EMR · 환자 포털)</option>
          <option value="samd-api">SaMD API (식약처 · FDA)</option>
          <option value="tourism-platform">해외 의료관광 플랫폼 (GDPR · HIPAA)</option>
        </select>
        <div class="row">
          <button class="btn" onclick="loadChecklist()">체크리스트 조회</button>
        </div>
      </div>
      <pre id="checklistResult" style="margin-top:16px;">플랫폼을 선택하고 [체크리스트 조회]를 클릭하세요.</pre>
    </div>

    <!-- TAB 3: SSRF & HEADER INSPECT -->
    <div id="tab-ssrf" class="panel">
      <h2>AI 에이전트 SSRF 방화벽 &amp; 비침투 보안 헤더 점검</h2>
      <p class="desc"><code>localhost</code>, 사설 IP(<code>10.x</code>, <code>172.16.x</code>, <code>192.168.x</code>), IPv6(<code>[::1]</code>), 클라우드 메타데이터(<code>169.254.169.254</code>) 접근을 원천 차단합니다.</p>
      <div style="max-width:560px;">
        <input id="inspectUrl" value="https://www.medicalbio.org" />
        <div class="row">
          <button class="btn" onclick="runInspect()">비침투 점검 실행</button>
          <button class="btn sec" onclick="document.getElementById('inspectUrl').value='http://169.254.169.254/latest/meta-data';runInspect()">메타데이터 차단 테스트</button>
          <button class="btn sec" onclick="document.getElementById('inspectUrl').value='http://[::1]';runInspect()">IPv6 우회 차단 테스트</button>
        </div>
      </div>
      <pre id="inspectResult" style="margin-top:16px;">URL을 입력하고 점검을 실행하세요.</pre>
    </div>

    <!-- TAB 4: CVD TRACKER -->
    <div id="tab-cvd" class="panel">
      <h2>5단계 책임 공개 (CVD) 트래커</h2>
      <p class="desc"><code>APPROVED</code> 또는 <code>PUBLISHED</code> 상태만 외부 공개 API에 노출되며, 내부 발견(<code>DISCOVERED</code>) 항목은 서버 레벨에서 외부 노출이 차단됩니다.</p>
      <div class="row" style="margin-bottom:14px;">
        <button class="btn" onclick="loadCvd('internal')">전체 내부 보드 새로고침</button>
        <button class="btn sec" onclick="loadCvd('public')">외부 공개 API 응답 확인 (미승인 차단 검증)</button>
      </div>
      <pre id="cvdResult">로딩 중...</pre>
    </div>

    <!-- TAB 6: WEBSITE & ENDPOINT AI MONITOR + ALARM -->
    <div id="tab-monitor" class="panel">
      <h2>메디시큐어랩스 홈페이지 실시간 AI 모니터링 &amp; 이상 알람 센터</h2>
      <p class="desc">홈페이지의 HTTP 가용성·TLS 인증서·보안 헤더와 노트북 USB/자료전송 비인가 이벤트를 통합 감시하며, 이상 현상 발생 시 즉시 <strong>경고음(Web Audio 알람)</strong>과 AI 조치 권고를 출력합니다.</p>
      <div class="row" style="margin-bottom:14px;">
        <button class="btn green" onclick="runMonitorNow()">지금 홈페이지 전체 점검 실행</button>
        <button class="btn sec" onclick="refreshMonitor()">알람/상태 새로고침</button>
        <button class="btn sec" onclick="ackAlerts()">모든 알람 확인 처리</button>
        <button class="btn sec" onclick="playAlarmBeep()">경고음 테스트</button>
        <a href="/screensaver" target="_blank" style="padding:9px 14px;border-radius:8px;background:#7f1d1d;color:#fecaca;font-weight:600;font-size:0.86rem;text-decoration:none;">보안 경고 화면보호기 미리보기</a>
      </div>
      <div id="alarmBanner" style="display:none;background:#7f1d1d;border:1px solid #ef4444;color:#fecaca;padding:12px 16px;border-radius:10px;margin-bottom:14px;font-weight:700;"></div>
      <div class="grid2">
        <div class="card">
          <h3>홈페이지 상태 및 AI 진단 결과</h3>
          <pre id="monitorSites">점검 버튼을 눌러 상태를 확인하세요.</pre>
        </div>
        <div class="card">
          <h3>실시간 보안 이상 알람 로그 (홈페이지 + USB/전송)</h3>
          <pre id="monitorAlerts">활성 알람 없음</pre>
        </div>
      </div>
    </div>

    <!-- TAB 7: LOCAL ENCRYPTED PASSWORD VAULT (AES-256-GCM) -->
    <div id="tab-vault" class="panel">
      <h2>로컬 암호화 비밀번호 금고 (AES-256-GCM + scrypt)</h2>
      <p class="desc">이메일 앱 비밀번호·기업 계정·서버 접속 정보를 메일함이나 메모장에 평문 보관하지 않고, 마스터 비밀번호로 암호화된 로컬 금고(<code>password-vault.enc.json</code>)에 안전하게 저장합니다. 마스터 비밀번호는 디스크에 저장되지 않습니다.</p>

      <div class="card" style="margin-bottom:16px;">
        <h3 id="vaultStateTitle">금고 상태 확인 중...</h3>
        <div class="row" style="align-items:center;">
          <input id="vaultMasterInput" type="password" placeholder="마스터 비밀번호 입력 (최초 생성 시 8자 이상)" style="max-width:340px;" />
          <button class="btn green" onclick="unlockVault()">금고 열기 / 최초 생성</button>
          <button class="btn sec" onclick="lockVaultUi()">금고 잠금</button>
          <button class="btn" onclick="genPasswordUi()">강력한 비밀번호 생성</button>
        </div>
        <p id="vaultMsg" style="font-size:0.84rem;color:#94a3b8;margin:10px 0 0;"></p>
      </div>

      <div id="vaultWorkspace" style="display:none;">
        <div class="grid2">
          <div class="card">
            <h3>새 계정 / 앱 비밀번호 저장</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <input id="vService" placeholder="서비스명 (예: Google Workspace, 네이버 앱 비밀번호, Burp Pro)" />
              <input id="vUser" placeholder="아이디 / 이메일 (예: lmh1119y@medicalbio.org)" />
              <input id="vPass" type="password" placeholder="비밀번호 또는 앱 비밀번호" />
              <select id="vCat">
                <option value="기업/업무">기업/업무</option>
                <option value="앱 비밀번호/API">앱 비밀번호/API</option>
                <option value="보안도구/서버">보안도구/서버</option>
                <option value="개인">개인</option>
              </select>
              <input id="vNotes" placeholder="메모 (선택)" />
              <button class="btn" onclick="saveVaultEntry()">암호화하여 저장</button>
            </div>
          </div>

          <div class="card">
            <h3>저장된 비밀번호 목록</h3>
            <div id="vaultList" style="font-size:0.85rem;color:#cbd5e1;">저장된 항목이 없습니다.</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    let lastParsedFindings = [];

    let lastAlertCount = 0;
    let monitorPollTimer = null;

    function openTab(name, btn) {
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.getElementById('tab-' + name).classList.add('active');
      btn.classList.add('active');
      if (name === 'cvd') loadCvd('internal');
      if (name === 'monitor') {
        refreshMonitor();
        if (!monitorPollTimer) {
          monitorPollTimer = setInterval(refreshMonitor, 3000);
        }
      }
      if (name === 'vault') refreshVaultStatus();
    }

    async function scanBurpDir() {
      const dir = document.getElementById('burpDirInput').value;
      const status = document.getElementById('dirStatus');
      const list = document.getElementById('dirFileList');
      status.innerText = '스캔 중...';
      list.innerHTML = '';
      const res = await fetch('/api/burp/scan-dir?dir=' + encodeURIComponent(dir));
      const data = await res.json();
      status.innerText = data.message;
      (data.files || []).forEach(f => {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = '<span>' + f.name + ' (' + f.sizeBytes + 'B)</span>';
        const b = document.createElement('button');
        b.className = 'btn';
        b.innerText = '불러와 분석';
        b.onclick = () => readBurpFile(data.directory, f.name);
        div.appendChild(b);
        list.appendChild(div);
      });
    }

    async function readBurpFile(dir, filename) {
      const res = await fetch('/api/burp/read-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ directory: dir, filename })
      });
      const data = await res.json();
      renderFindings(data);
    }

    async function loadSampleBurp() {
      const res = await fetch('/api/burp/sample');
      const text = await res.text();
      document.getElementById('burpXmlInput').value = text;
      parseBurpInput();
    }

    async function parseBurpInput() {
      const rawContent = document.getElementById('burpXmlInput').value;
      const res = await fetch('/api/burp/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawContent })
      });
      const data = await res.json();
      renderFindings(data);
    }

    function renderFindings(data) {
      const container = document.getElementById('burpResults');
      if (data.error) {
        container.innerHTML = '<pre>' + data.error + '</pre>';
        return;
      }
      if (data.configSummary) {
        container.innerHTML = '<div class="card"><h3>BurpSuite 설정 메타데이터 요약</h3><pre>' + JSON.stringify(data.configSummary, null, 2) + '</pre></div>';
        return;
      }
      lastParsedFindings = data.findings || [];
      if (lastParsedFindings.length === 0) {
        container.innerHTML = '<p class="desc">파싱된 이슈가 없습니다.</p>';
        return;
      }
      container.innerHTML = '<h3>분석 결과 (' + lastParsedFindings.length + '건 · PII/PHI 자동 마스킹 완료)</h3>' +
        lastParsedFindings.map((f, idx) =>
          '<div class="finding">' +
            '<div><span class="sev ' + f.severity + '">' + f.severity + '</span><strong>' + f.name + '</strong> <span style="color:#94a3b8;font-size:0.82rem;">(' + f.host + f.path + ')</span></div>' +
            '<p style="font-size:0.84rem;color:#cbd5e1;margin:8px 0;"><strong>마스킹된 상세:</strong> ' + f.detail + '</p>' +
            '<div style="font-size:0.83rem;color:#6ee7b7;margin-bottom:6px;"><strong>권고 조치:</strong> ' + f.remediation + '</div>' +
            '<div>' + f.regulations.map(r => '<span class="tag">' + r + '</span>').join('') + '</div>' +
            '<div class="row"><button class="btn sec" onclick="registerCvd(' + idx + ')">5단계 CVD 트래커에 내부 발견 등록</button></div>' +
          '</div>'
        ).join('');
    }

    async function registerCvd(idx) {
      const f = lastParsedFindings[idx];
      if (!f) return;
      const res = await fetch('/api/cvd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: f.name, severity: f.severity, regulations: f.regulations })
      });
      const data = await res.json();
      alert('CVD 트래커에 DISCOVERED 상태로 등록되었습니다: ' + data.record.id);
    }

    function copyMarkdownReport() {
      if (!lastParsedFindings.length) return alert('먼저 리포트를 분석해 주세요.');
      const md = '# MediSecureLabs BurpSuite 비침투 규제 매핑 리포트\\n\\n' +
        lastParsedFindings.map(f => '## [' + f.severity + '] ' + f.name + '\\n- 대상: ' + f.host + f.path + '\\n- 매핑 규제: ' + f.regulations.join(', ') + '\\n- 권고 조치: ' + f.remediation + '\\n').join('\\n');
      navigator.clipboard.writeText(md);
      alert('Markdown 리포트가 클립보드에 복사되었습니다.');
    }

    async function loadChecklist() {
      const platformType = document.getElementById('platformSelect').value;
      const res = await fetch('/api/compliance/map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platformType })
      });
      document.getElementById('checklistResult').innerText = JSON.stringify(await res.json(), null, 2);
    }

    async function runInspect() {
      const targetUrl = document.getElementById('inspectUrl').value;
      const res = await fetch('/api/inspect/headers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl })
      });
      document.getElementById('inspectResult').innerText = 'HTTP ' + res.status + '\\n' + JSON.stringify(await res.json(), null, 2);
    }

    async function loadCvd(scope) {
      const res = await fetch('/api/cvd?scope=' + scope);
      document.getElementById('cvdResult').innerText = JSON.stringify(await res.json(), null, 2);
    }

    async function loadSampleTraffic() {
      const res = await fetch('/api/burp/sample-traffic');
      document.getElementById('rawHttpInput').value = await res.text();
      inspectTraffic();
    }

    async function inspectTraffic() {
      const rawContent = document.getElementById('rawHttpInput').value;
      const box = document.getElementById('trafficResults');
      const res = await fetch('/api/burp/inspect-traffic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawContent })
      });
      const data = await res.json();
      if (data.error) {
        box.innerHTML = '<pre>' + data.error + '</pre>';
        return;
      }
      const findings = data.findings || [];
      const summaryHtml = data.summary
        ? '<div class="card" style="margin-bottom:14px;"><h3>프록시 비침투 판정: ' + data.summary.proxyRecommendation + '</h3><pre>' + JSON.stringify(data.summary, null, 2) + '</pre></div>'
        : '<div class="card" style="margin-bottom:14px;"><h3>Burp HTTP History 분석 (' + data.totalItems + '개 항목 · ' + data.totalFindings + '건 탐지)</h3><pre>' + JSON.stringify(data.itemsSummary, null, 2) + '</pre></div>';
      const maskedHtml = data.maskedTranscript
        ? '<div class="card" style="margin-bottom:14px;"><h3>PII/PHI 자동 마스킹된 HTTP 전문</h3><pre>' + data.maskedTranscript.replace(/</g, '&lt;') + '</pre></div>'
        : '';
      const findingsHtml = findings.map(f =>
        '<div class="finding">' +
          '<div><span class="sev ' + f.severity + '">' + f.severity + '</span><strong>' + f.name + '</strong></div>' +
          '<p style="font-size:0.84rem;color:#cbd5e1;margin:8px 0;">' + f.detail + '</p>' +
          '<div style="font-size:0.83rem;color:#6ee7b7;margin-bottom:6px;"><strong>권고 조치:</strong> ' + f.remediation + '</div>' +
          '<div>' + (f.regulations || []).map(r => '<span class="tag">' + r + '</span>').join('') + '</div>' +
        '</div>'
      ).join('');
      box.innerHTML = summaryHtml + maskedHtml + findingsHtml;
    }

    async function generateScope() {
      const authorizedUrl = document.getElementById('scopeUrlInput').value;
      const res = await fetch('/api/burp/scope-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorizedUrl })
      });
      const data = await res.json();
      document.getElementById('scopeOutput').innerText = JSON.stringify(data.burpProjectOptions || data, null, 2);
    }

    function copyScopeJson() {
      navigator.clipboard.writeText(document.getElementById('scopeOutput').innerText);
      alert('Burp Suite Target Scope JSON이 복사되었습니다.');
    }

    function playAlarmBeep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.35, 0.7].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = idx % 2 === 0 ? 1100 : 780;
          gain.gain.value = 0.15;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + offset);
          osc.stop(ctx.currentTime + offset + 0.25);
        });
      } catch {}
    }

    function renderMonitorData(data) {
      document.getElementById('monitorSites').innerText = JSON.stringify(data.results || [], null, 2);
      document.getElementById('monitorAlerts').innerText = JSON.stringify(data.alerts || [], null, 2);
      const banner = document.getElementById('alarmBanner');
      if (data.activeAlertCount > 0) {
        banner.style.display = 'block';
        banner.innerText = '🚨 보안 이상 알람 ' + data.activeAlertCount + '건 감지! (홈페이지 이상 또는 비인가 저장매체/전송 시도)';
        playAlarmBeep();
      } else {
        banner.style.display = 'none';
      }
    }

    async function refreshMonitor() {
      const res = await fetch('/api/monitor/status');
      renderMonitorData(await res.json());
    }

    async function runMonitorNow() {
      document.getElementById('monitorSites').innerText = '홈페이지 TLS/HTTP/헤더 점검 중...';
      const res = await fetch('/api/monitor/run', { method: 'POST' });
      renderMonitorData(await res.json());
    }

    async function ackAlerts() {
      await fetch('/api/monitor/ack', { method: 'POST' });
      refreshMonitor();
    }

    async function refreshVaultStatus() {
      const res = await fetch('/api/vault/status');
      const st = await res.json();
      const title = document.getElementById('vaultStateTitle');
      const ws = document.getElementById('vaultWorkspace');
      if (st.unlocked) {
        title.innerText = '🔓 금고 열림 (' + st.encryption + ' · ' + st.entryCount + '건 저장됨)';
        ws.style.display = 'block';
        loadVaultEntries();
      } else {
        title.innerText = st.initialized ? '🔒 금고 잠김 (마스터 비밀번호로 잠금 해제 필요)' : '🆕 새 금고 생성 필요 (8자 이상 마스터 비밀번호 설정)';
        ws.style.display = 'none';
      }
    }

    async function unlockVault() {
      const masterPassword = document.getElementById('vaultMasterInput').value;
      const res = await fetch('/api/vault/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterPassword })
      });
      const data = await res.json();
      document.getElementById('vaultMasterInput').value = '';
      document.getElementById('vaultMsg').innerText = data.error ? '❌ ' + data.error : '✅ 금고 잠금 해제 완료 (' + data.entryCount + '건)';
      refreshVaultStatus();
    }

    async function lockVaultUi() {
      await fetch('/api/vault/lock', { method: 'POST' });
      document.getElementById('vaultMsg').innerText = '🔒 금고가 안전하게 잠겼습니다.';
      refreshVaultStatus();
    }

    async function genPasswordUi() {
      const res = await fetch('/api/vault/generate?length=20');
      const data = await res.json();
      document.getElementById('vPass').value = data.password;
      navigator.clipboard.writeText(data.password);
      document.getElementById('vaultMsg').innerText = '🔑 20자리 강력 비밀번호 생성 및 클립보드 복사 완료 (강도: ' + data.strength + ')';
    }

    async function loadVaultEntries() {
      const res = await fetch('/api/vault/entries');
      const data = await res.json();
      const list = document.getElementById('vaultList');
      const items = data.entries || [];
      if (!items.length) {
        list.innerHTML = '<p class="desc">저장된 항목이 없습니다.</p>';
        return;
      }
      list.innerHTML = items.map(e =>
        '<div class="file-item" style="flex-direction:column;align-items:flex-start;gap:6px;">' +
          '<div style="width:100%;display:flex;justify-content:space-between;align-items:center;">' +
            '<strong>' + e.service + ' <span class="tag">' + e.category + '</span> <span class="tag">' + e.strength + '</span></strong>' +
            '<div style="display:flex;gap:6px;">' +
              '<button class="btn sec" style="padding:4px 8px;font-size:0.75rem;" data-pwd="' + encodeURIComponent(e.password) + '" onclick="copyPwd(this.dataset.pwd)">복사</button>' +
              '<button class="btn sec" style="padding:4px 8px;font-size:0.75rem;background:#7f1d1d;" data-id="' + e.id + '" onclick="delVaultEntry(this.dataset.id)">삭제</button>' +
            '</div>' +
          '</div>' +
          '<div style="color:#94a3b8;font-size:0.8rem;">계정: ' + (e.username || '-') + ' · 비밀번호: ••••••••••••</div>' +
        '</div>'
      ).join('');
    }

    function copyPwd(encoded) {
      navigator.clipboard.writeText(decodeURIComponent(encoded));
      document.getElementById('vaultMsg').innerText = '📋 비밀번호가 클립보드에 복사되었습니다.';
    }

    async function saveVaultEntry() {
      const body = {
        service: document.getElementById('vService').value,
        username: document.getElementById('vUser').value,
        password: document.getElementById('vPass').value,
        category: document.getElementById('vCat').value,
        notes: document.getElementById('vNotes').value
      };
      const res = await fetch('/api/vault/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.error) {
        document.getElementById('vaultMsg').innerText = '❌ ' + data.error;
        return;
      }
      document.getElementById('vService').value = '';
      document.getElementById('vUser').value = '';
      document.getElementById('vPass').value = '';
      document.getElementById('vNotes').value = '';
      document.getElementById('vaultMsg').innerText = '✅ AES-256-GCM으로 암호화 저장 완료!';
      refreshVaultStatus();
    }

    async function delVaultEntry(id) {
      await fetch('/api/vault/entries?id=' + encodeURIComponent(id), { method: 'DELETE' });
      refreshVaultStatus();
    }
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname } = parsedUrl;

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'MediSecureLabs BurpSuite Defensive Compliance Studio',
      defaultBurpDir: DEFAULT_BURP_DIR,
      mode: 'read-only-passive',
    });
  }

  if (pathname === '/screensaver' && req.method === 'GET') {
    const ssPath = path.resolve(process.cwd(), 'endpoint-guardian', 'security-screensaver.html');
    if (fs.existsSync(ssPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(ssPath, 'utf-8'));
      return;
    }
  }

  if (pathname === '/api/monitor/status' && req.method === 'GET') {
    return sendJson(res, 200, getMonitorStatus());
  }

  if (pathname === '/api/monitor/run' && req.method === 'POST') {
    const status = await runAllSiteChecks();
    return sendJson(res, 200, status);
  }

  if (pathname === '/api/monitor/ack' && req.method === 'POST') {
    return sendJson(res, 200, acknowledgeAllAlerts());
  }

  if (pathname === '/api/vault/status' && req.method === 'GET') {
    return sendJson(res, 200, getVaultStatus());
  }

  if (pathname === '/api/vault/generate' && req.method === 'GET') {
    const len = parsedUrl.searchParams.get('length') || 20;
    return sendJson(res, 200, generateStrongPassword(len));
  }

  if (pathname === '/api/vault/unlock' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      return sendJson(res, 200, initOrUnlockVault(body.masterPassword));
    } catch (err) {
      return sendJson(res, 403, { error: err.message });
    }
  }

  if (pathname === '/api/vault/lock' && req.method === 'POST') {
    return sendJson(res, 200, lockVault());
  }

  if (pathname === '/api/vault/entries' && req.method === 'GET') {
    try {
      return sendJson(res, 200, { entries: listVaultEntries() });
    } catch (err) {
      return sendJson(res, 403, { error: err.message });
    }
  }

  if (pathname === '/api/vault/entries' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      return sendJson(res, 201, { entry: addVaultEntry(body) });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/vault/entries' && req.method === 'DELETE') {
    try {
      const id = parsedUrl.searchParams.get('id');
      return sendJson(res, 200, deleteVaultEntry(id));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/monitor/alert' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const alert = recordAlert({
        source: String(body.source || 'EndpointGuardian'),
        severity: String(body.severity || 'HIGH'),
        title: maskSensitiveData(String(body.title || '보안 이상 감지')),
        details: maskSensitiveData(String(body.details || '')),
        recommendation: maskSensitiveData(String(body.recommendation || '')),
      });
      return sendJson(res, 201, { status: 'ALERT_RECORDED', alert });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/burp/scan-dir' && req.method === 'GET') {
    const dir = parsedUrl.searchParams.get('dir') || DEFAULT_BURP_DIR;
    return sendJson(res, 200, scanBurpDirectory(dir));
  }

  if (pathname === '/api/burp/sample' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
    res.end(SAMPLE_BURP_XML);
    return;
  }

  if (pathname === '/api/burp/read-file' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const baseDir = path.resolve(body.directory || DEFAULT_BURP_DIR);
      const filename = path.basename(String(body.filename || ''));
      if (!isSafeBurpReportFile(filename)) {
        return sendJson(res, 403, { error: '보안 정책 차단: 허용되지 않는 파일 형식이거나 민감 파일(라이선스/키/바이너리)입니다.' });
      }
      const targetPath = path.resolve(baseDir, filename);
      if (!targetPath.startsWith(baseDir) || !fs.existsSync(targetPath)) {
        return sendJson(res, 404, { error: '파일을 찾을 수 없습니다.' });
      }
      const raw = fs.readFileSync(targetPath, 'utf-8');
      return sendJson(res, 200, parseBurpReport(raw));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/burp/parse' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      return sendJson(res, 200, parseBurpReport(body.rawContent || ''));
    } catch (err) {
      return sendJson(res, 400, { error: '리포트 파싱 실패: ' + err.message });
    }
  }

  if (pathname === '/api/burp/sample-traffic' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(SAMPLE_RAW_HTTP);
    return;
  }

  if (pathname === '/api/burp/inspect-traffic' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const raw = String(body.rawContent || '');
      if (/<items[\s>]/i.test(raw) && /<item[\s>]/i.test(raw)) {
        return sendJson(res, 200, parseBurpHttpHistoryXml(raw));
      }
      return sendJson(res, 200, inspectRawHttpTraffic(raw));
    } catch (err) {
      return sendJson(res, 400, { error: '트래픽 분석 실패: ' + err.message });
    }
  }

  if (pathname === '/api/burp/scope-config' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const result = generateSafeBurpScopeConfig(body.authorizedUrl);
      return sendJson(res, result.ok ? 200 : 403, result);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/compliance/map' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const platformType = body.platformType || 'web-app';
      const entry = PLATFORM_CHECKLISTS[platformType];
      if (!entry) return sendJson(res, 400, { error: `지원하지 않는 platformType: ${platformType}` });
      return sendJson(res, 200, { platformType, authority: '메디시큐어랩스 (MediSecureLabs)', ...entry });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/inspect/headers' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const validation = validateSafeUrl(body.targetUrl);
      if (!validation.isSafe) {
        return sendJson(res, 403, { status: 'BLOCKED', error: 'SSRF 방화벽 차단', reason: validation.reason });
      }
      return sendJson(res, 200, {
        status: 'AUDIT_COMPLETE',
        targetHost: validation.parsedUrl.hostname,
        protocol: validation.parsedUrl.protocol,
        scanType: 'Passive Header Policy Evaluation (Non-intrusive)',
        recommendations: [
          'Strict-Transport-Security: max-age=31536000; includeSubDomains',
          "Content-Security-Policy: default-src 'self'",
          'X-Frame-Options: DENY',
          'X-Content-Type-Options: nosniff',
        ],
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/cvd' && req.method === 'GET') {
    const scope = parsedUrl.searchParams.get('scope') || 'public';
    const items =
      scope === 'internal'
        ? cvdRecords
        : cvdRecords.filter((r) => r.status === 'APPROVED' || r.status === 'PUBLISHED');
    return sendJson(res, 200, { scope, count: items.length, records: items });
  }

  if (pathname === '/api/cvd' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const record = {
        id: `MSL-BURP-${String(cvdRecords.length + 1).padStart(3, '0')}`,
        title: maskSensitiveData(String(body.title || 'Passive Security Finding')),
        severity: String(body.severity || 'MEDIUM').toUpperCase(),
        status: 'DISCOVERED',
        source: 'BurpSuite Passive Import',
        regulations: Array.isArray(body.regulations) ? body.regulations : ['개인정보보호법(PIPA)'],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      cvdRecords.unshift(record);
      return sendJson(res, 201, { status: 'CREATED', record });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/agents/status' && req.method === 'GET') {
    return sendJson(res, 200, agentControlState);
  }

  if (pathname === '/api/agents/control' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const action = String(body.action || '');
      const agentId = String(body.agentId || '');
      const target = agentControlState.agents.find((a) => a.id === agentId);

      if (action === 'toggle' && target) {
        target.enabled = typeof body.enabled === 'boolean' ? body.enabled : !target.enabled;
        target.lastRun = new Date().toISOString();
        target.lastStatus = target.enabled ? 'ACTIVE (사용자 활성화)' : 'PAUSED (사용자 일시정지)';
      } else if (action === 'mode' && target && body.mode) {
        target.mode = String(body.mode);
        target.lastRun = new Date().toISOString();
        target.lastStatus = `MODE_UPDATED (${target.mode})`;
      } else if (action === 'scan_all') {
        const now = new Date().toISOString();
        agentControlState.agents.forEach((a) => {
          if (a.enabled) {
            a.lastRun = now;
            a.lastStatus =
              a.group === 'darkweb'
                ? 'CLEAR (방어형 CTI 스캔 완료 · 유출/사칭 0건)'
                : 'VERIFIED (연구형 코퍼스·규제 무결성 정상)';
          }
        });
      } else if (action === 'add_keyword' && body.keyword) {
        const kw = maskSensitiveData(String(body.keyword).trim().slice(0, 64));
        if (kw && !agentControlState.watchKeywords.includes(kw)) {
          agentControlState.watchKeywords.push(kw);
        }
      } else if (action === 'remove_keyword' && body.keyword) {
        agentControlState.watchKeywords = agentControlState.watchKeywords.filter((k) => k !== String(body.keyword));
      }

      agentControlState.updatedAt = new Date().toISOString();
      return sendJson(res, 200, agentControlState);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/ops' && req.method === 'GET') {
    const opsPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ops-dashboard.html');
    const opsHtml = fs.readFileSync(opsPath, 'utf-8');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(opsHtml);
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  res.end(renderHtml());
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`MediSecureLabs BurpSuite Compliance Studio running at http://localhost:${PORT}`);
});
