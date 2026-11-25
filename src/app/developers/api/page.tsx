'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type EndpointKey = 'inspect-headers' | 'compliance-map' | 'diagnose';

interface EndpointMeta {
  key: EndpointKey;
  path: string;
  method: 'POST';
  name: string;
  description: string;
  defaultPayload: any;
}

const ENDPOINTS: EndpointMeta[] = [
  {
    key: 'inspect-headers',
    path: '/api/v1/inspect/headers',
    method: 'POST',
    name: '비침투 보안 헤더 감사 API',
    description: '타깃 도메인의 HSTS, CSP, X-Frame-Options 등 보안 헤더를 SSRF 방화벽 하에서 수동 검사합니다.',
    defaultPayload: {
      targetUrl: 'https://medisecurelabs.io',
    },
  },
  {
    key: 'compliance-map',
    path: '/api/v1/compliance/map',
    method: 'POST',
    name: '규제 요구사항 자동 매핑 API',
    description: 'SaMD, 의료 웹/앱, 해외 의료관광 플랫폼별 OWASP, 개인정보보호법, 의료법, 식약처/FDA 표준을 매핑합니다.',
    defaultPayload: {
      domainType: 'SaMD',
    },
  },
  {
    key: 'diagnose',
    path: '/api/diagnostics/non-intrusive',
    method: 'POST',
    name: '의료 AI 시스템 규제 적합성 진단',
    description: '타깃 시스템에 부하를 주지 않는 정적 스키마, 통신 프로토콜, 가드레일 적합성 검사.',
    defaultPayload: {
      systemName: 'SaMD-Cardio-Assistant',
      targetType: 'SaMD',
      sanitizesPii: true,
    },
  },
];

export default function ApiPlaygroundPage() {
  const [selectedKey, setSelectedKey] = useState<EndpointKey>('inspect-headers');
  const [payloadText, setPayloadText] = useState<string>(
    JSON.stringify(ENDPOINTS[0].defaultPayload, null, 2)
  );
  const [responseJson, setResponseJson] = useState<any>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'curl' | 'js' | 'python'>('curl');
  const [copied, setCopied] = useState<boolean>(false);

  const currentEp = ENDPOINTS.find((e) => e.key === selectedKey)!;

  const handleSelectEndpoint = (ep: EndpointMeta) => {
    setSelectedKey(ep.key);
    setPayloadText(JSON.stringify(ep.defaultPayload, null, 2));
    setResponseJson(null);
    setStatusCode(null);
  };

  const handleSendRequest = async () => {
    setLoading(true);
    setResponseJson(null);
    setStatusCode(null);

    let parsedPayload: any;
    try {
      parsedPayload = JSON.parse(payloadText);
    } catch {
      alert('유효한 JSON 페이로드를 입력해주세요.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(currentEp.path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedPayload),
      });
      setStatusCode(res.status);
      const data = await res.json();
      setResponseJson(data);
    } catch (err: any) {
      setResponseJson({ error: err.message });
      setStatusCode(500);
    } finally {
      setLoading(false);
    }
  };

  const generateCodeSnippet = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://api.medisecurelabs.io';
    const url = `${origin}${currentEp.path}`;

    if (activeCodeTab === 'curl') {
      return `curl -X POST "${url}" \\
  -H "Content-Type: application/json" \\
  -d '${payloadText.replaceAll('\n', '')}'`;
    }

    if (activeCodeTab === 'js') {
      return `const response = await fetch("${url}", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(${payloadText}),
});
const data = await response.json();
console.log(data);`;
    }

    return `import requests

url = "${url}"
payload = ${payloadText}
headers = {"Content-Type": "application/json"}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`;
  };

  const codeSnippet = generateCodeSnippet();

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
          <span className="text-xs text-blue-400 font-mono">developers/api</span>
        </div>
        <div className="flex items-center space-x-3">
          <a
            href="/api/openapi.json"
            target="_blank"
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono"
          >
            OpenAPI 3.1 JSON 명세
          </a>
          <Link
            href="/developers/mcp"
            className="text-xs px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium shadow-md shadow-purple-600/20"
          >
            MCP 서버 연동 가이드 →
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-purple-950/30 border border-blue-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
              메디시큐어랩스 공개 개발자 API
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono">
              OpenAPI 3.1 호환
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            인터랙티브 API 플레이그라운드
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            SSRF 방화벽과 레이트 리미트가 내장된 비침투적 의료 보안 헤더 감사 및 규제 매핑 엔드포인트를 브라우저에서 직접 테스트하고 애플리케이션 코드를 복사하십시오.
          </p>
        </div>

        {/* Endpoints Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENDPOINTS.map((ep) => {
            const isSelected = selectedKey === ep.key;
            return (
              <button
                key={ep.key}
                onClick={() => handleSelectEndpoint(ep)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-blue-950/50 border-blue-500 ring-1 ring-blue-500/50'
                    : 'bg-[#0A122A] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-600 text-white">
                    {ep.method}
                  </span>
                  <span className="text-xs font-mono text-slate-300 truncate">{ep.path}</span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{ep.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{ep.description}</p>
              </button>
            );
          })}
        </div>

        {/* Playground Grid: Request Payload (6 cols) & Response JSON (6 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Request Payload Editor */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                요청 페이로드 (Request JSON)
              </h2>
              <span className="text-xs text-slate-500 font-mono">application/json</span>
            </div>

            <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-3">
              <textarea
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                rows={9}
                className="w-full bg-[#0A122A] border border-slate-700/80 rounded-lg p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-blue-500 leading-relaxed"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500">
                  SSRF 방화벽: 사설 IP 및 메타데이터 자동 차단
                </span>
                <button
                  onClick={handleSendRequest}
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors shadow-md shadow-blue-600/20 disabled:opacity-50"
                >
                  {loading ? '요청 전송 중...' : 'API 요청 전송'}
                </button>
              </div>
            </div>

            {/* Code Snippet Box */}
            <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1">
                  {(['curl', 'js', 'python'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveCodeTab(lang)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-semibold uppercase ${
                        activeCodeTab === lang
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(codeSnippet);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="text-xs text-blue-400 hover:underline"
                >
                  {copied ? '복사됨!' : '코드 복사'}
                </button>
              </div>
              <div className="font-mono text-xs text-slate-300 max-h-[140px] overflow-y-auto whitespace-pre-wrap leading-relaxed pt-1">
                {codeSnippet}
              </div>
            </div>
          </div>

          {/* Response Payload Viewer */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                서버 응답 결과 (Response Payload)
              </h2>
              {statusCode !== null && (
                <span
                  className={`text-xs px-2.5 py-0.5 rounded font-mono font-bold ${
                    statusCode === 200
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : statusCode === 429
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                >
                  Status: {statusCode}
                </span>
              )}
            </div>

            <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 min-h-[380px] max-h-[460px] overflow-y-auto leading-relaxed shadow-inner">
              {responseJson ? (
                <pre>{JSON.stringify(responseJson, null, 2)}</pre>
              ) : (
                <div className="text-slate-500 flex flex-col items-center justify-center h-full pt-32 space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-700 flex items-center justify-center font-bold text-slate-600">
                    ↵
                  </div>
                  <span>왼쪽에서 요청을 전송하면 실시간 결과 JSON이 출력됩니다.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
