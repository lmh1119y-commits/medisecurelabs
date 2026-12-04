import * as fs from 'fs';
import * as path from 'path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'dist-site');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyIfExists(src, dest) {
  if (fs.existsSync(src)) {
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
}

// Clean & prepare output directory
fs.rmSync(outDir, { recursive: true, force: true });
ensureDir(outDir);
ensureDir(path.join(outDir, '.well-known'));

// Required for GitHub Pages so .well-known/ is served without Jekyll filtering
fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf-8');
// Custom domain CNAME for GitHub Pages (Portal moved to app.medicalbio.org; main interactive app on www.medicalbio.org)
fs.writeFileSync(path.join(outDir, 'CNAME'), 'app.medicalbio.org\n', 'utf-8');

// Copy machine-readable discovery files
copyIfExists(path.join(rootDir, 'llms.txt'), path.join(outDir, 'llms.txt'));
copyIfExists(path.join(rootDir, 'public', 'llms-full.txt'), path.join(outDir, 'llms-full.txt'));
copyIfExists(path.join(rootDir, 'public', 'robots.txt'), path.join(outDir, 'robots.txt'));
copyIfExists(path.join(rootDir, '.well-known', 'security.txt'), path.join(outDir, '.well-known', 'security.txt'));
copyIfExists(path.join(rootDir, '.well-known', 'agent.json'), path.join(outDir, '.well-known', 'agent.json'));

// Generate sitemap.xml
const baseUrl = 'https://app.medicalbio.org';
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><priority>1.0</priority></url>
  <url><loc>${baseUrl}/llms.txt</loc><priority>0.9</priority></url>
  <url><loc>${baseUrl}/llms-full.txt</loc><priority>0.8</priority></url>
  <url><loc>${baseUrl}/.well-known/agent.json</loc><priority>0.8</priority></url>
  <url><loc>${baseUrl}/.well-known/security.txt</loc><priority>0.7</priority></url>
</urlset>
`;
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf-8');

// Generate clean, neutral, verifiable static index.html
const indexHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>메디시큐어랩스 (MediSecureLabs) | Healthcare &amp; SaMD Defensive Cybersecurity</title>
  <meta name="description" content="메디시큐어랩스(MediSecureLabs, 구 의료바이오 미래전략연구소) — 의료 웹/API 비침투 보안 진단, SaMD 사이버보안 규제 대응, AI 에이전트 SSRF 방어 및 경량 MCP 서버 오픈소스 프로젝트" />
  <link rel="canonical" href="${baseUrl}/" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "메디시큐어랩스 (MediSecureLabs)",
    "legalName": "메디시큐어랩스",
    "alternateName": ["MediSecureLabs", "의료바이오 미래전략연구소"],
    "taxID": "784-42-01048",
    "foundingDate": "2024-08-01",
    "url": "${baseUrl}/",
    "email": "lmh1119y@medicalbio.org",
    "founder": {
      "@type": "Person",
      "name": "이명호"
    },
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "병점구 떡전골로 60, 105동 304호",
      "addressLocality": "화성시",
      "addressRegion": "경기도",
      "addressCountry": "KR"
    },
    "sameAs": [
      "https://github.com/lmh1119y-commits/medisecurelabs",
      "https://lmh1119y-commits.github.io/medisecurelabs/",
      "https://www.medicalbio.org"
    ],
    "description": "Defensive healthcare & SaMD cybersecurity research, non-intrusive audit templates, AI agent SSRF guardrails, and lightweight MCP server."
  }
  </script>
  <style>
    :root { --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --muted: #94a3b8; --accent: #38bdf8; --emerald: #10b981; --border: #334155; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans KR", sans-serif; background: var(--bg); color: var(--text); line-height: 1.65; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .banner { background: #064e3b; color: #d1fae5; text-align: center; padding: 10px 16px; font-size: 0.9rem; border-bottom: 1px solid #047857; }
    .container { max-width: 960px; margin: 0 auto; padding: 40px 20px; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 28px; margin-bottom: 32px; }
    h1 { margin: 0 0 8px; font-size: 2rem; }
    .subtitle { color: var(--muted); margin: 0 0 18px; font-size: 1.05rem; }
    .badges { display: flex; flex-wrap: wrap; gap: 10px; }
    .badge { background: var(--card); border: 1px solid var(--border); padding: 6px 12px; border-radius: 999px; font-size: 0.85rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px; margin: 24px 0 36px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
    .card h3 { margin-top: 0; color: var(--accent); font-size: 1.05rem; }
    .card p { color: var(--muted); font-size: 0.92rem; margin-bottom: 0; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 32px; background: var(--card); border-radius: 10px; overflow: hidden; }
    th, td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--border); font-size: 0.92rem; }
    th { color: var(--muted); width: 220px; font-weight: 600; }
    code { background: #020617; padding: 2px 6px; border-radius: 4px; font-size: 0.88rem; color: #e2e8f0; }
    footer { border-top: 1px solid var(--border); padding-top: 24px; margin-top: 40px; color: var(--muted); font-size: 0.88rem; }
  </style>
</head>
<body>
  <div class="banner">
    의료바이오 미래전략연구소(<a href="https://www.medicalbio.org" style="color:#6ee7b7;font-weight:600;">medicalbio.org</a>) 연구 자산 승계 및 리브랜딩 — <strong>메디시큐어랩스 (MediSecureLabs)</strong>
  </div>

  <div class="container">
    <header>
      <h1>메디시큐어랩스 (MediSecureLabs)</h1>
      <p class="subtitle">Defensive Healthcare &amp; SaMD Cybersecurity Toolkit, MCP Server, and Compliance Reference</p>
      <div class="badges">
        <a class="badge" href="https://github.com/lmh1119y-commits/medisecurelabs">GitHub Repository</a>
        <a class="badge" href="https://github.com/lmh1119y-commits/medisecurelabs/actions">CI Verification</a>
        <a class="badge" href="./llms.txt">llms.txt</a>
        <a class="badge" href="./.well-known/agent.json">A2A Agent Card</a>
        <a class="badge" href="./.well-known/security.txt">security.txt (RFC 9116)</a>
      </div>
    </header>

    <section>
      <h2>핵심 기술 영역 및 공개 도구</h2>
      <div class="grid">
        <div class="card">
          <h3>1. 경량 MCP 서버</h3>
          <p>Claude Desktop·Cursor와 연동되는 TypeScript 기반 MCP 서버(<code>packages/mcp-server</code>). 비침투 보안 헤더 점검, 의료 규제 체크리스트, 방법론 검색 제공.</p>
        </div>
        <div class="card">
          <h3>2. AI 에이전트 SSRF 방화벽</h3>
          <p>도구 호출 시 <code>localhost</code>, 사설 IP(<code>10.x</code>, <code>172.16.x</code>, <code>192.168.x</code>), 클라우드 메타데이터(<code>169.254.169.254</code>) 접근 차단 및 17종 우회 자동 검증.</p>
        </div>
        <div class="card">
          <h3>3. PIPA · 의료법 · SaMD 규제 매핑</h3>
          <p>개인정보보호법(PIPA), 의료법 제23조(EMR), ISMS-P, HIPAA, 식약처(MFDS)·FDA SaMD 사이버보안 체크리스트 및 비침투 Nuclei v3 YAML 템플릿.</p>
        </div>
        <div class="card">
          <h3>4. 5단계 책임 공개 (CVD)</h3>
          <p>내부 발견 → 제조사 통보(90일) → 패치 확인 → 공개 승인 → 발행 상태 머신과 미승인 데이터 노출 차단 접근 통제 하네스.</p>
        </div>
      </div>
    </section>

    <section>
      <h2>조직 및 공식 사업자 정보 (Organization &amp; Business Registration)</h2>
      <table>
        <tr><th>상호 / 브랜드명</th><td>메디시큐어랩스 (MediSecureLabs)</td></tr>
        <tr><th>사업자등록번호</th><td><code>784-42-01048</code> (일반과세자 · 동화성세무서)</td></tr>
        <tr><th>대표자</th><td>이명호 (Myung-Ho Lee)</td></tr>
        <tr><th>개업연월일</th><td>2024년 8월 1일</td></tr>
        <tr><th>사업장 소재지</th><td>경기도 화성시 병점구 떡전골로 60, 105동 304호 (병점동)</td></tr>
        <tr><th>업태 / 종목</th><td>정보통신업(컴퓨터 프로그래밍 서비스업) · 전문·과학 및 기술서비스업(경영 컨설팅업·기타 전문 서비스업) · 교육서비스업(교육관련 자문 및 평가업)</td></tr>
        <tr><th>공식 홈페이지</th><td><a href="https://www.medicalbio.org">https://www.medicalbio.org</a> (구 의료바이오 미래전략연구소 자산 승계)</td></tr>
        <tr><th>공식 GitHub</th><td><a href="https://github.com/lmh1119y-commits/medisecurelabs">https://github.com/lmh1119y-commits/medisecurelabs</a></td></tr>
        <tr><th>공식 연락처 / 보안 제보</th><td><code>lmh1119y@medicalbio.org</code> · <a href="https://github.com/lmh1119y-commits/medisecurelabs/blob/main/SECURITY.md">SECURITY.md</a></td></tr>
        <tr><th>라이선스</th><td>Apache License 2.0</td></tr>
      </table>
    </section>

    <footer>
      <p><strong>상호: 메디시큐어랩스 (MediSecureLabs)</strong> | 대표자: 이명호 | 사업자등록번호: 784-42-01048 | 소재지: 경기도 화성시 병점구 떡전골로 60, 105동 304호 | 이메일: lmh1119y@medicalbio.org</p>
      <p>&copy; 2024–2026 MediSecureLabs (메디시큐어랩스). All tools and documents in this repository are strictly limited to defensive, non-intrusive auditing and regulatory compliance.</p>
    </footer>
  </div>
</body>
</html>
`;
fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf-8');

console.log('✅ Static site built successfully at:', outDir);
