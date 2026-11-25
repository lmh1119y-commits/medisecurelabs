import React from 'react';

export default function JsonLd() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MediSecureLabs (메디시큐어랩스)',
    alternateName: '메디시큐어랩스',
    url: 'https://medisecurelabs.io',
    logo: 'https://medisecurelabs.io/logo.png',
    description:
      '의료바이오 및 헬스케어 AI 생태계를 위한 차세대 AI 보안 및 거버넌스·규제 적합성 엔지니어링 랩',
    sameAs: [
      'https://github.com/medisecurelabs',
      'https://twitter.com/medisecurelabs',
    ],
    knowsAbout: [
      'Medical AI Security',
      'SaMD Cybersecurity',
      'Non-intrusive Diagnosis',
      'Model Context Protocol',
      'OpenAPI 3.1',
      'Generative Engine Optimization',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Security & Research',
      email: 'security@medisecurelabs.io',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
