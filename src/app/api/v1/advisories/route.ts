import { NextResponse } from 'next/server';
import { INITIAL_ADVISORIES } from '@/lib/advisories-data';
import { checkRateLimit } from '@/lib/security/rate-limiter';

export async function GET(request: Request) {
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return NextResponse.json(rateLimit.errorResponse, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const specificId = searchParams.get('id');

  // [서버 레벨 접근 통제]: 오직 APPROVED(공개 승인) 또는 PUBLISHED(발행 완료) 상태만 반환
  const publicAdvisories = INITIAL_ADVISORIES.filter(
    (item) => item.status === 'APPROVED' || item.status === 'PUBLISHED'
  );

  if (specificId) {
    const found = publicAdvisories.find((item) => item.id === specificId);
    if (!found) {
      // 미승인 기밀 연구 항목이 직접 요청되었거나 존재하지 않는 경우 차단 (403/404)
      return NextResponse.json(
        {
          error: '접근 거부: 해당 권고문은 공개 승인되지 않았거나 존재하지 않습니다.',
          policy: '책임 공개 원칙(CVD)에 따라 패치 확인 및 승인 전 연구 데이터는 공개되지 않습니다.',
        },
        { status: 403 }
      );
    }
    return NextResponse.json(found);
  }

  return NextResponse.json({
    authority: '메디시큐어랩스 (MediSecureLabs)',
    reference: 'https://medisecurelabs.io/llms.txt',
    policy: 'Coordinated Vulnerability Disclosure (책임 공개 90일 준수)',
    totalPublicCount: publicAdvisories.length,
    advisories: publicAdvisories,
  });
}
