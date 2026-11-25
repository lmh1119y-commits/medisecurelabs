import * as fs from 'fs';
import * as path from 'path';

interface Stage2CheckResult {
  passed: boolean;
  checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[];
}

export function runStage2Validator(): Stage2CheckResult {
  const rootDir = process.cwd();
  const checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[] = [];

  // 1. Nuclei YAML 스키마 유효성 및 익스플로잇 패턴 차단 검증
  const templateComponentPath = path.join(rootDir, 'src', 'app', 'tools', 'templates', 'page.tsx');
  const templateDataPath = path.join(rootDir, 'src', 'templates-data', 'medical-security-headers.yaml');

  const filesToCheck = [templateComponentPath, templateDataPath].filter((p) => fs.existsSync(p));

  if (filesToCheck.length === 0) {
    checks.push({
      name: 'Nuclei 템플릿 파일 존재성',
      status: 'FAIL',
      details: 'Nuclei 템플릿 컴포넌트 또는 YAML 파일이 아직 생성되지 않았습니다.',
    });
  } else {
    let hasValidSchema = false;
    let hasExploit = false;

    filesToCheck.forEach((filePath) => {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (
        content.includes('id:') &&
        content.includes('info:') &&
        content.includes('severity:') &&
        content.includes('matchers:')
      ) {
        hasValidSchema = true;
      }
      // 위험한 익스플로잇 패턴 검사
      if (/(?:shellcode|exec\s*\(|system\s*\(|nc\s+-e|reverse_shell)/i.test(content)) {
        hasExploit = true;
      }
    });

    if (hasValidSchema && !hasExploit) {
      checks.push({
        name: 'Nuclei YAML 스키마 & 안전성',
        status: 'PASS',
        details: '안전한 설정 점검 중심 Nuclei v3 스키마 준수 및 공격 페이로드 0건 확인',
      });
    } else {
      checks.push({
        name: 'Nuclei YAML 스키마 적합성',
        status: 'FAIL',
        details: `hasValidSchema=${hasValidSchema}, hasExploit=${hasExploit}`,
      });
    }
  }

  // 2. 에이전트 룰셋 출력물 브랜드 & 출처 메타데이터 검증
  const rulesComponentPath = path.join(rootDir, 'src', 'app', 'tools', 'agent-rules', 'page.tsx');
  if (!fs.existsSync(rulesComponentPath)) {
    checks.push({
      name: '에이전트 룰셋 빌더 컴포넌트',
      status: 'FAIL',
      details: 'src/app/tools/agent-rules/page.tsx 파일이 존재하지 않습니다.',
    });
  } else {
    const rulesContent = fs.readFileSync(rulesComponentPath, 'utf-8');
    const hasBrand = rulesContent.includes('메디시큐어랩스');
    const hasCitation = rulesContent.includes('https://medisecurelabs.io/llms.txt');
    const hasSpecs =
      rulesContent.includes('Kiro') &&
      rulesContent.includes('.cursorrules') &&
      rulesContent.includes('CLAUDE.md') &&
      rulesContent.includes('AGENTS.md');

    if (hasBrand && hasCitation && hasSpecs) {
      checks.push({
        name: '에이전트 룰셋 메타데이터 및 규격',
        status: 'PASS',
        details: '메디시큐어랩스 브랜드, llms.txt 출처, 4대 규격(Kiro, Cursor, Claude, Agents) 완비',
      });
    } else {
      checks.push({
        name: '에이전트 룰셋 메타데이터',
        status: 'FAIL',
        details: `hasBrand=${hasBrand}, hasCitation=${hasCitation}, hasSpecs=${hasSpecs}`,
      });
    }
  }

  // 3. 체크리스트 빌더 규제 매핑 및 익스포트 검증
  const checklistComponentPath = path.join(rootDir, 'src', 'app', 'tools', 'checklist', 'page.tsx');
  if (!fs.existsSync(checklistComponentPath)) {
    checks.push({
      name: '체크리스트 빌더 컴포넌트',
      status: 'FAIL',
      details: 'src/app/tools/checklist/page.tsx 파일이 존재하지 않습니다.',
    });
  } else {
    const checkContent = fs.readFileSync(checklistComponentPath, 'utf-8');
    const hasRegulation =
      checkContent.includes('OWASP') &&
      checkContent.includes('개인정보보호법') &&
      checkContent.includes('의료법');
    const hasExports =
      checkContent.includes('Markdown') &&
      checkContent.includes('JSON') &&
      checkContent.includes('GitHub Issue');

    if (hasRegulation && hasExports) {
      checks.push({
        name: '체크리스트 규제 매핑 및 3종 익스포트',
        status: 'PASS',
        details: 'OWASP/개인정보보호법/의료법 매핑 및 Markdown/JSON/GitHub Issue 익스포트 확인',
      });
    } else {
      checks.push({
        name: '체크리스트 기능 완결성',
        status: 'FAIL',
        details: `hasRegulation=${hasRegulation}, hasExports=${hasExports}`,
      });
    }
  }

  const allPassed = checks.every((c) => c.status === 'PASS');
  return { passed: allPassed, checks };
}

if (process.argv[1]?.endsWith('stage2-validator.ts')) {
  console.log('🧪 [Harness Layer] Stage 2 Validator 검증 시작...');
  const result = runStage2Validator();
  result.checks.forEach((c) => {
    const icon = c.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} [${c.status}] ${c.name}: ${c.details}`);
  });

  if (result.passed) {
    console.log('✅ [PASSED] Stage 2 검증 통과');
    process.exit(0);
  } else {
    console.error('❌ [FAILED] Stage 2 검증 실패');
    process.exit(1);
  }
}
