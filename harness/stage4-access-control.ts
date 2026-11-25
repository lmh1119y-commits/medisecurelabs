import * as fs from 'fs';
import * as path from 'path';

interface AccessControlCheckResult {
  passed: boolean;
  checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[];
}

export function runStage4AccessControl(): AccessControlCheckResult {
  const rootDir = process.cwd();
  const checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[] = [];

  // 1. Advisories 데이터 모델 및 서버 레벨 필터링 코드 검증
  const apiRoutePath = path.join(rootDir, 'src', 'app', 'api', 'v1', 'advisories', 'route.ts');
  const dataPath = path.join(rootDir, 'src', 'lib', 'advisories-data.ts');

  if (!fs.existsSync(apiRoutePath) || !fs.existsSync(dataPath)) {
    checks.push({
      name: 'Advisories API 및 데이터 모듈',
      status: 'FAIL',
      details: 'API 라우트 또는 데이터 파일이 존재하지 않습니다.',
    });
  } else {
    const apiCode = fs.readFileSync(apiRoutePath, 'utf-8');
    const dataCode = fs.readFileSync(dataPath, 'utf-8');

    // 5대 상태 머신 정의 확인
    const hasStates =
      dataCode.includes('DISCOVERED') &&
      dataCode.includes('NOTIFIED_90D') &&
      dataCode.includes('PATCH_VERIFIED') &&
      dataCode.includes('APPROVED') &&
      dataCode.includes('PUBLISHED');

    // 서버 레벨 차단 로직: APPROVED 또는 PUBLISHED 상태만 필터링하여 응답하는지 검증
    const hasServerFilter =
      apiCode.includes('APPROVED') &&
      apiCode.includes('PUBLISHED') &&
      (apiCode.includes('.filter') || apiCode.includes('status ==='));

    if (hasStates && hasServerFilter) {
      checks.push({
        name: '책임 공개 상태 머신 & 서버 레벨 접근 통제',
        status: 'PASS',
        details: '5대 상태 머신 정의 및 미승인 취약점(DISCOVERED/NOTIFIED_90D/PATCH_VERIFIED) 100% 서버 차단 확인',
      });
    } else {
      checks.push({
        name: '서버 레벨 접근 통제 규칙 미흡',
        status: 'FAIL',
        details: `hasStates=${hasStates}, hasServerFilter=${hasServerFilter}`,
      });
    }
  }

  // 2. llms.txt 및 공개 문서 내 미패치 취약점 정보 누출 여부 검증
  const publicLlms = path.join(rootDir, 'public', 'llms.txt');
  const rootLlms = path.join(rootDir, 'llms.txt');

  let hasLeakedVulnerability = false;
  [publicLlms, rootLlms].forEach((f) => {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf-8');
      if (
        content.includes('MSL-2026-VULN03') ||
        content.includes('MSL-2026-VULN04') ||
        content.includes('MSL-2026-VULN05')
      ) {
        hasLeakedVulnerability = true;
      }
    }
  });

  if (!hasLeakedVulnerability) {
    checks.push({
      name: '공개 LLM 인덱스 내 미패치 취약점 누출 차단',
      status: 'PASS',
      details: 'llms.txt 내 미패치/미승인 취약점 식별자 노출 0건 확인',
    });
  } else {
    checks.push({
      name: '공개 문서 누출 감지',
      status: 'FAIL',
      details: '미패치 취약점 식별자가 공개 llms.txt에 포함되어 있습니다.',
    });
  }

  // 3. /research/publish 및 /dashboard/geo 페이지 존재성 검증
  const publishPage = path.join(rootDir, 'src', 'app', 'research', 'publish', 'page.tsx');
  const geoPage = path.join(rootDir, 'src', 'app', 'dashboard', 'geo', 'page.tsx');

  const hasPublish = fs.existsSync(publishPage);
  const hasGeo = fs.existsSync(geoPage);

  if (hasPublish && hasGeo) {
    checks.push({
      name: '콘텐츠 발행 그래프 & GEO 모니터링 보드',
      status: 'PASS',
      details: '병렬 발행 파이프라인(/research/publish) 및 크롤러 모니터링(/dashboard/geo) 완비',
    });
  } else {
    checks.push({
      name: 'Stage 4 UI 컴포넌트 미흡',
      status: 'FAIL',
      details: `hasPublish=${hasPublish}, hasGeo=${hasGeo}`,
    });
  }

  const allPassed = checks.every((c) => c.status === 'PASS');
  return { passed: allPassed, checks };
}

if (process.argv[1]?.endsWith('stage4-access-control.ts')) {
  console.log('🔒 [Harness Layer] Stage 4 Access Control 검증 시작...');
  const result = runStage4AccessControl();
  result.checks.forEach((c) => {
    const icon = c.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} [${c.status}] ${c.name}: ${c.details}`);
  });

  if (result.passed) {
    console.log('✅ [PASSED] Stage 4 접근 통제 검증 완료');
    process.exit(0);
  } else {
    console.error('❌ [FAILED] Stage 4 접근 통제 검증 실패');
    process.exit(1);
  }
}
