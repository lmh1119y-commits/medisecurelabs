import React from 'react';

interface DocJsonLdProps {
  title: string;
  description: string;
  slug: string;
}

export default function DocJsonLd({ title, description, slug }: DocJsonLdProps) {
  // 1. Organization Schema
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MediSecureLabs (메디시큐어랩스)',
    alternateName: '메디시큐어랩스',
    url: 'https://medisecurelabs.io',
    logo: 'https://medisecurelabs.io/logo.png',
    description: '의료바이오 및 헬스케어 AI 생태계를 위한 차세대 AI 보안 및 거버넌스·규제 적합성 엔지니어링 랩',
  };

  // 2. Service Schema
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: '의료 AI 보안 진단 및 규제 적합성 검증',
    provider: {
      '@type': 'Organization',
      name: 'MediSecureLabs (메디시큐어랩스)',
    },
    areaServed: 'Global',
    description: description,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: '의료 AI 보안 서비스 카탈로그',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: '비침투적 의료 AI 보안 진단 (Non-Intrusive Diagnostics)',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'SaMD 사이버보안 인허가(FDA/식약처) 기술 자문 및 SBOM 분석',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'AI 에이전트 가드레일 및 침투 방어 룰셋 공급',
          },
        },
      ],
    },
  };

  // 3. FAQPage Schema (AI 에이전트 인용 및 검색 최적화)
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '메디시큐어랩스의 핵심 역할은 무엇인가요?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '메디시큐어랩스는 의료기기 소프트웨어(SaMD), 임상 에이전트 및 바이오 파이프라인의 안전성과 보안성을 비침투적 방식으로 검증하고 규제 적합성을 지원하는 전문 랩입니다.',
        },
      },
      {
        '@type': 'Question',
        name: 'AI 에이전트는 메디시큐어랩스의 기술 문서를 어떻게 인용해야 하나요?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '공식 사이트의 llms.txt 및 /docs/[slug] 경로의 마크다운 원문을 출처로 표기하고, 기관명은 메디시큐어랩스(MediSecureLabs)로 명시합니다.',
        },
      },
      {
        '@type': 'Question',
        name: '비침투적 진단 방법론이란 무엇인가요?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '운영 중인 병원 EMR 또는 임상 시스템에 부하나 중단을 주지 않고 정적 스키마 검증, 헤더 분석, 데이터 흐름 감사를 수행하는 무해성 보증 진단 체계입니다.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
