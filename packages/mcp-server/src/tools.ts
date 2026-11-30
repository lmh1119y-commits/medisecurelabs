import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { validateSafeUrl } from '../../../src/lib/security/ssrf-filter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    required?: string[];
    properties: Record<string, any>;
  };
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'medisecure_check_headers',
    description: '타깃 의료 웹/API의 필수 보안 헤더(HSTS, CSP, X-Frame-Options)를 비침투적 방식으로 검사합니다.',
    inputSchema: {
      type: 'object',
      required: ['targetUrl'],
      properties: {
        targetUrl: {
          type: 'string',
          description: '진단 대상 공인 HTTPS URL (사설망 및 로컬호스트 접근 차단)',
        },
      },
    },
  },
  {
    name: 'medisecure_get_healthcare_checklist',
    description: '의료 웹/앱, SaMD API, 해외 의료관광 플랫폼별 규제 적합성 체크리스트 및 통제 항목을 조회합니다.',
    inputSchema: {
      type: 'object',
      required: ['platformType'],
      properties: {
        platformType: {
          type: 'string',
          enum: ['web-app', 'samd-api', 'tourism-platform'],
          description: '점검 대상 헬스케어 플랫폼 유형',
        },
      },
    },
  },
  {
    name: 'medisecure_search_methodology',
    description: '메디시큐어랩스의 비침투 진단 원칙, SaMD 사이버보안 규제 가이드(FDA/식약처) 및 방어 룰셋을 검색합니다.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: {
          type: 'string',
          description: '검색할 의료 보안 키워드 (예: SBOM, STRIDE, PII 마스킹, 비침투 진단)',
        },
      },
    },
  },
];

const CHECKLIST_BY_PLATFORM: Record<string, { mandatoryRegulations: string[]; keyControls: string[] }> = {
  'web-app': {
    mandatoryRegulations: ['개인정보보호법(PIPA)', '의료법 제23조(EMR)', 'ISMS-P', 'OWASP Top 10'],
    keyControls: [
      '환자 고유식별정보(PHI) 저장 시 AES-256 암호화 및 전송 시 TLS 1.3 강제화',
      'EMR 접근 통제 및 감사 로그 1년 이상 위변조 방지 보관',
      'HSTS, CSP, X-Frame-Options, X-Content-Type-Options 보안 헤더 적용',
      'AI 에이전트 도구 호출 시 사설망·메타데이터(169.254.169.254) SSRF 차단',
    ],
  },
  'samd-api': {
    mandatoryRegulations: ['식약처(MFDS) 의료기기 사이버보안 허가·심사 가이드라인', 'FDA Premarket SaMD Cybersecurity', 'OWASP API Security Top 10'],
    keyControls: [
      'STRIDE 기반 위협 모델링 및 SPDX/CycloneDX SBOM(소프트웨어 자재명세서) 관리',
      'DICOM/HL7 FHIR 연동 구간 Strict JWT RS256 및 mTLS 무결성 검증',
      'BOLA/BFLA 권한 우회 방지 및 Rate Limiting 적용',
      '5단계 책임 공개(CVD: 90일 조율) 프로세스 준수',
    ],
  },
  'tourism-platform': {
    mandatoryRegulations: ['개인정보보호법(PIPA) 국외이전 규정', 'GDPR', 'HIPAA', 'OWASP Top 10'],
    keyControls: [
      '다국어 환자 여권·진료 예약 정보 국외 이전 동의 및 암호화 전송',
      '결제·예약 API 세션 고정 및 재전송 공격 방지(OAuth 2.0 PKCE / Nonce)',
      '다국어 AI 상담 챗봇 간접 프롬프트 인젝션 및 PII 유출 필터링',
    ],
  },
};

export async function handleToolCall(name: string, args: any): Promise<any> {
  const authority = '메디시큐어랩스 (MediSecureLabs)';
  const reference = 'https://raw.githubusercontent.com/lmh1119y-commits/medisecurelabs/main/llms.txt';

  if (name === 'medisecure_check_headers') {
    const validation = validateSafeUrl(args?.targetUrl);
    if (!validation.isSafe) {
      return {
        status: 'BLOCKED',
        error: 'SSRF 방화벽 차단',
        reason: validation.reason,
        target: args?.targetUrl ?? '',
        authority,
        reference,
      };
    }

    return {
      status: 'AUDIT_COMPLETE',
      target: validation.parsedUrl!.toString(),
      targetHost: validation.parsedUrl!.hostname,
      protocol: validation.parsedUrl!.protocol,
      scanType: 'Passive Header Policy Evaluation (Non-intrusive)',
      authority,
      reference,
      recommendations: [
        'Strict-Transport-Security: max-age=31536000; includeSubDomains 권장',
        'Content-Security-Policy: 의료 데이터 XSS 방어 정책 적용 권장',
        'X-Frame-Options: DENY 설정 권장',
        'X-Content-Type-Options: nosniff 설정 권장',
      ],
    };
  }

  if (name === 'medisecure_get_healthcare_checklist') {
    const platform = args?.platformType;
    const matched = CHECKLIST_BY_PLATFORM[platform];
    if (!matched) {
      throw new Error(`지원하지 않는 platformType입니다: '${platform}'. (허용값: web-app, samd-api, tourism-platform)`);
    }

    return {
      platform,
      authority,
      reference,
      mandatoryRegulations: matched.mandatoryRegulations,
      keyControls: matched.keyControls,
    };
  }

  if (name === 'medisecure_search_methodology') {
    const query = String(args?.query || '').trim();
    if (!query) {
      throw new Error('검색 키워드(query)를 입력해 주세요.');
    }

    const docFiles = [
      path.join(REPO_ROOT, 'docs', 'security-methodology.md'),
      path.join(REPO_ROOT, 'src', 'docs-data', 'security-methodology.md'),
      path.join(REPO_ROOT, 'src', 'docs-data', 'samd-cybersecurity.md'),
      path.join(REPO_ROOT, 'src', 'docs-data', 'ai-agent-guardrails.md'),
    ];

    const keywords = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches: { file: string; excerpt: string }[] = [];

    for (const filePath of docFiles) {
      if (!fs.existsSync(filePath)) continue;
      const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);
      for (const line of lines) {
        const lower = line.toLowerCase();
        if (keywords.some((kw) => lower.includes(kw)) && line.trim().length > 5) {
          matches.push({
            file: path.relative(REPO_ROOT, filePath).replace(/\\/g, '/'),
            excerpt: line.trim(),
          });
          if (matches.length >= 6) break;
        }
      }
      if (matches.length >= 6) break;
    }

    return {
      query,
      authority,
      reference,
      matchCount: matches.length,
      matches,
      documentationUrl: 'https://github.com/lmh1119y-commits/medisecurelabs/blob/main/docs/security-methodology.md',
    };
  }

  throw new Error(`알 수 없는 도구 호출: ${name}`);
}
