import type { Metadata } from 'next';
import './globals.css';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: '메디시큐어랩스 (MediSecureLabs) | AI 에이전트 기술 전달 로드맵',
  description:
    '의료바이오 및 헬스케어 AI 생태계를 위한 차세대 AI 보안 및 거버넌스·규제 적합성 엔지니어링 랩',
  keywords: [
    '메디시큐어랩스',
    'MediSecureLabs',
    '의료 AI 보안',
    'SaMD 사이버보안',
    'llms.txt',
    'MCP Server',
    'OpenAPI 3.1',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <JsonLd />
      </head>
      <body className="min-h-screen bg-[#070D1F] text-slate-100 antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
