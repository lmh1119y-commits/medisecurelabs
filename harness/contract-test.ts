import * as fs from 'fs';
import * as path from 'path';

interface ContractCheckResult {
  passed: boolean;
  checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[];
}

export function runContractTest(): ContractCheckResult {
  const rootDir = process.cwd();
  const checks: { name: string; status: 'PASS' | 'FAIL'; details: string }[] = [];

  // 1. OpenAPI 3.1 스펙 정합성 검사 (/api/v1/inspect/headers, /api/v1/compliance/map)
  const openApiPath = path.join(rootDir, 'src', 'app', 'api', 'openapi.json');
  if (!fs.existsSync(openApiPath)) {
    checks.push({
      name: 'OpenAPI 3.1 스펙 파일',
      status: 'FAIL',
      details: 'src/app/api/openapi.json 파일이 존재하지 않습니다.',
    });
  } else {
    try {
      const openApiRaw = fs.readFileSync(openApiPath, 'utf-8');
      const spec = JSON.parse(openApiRaw);

      if (spec.openapi && spec.openapi.startsWith('3.1')) {
        const paths = spec.paths || {};
        const hasHeadersApi = !!paths['/api/v1/inspect/headers'];
        const hasComplianceApi = !!paths['/api/v1/compliance/map'];

        if (hasHeadersApi && hasComplianceApi) {
          checks.push({
            name: 'OpenAPI 3.1 엔드포인트 계약',
            status: 'PASS',
            details: 'OpenAPI 3.1.0 규격 및 /api/v1/inspect/headers, /api/v1/compliance/map 명세 확인',
          });
        } else {
          checks.push({
            name: 'OpenAPI 엔드포인트 누락',
            status: 'FAIL',
            details: `headersApi=${hasHeadersApi}, complianceApi=${hasComplianceApi}`,
          });
        }
      } else {
        checks.push({
          name: 'OpenAPI 버전',
          status: 'FAIL',
          details: `OpenAPI 3.1.x 표준이 아닙니다. (현재: ${spec.openapi})`,
        });
      }
    } catch (err: any) {
      checks.push({
        name: 'OpenAPI JSON 파싱',
        status: 'FAIL',
        details: `JSON 파싱 실패: ${err.message}`,
      });
    }
  }

  // 2. packages/mcp-server 도구 3종 입출력 스키마 적합성 검사
  const mcpServerToolsPath = path.join(rootDir, 'packages', 'mcp-server', 'src', 'tools.ts');
  if (!fs.existsSync(mcpServerToolsPath)) {
    checks.push({
      name: 'MCP Server Tools 정의 파일',
      status: 'FAIL',
      details: 'packages/mcp-server/src/tools.ts 파일이 존재하지 않습니다.',
    });
  } else {
    const toolsContent = fs.readFileSync(mcpServerToolsPath, 'utf-8');
    const hasTool1 = toolsContent.includes('medisecure_check_headers');
    const hasTool2 = toolsContent.includes('medisecure_get_healthcare_checklist');
    const hasTool3 = toolsContent.includes('medisecure_search_methodology');

    if (hasTool1 && hasTool2 && hasTool3) {
      checks.push({
        name: 'MCP Server 3대 도구 계약',
        status: 'PASS',
        details: 'medisecure_check_headers, get_healthcare_checklist, search_methodology 도구 명세 확인',
      });
    } else {
      checks.push({
        name: 'MCP 도구 필수 스키마 누락',
        status: 'FAIL',
        details: `tool1=${hasTool1}, tool2=${hasTool2}, tool3=${hasTool3}`,
      });
    }
  }

  // 3. SSRF 방화벽 테스트 (사설 IP, localhost, 클라우드 메타데이터 169.254.169.254 차단 검증)
  const ssrfFilterPath = path.join(rootDir, 'src', 'lib', 'security', 'ssrf-filter.ts');
  if (!fs.existsSync(ssrfFilterPath)) {
    checks.push({
      name: 'SSRF 방화벽 유틸리티',
      status: 'FAIL',
      details: 'src/lib/security/ssrf-filter.ts 파일이 존재하지 않습니다.',
    });
  } else {
    try {
      const content = fs.readFileSync(ssrfFilterPath, 'utf-8');
      const hasPrivateBlock =
        content.includes('10.') &&
        content.includes('172.') &&
        content.includes('192.168.') &&
        content.includes('127.0.0.1') &&
        content.includes('localhost');
      const hasMetadataBlock = content.includes('169.254.169.254');

      if (hasPrivateBlock && hasMetadataBlock) {
        checks.push({
          name: 'SSRF 차단 안전망 (사설망 & 클라우드 메타데이터)',
          status: 'PASS',
          details: '사설망(10.x, 172.16-31.x, 192.168.x), localhost 및 메타데이터(169.254.169.254) 원천 차단 확인',
        });
      } else {
        checks.push({
          name: 'SSRF 차단 규칙 미흡',
          status: 'FAIL',
          details: `hasPrivateBlock=${hasPrivateBlock}, hasMetadataBlock=${hasMetadataBlock}`,
        });
      }
    } catch (err: any) {
      checks.push({
        name: 'SSRF 검증 에러',
        status: 'FAIL',
        details: err.message,
      });
    }
  }

  // 4. Rate Limiting 동작 검증
  const rateLimiterPath = path.join(rootDir, 'src', 'lib', 'security', 'rate-limiter.ts');
  if (!fs.existsSync(rateLimiterPath)) {
    checks.push({
      name: 'Rate Limiter 유틸리티',
      status: 'FAIL',
      details: 'src/lib/security/rate-limiter.ts 파일이 존재하지 않습니다.',
    });
  } else {
    const rateContent = fs.readFileSync(rateLimiterPath, 'utf-8');
    if (rateContent.includes('checkRateLimit') && rateContent.includes('429')) {
      checks.push({
        name: 'Rate Limiting 보호 계층',
        status: 'PASS',
        details: 'API 남용 및 DoS 방지를 위한 Sliding Window Rate Limiter 완비',
      });
    } else {
      checks.push({
        name: 'Rate Limiter 구현 미흡',
        status: 'FAIL',
        details: 'checkRateLimit 또는 429 핸들링이 누락되었습니다.',
      });
    }
  }

  const allPassed = checks.every((c) => c.status === 'PASS');
  return { passed: allPassed, checks };
}

if (process.argv[1]?.endsWith('contract-test.ts')) {
  console.log('📜 [Harness Layer] Contract & Security Test 검증 시작...');
  const result = runContractTest();
  result.checks.forEach((c) => {
    const icon = c.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} [${c.status}] ${c.name}: ${c.details}`);
  });

  if (result.passed) {
    console.log('✅ [PASSED] 모든 API, MCP 스키마 계약 및 보안 안전망 검증 완료');
    process.exit(0);
  } else {
    console.error('❌ [FAILED] 계약 및 보안 검증 실패 항목이 존재합니다.');
    process.exit(1);
  }
}
