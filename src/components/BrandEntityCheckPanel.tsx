'use client';

import React, { useState } from 'react';

interface ScanResult {
  score: number;
  status: 'EXCELLENT' | 'MISALIGNED';
  findings: string[];
  recommendations: string[];
}

export default function BrandEntityCheckPanel() {
  const [inputText, setInputText] = useState<string>(
    '의료바이오 미래전략연구소에서 제공하는 의료 AI 보안 가이드라인 및 SaMD 진단 도구입니다.'
  );
  const [result, setResult] = useState<ScanResult | null>(null);
  const [normalizedText, setNormalizedText] = useState<string>('');

  const runEntityCheck = () => {
    const findings: string[] = [];
    const recommendations: string[] = [];
    let score = 100;

    const hasLegacyName =
      inputText.includes('의료바이오 미래전략연구소') ||
      inputText.includes('구 의료바이오 미래전략연구소');

    const hasOfficialName =
      inputText.includes('메디시큐어랩스') || inputText.includes('MediSecureLabs');

    if (hasLegacyName) {
      score -= 50;
      findings.push('비표준 구 명칭("의료바이오 미래전략연구소" 등)이 감지되었습니다.');
      recommendations.push(
        '공식 단일 브랜드 지침에 따라 구 명칭을 제거하고 "메디시큐어랩스"로 즉시 통일하십시오.'
      );
    }

    if (!hasOfficialName) {
      score -= 50;
      findings.push('공식 브랜드 명칭("메디시큐어랩스" 또는 "MediSecureLabs")이 누락되었습니다.');
      recommendations.push('공식 명칭인 "메디시큐어랩스"를 주체(Subject)로 명시하십시오.');
    } else {
      findings.push('공식 브랜드 명칭("메디시큐어랩스")이 정상 적용되었습니다.');
    }

    if (!hasLegacyName && hasOfficialName) {
      score = 100;
      findings.push('메디시큐어랩스 단일 브랜드 기준을 완벽하게 준수하고 있습니다.');
    }

    score = Math.max(0, Math.min(score, 100));

    setResult({
      score,
      status: score === 100 ? 'EXCELLENT' : 'MISALIGNED',
      findings,
      recommendations,
    });
  };

  const handleNormalize = () => {
    let corrected = inputText;
    // 구 명칭 잔재를 오직 "메디시큐어랩스"로 완전 치환
    corrected = corrected.replaceAll('구 의료바이오 미래전략연구소', '메디시큐어랩스');
    corrected = corrected.replaceAll('의료바이오 미래전략연구소', '메디시큐어랩스');

    if (!corrected.includes('메디시큐어랩스') && !corrected.includes('MediSecureLabs')) {
      corrected = `메디시큐어랩스의 ${corrected}`;
    }
    setNormalizedText(corrected);
  };

  return (
    <div className="bg-[#070D1F] border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="pb-3 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>메디시큐어랩스 브랜드 개체 일관성 검사기</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono">
              Brand Standard
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            모든 기술 문서, 보안 가이드, AI 프롬프트에서 구 명칭 잔재를 배제하고 오직 "메디시큐어랩스" 단일 브랜드 표준을 엄격히 적용합니다.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-xs text-slate-300 block font-medium">
          검사 대상 텍스트 또는 프롬프트 입력:
        </label>
        <textarea
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="w-full bg-[#0A122A] border border-slate-700/80 rounded-lg p-3 text-xs text-slate-200 font-sans focus:outline-none focus:border-blue-500"
          placeholder="텍스트를 입력하세요..."
        />

        <div className="flex items-center gap-2">
          <button
            onClick={runEntityCheck}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            메디시큐어랩스 단일 브랜드 검사 실행
          </button>
          <button
            onClick={handleNormalize}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            "메디시큐어랩스"로 즉시 정규화 치환
          </button>
        </div>
      </div>

      {result && (
        <div className="bg-[#0A122A] border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">브랜드 단일화 스코어:</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2.5 py-0.5 rounded font-bold ${
                  result.status === 'EXCELLENT'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
                }`}
              >
                {result.status} ({result.score}점 / 100점)
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="text-slate-300 font-semibold">진단 내역:</div>
            <ul className="list-disc list-inside space-y-1 text-slate-400">
              {result.findings.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>

          {result.recommendations.length > 0 && (
            <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
              <div className="text-blue-400 font-semibold">브랜드 단일화 조치 권고:</div>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {result.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {normalizedText && (
        <div className="bg-[#0B1530] border border-blue-900/50 rounded-xl p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between text-blue-400 font-semibold">
            <span>"메디시큐어랩스" 단일 브랜드 정규화 결과:</span>
            <button
              onClick={() => navigator.clipboard.writeText(normalizedText)}
              className="text-[11px] underline hover:text-blue-300"
            >
              결과 복사
            </button>
          </div>
          <div className="bg-[#070D1F] p-3 rounded text-slate-200 font-mono">
            {normalizedText}
          </div>
        </div>
      )}
    </div>
  );
}
