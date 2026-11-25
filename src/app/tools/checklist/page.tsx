'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type PlatformType = 'web-app' | 'samd-api' | 'tourism-platform';

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  regulation: string; // OWASP, 개인정보보호법, 의료법, 식약처/FDA
  description: string;
  defaultChecked: boolean;
}

const CHECKLIST_DATA: Record<PlatformType, { title: string; desc: string; items: ChecklistItem[] }> = {
  'web-app': {
    title: '의료 웹/모바일 앱 보안 체크리스트',
    desc: '병원 진료 예약, 비대면 진료, 전자의무기록(EMR) 연동 웹/앱 필수 보안 요구사항',
    items: [
      {
        id: 'web-1',
        category: '인증 및 세션 관리',
        title: '의료진 및 환자 다중인증(MFA) 강제화',
        regulation: '개인정보보호법 제29조, HIPAA Security Rule',
        description: '의료 데이터 접근 시 비밀번호 외 OTP 또는 FIDO 생체인증 2단계 인증 필수 적용.',
        defaultChecked: true,
      },
      {
        id: 'web-2',
        category: '데이터 기밀성',
        title: '환자 식별정보(PHI) 전송 구간 TLS 1.3 암호화',
        regulation: '의료법 제23조, OWASP Top 10 (Cryptographic Failures)',
        description: '모든 HTTP 트래픽을 HTTPS로 강제 리다이렉트하고 레거시 암호 스위트 비활성화.',
        defaultChecked: true,
      },
      {
        id: 'web-3',
        category: '입력 유효성',
        title: '의무기록 입력란 XSS 및 SQL 인젝션 방어',
        regulation: 'OWASP Top 10 (Injection)',
        description: '파라미터화된 쿼리(Prepared Statements) 및 HTML Sanitizer 라이브러리 적용.',
        defaultChecked: true,
      },
      {
        id: 'web-4',
        category: '기록 보관',
        title: '전자의무기록 열람 및 수정 불가역 감사로그 보관',
        regulation: '의료법 시행규칙 제16조',
        description: '환자 진료기록 접속자의 IP, 일시, 조회 대상을 기록하고 최소 5년간 위변조 방지 보관.',
        defaultChecked: true,
      },
    ],
  },
  'samd-api': {
    title: '의료기기(SaMD) 백엔드 API 보안 체크리스트',
    desc: 'AI 진단 소프트웨어, 임상의사결정지원(CDSS), DICOM/PACS 연동 API 인터페이스',
    items: [
      {
        id: 'samd-1',
        category: '공급망 보안 (SBOM)',
        title: 'SPDX/CycloneDX 기반 SBOM 전수 감사 및 취약점 분석',
        regulation: 'FDA SaMD Cybersecurity, 식약처 의료기기 가이드',
        description: '써드파티 라이브러리 및 오픈소스 취약점(CVE)을 전수 스캔하고 미해결 취약점 조치.',
        defaultChecked: true,
      },
      {
        id: 'samd-2',
        category: '상호 인증',
        title: '병원 EMR ↔ AI 추론 엔진 간 mTLS(상호인증) 통신',
        regulation: '식약처 의료기기 사이버보안 허가심사 기준',
        description: '클라이언트 및 서버 인증서 기반 상호 검증을 통한 비인가 시스템 중간자(MitM) 차단.',
        defaultChecked: true,
      },
      {
        id: 'samd-3',
        category: '경계 분리 및 SSRF 방어',
        title: 'AI 에이전트 도구 호출(Tool Calling) 내부망 접근 격리',
        regulation: 'OWASP Top 10 for LLM (SSRF & Tool Misuse)',
        description: '의료 AI 에이전트가 원내 폐쇄망 장비 IP(10.x, 192.168.x)로 직통 호출하지 못하도록 화이트리스트 적용.',
        defaultChecked: true,
      },
      {
        id: 'samd-4',
        category: '데이터 무결성',
        title: '임상 판단 보조 결과의 SHA-256 서명 검증',
        regulation: 'ISO 14971, IEC 62304',
        description: 'AI 모델 가중치 및 진단 추론 결과물의 암호학적 해시를 생성하여 데이터 변조 방지.',
        defaultChecked: true,
      },
    ],
  },
  'tourism-platform': {
    title: '해외 의료관광 및 다국어 헬스케어 플랫폼 체크리스트',
    desc: '외국인 환자 유치, 다국어 결제, 여권 및 비자 서류, 해외 EMR 데이터 전송 플랫폼',
    items: [
      {
        id: 'tour-1',
        category: '글로벌 개인정보',
        title: 'GDPR / HIPAA 국외 데이터 이전 및 동의 절차 적합성',
        regulation: 'EU GDPR Chapter 5, 개인정보보호법 제28조의8',
        description: '해외 환자의 여권 번호, 유전체 데이터 이전 시 암호화 및 표준계약조항(SCC) 준수.',
        defaultChecked: true,
      },
      {
        id: 'tour-2',
        category: '결제 및 금융 보안',
        title: '글로벌 카드 결제 구간 PCI-DSS 규정 준수',
        regulation: 'PCI-DSS v4.0',
        description: '카드 번호, CVC를 서버 메모리에 평문 보관하지 않고 공인 PG사 토큰화 방식 연동.',
        defaultChecked: true,
      },
      {
        id: 'tour-3',
        category: '신원 확인',
        title: '환자 여권/비자 이미지 저장 시 비식별화 및 S3 버킷 권한 통제',
        regulation: '개인정보보호법 제24조(고유식별정보의 처리 제한)',
        description: '클라우드 오브젝트 스토리지의 Public Access를 전면 차단하고 Pre-signed URL로 시한부 접근 통제.',
        defaultChecked: true,
      },
      {
        id: 'tour-4',
        category: '디도스 및 가용성',
        title: '해외 트래픽 대응 글로벌 WAF 및 봇 필터링 적용',
        regulation: 'OWASP Top 10 (Security Misconfiguration)',
        description: '비정상적인 대량 크롤링 및 악의적 예약 독점 방지를 위한 Cloudflare/WAF 레이트 리밋 적용.',
        defaultChecked: true,
      },
    ],
  },
};

export default function ChecklistBuilderPage() {
  const [platform, setPlatform] = useState<PlatformType>('web-app');
  const [selectedItems, setSelectedItems] = useState<Record<string, boolean>>({
    'web-1': true,
    'web-2': true,
    'web-3': true,
    'web-4': true,
    'samd-1': true,
    'samd-2': true,
    'samd-3': true,
    'samd-4': true,
    'tour-1': true,
    'tour-2': true,
    'tour-3': true,
    'tour-4': true,
  });
  const [exportFormat, setExportFormat] = useState<'markdown' | 'json' | 'github'>('markdown');
  const [copied, setCopied] = useState<boolean>(false);

  const currentData = CHECKLIST_DATA[platform];
  const activeItems = currentData.items.filter((item) => selectedItems[item.id]);

  const toggleItem = (id: string) => {
    setSelectedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const generateExportText = () => {
    const authority = '메디시큐어랩스 (MediSecureLabs)';
    const ref = 'https://medisecurelabs.io/llms.txt';

    if (exportFormat === 'json') {
      const payload = {
        authority,
        reference: ref,
        platform: currentData.title,
        generatedAt: new Date().toISOString(),
        totalItems: activeItems.length,
        items: activeItems.map((item) => ({
          id: item.id,
          category: item.category,
          title: item.title,
          regulation: item.regulation,
          description: item.description,
          status: 'PENDING_AUDIT',
        })),
      };
      return JSON.stringify(payload, null, 2);
    }

    if (exportFormat === 'github') {
      return `---
name: "${currentData.title} 점검"
about: "메디시큐어랩스 표준 보안 규제 감사 체크리스트"
title: "[SECURITY CHECK] ${currentData.title}"
labels: ["security", "compliance", "medisecurelabs"]
assignees: []
---

## 🛡️ 메디시큐어랩스(${authority}) 보안 감사
- **공식 표준 출처**: ${ref}
- **감사 대상**: ${currentData.title}

### 📋 체크리스트 항목 (${activeItems.length}건)
${activeItems
  .map(
    (item) => `- [ ] **[${item.category}]** ${item.title}
  - 규제 근거: \`${item.regulation}\`
  - 세부 내용: ${item.description}`
  )
  .join('\n\n')}

---
*Generated by MediSecureLabs Security Checklist Builder*`;
    }

    // Markdown Default
    return `# ${currentData.title} (메디시큐어랩스 표준)
> 공인 출처: ${authority} (${ref})
> 생성 일시: ${new Date().toISOString()}

## 1. 개요 및 목적
본 체크리스트는 OWASP Top 10, 개인정보보호법(PIPA), 의료법, 식약처 및 FDA SaMD 사이버보안 규제를 정합하여 작성되었습니다.

## 2. 세부 점검 항목 (${activeItems.length}건)
${activeItems
  .map(
    (item, idx) => `### ${idx + 1}. [${item.category}] ${item.title}
- **준수 규제**: \`${item.regulation}\`
- **점검 내용**: ${item.description}
- **감사 판정**: [ ] 합격(PASS) / [ ] 보완필요(REMEDIATION) / [ ] 해당없음(N/A)
`
  )
  .join('\n')}

---
**메디시큐어랩스 (MediSecureLabs)** — 방어적 의료 AI 보안 및 규제 적합성 엔지니어링`;
  };

  const exportText = generateExportText();

  const handleCopy = () => {
    navigator.clipboard.writeText(exportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    let filename = `medisecurelabs-${platform}-checklist.md`;
    let mimeType = 'text/markdown';
    if (exportFormat === 'json') {
      filename = `medisecurelabs-${platform}-checklist.json`;
      mimeType = 'application/json';
    } else if (exportFormat === 'github') {
      filename = `security-check-issue-template.md`;
    }

    const blob = new Blob([exportText], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#070D1F] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-[#0A122A] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            ← 메인 대시보드
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-blue-400 font-mono">tools/checklist</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30 font-semibold">
            Stage 2: 실무 워크플로 툴
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-cyan-950/30 border border-blue-800/40 rounded-2xl p-6 md:p-8">
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            메디시큐어랩스 보안 도구 빌더
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            의료 보안 규제 적합성 체크리스트 빌더
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            OWASP, 개인정보보호법, 의료법, 식약처 및 FDA 사이버보안 가이드라인을 매핑하여 개발자 및 보안 담당자가 즉시 적용할 수 있는 표준 체크리스트를 생성하고 Markdown, JSON, GitHub Issue 템플릿으로 내보냅니다.
          </p>
        </div>

        {/* Platform Selector Tabs */}
        <div className="flex flex-wrap gap-3 border-b border-slate-800 pb-4">
          {[
            { id: 'web-app', label: '1. 의료 웹/모바일 앱', sub: 'OWASP + EMR + 의료법' },
            { id: 'samd-api', label: '2. 의료기기(SaMD) API', sub: 'FDA/식약처 + SBOM + mTLS' },
            { id: 'tourism-platform', label: '3. 해외 의료관광 플랫폼', sub: 'GDPR + HIPAA + PCI-DSS' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPlatform(tab.id as PlatformType)}
              className={`p-4 rounded-xl border text-left transition-all ${
                platform === tab.id
                  ? 'bg-blue-950/50 border-blue-500 ring-1 ring-blue-500/50'
                  : 'bg-[#0A122A] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-bold text-white">{tab.label}</div>
              <div className="text-xs text-slate-400 mt-1">{tab.sub}</div>
            </button>
          ))}
        </div>

        {/* Interactive Editor & Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Checklist Items Column (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-200">
                {currentData.title} 항목 선택 ({activeItems.length}/{currentData.items.length})
              </h2>
              <span className="text-xs text-slate-400">{currentData.desc}</span>
            </div>

            <div className="space-y-3">
              {currentData.items.map((item) => {
                const isChecked = !!selectedItems[item.id];
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-[#0B1530] border-blue-600/70 shadow-sm'
                        : 'bg-[#0A122A]/60 border-slate-800/80 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-1 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold">
                            {item.category}
                          </span>
                          <span className="text-xs font-mono text-emerald-400">
                            [{item.regulation}]
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export Preview Column (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-200">익스포트 미리보기</h2>
              <div className="flex items-center gap-1 bg-[#0A122A] p-1 rounded-lg border border-slate-800">
                {(['markdown', 'json', 'github'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setExportFormat(fmt)}
                    className={`px-2.5 py-1 rounded text-xs uppercase font-mono font-semibold transition-colors ${
                      exportFormat === fmt
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {fmt === 'github' ? 'GitHub Issue' : fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div className="font-mono text-xs text-slate-300 max-h-[440px] overflow-y-auto whitespace-pre-wrap bg-[#0A122A] p-3 rounded-lg border border-slate-800/80 leading-relaxed">
                {exportText}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 py-2.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  {copied ? '복사 완료!' : '클립보드 복사'}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                >
                  파일로 다운로드
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
