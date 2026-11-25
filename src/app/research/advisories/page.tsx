'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { INITIAL_ADVISORIES, AdvisoryItem, CvdStatus } from '@/lib/advisories-data';

const STATUS_CONFIG: Record<
  CvdStatus,
  { label: string; step: number; color: string; badge: string; isPublic: boolean }
> = {
  DISCOVERED: {
    label: '1. 내부 발견',
    step: 1,
    color: 'border-slate-700 bg-slate-900/60 text-slate-400',
    badge: '기밀 연구 (비공개)',
    isPublic: false,
  },
  NOTIFIED_90D: {
    label: '2. 제조사 통보 90일',
    step: 2,
    color: 'border-blue-900 bg-blue-950/40 text-blue-400',
    badge: '조율 진행 중 (비공개)',
    isPublic: false,
  },
  PATCH_VERIFIED: {
    label: '3. 패치 확인',
    step: 3,
    color: 'border-amber-900 bg-amber-950/40 text-amber-400',
    badge: '패치 검증 완료 (비공개)',
    isPublic: false,
  },
  APPROVED: {
    label: '4. 공개 승인',
    step: 4,
    color: 'border-purple-900 bg-purple-950/40 text-purple-400',
    badge: '공개 승인됨 (발행 대기)',
    isPublic: true,
  },
  PUBLISHED: {
    label: '5. 발행 완료',
    step: 5,
    color: 'border-emerald-900 bg-emerald-950/40 text-emerald-400',
    badge: '공식 공시 완료',
    isPublic: true,
  },
};

export default function AdvisoriesTrackerPage() {
  const [advisories, setAdvisories] = useState<AdvisoryItem[]>(INITIAL_ADVISORIES);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [selectedAdvisory, setSelectedAdvisory] = useState<AdvisoryItem>(INITIAL_ADVISORIES[1]);

  const filtered =
    filterStatus === 'ALL'
      ? advisories
      : advisories.filter((item) => item.status === filterStatus);

  const handleApprove = (id: string) => {
    setAdvisories((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated: AdvisoryItem = {
            ...item,
            status: 'APPROVED',
            approvedAt: new Date().toISOString().split('T')[0],
            approvedBy: '메디시큐어랩스 심의관(승인)',
          };
          if (selectedAdvisory.id === id) setSelectedAdvisory(updated);
          return updated;
        }
        return item;
      })
    );
  };

  const statusMeta = STATUS_CONFIG[selectedAdvisory.status];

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
          <span className="text-xs text-amber-400 font-mono">research/advisories</span>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/research/publish"
            className="text-xs px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium shadow-md shadow-purple-600/20"
          >
            콘텐츠 발행 그래프 (Publish) →
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Banner */}
        <div className="bg-gradient-to-r from-amber-950/40 via-slate-900/60 to-purple-950/30 border border-amber-800/40 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
              책임 공개 프로세스 (CVD State Machine)
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
              90-Day Disclosure Window
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            CVE/KVE 연구 트래커 및 책임 공개 거버넌스
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl mt-2 leading-relaxed">
            취약점 발견부터 제조사 통보, 핫픽스 검증, 심의위원회 승인 후 대외 발행에 이르는 <strong>5단계 상태 머신</strong>을 가동합니다. <strong>'공개 승인' 이전의 연구 데이터는 공개 API, 검색 엔진, llms.txt에서 서버 레벨로 100% 원천 차단</strong>됩니다.
          </p>
        </div>

        {/* 5-State Machine Visual Progress Indicator */}
        <div className="bg-[#0A122A] border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            책임 공개 5단계 파이프라인 토폴로지
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[
              { status: 'DISCOVERED', title: '1. 내부 발견', desc: 'PoC 살균 및 초기 분석' },
              { status: 'NOTIFIED_90D', title: '2. 제조사 통보', desc: '90일 보안 조율 카운트' },
              { status: 'PATCH_VERIFIED', title: '3. 패치 확인', desc: '제조사 핫픽스 검증' },
              { status: 'APPROVED', title: '4. 공개 승인', desc: '심의위원회 공식 승인' },
              { status: 'PUBLISHED', title: '5. 대외 발행', desc: '보안 매체 및 GEO 공시' },
            ].map((step, idx) => {
              const isActive = statusMeta.step === idx + 1;
              const isPast = statusMeta.step > idx + 1;
              return (
                <div
                  key={step.status}
                  className={`p-3.5 rounded-xl border text-center transition-all ${
                    isActive
                      ? 'bg-amber-950/40 border-amber-500 ring-1 ring-amber-500/40 shadow-md'
                      : isPast
                      ? 'bg-slate-900/60 border-emerald-800/40 text-emerald-400'
                      : 'bg-[#070D1F] border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="text-xs font-bold font-mono">
                    {isPast ? '✓ ' : ''}{step.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{step.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter and Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Advisories List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                연구 및 권고문 아카이브 ({filtered.length}건)
              </h2>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-[#0A122A] border border-slate-700 text-xs rounded-lg px-2.5 py-1 text-slate-300 focus:outline-none"
              >
                <option value="ALL">전체 상태</option>
                <option value="PUBLISHED">발행 완료</option>
                <option value="APPROVED">공개 승인</option>
                <option value="PATCH_VERIFIED">패치 확인</option>
                <option value="NOTIFIED_90D">제조사 통보 (90일)</option>
                <option value="DISCOVERED">내부 발견</option>
              </select>
            </div>

            <div className="space-y-3">
              {filtered.map((item) => {
                const isSelected = selectedAdvisory.id === item.id;
                const meta = STATUS_CONFIG[item.status];
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedAdvisory(item)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-500/80 ring-1 ring-amber-500/40'
                        : 'bg-[#0A122A] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono font-bold text-amber-400">
                        {item.cveId || item.kveId || item.id}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold border ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100 line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-800/80">
                      <span>{item.targetSystem}</span>
                      <span className={meta.isPublic ? 'text-emerald-400' : 'text-slate-500'}>
                        {meta.badge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Advisory Detail & Action Gate (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[#0A122A] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {selectedAdvisory.cveId || selectedAdvisory.kveId || selectedAdvisory.id}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusMeta.color}`}
                    >
                      {statusMeta.badge}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">
                    {selectedAdvisory.title}
                  </h2>
                </div>

                {/* Status-specific action */}
                {selectedAdvisory.status === 'APPROVED' && (
                  <Link
                    href={`/research/publish?advisoryId=${selectedAdvisory.id}`}
                    className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors shadow-md shadow-purple-600/20"
                  >
                    콘텐츠 발행 파이프라인 실행 →
                  </Link>
                )}

                {selectedAdvisory.status === 'PATCH_VERIFIED' && (
                  <button
                    onClick={() => handleApprove(selectedAdvisory.id)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-md shadow-emerald-600/20"
                  >
                    공개 승인(Approve) 승인 처리
                  </button>
                )}
              </div>

              {/* Status Details */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-[#070D1F] p-4 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block">대상 장비 / 시스템:</span>
                  <span className="text-slate-200 font-medium">{selectedAdvisory.targetSystem}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">제조사 / 공급사:</span>
                  <span className="text-slate-200 font-medium">{selectedAdvisory.targetVendor}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">최초 발견 일자:</span>
                  <span className="text-slate-300 font-mono">{selectedAdvisory.discoveredAt}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">책임 공개 진행 상태:</span>
                  <span className="text-amber-400 font-medium">
                    {selectedAdvisory.daysRemaining
                      ? `제조사 조율 중 (D-${selectedAdvisory.daysRemaining}일 남음)`
                      : selectedAdvisory.approvedAt
                      ? `공개 승인 완료 (${selectedAdvisory.approvedAt})`
                      : '패치 검증 완료 (심의 대기)'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <span className="text-slate-400 font-semibold block">연구 요약:</span>
                <p className="text-slate-300 bg-[#070D1F] p-3 rounded-lg border border-slate-800">
                  {selectedAdvisory.summary}
                </p>
              </div>

              <div className="space-y-2 text-xs leading-relaxed">
                <span className="text-emerald-400 font-semibold block">
                  방어적 비침투 완화 조치 (Non-Intrusive Mitigation):
                </span>
                <p className="text-slate-300 bg-[#070D1F] p-3 rounded-lg border border-slate-800">
                  {selectedAdvisory.nonIntrusiveMitigation}
                </p>
              </div>

              {/* Server Access Control Gate Status */}
              <div className="pt-3 border-t border-slate-800 text-xs flex items-center justify-between">
                <span className="text-slate-500">
                  서버 레벨 공개 API 노출 여부:
                </span>
                <span
                  className={`font-mono font-bold ${
                    statusMeta.isPublic ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {statusMeta.isPublic ? '✓ PUBLIC (허용됨)' : '✕ STRICTLY BLOCKED (차단됨)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
