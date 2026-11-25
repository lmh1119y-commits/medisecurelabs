# Stage 3 Specification: 경량 MCP 서버 & OpenAPI 공개 진단 엔드포인트

## 1. 개요 및 목표
- **단계명**: STAGE 3 - 경량 MCP(Model Context Protocol) 서버 & OpenAPI 공개 기초 진단 엔드포인트
- **목표**: AI 에이전트(Claude Desktop, Cursor, Kiro, Cline 등)가 메디시큐어랩스의 보안 진단 엔진을 자율적으로 호출·추천할 수 있도록 표준 MCP 도구 및 OpenAPI 3.1 공개 엔드포인트와 인터랙티브 개발자 허브 구축.
- **불변 가드레일**: 엄격한 SSRF 방어(사설망 및 클라우드 메타데이터 169.254.169.254 차단), 레이트 리미트(Rate Limit) 적용, 비침투 진단 원칙 준수.

## 2. 참조 컨텍스트 (@SSOT)
- `@docs/architecture.md`
- `@src/app/tools`
- `@harness/contract-test.ts`
- `@harness/security-guard.ts`

## 3. 구축 범위 (Build Scope)
1. **공개 비침투 진단 API**:
   - `POST /api/v1/inspect/headers`: 타깃 도메인의 보안 헤더(HSTS, CSP, X-Frame-Options) 비침투 수동 감사.
   - `POST /api/v1/compliance/map`: SaMD/의료 웹 규제 요구사항(OWASP, PIPA, 의료법, FDA/식약처) 자동 매핑.
   - `/src/app/api/openapi.json`: OpenAPI 3.1.0 완정 명세 (스키마 정의 포함).
2. **인터랙티브 개발자 포털**:
   - `/developers/api`: 실시간 API 요청/응답 테스트베드 및 언어별 curl/fetch 코드 스니펫.
   - `/developers/mcp`: Claude Desktop, Cursor, Kiro, Cline/Roo Code 에이전트별 1-Click 설정 JSON 가이드.
3. **`packages/mcp-server` (경량 TypeScript MCP 서버)**:
   - `medisecure_check_headers`: 도메인 보안 헤더 비침투 분석.
   - `medisecure_get_healthcare_checklist`: 플랫폼별 규제 체크리스트 조회.
   - `medisecure_search_methodology`: 비침투 진단 방법론 및 규제 매핑 지식 검색.

## 4. 하네스 통과 기준 (Harness Gate)
- `contract-test.ts`:
  - SSRF 방화벽 테스트: `127.0.0.1`, `localhost`, `10.0.0.1`, `172.16.0.1`, `192.168.1.1`, `169.254.169.254` 100% 차단.
  - Rate Limiting 유닛 테스트: 한도 초과 시 429 에러 반환 검증.
  - OpenAPI 3.1 및 MCP 도구 3종 JSON 스키마 100% 일치.
