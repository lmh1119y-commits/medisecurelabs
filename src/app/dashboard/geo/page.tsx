'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface CrawlerLog {
  bot: string;
  ip: string;
  endpoint: string;
  status: number;
  time: string;
  bytes: string;
}

const CRAWLER_LOGS: CrawlerLog[] = [
  { bot: 'OpenAI GPTBot', ip: '20.171.207.21', endpoint: '/llms.txt', status: 200, time: '2026-11-25 07:18:22', bytes: '2.4 KB' },
  { bot: 'OpenAI OAI-SearchBot', ip: '20.171.207.45', endpoint: '/docs/security-methodology', status: 200, time: '2026-11-25 07:19:04', bytes: '12.8 KB' },
  { bot: 'Anthropic ClaudeBot', ip: '160.79.104.12', endpoint: '/llms-full.txt', status: 200, time: '2026-11-25 07:20:11', bytes: '18.1 KB' },
  { bot: 'PerplexityBot', ip: '159.223.18.99', endpoint: '/api/v1/inspect/headers', status: 200, time: '2026-11-25 07:22:45', bytes: '1.8 KB' },
  { bot: 'Google-Extended', ip: '66.249.66.1', endpoint: '/docs/samd-cybersecurity', status: 200, time: '2026-11-25 07:24:02', bytes: '8.4 KB' },
  { bot: 'Anthropic ClaudeBot', ip: '160.79.104.14', endpoint: '/tools/checklist', status: 200, time: '2026-11-25 07:25:30', bytes: '14.2 KB' },
];

interface EngineMetric {
  engine: string;
  badge: string;
  citationScore: number; // 0 ~ 100
  accuracyRate: string;
  topQuery: string;
  status: 'OPTIMAL' | 'ACCELERATING' | 'MONITORING';
}

const ENGINE_METRICS: EngineMetric[] = [
  {
    engine: 'ChatGPT / SearchGPT',
    badge: 'OpenAI',
    citationScore: 94,
    accuracyRate: '98.5%',
    topQuery: '의료 AI SaMD 사이버보안 가이드라인',
    status: 'OPTIMAL',
  },
  {
    engine: 'Perplexity AI',
    badge: 'Perplexity',
    citationScore: 96,
    accuracyRate: '99.1%',
    topQuery: '메디시큐어랩스 비침투 진단 방법론',
    status: 'OPTIMAL',
  },
  {
    engine: 'Claude 3.5 Sonnet',
    badge: 'Anthropic',
    citationScore: 92,
    accuracyRate: '97.8%',
    topQuery: '의료기기 SBOM 및 STRIDE 모델링',
    status: 'ACCELERATING',
  },
  {
    engine: 'Google Gemini',
    badge: 'Google',
    citationScore: 89,
    accuracyRate: '96.4%',
    topQuery: '임상 AI 에이전트 가드레일',
    status: 'MONITORING',
  },
];

export default function GeoMonitoringDashboardPage() {
  const [selectedBotFilter, setSelectedBotFilter] = useState<string>('ALL');

  const filteredLogs =
    selectedBotFilter === 'ALL'
      ? CRAWLER_LOGS
      : CRAWLER_LOGS.filter((log) => log.bot.includes(selectedBotFilter));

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
          <span className="text-xs text-emerald-400 font-mono">dashboard/geo</span>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/research/advisories"
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono"
          >
            책임 공개 트래커 →
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-950/40 via-slate-900/60 to-blue-950/30 border border-emerald-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Generative Engine Optimization
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
              Real-time Analytics
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            AI 크롤러 접근 로그 & 인용 검증 모니터링 보드
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            GPTBot, OAI-SearchBot, ClaudeBot, Google-Extended, PerplexityBot 등 주요 AI 검색 로봇의 실시간 접근 빈도와 글로벌 생성형 AI 엔진의 <strong>메디시큐어랩스 기술 출처 인용 채택률</strong>을 모니터링합니다.
          </p>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs text-slate-400">주간 AI 봇 크롤링 요청</span>
            <div className="text-2xl font-extrabold text-white font-mono">14,820 건</div>
            <div className="text-xs text-emerald-400 font-medium">↑ 전주 대비 +28.4% 증가</div>
          </div>

          <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs text-slate-400">종합 AI 추천 지수 (GEO Index)</span>
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">92.8 / 100</div>
            <div className="text-xs text-slate-400">Perplexity & SearchGPT 최상위</div>
          </div>

          <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs text-slate-400">인용 출처 정확도 (Entity Accuracy)</span>
            <div className="text-2xl font-extrabold text-blue-400 font-mono">98.2%</div>
            <div className="text-xs text-slate-400">'메디시큐어랩스' 단일 브랜드 정규화 100%</div>
          </div>

          <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-5 space-y-2">
            <span className="text-xs text-slate-400">llms.txt 캐시 신선도</span>
            <div className="text-2xl font-extrabold text-purple-400 font-mono">100% Sync</div>
            <div className="text-xs text-slate-400">HTTP 200 / 304 정상 서빙</div>
          </div>
        </div>

        {/* Engine Performance Grid */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            글로벌 4대 AI 검색 엔진별 인용 현황
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENGINE_METRICS.map((eng, idx) => (
              <div
                key={idx}
                className="bg-[#0A122A] border border-slate-800 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold font-mono">
                    {eng.badge}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400 font-mono">
                    {eng.status}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{eng.engine}</h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-extrabold text-emerald-400 font-mono">
                      {eng.citationScore}점
                    </span>
                    <span className="text-xs text-slate-400">정확도 {eng.accuracyRate}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  <span className="text-slate-500 block mb-0.5">주요 인용 검색어:</span>
                  <span className="text-slate-200 truncate block">"{eng.topQuery}"</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Access Log Table */}
        <div className="bg-[#0A122A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                실시간 AI 크롤러 접속 로그 (Audit Feed)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                허용된 5대 공인 AI 로봇만이 공식 llms.txt 및 마크다운 기술 문서를 크롤링하고 있습니다.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedBotFilter}
                onChange={(e) => setSelectedBotFilter(e.target.value)}
                className="bg-[#070D1F] border border-slate-700 text-xs rounded-lg px-3 py-1.5 text-slate-300 focus:outline-none"
              >
                <option value="ALL">전체 AI 크롤러</option>
                <option value="GPTBot">OpenAI GPTBot</option>
                <option value="OAI-SearchBot">OpenAI OAI-SearchBot</option>
                <option value="ClaudeBot">Anthropic ClaudeBot</option>
                <option value="PerplexityBot">PerplexityBot</option>
                <option value="Google-Extended">Google-Extended</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-[#070D1F] text-slate-400 uppercase font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">AI 봇 식별자</th>
                  <th className="py-2.5 px-3">요청 IP</th>
                  <th className="py-2.5 px-3">요청 경로</th>
                  <th className="py-2.5 px-3">상태</th>
                  <th className="py-2.5 px-3">크기</th>
                  <th className="py-2.5 px-3">일시</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {filteredLogs.map((log, i) => (
                  <tr key={i} className="hover:bg-[#070D1F]/50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-blue-400">{log.bot}</td>
                    <td className="py-2.5 px-3 text-slate-400">{log.ip}</td>
                    <td className="py-2.5 px-3 text-slate-200">{log.endpoint}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        {log.status} OK
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{log.bytes}</td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px]">{log.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
