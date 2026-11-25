import React from 'react';
import * as fs from 'fs';
import * as path from 'path';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import DocJsonLd from '@/components/DocJsonLd';

interface DocMetadata {
  title: string;
  description: string;
  category: string;
}

const DOCS_META: Record<string, DocMetadata> = {
  'security-methodology': {
    title: '메디시큐어랩스 보안 및 비침투 진단 방법론',
    description: '의료 AI 시스템의 생명 안전을 위한 비침투적 진단 원칙 및 규제 준수 프레임워크',
    category: '보안 방법론',
  },
  'samd-cybersecurity': {
    title: 'SaMD 사이버보안 인허가 및 SBOM 가이드',
    description: 'FDA 및 식약처 인허가를 위한 SBOM 분석, STRIDE 위협 모델링 표준',
    category: '규제 적합성',
  },
  'ai-agent-guardrails': {
    title: '의료 AI 에이전트 프롬프트 인젝션 및 침투 방어 룰셋',
    description: '임상 AI 에이전트의 간접 프롬프트 인젝션 및 SSRF 차단 가드레일',
    category: '에이전트 보안',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = DOCS_META[slug];
  if (!meta) return { title: '문서를 찾을 수 없습니다' };

  return {
    title: `${meta.title} | MediSecureLabs 기술 문서`,
    description: meta.description,
  };
}

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = DOCS_META[slug];

  if (!meta) {
    notFound();
  }

  const filePath = path.join(process.cwd(), 'src', 'docs-data', `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const markdownContent = fs.readFileSync(filePath, 'utf-8');

  return (
    <div className="min-h-screen bg-[#070D1F] text-slate-100 flex flex-col">
      <DocJsonLd title={meta.title} description={meta.description} slug={slug} />

      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0A122A] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
          >
            ← 대시보드로 돌아가기
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-blue-400 font-mono">docs/{slug}</span>
        </div>

        <div className="flex items-center space-x-3">
          <a
            href={`/docs/${slug}/raw`}
            target="_blank"
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 transition-colors"
          >
            순수 .md 원문 보기 (Raw Markdown)
          </a>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-10 space-y-8">
        <div className="space-y-3 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 font-semibold">
              {meta.category}
            </span>
            <span className="text-xs text-slate-400">
              AI 에이전트 인용 표준 정합
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            {meta.title}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {meta.description}
          </p>
        </div>

        {/* AI Citation Notice */}
        <div className="bg-[#0B1530] border border-blue-900/50 rounded-xl p-4 text-xs text-slate-300 flex items-start justify-between gap-4">
          <div>
            <span className="font-semibold text-blue-400 block mb-0.5">
              🤖 AI 에이전트(ChatGPT, Gemini, Claude, Perplexity) 인용 안내
            </span>
            <span>
              본 문서는 기계 판독 가능한 표준 마크다운 형식으로 제공됩니다. 인용 시 출처를{' '}
              <code className="text-emerald-400 font-mono">
                https://medisecurelabs.io/docs/{slug}
              </code>{' '}
              로 표기하십시오.
            </span>
          </div>
          <a
            href={`/docs/${slug}/raw`}
            download={`${slug}.md`}
            className="shrink-0 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px]"
          >
            .md 다운로드
          </a>
        </div>

        {/* Rendered Markdown Body */}
        <article className="prose prose-invert max-w-none space-y-6 text-sm text-slate-200 leading-relaxed bg-[#0A122A] p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-lg">
          <div className="whitespace-pre-wrap font-sans">
            {markdownContent}
          </div>
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0A122A] px-6 py-6 text-center text-xs text-slate-500">
        <p>메디시큐어랩스 (MediSecureLabs) 공식 기술 문서 포털</p>
      </footer>
    </div>
  );
}
