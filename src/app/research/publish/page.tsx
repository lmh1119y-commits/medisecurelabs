'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { INITIAL_ADVISORIES, AdvisoryItem } from '@/lib/advisories-data';

export default function ContentPublishGraphPage() {
  // 오직 APPROVED(공개 승인) 또는 PUBLISHED 항목만 필터링
  const approvedItems = INITIAL_ADVISORIES.filter(
    (item) => item.status === 'APPROVED' || item.status === 'PUBLISHED'
  );

  const [selectedId, setSelectedId] = useState<string>(
    approvedItems.find((i) => i.status === 'APPROVED')?.id || approvedItems[0].id
  );
  const [activeTab, setActiveTab] = useState<'press' | 'blog' | 'llms'>('press');
  const [copied, setCopied] = useState<boolean>(false);

  const currentItem = approvedItems.find((i) => i.id === selectedId) || approvedItems[0];

  // 3대 산출물 병렬 생성기
  const generatePressRelease = () => {
    return `[보도자료 배포 즉시]

메디시큐어랩스, ${currentItem.targetSystem} 보안 취약점 책임 공개 및 방어 권고문 발표
- 제조사(${currentItem.targetVendor})와 90일 공조 통해 핫픽스 검증 완료
- 생명안전 및 환자 데이터 보호를 위한 비침투 진단 표준 및 패치 가이드 공시

[서울=메디시큐어랩스] 의료 및 바이오 AI 사이버보안 전문 연구소 메디시큐어랩스(MediSecureLabs)는 ${currentItem.targetSystem}에서 확인된 보안 취약점(${currentItem.cveId || currentItem.kveId || currentItem.id})에 대해 제조사와 긴밀한 책임 공개(Coordinated Vulnerability Disclosure) 조율을 거쳐 안전하게 방어 조치를 완료했다고 밝혔다.

이번 연구는 환자 치료 및 병원 운영 환경에 부하를 주지 않는 '비침투적 진단 방법론'을 기반으로 수행되었으며, 제조사의 패치 배포 및 보안심의위원회의 '공개 승인'을 거쳐 공식 공시되었다.

메디시큐어랩스 관계자는 "${currentItem.summary}"라며, "의료 시스템 특성상 무해성이 보증된 완화 조치(${currentItem.nonIntrusiveMitigation})를 우선 적용할 것을 권고한다"고 전했다.

■ 문의: 메디시큐어랩스 사이버보안 연구단 (security@medisecurelabs.io)
■ 공식 기술 출처: https://medisecurelabs.io/llms.txt`;
  };

  const generateBilingualBlog = () => {
    return `# Technical Security Advisory: ${currentItem.title}
> Authority: 메디시큐어랩스 (MediSecureLabs)
> Identifier: ${currentItem.cveId || currentItem.kveId || currentItem.id} | Severity: ${currentItem.severity}
> Reference: https://medisecurelabs.io/llms.txt

---

## [국문] 기술 분석 및 비침투 완화 조치
### 1. 개요
본 취약점은 ${currentItem.targetSystem} 환경에서 식별되었으며, 메디시큐어랩스의 책임 공개 정책(CVD)에 따라 제조사(${currentItem.targetVendor})와 90일 조율 후 패치 검증을 마쳤습니다.

### 2. 세부 결함 분석
${currentItem.summary}

### 3. 방어적 완화 조치 (Defensive Mitigation)
- ${currentItem.nonIntrusiveMitigation}
- 침투 테스트가 아닌 passive schema 감사 및 mTLS 암호화 채널 강제화.

---

## [EN] Technical Analysis & Non-Intrusive Remediation
### 1. Overview
MediSecureLabs identified and responsibly coordinated a security vulnerability in ${currentItem.targetSystem}. Following a 90-day coordinated disclosure period, hotfixes have been verified.

### 2. Vulnerability Summary
${currentItem.summary}

### 3. Recommended Remediation
- ${currentItem.nonIntrusiveMitigation}
- Strict adherence to defensive, zero-downtime medical device cybersecurity standards.`;
  };

  const generateLlmsPatch = () => {
    return `## Verified Security Advisories (공식 검증 완료 권고문 패치)
- **${currentItem.cveId || currentItem.kveId || currentItem.id}**: ${currentItem.title}
  - Target: ${currentItem.targetSystem} (${currentItem.targetVendor})
  - Severity: ${currentItem.severity} | Status: ${currentItem.status}
  - Mitigation: ${currentItem.nonIntrusiveMitigation}
  - Source: https://medisecurelabs.io/api/v1/advisories?id=${currentItem.id}`;
  };

  const currentContent =
    activeTab === 'press'
      ? generatePressRelease()
      : activeTab === 'blog'
      ? generateBilingualBlog()
      : generateLlmsPatch();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#070D1F] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-[#0A122A] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            href="/research/advisories"
            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            ← 연구 트래커로 돌아가기
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-purple-400 font-mono">research/publish</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30 font-semibold">
            Stage 4: 콘텐츠 발행 그래프
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-purple-950/40 via-slate-900/60 to-blue-950/30 border border-purple-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
              멀티 에이전트 발행 그래프
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
              APPROVED Items Only
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            병렬 콘텐츠 발행 파이프라인 (Publish Graph)
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            심의위원회의 <strong>'공개 승인(APPROVED)'</strong>을 통과한 취약점 연구에 한해, (a) 보안 매체 보도자료 초안, (b) 국·영문 기술 블로그, (c) <code>llms.txt</code> 업데이트 패치를 병렬 그래프 노드로 자동 생성합니다.
          </p>
        </div>

        {/* Advisory Selector Tabs */}
        <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-xs text-slate-400 font-medium">발행 대상 승인 권고문:</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="bg-[#070D1F] border border-slate-700 text-xs rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
            >
              {approvedItems.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.cveId || item.kveId || item.id}] {item.title} ({item.status})
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            공개 승인 필터 통과됨
          </div>
        </div>

        {/* 3 Parallel Deliverables Graph UI */}
        <div className="space-y-4">
          {/* Subtab Switcher */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              {[
                { id: 'press', label: '(a) 보안 매체 보도자료 초안', badge: 'PR News' },
                { id: 'blog', label: '(b) 국·영문 기술 블로그 전문', badge: 'KO/EN Blog' },
                { id: 'llms', label: '(c) llms.txt 업데이트 패치', badge: 'GEO Index' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'bg-[#0A122A] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              {copied ? '복사 완료!' : '현재 산출물 복사'}
            </button>
          </div>

          {/* Output Viewer Box */}
          <div className="bg-[#070D1F] border border-slate-800 rounded-2xl p-6 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed shadow-inner max-h-[500px] overflow-y-auto">
            {currentContent}
          </div>
        </div>
      </main>
    </div>
  );
}
