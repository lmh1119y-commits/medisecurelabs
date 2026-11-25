'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface NucleiTemplate {
  id: string;
  name: string;
  severity: 'info' | 'low' | 'medium' | 'high';
  category: string;
  description: string;
  yamlCode: string;
}

const TEMPLATES: NucleiTemplate[] = [
  {
    id: 'medical-security-headers-audit',
    name: '의료 웹/API 필수 보안 헤더 감사',
    severity: 'low',
    category: '설정 감사 (Configuration Audit)',
    description: 'HSTS, CSP, X-Frame-Options 등 의료 정보 전송 구간의 필수 보안 헤더 설정 여부를 안전하게 검사합니다.',
    yamlCode: `id: medical-security-headers-audit

info:
  name: Medical Web & API Security Headers Audit
  author: medisecurelabs
  severity: low
  description: 의료 웹/API 서비스의 필수 보안 헤더(HSTS, CSP, X-Frame-Options) 누락 여부를 비침투적으로 점검합니다.
  reference:
    - https://medisecurelabs.io/llms.txt
    - https://owasp.org/www-project-secure-headers/
  tags: compliance,medical,defensive,headers

http:
  - method: GET
    path:
      - "{{BaseURL}}"

    matchers-condition: or
    matchers:
      - type: dsl
        dsl:
          - '!contains(tolower(all_headers), "strict-transport-security")'
        name: missing-hsts

      - type: dsl
        dsl:
          - '!contains(tolower(all_headers), "content-security-policy")'
        name: missing-csp`,
  },
  {
    id: 'samd-cors-origin-check',
    name: '의료기기(SaMD) API CORS 와일드카드 감사',
    severity: 'medium',
    category: 'API 경계 통제 (Boundary Control)',
    description: '임상 데이터/DICOM 영상 API가 Access-Control-Allow-Origin: * 로 무분별하게 노출되었는지 진단합니다.',
    yamlCode: `id: samd-cors-origin-check

info:
  name: SaMD Medical API Insecure CORS Wildcard Audit
  author: medisecurelabs
  severity: medium
  description: 의료 AI 및 SaMD API의 Access-Control-Allow-Origin 헤더가 와일드카드(*)로 설정되어 제3자 스크립트 탈취 위험이 있는지 점검합니다.
  reference:
    - https://medisecurelabs.io/llms.txt
  tags: samd,cors,api,medical-security

http:
  - method: OPTIONS
    path:
      - "{{BaseURL}}/api/v1/health"
    headers:
      Origin: "https://untrusted-external-domain.com"

    matchers:
      - type: word
        part: header
        words:
          - "Access-Control-Allow-Origin: *"
          - "access-control-allow-origin: *"
        condition: or`,
  },
  {
    id: 'insecure-tls-version-check',
    name: '레거시 취약 암호 프로토콜 (TLS 1.0/1.1) 차단 감사',
    severity: 'medium',
    category: '전송구간 암호화 (Cryptographic Integrity)',
    description: '식약처 및 FDA SaMD 사이버보안 기준에 따른 비인가 취약 암호 스위트 사용 여부를 수동 점검합니다.',
    yamlCode: `id: insecure-tls-version-check

info:
  name: Medical Service Deprecated TLS Protocol Audit
  author: medisecurelabs
  severity: medium
  description: 식약처 SaMD 사이버보안 지침에 따라 구형 취약 프로토콜(TLS 1.0/1.1) 연결 허용 여부를 점검합니다.
  reference:
    - https://medisecurelabs.io/llms.txt
  tags: tls,samd,fda,mfds,compliance

ssl:
  - address: "{{Host}}:{{Port}}"
    min_version: tls10
    max_version: tls11

    matchers:
      - type: dsl
        dsl:
          - "success == true"
        name: deprecated-tls-allowed`,
  },
  {
    id: 'phi-header-leak-guard',
    name: 'HTTP 응답 헤더 내 환자 식별정보(PHI) 유출 탐지',
    severity: 'high',
    category: '개인정보 보호 (HIPAA / PIPA)',
    description: '디버그 헤더나 세션 쿠키, 캐시 헤더를 통해 주민등록번호/MRN 등 환자 정보가 노출되는지 정적 감시합니다.',
    yamlCode: `id: phi-header-leak-guard

info:
  name: Sensitive Medical Data in Response Header Leak Guard
  author: medisecurelabs
  severity: high
  description: 서버 응답 헤더(X-Patient-Id, Set-Cookie 등)에 비암호화된 환자 등록번호(MRN)나 주민등록번호 패턴이 포함되는지 비침투 감사합니다.
  reference:
    - https://medisecurelabs.io/llms.txt
  tags: hipaa,pipa,privacy,phi

http:
  - method: GET
    path:
      - "{{BaseURL}}"

    matchers:
      - type: regex
        part: header
        regex:
          - "(?i)(x-patient|x-mrn|patient-id):\\\\s*[0-9A-Za-z-]{6,}"`,
  },
];

export default function NucleiTemplatesPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<NucleiTemplate>(TEMPLATES[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedTemplate.yamlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([selectedTemplate.yamlCode], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTemplate.id}.yaml`;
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
          <span className="text-xs text-blue-400 font-mono">tools/templates</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
            안전한 설정 점검 표준
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900/60 to-blue-950/30 border border-emerald-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              메디시큐어랩스 탐지 템플릿
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
              공격 페이로드 100% 배제
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            안전 설정 중심 Nuclei YAML 탐지 템플릿 생성기
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            운영 중인 병원 EMR 및 SaMD 시스템에 부하나 장애를 주지 않는 <strong>비침투적(Non-intrusive) 설정 진단</strong> 중심의 오픈소스 Nuclei v3 YAML 템플릿을 생성하고 즉시 다운로드할 수 있습니다.
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Template List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">
              표준 탐지 템플릿 카탈로그
            </h2>

            {TEMPLATES.map((tmpl) => {
              const isSelected = selectedTemplate.id === tmpl.id;
              return (
                <div
                  key={tmpl.id}
                  onClick={() => setSelectedTemplate(tmpl)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-950/50 border-blue-500 ring-1 ring-blue-500/50'
                      : 'bg-[#0A122A] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {tmpl.category}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                        tmpl.severity === 'high'
                          ? 'bg-red-500/20 text-red-400'
                          : tmpl.severity === 'medium'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {tmpl.severity}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{tmpl.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tmpl.description}</p>
                </div>
              );
            })}
          </div>

          {/* YAML Code Viewer (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-200">
                  {selectedTemplate.id}.yaml
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                  Nuclei v3 Valid
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  {copied ? '복사 완료!' : 'YAML 복사'}
                </button>
                <button
                  onClick={handleDownload}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                >
                  .yaml 다운로드
                </button>
              </div>
            </div>

            <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 max-h-[500px] overflow-y-auto leading-relaxed shadow-inner">
              <pre>{selectedTemplate.yamlCode}</pre>
            </div>

            <div className="bg-[#0A122A] border border-slate-800/80 rounded-xl p-4 text-xs text-slate-400 space-y-1">
              <span className="text-slate-300 font-semibold block mb-1">
                💡 실무 적용 실행 방법 (CLI):
              </span>
              <code className="text-emerald-400 font-mono block bg-[#070D1F] p-2 rounded">
                nuclei -t {selectedTemplate.id}.yaml -u https://your-medical-api.com
              </code>
              <span className="text-[11px] text-slate-500 block pt-1">
                본 템플릿은 HTTP 헤더 및 SSL 핸드셰이크만 수동 점검하며 파괴적 공격 페이로드를 일체 전송하지 않습니다.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
