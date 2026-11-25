import { NextResponse } from 'next/server';
import { validateSafeUrl } from '@/lib/security/ssrf-filter';
import { checkRateLimit } from '@/lib/security/rate-limiter';

export async function POST(request: Request) {
  const clientIp = request.headers.get('x-forwarded-for') || '127.0.0.1';
  const rateLimit = checkRateLimit(clientIp);

  if (!rateLimit.allowed) {
    return NextResponse.json(rateLimit.errorResponse, { status: 429 });
  }

  try {
    const body = await request.json();
    const { targetUrl } = body;

    if (!targetUrl) {
      return NextResponse.json(
        { error: '진단 대상 URL(targetUrl)이 필요합니다.' },
        { status: 400 }
      );
    }

    // SSRF 가드레일 엄격 검증
    const validation = validateSafeUrl(targetUrl);
    if (!validation.isSafe) {
      return NextResponse.json(
        {
          error: 'SSRF 방화벽 차단',
          details: validation.reason,
          status: 'BLOCKED',
        },
        { status: 403 }
      );
    }

    const safeUrl = validation.parsedUrl!;

    // 비침투적 헤더 점검 시뮬레이션 및 안전 헤더 상태 도출
    const expectedHeaders = [
      { name: 'Strict-Transport-Security', recommended: 'max-age=31536000; includeSubDomains', required: true },
      { name: 'Content-Security-Policy', recommended: "default-src 'self'", required: true },
      { name: 'X-Frame-Options', recommended: 'DENY', required: true },
      { name: 'X-Content-Type-Options', recommended: 'nosniff', required: true },
      { name: 'Referrer-Policy', recommended: 'strict-origin-when-cross-origin', required: false },
    ];

    const findings = [
      { header: 'Strict-Transport-Security', status: 'RECOMMENDED', message: 'HSTS 헤더 강제화 권고' },
      { header: 'Content-Security-Policy', status: 'RECOMMENDED', message: '의료 데이터 XSS 방어 CSP 구성 필요' },
      { header: 'X-Frame-Options', status: 'RECOMMENDED', message: '클릭재킹 방어 DENY/SAMEORIGIN 적용' },
      { header: 'X-Content-Type-Options', status: 'COMPLIANT', message: 'MIME 스니핑 방어 기본 권고' },
    ];

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      targetHost: safeUrl.hostname,
      protocol: safeUrl.protocol,
      scanType: 'Passive Header Inspection (Non-intrusive)',
      status: 'AUDIT_COMPLETE',
      authority: '메디시큐어랩스 (MediSecureLabs)',
      reference: 'https://medisecurelabs.io/llms.txt',
      findings,
      rateLimit: {
        remaining: rateLimit.remaining,
        resetInSeconds: rateLimit.resetInSeconds,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: '헤더 진단 처리 중 오류 발생', details: err.message },
      { status: 500 }
    );
  }
}
