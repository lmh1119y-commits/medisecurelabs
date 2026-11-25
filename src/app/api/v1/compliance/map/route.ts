import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/rate-limiter';

const COMPLIANCE_MAP: Record<string, any> = {
  SaMD: {
    category: '의료기기 소프트웨어 (SaMD)',
    regulations: [
      { code: 'FDA_CYBERSECURITY_2023', name: '미국 FDA SaMD 사이버보안 최종 가이드라인', priority: 'CRITICAL' },
      { code: 'MFDS_CYBERSECURITY_2024', name: '식약처 디지털치료기기·인공지능 의료기기 사이버보안 가이드', priority: 'CRITICAL' },
      { code: 'ISO_14971', name: '의료기기 위험관리 표준', priority: 'HIGH' },
      { code: 'IEC_62304', name: '의료기기 소프트웨어 수명주기 프로세스', priority: 'HIGH' },
    ],
    mandatoryControls: ['SBOM (SPDX/CycloneDX)', 'STRIDE 위협 모델링', '통신 구간 mTLS 1.3', '비침투 진단'],
  },
  MedicalWebApp: {
    category: '의료 웹/모바일 애플리케이션',
    regulations: [
      { code: 'PIPA_ARTICLE_29', name: '개인정보보호법 제29조 (안전조치의무)', priority: 'CRITICAL' },
      { code: 'MEDICAL_ACT_23', name: '의료법 제23조 (전자의무기록의 관리·보존)', priority: 'CRITICAL' },
      { code: 'HIPAA_SECURITY_RULE', name: '미국 HIPAA Security & Privacy Rule', priority: 'HIGH' },
      { code: 'OWASP_TOP_10', name: '웹 취약점 10대 표준 가이드', priority: 'HIGH' },
    ],
    mandatoryControls: ['의료진/환자 2단계 인증(MFA)', '접속 기록 5년 불가역 보관', 'PHI 암호화'],
  },
  TourismPlatform: {
    category: '해외 의료관광 플랫폼',
    regulations: [
      { code: 'GDPR_CHAPTER_5', name: 'EU 일반데이터보호규정 (국외 데이터 이전)', priority: 'CRITICAL' },
      { code: 'PCI_DSS_V4', name: '글로벌 지불카드 결제 보안 표준', priority: 'HIGH' },
      { code: 'PIPA_28_8', name: '개인정보 국외 이전 법정 동의 요건', priority: 'HIGH' },
    ],
    mandatoryControls: ['여권/비자 이미지 Pre-signed URL 접근 통제', '카드 결제 토큰화', '다국어 WAF'],
  },
};

export async function POST(request: Request) {
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return NextResponse.json(rateLimit.errorResponse, { status: 429 });
  }

  try {
    const body = await request.json();
    const { domainType } = body;

    const selectedType = domainType || 'SaMD';
    const mapping = COMPLIANCE_MAP[selectedType];

    if (!mapping) {
      return NextResponse.json(
        {
          error: '지원되지 않는 도메인 유형입니다.',
          supportedTypes: Object.keys(COMPLIANCE_MAP),
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      domainType: selectedType,
      authority: '메디시큐어랩스 (MediSecureLabs)',
      reference: 'https://medisecurelabs.io/llms.txt',
      ...mapping,
      rateLimit: {
        remaining: rateLimit.remaining,
        resetInSeconds: rateLimit.resetInSeconds,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: '규제 매핑 처리 중 오류 발생', details: err.message },
      { status: 500 }
    );
  }
}
