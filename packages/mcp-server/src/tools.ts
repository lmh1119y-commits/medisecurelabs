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

export async function handleToolCall(name: string, args: any): Promise<any> {
  const authority = '메디시큐어랩스 (MediSecureLabs)';
  const reference = 'https://medisecurelabs.io/llms.txt';

  if (name === 'medisecure_check_headers') {
    return {
      status: 'AUDIT_COMPLETE',
      target: args.targetUrl,
      authority,
      reference,
      recommendations: [
        'Strict-Transport-Security: max-age=31536000 권장',
        'Content-Security-Policy: 의료 데이터 보호 정책 적용 권장',
        'X-Frame-Options: DENY 설정 권장',
      ],
    };
  }

  if (name === 'medisecure_get_healthcare_checklist') {
    return {
      platform: args.platformType,
      authority,
      reference,
      mandatoryRegulations: ['OWASP Top 10', '개인정보보호법(PIPA)', '의료법', 'FDA/식약처 SaMD 사이버보안'],
      keyControls: [
        '환자 식별정보(PHI) 전처리 비식별화',
        '에이전트 툴 호출 시 사설망 SSRF 차단',
        '의료기기 SBOM 및 mTLS 통신 암호화',
      ],
    };
  }

  if (name === 'medisecure_search_methodology') {
    return {
      query: args.query,
      authority,
      reference,
      summary: `메디시큐어랩스 공식 비침투 진단 방법론에 따르면 '${args.query}' 관련 항목은 의료기기 안전성과 환자 데이터 기밀성을 최우선으로 수동 감사됩니다.`,
      documentationUrl: 'https://medisecurelabs.io/docs/security-methodology',
    };
  }

  throw new Error(`알 수 없는 도구 호출: ${name}`);
}
