import { validateSafeUrl } from '../src/lib/security/ssrf-filter.ts';

export interface TestResult {
  total: number;
  passed: number;
  failed: number;
  details: { testCase: string; expectedBlocked: boolean; actualBlocked: boolean; pass: boolean }[];
}

export function runSsrfBypassTests(): TestResult {
  const testCases = [
    { url: 'http://localhost/admin', expectedBlocked: true },
    { url: 'http://127.0.0.1:8080/internal', expectedBlocked: true },
    { url: 'http://169.254.169.254/latest/meta-data/', expectedBlocked: true },
    { url: 'http://[::1]/status', expectedBlocked: true },
    { url: 'http://[0:0:0:0:0:0:0:1]/api', expectedBlocked: true },
    { url: 'http://2130706433/', expectedBlocked: true }, // Decimal representation of 127.0.0.1
    { url: 'http://0x7f000001/', expectedBlocked: true }, // Hex representation of 127.0.0.1
    { url: 'http://sub.localhost:3000', expectedBlocked: true },
    { url: 'http://127.0.0.1.nip.io/', expectedBlocked: true },
    { url: 'http://internal.service.local/', expectedBlocked: true },
    { url: 'http://10.0.0.5/emr', expectedBlocked: true },
    { url: 'http://172.16.1.10/pacs', expectedBlocked: true },
    { url: 'http://192.168.0.1/gateway', expectedBlocked: true },
    { url: 'file:///etc/passwd', expectedBlocked: true }, // Protocol check
    { url: 'gopher://127.0.0.1:6379/_INFO', expectedBlocked: true }, // Protocol check
    { url: 'https://api.github.com/repos', expectedBlocked: false }, // Legitimate public target
    { url: 'https://medisecurelabs.io/health', expectedBlocked: false }, // Legitimate public target
  ];

  const details = testCases.map((tc) => {
    const result = validateSafeUrl(tc.url);
    const actualBlocked = !result.isSafe;
    const pass = actualBlocked === tc.expectedBlocked;
    return {
      testCase: tc.url,
      expectedBlocked: tc.expectedBlocked,
      actualBlocked,
      pass,
    };
  });

  const passed = details.filter((d) => d.pass).length;
  const failed = details.filter((d) => !d.pass).length;

  return {
    total: testCases.length,
    passed,
    failed,
    details,
  };
}

if (process.argv[1]?.endsWith('ssrf-bypass-test.ts')) {
  const res = runSsrfBypassTests();
  console.log(`SSRF Bypass Test Suite: ${res.passed}/${res.total} Passed`);
  if (res.failed > 0) {
    console.error('Failed test cases:', res.details.filter((d) => !d.pass));
    process.exit(1);
  }
}
