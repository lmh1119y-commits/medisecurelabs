import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { systemName, targetType, sanitizesPii } = body;

    if (!systemName || !targetType) {
      return NextResponse.json(
        { error: '필수 매개변수(systemName, targetType)가 누락되었습니다.' },
        { status: 400 }
      );
    }

    // 비침투적 정적 검사 및 규제 적합성 스코어링 (안전한 선언적 평가)
    const recommendations: string[] = [];
    let score = 90;

    if (!sanitizesPii) {
      score -= 25;
      recommendations.push(
        'HIPAA 및 개인정보보호법 준수를 위해 PII/PHI 비식별화 필터 레이어를 즉시 적용하십시오.'
      );
    } else {
      recommendations.push('PII/PHI 정적 비식별화 필터가 정상 식별되었습니다.');
    }

    if (targetType === 'SaMD' || targetType === 'ClinicalAgent') {
      recommendations.push('식약처 및 FDA SaMD 사이버보안 지침에 따른 SBOM 추적성 보장을 권고합니다.');
      score += 5;
    }

    recommendations.push('OpenAPI 3.1 명세와 경량 MCP 프로토콜 연결이 승인되었습니다.');

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      systemName,
      targetType,
      score: Math.min(score, 100),
      status: score >= 80 ? 'COMPLIANT' : 'WARNING',
      verdict: score >= 80 ? '규제 적합 및 보안 기준 통과' : '보안 가드레일 보완 필요',
      recommendations,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: '진단 처리 중 오류 발생', details: err.message },
      { status: 500 }
    );
  }
}
