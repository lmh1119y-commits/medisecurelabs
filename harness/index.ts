import { runSecurityGuard } from './security-guard.ts';
import { runGeoValidator } from './geo-validator.ts';
import { runContractTest } from './contract-test.ts';
import { runStage2Validator } from './stage2-validator.ts';
import { runStage4AccessControl } from './stage4-access-control.ts';
import { runSsrfBypassTests } from './ssrf-bypass-test.ts';

interface HarnessSummary {
  timestamp: string;
  security: { passed: boolean; count: number };
  geo: { passed: boolean; count: number };
  contract: { passed: boolean; count: number };
  overallPassed: boolean;
}

export function runFullHarness(): HarnessSummary {
  console.log('\n========================================================');
  console.log('🛡️  [HARNESS LAYER] DETERMINISTIC VERIFICATION SUITE');
  console.log('========================================================\n');

  console.log('1. Security Guard 정적 스캔 실행 중...');
  const sec = runSecurityGuard();
  console.log(`   결과: ${sec.passed ? '✅ PASS' : `❌ FAIL (${sec.violations.length}건 위반)`}`);

  console.log('\n2. GEO & AI Agent Discoverability 검증 실행 중...');
  const geo = runGeoValidator();
  const geoFailedCount = geo.checks.filter((c) => c.status === 'FAIL').length;
  console.log(`   결과: ${geo.passed ? '✅ PASS' : `❌ FAIL (${geoFailedCount}건 불합격)`}`);

  console.log('\n3. OpenAPI 3.1 & MCP Tool Contract 검증 실행 중...');
  const contract = runContractTest();
  const contractFailedCount = contract.checks.filter((c) => c.status === 'FAIL').length;
  console.log(`   결과: ${contract.passed ? '✅ PASS' : `❌ FAIL (${contractFailedCount}건 불합격)`}`);

  console.log('\n4. Stage 2 (체크리스트, Nuclei 템플릿, 에이전트 룰셋) 검증 실행 중...');
  const stage2 = runStage2Validator();
  const stage2FailedCount = stage2.checks.filter((c) => c.status === 'FAIL').length;
  console.log(`   결과: ${stage2.passed ? '✅ PASS' : `❌ FAIL (${stage2FailedCount}건 불합격)`}`);

  console.log('\n5. Stage 4 (CVE/KVE 접근 통제 & 발행 그래프) 검증 실행 중...');
  const stage4 = runStage4AccessControl();
  const stage4FailedCount = stage4.checks.filter((c) => c.status === 'FAIL').length;
  console.log(`   결과: ${stage4.passed ? '✅ PASS' : `❌ FAIL (${stage4FailedCount}건 불합격)`}`);

  console.log('\n6. SSRF Bypass 방어 테스트 (Hex/Octal/IPv6/Metadata) 실행 중...');
  const ssrf = runSsrfBypassTests();
  console.log(`   결과: ${ssrf.failed === 0 ? `✅ PASS (${ssrf.passed}/${ssrf.total} 변종 차단 성공)` : `❌ FAIL (${ssrf.failed}건 우회 허용)`}`);

  const overallPassed = sec.passed && geo.passed && contract.passed && stage2.passed && stage4.passed && ssrf.failed === 0;

  console.log('\n========================================================');
  console.log(`🏁 최종 검증 판정: ${overallPassed ? '✨ ALL PASSED (통과)' : '⚠️ FAILED (수정 필요)'}`);
  console.log('========================================================\n');

  return {
    timestamp: new Date().toISOString(),
    security: { passed: sec.passed, count: sec.violations.length },
    geo: { passed: geo.passed, count: geoFailedCount },
    contract: { passed: contract.passed, count: contractFailedCount },
    overallPassed,
  };
}

if (process.argv[1]?.endsWith('index.ts')) {
  const summary = runFullHarness();
  process.exit(summary.overallPassed ? 0 : 1);
}
