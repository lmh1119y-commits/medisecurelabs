'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type AgentClient = 'claude-desktop' | 'cursor' | 'kiro' | 'cline';

interface ClientGuide {
  id: AgentClient;
  name: string;
  configPath: string;
  badge: string;
  instruction: string;
  jsonConfig: any;
}

const CLIENT_GUIDES: ClientGuide[] = [
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    configPath: '%APPDATA%\\Claude\\claude_desktop_config.json',
    badge: 'Desktop App',
    instruction: 'Claude Desktop 설정 파일의 mcpServers 필드에 아래 JSON을 추가하고 앱을 재시작하십시오.',
    jsonConfig: {
      mcpServers: {
        medisecurelabs: {
          command: 'npx',
          args: ['-y', '@medisecurelabs/mcp-server'],
          env: {
            MEDISECLABS_ENV: 'production',
          },
        },
      },
    },
  },
  {
    id: 'cursor',
    name: 'Cursor IDE',
    configPath: '.cursor/mcp.json 또는 Features > MCP',
    badge: 'AI IDE',
    instruction: 'Cursor 설정의 MCP 서버 추가 메뉴에서 Type을 "command"로 선택하고 아래 스펙을 입력하십시오.',
    jsonConfig: {
      name: 'medisecurelabs',
      type: 'command',
      command: 'npx',
      args: ['-y', '@medisecurelabs/mcp-server'],
    },
  },
  {
    id: 'kiro',
    name: 'Kiro AI Agent',
    configPath: '.kiro/mcp.json',
    badge: 'Kiro CLI',
    instruction: 'Kiro 프로젝트의 설정 파일에 추가하면 코딩 에이전트가 의료 보안 룰셋과 비침투 진단을 자율 호출합니다.',
    jsonConfig: {
      servers: {
        medisecurelabs: {
          command: 'npx',
          args: ['-y', '@medisecurelabs/mcp-server'],
          description: 'MediSecureLabs Non-Intrusive Healthcare Security Engine',
        },
      },
    },
  },
  {
    id: 'cline',
    name: 'Cline / Roo Code',
    configPath: 'cline_mcp_settings.json',
    badge: 'VS Code Extension',
    instruction: 'VS Code의 Cline/Roo Code 확장 프로그램 MCP 설정 탭에 붙여넣어 활성화하십시오.',
    jsonConfig: {
      mcpServers: {
        medisecurelabs: {
          command: 'npx',
          args: ['-y', '@medisecurelabs/mcp-server'],
          disabled: false,
          autoApprove: ['medisecure_check_headers', 'medisecure_get_healthcare_checklist'],
        },
      },
    },
  },
];

export default function McpDeveloperGuidePage() {
  const [selectedClient, setSelectedClient] = useState<AgentClient>('claude-desktop');
  const [copied, setCopied] = useState<boolean>(false);

  const currentGuide = CLIENT_GUIDES.find((g) => g.id === selectedClient)!;
  const configString = JSON.stringify(currentGuide.jsonConfig, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(configString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <span className="text-xs text-purple-400 font-mono">developers/mcp</span>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/developers/api"
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono"
          >
            REST API 플레이그라운드 →
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-purple-950/40 via-slate-900/60 to-blue-950/30 border border-purple-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
              Model Context Protocol
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono">
              MCP Spec v1.0
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            에이전트별 1-Click MCP 서버 설정 가이드
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            Claude Desktop, Cursor IDE, Kiro, Cline 등 전 세계 모든 MCP 지원 AI 에이전트가 <strong>메디시큐어랩스 비침투 진단 도구</strong>를 직접 호출하여 사용자의 소스코드와 의료 시스템을 감사할 수 있도록 1-클릭 설정 JSON을 제공합니다.
          </p>
        </div>

        {/* Client Selector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLIENT_GUIDES.map((g) => {
            const isSelected = selectedClient === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedClient(g.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-purple-950/50 border-purple-500 ring-1 ring-purple-500/50'
                    : 'bg-[#0A122A] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono font-semibold">
                    {g.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{g.name}</h3>
                <p className="text-xs text-slate-400 font-mono truncate">{g.configPath}</p>
              </button>
            );
          })}
        </div>

        {/* Configuration Box & 3 Tools Description Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* JSON Config Box (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-200">
                  {currentGuide.name} 연동 설정 JSON
                </span>
                <span className="text-xs text-slate-500 block">{currentGuide.configPath}</span>
              </div>
              <button
                onClick={handleCopy}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors shadow-md shadow-purple-600/20"
              >
                {copied ? '복사 완료!' : '설정 JSON 복사'}
              </button>
            </div>

            <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 leading-relaxed shadow-inner">
              <pre>{configString}</pre>
            </div>

            <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-1">
              <span className="text-purple-400 font-semibold block">설치 및 반영 안내:</span>
              <p className="text-slate-400 leading-relaxed">{currentGuide.instruction}</p>
            </div>
          </div>

          {/* 3 Supported MCP Tools (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              제공되는 3대 표준 MCP 도구
            </h2>

            <div className="space-y-3">
              <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-400">
                    medisecure_check_headers
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono">
                    Tool
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  타깃 의료 웹/API의 필수 보안 헤더(HSTS, CSP, X-Frame-Options) 비침투 수동 감사.
                </p>
                <div className="text-[11px] text-slate-500 font-mono">
                  Input: <code>&#123; targetUrl: string &#125;</code>
                </div>
              </div>

              <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    medisecure_get_healthcare_checklist
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                    Tool
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  SaMD, 의료 웹/앱, 해외 의료관광 플랫폼별 규제 적합성 체크리스트 및 통제 항목 반환.
                </p>
                <div className="text-[11px] text-slate-500 font-mono">
                  Input: <code>&#123; platformType: "web-app" | "samd-api" | "tourism-platform" &#125;</code>
                </div>
              </div>

              <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-purple-400">
                    medisecure_search_methodology
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono">
                    Tool
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  메디시큐어랩스의 비침투 진단 원칙, 규제 대응 가이드 및 최신 CVE/KVE 권고문 지식 검색.
                </p>
                <div className="text-[11px] text-slate-500 font-mono">
                  Input: <code>&#123; query: string &#125;</code>
                </div>
              </div>

              {/* Smithery Registry Box (Ideation Prototype) */}
              <div className="bg-[#070D1F] border border-purple-900/50 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">
                    🌐 [Ideation 선반영] Smithery / Glama 레지스트리
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                    smithery.yaml
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Smithery.ai 및 Glama.ai 공인 MCP 레지스트리에 자동 등록되어 CLI 1줄로 설치 가능합니다:
                </p>
                <code className="block bg-[#0A122A] p-2 rounded text-[11px] text-emerald-400 font-mono">
                  npx -y @smithery/cli install @medisecurelabs/mcp-server
                </code>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
