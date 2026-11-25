# Stage 1 Specification: GEO 허브 구축

## 1. 개요 및 목표
- **단계명**: STAGE 1 - GEO(Generative Engine Optimization) 허브 구축
- **목표**: ChatGPT, OAI-SearchBot, Claude, Gemini, Perplexity 및 AI 에이전트가 메디시큐어랩스의 기술, 서비스, 규제 대응 가이드라인을 오류 없이 인용할 수 있도록 기계 판독 가능한 표준 엔드포인트와 관리 도구 구축.

## 2. 참조 컨텍스트 (@SSOT)
- `@docs/architecture.md`
- `@llms.txt`
- `@docs/security-methodology.md`
- `@harness/geo-validator.ts`

## 3. 구축 범위 (Build Scope)
1. **표준 파일 서빙 및 관리자 실시간 편집·미리보기 UI**:
   - `/llms.txt`: RFC Draft 표준 요약 메타데이터.
   - `/llms-full.txt`: 의료 AI 보안, SaMD 사이버보안 가이드라인 전문 수록.
   - `/robots.txt`: GPTBot, OAI-SearchBot, ClaudeBot, Google-Extended, PerplexityBot 명시적 허용.
   - 실시간 파일 편집기 및 마크다운 렌더링 미리보기 컴포넌트.
2. **`/docs/[slug]` 마크다운 기술 문서 포털**:
   - AI 에이전트 파싱을 위한 순수 `.md` 원문 토글 및 `/docs/[slug]/raw` 엔드포인트.
   - `Organization`, `Service`, `FAQPage` 3중 시맨틱 JSON-LD 자동 생성 및 삽입.
   - 기본 문서 3종 (`security-methodology`, `samd-cybersecurity`, `ai-agent-guardrails`).
3. **브랜드 개체 일관성 체크 패널**:
   - "구 의료바이오 미래전략연구소 → 메디시큐어랩스" 명칭 전환에 따른 혼선 방지.
   - AI 검색 모델의 엔티티 디스앰비규에이션(Entity Disambiguation) 정합도 진단 및 일괄 변환기.

## 4. 하네스 통과 기준 (Harness Gate)
- `geo-validator.ts`:
  - 크롤러 5종(GPTBot, OAI-SearchBot, ClaudeBot, Google-Extended, PerplexityBot) 허용 룰 100% 검증.
  - `/llms.txt` 및 `/llms-full.txt` 존재 및 필수 키워드 검증.
  - `Organization`, `Service`, `FAQPage` JSON-LD 구조화 데이터 무결성 검증.
- `security-guard.ts`:
  - 민감정보, 비공개 계약금액, 익스플로잇 코드, SSRF 패턴 0건.
- `contract-test.ts`:
  - OpenAPI 3.1 및 MCP 도구 스펙 유지.
