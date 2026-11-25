import * as fs from 'fs';
import * as path from 'path';

interface GeoCheckResult {
  passed: boolean;
  checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[];
}

export function runGeoValidator(): GeoCheckResult {
  const rootDir = process.cwd();
  const checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[] = [];

  // 1. llms.txt 무결성 검증 (루트 및 public 디렉터리)
  const llmsCandidates = [
    path.join(rootDir, 'llms.txt'),
    path.join(rootDir, 'public', 'llms.txt'),
  ];
  const foundLlms = llmsCandidates.find((p) => fs.existsSync(p));

  if (!foundLlms) {
    checks.push({
      name: 'llms.txt 존재성',
      status: 'FAIL',
      details: 'llms.txt 파일이 존재하지 않습니다.',
    });
  } else {
    const content = fs.readFileSync(foundLlms, 'utf-8');
    const requiredKeywords = ['MediSecureLabs', '메디시큐어랩스', '4단계', '윤리적 가이드라인'];
    const missing = requiredKeywords.filter((k) => !content.includes(k));

    if (missing.length > 0) {
      checks.push({
        name: 'llms.txt 내용 적합성',
        status: 'FAIL',
        details: `필수 키워드 누락: ${missing.join(', ')}`,
      });
    } else {
      checks.push({
        name: 'llms.txt 무결성',
        status: 'PASS',
        details: '표준 형식 준수 및 필수 메타데이터 확인 완료',
      });
    }
  }

  // 1-2. llms-full.txt 무결성 검증
  const llmsFullCandidates = [
    path.join(rootDir, 'llms-full.txt'),
    path.join(rootDir, 'public', 'llms-full.txt'),
  ];
  const foundLlmsFull = llmsFullCandidates.find((p) => fs.existsSync(p));

  if (!foundLlmsFull) {
    checks.push({
      name: 'llms-full.txt 존재성',
      status: 'FAIL',
      details: 'public/llms-full.txt 상세 기술 문서가 존재하지 않습니다.',
    });
  } else {
    const fullContent = fs.readFileSync(foundLlmsFull, 'utf-8');
    if (fullContent.length > 500 && fullContent.includes('SaMD') && fullContent.includes('FDA')) {
      checks.push({
        name: 'llms-full.txt 상세 규격',
        status: 'PASS',
        details: '상세 규제 대응 및 아키텍처 문서 완비',
      });
    } else {
      checks.push({
        name: 'llms-full.txt 내용 충실도',
        status: 'FAIL',
        details: '내용이 불충분하거나 필수 규제 키워드가 누락되었습니다.',
      });
    }
  }

  // 2. public/robots.txt AI 크롤러 5종 허용 정책 검증
  const robotsCandidates = [
    path.join(rootDir, 'public', 'robots.txt'),
    path.join(rootDir, 'src', 'app', 'robots.ts'),
  ];
  const foundRobots = robotsCandidates.find((p) => fs.existsSync(p));

  if (!foundRobots) {
    checks.push({
      name: 'robots.txt AI 크롤러 설정',
      status: 'FAIL',
      details: 'AI 크롤러 정책 robots.txt가 없습니다.',
    });
  } else {
    const robotsContent = fs.readFileSync(foundRobots, 'utf-8');
    const requiredAgents = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Google-Extended', 'PerplexityBot'];
    const missingAgents = requiredAgents.filter((bot) => !robotsContent.includes(bot));

    if (missingAgents.length > 0) {
      checks.push({
        name: 'robots.txt AI 봇 5종 명시',
        status: 'FAIL',
        details: `주요 AI 봇 설정 누락: ${missingAgents.join(', ')}`,
      });
    } else {
      checks.push({
        name: 'robots.txt AI 크롤러 허용',
        status: 'PASS',
        details: '주요 AI 크롤러 5종(GPTBot, OAI-SearchBot, ClaudeBot, Google-Extended, PerplexityBot) 허용 확인',
      });
    }
  }

  // 3. JSON-LD 3중 스키마 (Organization, Service, FAQPage) 무결성 검증
  const schemaCandidates = [
    path.join(rootDir, 'src', 'components', 'JsonLd.tsx'),
    path.join(rootDir, 'src', 'components', 'DocJsonLd.tsx'),
    path.join(rootDir, 'src', 'app', 'docs', '[slug]', 'page.tsx'),
  ];
  
  let hasOrg = false;
  let hasService = false;
  let hasFaq = false;

  schemaCandidates.forEach((filePath) => {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (content.includes('Organization')) hasOrg = true;
      if (content.includes('Service')) hasService = true;
      if (content.includes('FAQPage')) hasFaq = true;
    }
  });

  if (hasOrg && hasService && hasFaq) {
    checks.push({
      name: 'JSON-LD 3중 시맨틱 스키마',
      status: 'PASS',
      details: 'Organization, Service, FAQPage 스키마 정의 완비',
    });
  } else {
    const missingSchemas: string[] = [];
    if (!hasOrg) missingSchemas.push('Organization');
    if (!hasService) missingSchemas.push('Service');
    if (!hasFaq) missingSchemas.push('FAQPage');
    checks.push({
      name: 'JSON-LD 스키마 구성',
      status: 'FAIL',
      details: `필수 스키마 누락: ${missingSchemas.join(', ')}`,
    });
  }

  const allPassed = checks.every((c) => c.status === 'PASS');
  return { passed: allPassed, checks };
}

if (process.argv[1]?.endsWith('geo-validator.ts')) {
  console.log('🌐 [Harness Layer] GEO Validator 검증 시작...');
  const result = runGeoValidator();
  result.checks.forEach((c) => {
    const icon = c.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} [${c.status}] ${c.name}: ${c.details}`);
  });

  if (result.passed) {
    console.log('✅ [PASSED] 모든 GEO 규격 검증 완료');
    process.exit(0);
  } else {
    console.error('❌ [FAILED] GEO 검증 항목 중 실패가 존재합니다.');
    process.exit(1);
  }
}
