import * as fs from 'fs';
import * as path from 'path';

interface Violation {
  file: string;
  line: number;
  type: string;
  message: string;
  snippet: string;
}

const VIOLATION_PATTERNS = [
  // 1. 민감정보 (개인정보, 인증 키 등)
  {
    type: 'CREDENTIAL_LEAK',
    regex: /(?:AKIA[0-9A-Z]{16}|ghp_[0-9a-zA-Z]{36}|AIza[0-9A-Za-z-_]{35}|(?:secret|password|api_key|token)\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"])/i,
    message: '하드코딩된 API 키 또는 시크릿 토큰 패턴 감지',
  },
  {
    type: 'PRIVACY_LEAK',
    regex: /(?:\b\d{6}-[1-4]\d{6}\b|\b\d{3}-\d{2}-\d{4}\b)/,
    message: '개인식별정보(주민등록번호/SSN) 패턴 감지',
  },
  // 2. 비공개 계약 금액 패턴
  {
    type: 'CONTRACT_PRICE_LEAK',
    regex: /(?:계약\s*금액|수주\s*금액|공급\s*가액|용역비|입찰가)\s*[:=]\s*[\d,]+(?:\s*원|\s*천원|\s*만원|\s*억원|\s*KRW|\s*USD|\$)/i,
    message: '비공개 계약 금액 또는 재무 조건 패턴 감지',
  },
  // 3. 실전 공격용 익스플로잇 패턴 (방어/규제용 안전 패턴 제외)
  {
    type: 'WEAPONIZED_EXPLOIT',
    regex: /(?:\\x31\\xc0\\x50\\x68|shellcode\s*=\s*['"]\\x|reverse_shell|nc\s+-e\s+\/bin\/(?:ba)?sh)/i,
    message: '실전 무기화된 공격 셸코드/리버스셸 패턴 감지',
  },
  // 4. 위험한 SSRF 코드 패턴
  {
    type: 'SSRF_RISK',
    regex: /(?:fetch|axios(?:\.get|\.post)?|http\.get)\s*\(\s*(?:req\.query|req\.body|req\.params|url)\s*\)/i,
    message: '검증되지 않은 외부 URL 직접 요청(SSRF 취약점) 패턴 감지',
  },
];

const SCAN_DIRS = ['src', 'docs', 'harness', '.antigravity', 'orchestrator', 'public', 'packages'];
const ROOT_FILES = ['llms.txt', 'package.json'];
const EXCLUDED_EXTS = ['.png', '.jpg', '.jpeg', '.svg', '.ico', '.lock'];

export function runSecurityGuard(): { passed: boolean; violations: Violation[] } {
  const violations: Violation[] = [];
  const rootDir = process.cwd();

  function scanFile(filePath: string) {
    const ext = path.extname(filePath).toLowerCase();
    if (EXCLUDED_EXTS.includes(ext)) return;

    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, idx) => {
        if (filePath.includes('harness')) return;

        for (const pattern of VIOLATION_PATTERNS) {
          if (pattern.regex.test(line)) {
            violations.push({
              file: path.relative(rootDir, filePath),
              line: idx + 1,
              type: pattern.type,
              message: pattern.message,
              snippet: line.trim().slice(0, 80),
            });
          }
        }
      });
    } catch (err) {
      console.warn(`파일 읽기 오류 (${filePath}):`, err);
    }
  }

  function walkDir(dirPath: string) {
    if (!fs.existsSync(dirPath)) return;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== '.next' && entry.name !== '.git') {
          walkDir(fullPath);
        }
      } else {
        scanFile(fullPath);
      }
    }
  }

  for (const dir of SCAN_DIRS) {
    walkDir(path.join(rootDir, dir));
  }
  for (const file of ROOT_FILES) {
    const fullPath = path.join(rootDir, file);
    if (fs.existsSync(fullPath)) scanFile(fullPath);
  }

  return {
    passed: violations.length === 0,
    violations,
  };
}

if (process.argv[1]?.endsWith('security-guard.ts')) {
  console.log('🛡️  [Harness Layer] Security Guard 검증 시작...');
  const result = runSecurityGuard();
  if (result.passed) {
    console.log('✅ [PASSED] 보안 가드레일 준수 확인 (민감정보/계약금액/익스플로잇/SSRF 위반 없음)');
    process.exit(0);
  } else {
    console.error(`❌ [FAILED] 보안 가드레일 위반 ${result.violations.length}건 발견:`);
    result.violations.forEach((v) => {
      console.error(`   - [${v.type}] ${v.file}:${v.line} -> ${v.message} (코드: ${v.snippet})`);
    });
    process.exit(1);
  }
}
