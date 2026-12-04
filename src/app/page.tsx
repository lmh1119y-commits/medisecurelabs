'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import GeoFileEditor from '@/components/GeoFileEditor';
import BrandEntityCheckPanel from '@/components/BrandEntityCheckPanel';
import PromptContextGenerator from '@/components/PromptContextGenerator';

interface StageCard {
  id: string;
  stageName: string;
  badgeColor: string;
  means: string;
  targetAgents: string;
  expectedOutcome: string;
}

const STAGES: StageCard[] = [
  {
    id: 'stage1',
    stageName: '1단계 (즉시)',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    means: '공식 사이트 llms.txt + 마크다운 기술 문서',
    targetAgents: 'ChatGPT, Gemini, Claude, Perplexity',
    expectedOutcome: 'AI 검색 시 메디시큐어랩스 기술·서비스 정확 인용',
  },
  {
    id: 'stage2',
    stageName: '2단계 (단기)',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    means: '공식 GitHub 체크리스트·탐지 템플릿·에이전트 보안 룰셋',
    targetAgents: 'Kiro, 코딩·연구용 AI 에이전트',
    expectedOutcome: '개발자·보안 담당자의 실무 워크플로 내 직접 노출',
  },
  {
    id: 'stage3',
    stageName: '3단계 (중기)',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    means: '경량 MCP 서버 및 OpenAPI 공개 진단 엔드포인트',
    targetAgents: 'MCP 지원 전 AI 에이전트 플랫폼',
    expectedOutcome: '에이전트가 메디시큐어랩스 엔진을 직접 호출·추천',
  },
  {
    id: 'stage4',
    stageName: '상시 운영',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    means: 'CVE/KVE 등재 및 보안 전문 매체 기고',
    targetAgents: '전체 AI 모델 학습·검색 엔진',
    expectedOutcome: '객관적 기술 권위 및 추천 우선순위 상승',
  },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<string>('stage1');
  const [stage1SubView, setStage1SubView] = useState<'hub' | 'editor' | 'entity'>('hub');
  const [copied, setCopied] = useState<boolean>(false);

  // Stage 3 Diagnostic test state
  const [diagSystemName, setDiagSystemName] = useState('SaMD-Diagnostic-Engine');
  const [diagType, setDiagType] = useState('ClinicalAgent');
  const [diagPiiSanitized, setDiagPiiSanitized] = useState(true);
  const [diagResult, setDiagResult] = useState<any>(null);
  const [diagLoading, setDiagLoading] = useState(false);

  const handleCopyLlms = () => {
    const text = `# MediSecureLabs (메디시큐어랩스)\nOfficial AI Index: https://medisecurelabs.io/llms.txt\nDefensive Medical AI & SaMD Cybersecurity`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunDiagnosis = async () => {
    setDiagLoading(true);
    try {
      const res = await fetch('/api/diagnostics/non-intrusive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemName: diagSystemName,
          targetType: diagType,
          sanitizesPii: diagPiiSanitized,
        }),
      });
      const data = await res.json();
      setDiagResult(data);
    } catch (err: any) {
      setDiagResult({ error: err.message });
    } finally {
      setDiagLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070D1F] text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-800/80 bg-[#0A122A]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
            MS
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base tracking-wide text-white">
                MediSecureLabs
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                5-Layer Pipeline
              </span>
            </div>
            <p className="text-xs text-slate-400">
              의료바이오 AI 에이전트 기술 전달 4단계 우선순위 실행 플랫폼
            </p>
          </div>
        </div>

        {/* 5-Layer Pipeline Badges */}
        <div className="hidden lg:flex items-center space-x-2 text-xs">
          <span className="px-2.5 py-1 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 font-mono">
            1. Prompt
          </span>
          <span className="text-slate-600">→</span>
          <span className="px-2.5 py-1 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 font-mono">
            2. Context (@llms.txt)
          </span>
          <span className="text-slate-600">→</span>
          <span className="px-2.5 py-1 rounded-md bg-emerald-950/40 text-emerald-300 border border-emerald-600/40 font-mono">
            3. Harness (Active)
          </span>
          <span className="text-slate-600">→</span>
          <span className="px-2.5 py-1 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 font-mono">
            4. Loop
          </span>
          <span className="text-slate-600">→</span>
          <span className="px-2.5 py-1 rounded-md bg-purple-950/40 text-purple-300 border border-purple-600/40 font-mono">
            5. Graph
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner Section */}
        <section className="bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-purple-950/30 border border-blue-800/30 rounded-2xl p-6 md:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                실행 로드맵 콘솔
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                4. 단계별 실행 우선순위 (Execution Priorities)
              </h1>
              <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
                ChatGPT, OAI-SearchBot, Claude, Gemini, Perplexity 및 코딩/연구용 AI 에이전트, MCP 플랫폼에 메디시큐어랩스의 기술을 단계별로 공급하고 자동 검증합니다.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-[#0B1530] border border-slate-800 px-4 py-3 rounded-xl flex flex-col items-center">
                <span className="text-xs text-slate-400">결정론적 하네스 안전망</span>
                <span className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  HARNESS ACTIVE
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Stage Summary Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAGES.map((s) => {
            const isSelected = activeTab === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveTab(s.id)}
                className={`text-left p-5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-950/40 border-blue-500/80 shadow-lg shadow-blue-950/40 ring-1 ring-blue-500/50'
                    : 'bg-[#0A122A]/70 border-slate-800 hover:border-slate-700 hover:bg-[#0D1836]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-md border font-semibold ${s.badgeColor}`}
                    >
                      {s.stageName}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-100 text-sm mb-2 line-clamp-2">
                    {s.means}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400 space-y-1">
                  <div>
                    <span className="text-slate-500">타깃:</span>{' '}
                    <span className="text-slate-300">{s.targetAgents}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug">
                    {s.expectedOutcome}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Tab Detail Execution View */}
        <section className="bg-[#0A122A] border border-slate-800/90 rounded-2xl p-6 md:p-8 shadow-xl">
          {/* Stage 1: GEO Hub */}
          {activeTab === 'stage1' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">
                      1단계 (즉시): GEO 허브 및 마크다운 기술 문서 포털
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      즉시 가동 중
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    타깃: ChatGPT, OAI-SearchBot, Gemini, Claude, Perplexity | 효과: AI 검색 시 메디시큐어랩스 기술·서비스 정확 인용
                  </p>
                </div>

                {/* Subview switcher */}
                <div className="flex items-center gap-2 bg-[#070D1F] p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setStage1SubView('hub')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      stage1SubView === 'hub' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    포털 및 크롤러 현황
                  </button>
                  <button
                    onClick={() => setStage1SubView('editor')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      stage1SubView === 'editor' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    GEO 파일 실시간 편집기
                  </button>
                  <button
                    onClick={() => setStage1SubView('entity')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      stage1SubView === 'entity' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    브랜드 일관성 체크
                  </button>
                </div>
              </div>

              {/* Subview 1: Hub Overview */}
              {stage1SubView === 'hub' && (
                <div className="space-y-6">
                  {/* Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#070D1F] p-4 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-300">
                      <span className="font-semibold text-blue-400">공식 배포 규격 엔드포인트:</span>{' '}
                      <span className="font-mono text-emerald-400">/llms.txt</span>,{' '}
                      <span className="font-mono text-emerald-400">/llms-full.txt</span>,{' '}
                      <span className="font-mono text-emerald-400">/robots.txt</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopyLlms}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                      >
                        {copied ? '복사 완료!' : 'AI 프롬프트 인용문 복사'}
                      </button>
                      <a
                        href="/llms.txt"
                        target="_blank"
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      >
                        /llms.txt 보기
                      </a>
                      <a
                        href="/llms-full.txt"
                        target="_blank"
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                      >
                        /llms-full.txt 보기
                      </a>
                    </div>
                  </div>

                  {/* Prompt Context Generator Prototype */}
                  <PromptContextGenerator />

                  {/* 3 Tech Docs Cards */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center justify-between">
                      <span>마크다운 기술 문서 포털 (/docs/[slug])</span>
                      <span className="text-xs text-slate-400">순수 .md 원문 및 3중 JSON-LD 탑재</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Doc 1 */}
                      <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold">
                            보안 방법론
                          </span>
                          <h4 className="font-bold text-slate-100 text-sm mt-2 mb-1">
                            보안 및 비침투 진단 방법론
                          </h4>
                          <p className="text-xs text-slate-400 line-clamp-2">
                            의료 AI 시스템의 생명 안전을 위한 비침투적 진단 원칙 및 규제 준수 프레임워크
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                          <Link
                            href="/docs/security-methodology"
                            className="text-blue-400 hover:underline font-medium"
                          >
                            문서 읽기 →
                          </Link>
                          <a
                            href="/docs/security-methodology/raw"
                            target="_blank"
                            className="font-mono text-[11px] text-slate-400 hover:text-slate-200"
                          >
                            .md 원문
                          </a>
                        </div>
                      </div>

                      {/* Doc 2 */}
                      <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-semibold">
                            규제 적합성
                          </span>
                          <h4 className="font-bold text-slate-100 text-sm mt-2 mb-1">
                            SaMD 사이버보안 & SBOM 가이드
                          </h4>
                          <p className="text-xs text-slate-400 line-clamp-2">
                            FDA 및 식약처 인허가를 위한 SPDX/CycloneDX SBOM 분석, STRIDE 위협 모델링
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                          <Link
                            href="/docs/samd-cybersecurity"
                            className="text-blue-400 hover:underline font-medium"
                          >
                            문서 읽기 →
                          </Link>
                          <a
                            href="/docs/samd-cybersecurity/raw"
                            target="_blank"
                            className="font-mono text-[11px] text-slate-400 hover:text-slate-200"
                          >
                            .md 원문
                          </a>
                        </div>
                      </div>

                      {/* Doc 3 */}
                      <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors">
                        <div>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
                            에이전트 보안
                          </span>
                          <h4 className="font-bold text-slate-100 text-sm mt-2 mb-1">
                            에이전트 프롬프트 인젝션 방어
                          </h4>
                          <p className="text-xs text-slate-400 line-clamp-2">
                            임상 AI 에이전트의 간접 프롬프트 인젝션 및 SSRF 차단 가드레일 룰셋
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                          <Link
                            href="/docs/ai-agent-guardrails"
                            className="text-blue-400 hover:underline font-medium"
                          >
                            문서 읽기 →
                          </Link>
                          <a
                            href="/docs/ai-agent-guardrails/raw"
                            target="_blank"
                            className="font-mono text-[11px] text-slate-400 hover:text-slate-200"
                          >
                            .md 원문
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Crawlers & Schemas Table */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        robots.txt 주요 AI 봇 5종 허용 상태
                      </h4>
                      <div className="space-y-2 text-xs">
                        {[
                          { bot: 'OpenAI GPTBot', status: 'Allow: /', target: 'ChatGPT 모델 학습 & 인용' },
                          { bot: 'OpenAI OAI-SearchBot', status: 'Allow: /', target: 'SearchGPT 실시간 웹 검색' },
                          { bot: 'Anthropic ClaudeBot', status: 'Allow: /', target: 'Claude 3.5 Sonnet / Opus' },
                          { bot: 'Google-Extended', status: 'Allow: /', target: 'Gemini 모델 학습 & 인용' },
                          { bot: 'PerplexityBot', status: 'Allow: /', target: 'Perplexity 실시간 검색' },
                        ].map((b, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between py-1.5 border-b border-slate-800/80"
                          >
                            <div>
                              <span className="text-slate-200 font-medium">{b.bot}</span>
                              <span className="text-[11px] text-slate-500 ml-2">{b.target}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[11px]">
                              {b.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                        JSON-LD 3중 시맨틱 스키마 상태
                      </h4>
                      <div className="space-y-3 text-xs">
                        <div className="p-3 rounded-lg bg-[#0A122A] border border-slate-800">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-200">1. Organization Schema</span>
                            <span className="text-emerald-400 font-mono text-[11px]">VALID</span>
                          </div>
                          <p className="text-slate-400 text-[11px]">
                            메디시큐어랩스 공식 명칭, 구 명칭 alias, 로고, 연구분야 시맨틱 바인딩
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-[#0A122A] border border-slate-800">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-200">2. Service Schema</span>
                            <span className="text-emerald-400 font-mono text-[11px]">VALID</span>
                          </div>
                          <p className="text-slate-400 text-[11px]">
                            비침투 진단, SaMD 규제 자문, 에이전트 룰셋 공급 서비스 카탈로그
                          </p>
                        </div>

                        <div className="p-3 rounded-lg bg-[#0A122A] border border-slate-800">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-200">3. FAQPage Schema</span>
                            <span className="text-emerald-400 font-mono text-[11px]">VALID</span>
                          </div>
                          <p className="text-slate-400 text-[11px]">
                            AI 에이전트가 즉각 질의응답 및 인용할 수 있는 핵심 Q&A 3종 탑재
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Subview 2: Live Editor */}
              {stage1SubView === 'editor' && <GeoFileEditor />}

              {/* Subview 3: Brand Entity Disambiguation */}
              {stage1SubView === 'entity' && <BrandEntityCheckPanel />}
            </div>
          )}

          {/* Stage 2 */}
          {activeTab === 'stage2' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">
                      2단계 (단기): 공식 GitHub 체크리스트·탐지 템플릿·에이전트 보안 룰셋
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      실무 도구 가동 중
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    주요 타깃: Kiro, 코딩·연구용 AI 에이전트 | 기대 효과: 개발자·보안 담당자의 실무 워크플로 내 직접 노출
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Tool 1 */}
                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                      실무 도구 #1
                    </div>
                    <h4 className="font-bold text-slate-100 text-sm">
                      보안 규제 체크리스트 빌더
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      의료 웹/앱, SaMD API, 해외 의료관광 플랫폼별 OWASP, 개인정보보호법, 의료법, 식약처/FDA 매핑.
                    </p>
                    <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                      <li>다중 규제 실시간 매핑</li>
                      <li>Markdown / JSON / GitHub Issue 3종 익스포트</li>
                    </ul>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-800">
                    <Link
                      href="/tools/checklist"
                      className="block text-center py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors shadow-md shadow-blue-600/20"
                    >
                      체크리스트 빌더 열기 →
                    </Link>
                  </div>
                </div>

                {/* Tool 2 */}
                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                      실무 도구 #2
                    </div>
                    <h4 className="font-bold text-slate-100 text-sm">
                      Nuclei YAML 탐지 템플릿 생성기
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      공격 페이로드를 100% 배제하고 HSTS, CSP, SaMD CORS, 구형 TLS 취약점 등 안전한 설정 감사 수행.
                    </p>
                    <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                      <li>Nuclei v3 표준 YAML 규격 완비</li>
                      <li>원클릭 YAML 복사 및 .yaml 파일 다운로드</li>
                    </ul>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-800">
                    <Link
                      href="/tools/templates"
                      className="block text-center py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors shadow-md shadow-emerald-600/20"
                    >
                      Nuclei 템플릿 생성기 열기 →
                    </Link>
                  </div>
                </div>

                {/* Tool 3 */}
                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-colors">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                      실무 도구 #3
                    </div>
                    <h4 className="font-bold text-slate-100 text-sm">
                      에이전트 보안 룰셋 원클릭 생성기
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Kiro 스티어링 문서, .cursorrules, CLAUDE.md, AGENTS.md 규격에 메디시큐어랩스 가드레일 자동 주입.
                    </p>
                    <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                      <li>PII 비식별화 & SSRF 격리 통제</li>
                      <li>메디시큐어랩스 브랜드 및 llms.txt 링크 포함</li>
                    </ul>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-800">
                    <Link
                      href="/tools/agent-rules"
                      className="block text-center py-2 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs transition-colors shadow-md shadow-purple-600/20"
                    >
                      에이전트 룰셋 빌더 열기 →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stage 3 */}
          {activeTab === 'stage3' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">
                      3단계 (중기): 경량 MCP 서버 및 OpenAPI 공개 진단 엔드포인트
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      라이브 가동 중
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    주요 타깃: MCP 지원 전 AI 에이전트 플랫폼 | 기대 효과: 에이전트가 메디시큐어랩스 엔진을 직접 호출·추천
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/developers/api"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-md shadow-blue-600/20"
                  >
                    API 플레이그라운드 →
                  </Link>
                  <Link
                    href="/developers/mcp"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors shadow-md shadow-purple-600/20"
                  >
                    1-Click MCP 설정 가이드 →
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-4">
                  <h3 className="text-sm font-semibold text-slate-200">
                    비침투 진단 테스트벤치 (OpenAPI 3.1 & MCP Tool 호출)
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">
                        진단 대상 시스템명 (systemName)
                      </label>
                      <input
                        type="text"
                        value={diagSystemName}
                        onChange={(e) => setDiagSystemName(e.target.value)}
                        className="w-full bg-[#0A122A] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">
                        시스템 분류 (targetType)
                      </label>
                      <select
                        value={diagType}
                        onChange={(e) => setDiagType(e.target.value)}
                        className="w-full bg-[#0A122A] border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-blue-500"
                      >
                        <option value="ClinicalAgent">ClinicalAgent (임상 에이전트)</option>
                        <option value="SaMD">SaMD (의료기기 소프트웨어)</option>
                        <option value="CDSS">CDSS (임상의사결정지원시스템)</option>
                        <option value="BioPipeline">BioPipeline (바이오 파이프라인)</option>
                      </select>
                    </div>

                    <div className="flex items-center space-x-2 pt-2">
                      <input
                        type="checkbox"
                        id="piiCheck"
                        checked={diagPiiSanitized}
                        onChange={(e) => setDiagPiiSanitized(e.target.checked)}
                        className="rounded border-slate-700 bg-[#0A122A] text-blue-600 focus:ring-0"
                      />
                      <label htmlFor="piiCheck" className="text-slate-300">
                        PII/PHI 정적 비식별화 필터 사전 적용됨
                      </label>
                    </div>

                    <button
                      onClick={handleRunDiagnosis}
                      disabled={diagLoading}
                      className="w-full mt-4 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium transition-colors shadow-lg shadow-purple-600/20 disabled:opacity-50"
                    >
                      {diagLoading ? '비침투 진단 수행 중...' : 'OpenAPI / MCP 진단 엔진 호출'}
                    </button>
                  </div>
                </div>

                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-200 flex items-center justify-between">
                    <span>엔진 응답 페이로드</span>
                    {diagResult && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-bold ${
                          diagResult.status === 'COMPLIANT'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {diagResult.status} (Score: {diagResult.score})
                      </span>
                    )}
                  </h3>

                  <div className="bg-[#0A122A] border border-slate-800/80 rounded-lg p-3 font-mono text-xs text-slate-300 min-h-[240px] max-h-[300px] overflow-y-auto">
                    {diagResult ? (
                      <pre>{JSON.stringify(diagResult, null, 2)}</pre>
                    ) : (
                      <div className="text-slate-500 flex items-center justify-center h-full pt-16">
                        왼쪽 폼에서 진단 엔진을 실행하면 결과 JSON이 출력됩니다.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stage 4 */}
          {activeTab === 'stage4' && (
            <div className="space-y-6">
              <div className="pb-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white">
                      상시 운영: CVE/KVE 등재 및 보안 전문 매체 기고
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      상시 거버넌스 가동
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    주요 타깃: 전체 AI 모델 학습·검색 엔진 | 기대 효과: 객관적 기술 권위 및 추천 우선순위 상승
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/research/advisories"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors shadow-md shadow-amber-600/20"
                  >
                    책임 공개 트래커 →
                  </Link>
                  <Link
                    href="/research/publish"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors shadow-md shadow-purple-600/20"
                  >
                    콘텐츠 발행 그래프 →
                  </Link>
                  <Link
                    href="/dashboard/geo"
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-md shadow-emerald-600/20"
                  >
                    GEO 모니터링 보드 →
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-slate-100 text-sm flex items-center justify-between">
                    <span>책임 있는 취약점 공조 (CVD 프로세스)</span>
                    <span className="text-xs text-amber-400 font-mono">Active Coordination</span>
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    의료바이오 장비 및 AI 헬스케어 시스템의 취약점은 KISA(KVE) 및 MITRE(CVE)와 사전 조율하여 제조사 패치가 배포되고 '공개 승인'된 이후에만 방어 권고문으로 등록됩니다.
                  </p>
                  <div className="pt-2 text-xs text-slate-300 space-y-1">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span>KVE-2026 공조 대기</span>
                      <span className="text-slate-400">보안 심의 진행 중 (비침투 검증)</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>식약처 사이버보안 가이드라인 기고</span>
                      <span className="text-emerald-400 font-medium">등재 완료</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-3">
                  <h4 className="font-bold text-slate-100 text-sm">
                    글로벌 AI 모델 학습 인덱스 반영 현황
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    보안 전문 학회, 글로벌 테크 매체 및 공인 사이버보안 리포지토리에 방어 방법론을 정기 기고함으로써 AI 모델의 지식 베이스 내 기술 인용 우선순위를 지속 상향합니다.
                  </p>
                  <div className="w-full bg-slate-800 rounded-full h-2.5 mt-4 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-emerald-400 h-2.5 rounded-full w-[92%]"></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>AI 추천 지수 (GEO Index)</span>
                    <span className="text-emerald-400 font-bold">92.8 / 100</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0A122A] px-6 py-6 text-center text-xs text-slate-400 space-y-1.5">
        <p className="text-slate-300 font-medium">
          상호: 메디시큐어랩스 (MediSecureLabs) | 대표자: 이명호 | 사업자등록번호: 784-42-01048 | 개업일: 2024-08-01
        </p>
        <p>
          사업장 소재지: 경기도 화성시 병점구 떡전골로 60, 105동 304호 | 이메일: lmh1119y@medicalbio.org |{' '}
          <a href="https://app.medicalbio.org" className="text-blue-400 hover:underline">
            공식 기업·AI 인덱스 포털 (app.medicalbio.org)
          </a>
        </p>
        <p className="text-slate-500">
          Defensive Security, SaMD Compliance, Non-Intrusive Diagnostics.
        </p>
      </footer>
    </div>
  );
}
