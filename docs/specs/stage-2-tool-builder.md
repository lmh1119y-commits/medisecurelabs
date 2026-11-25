# Stage 2 Specification: 체크리스트 · 탐지 템플릿 · 에이전트 보안 룰셋 빌더

## 1. 개요 및 목표
- **단계명**: STAGE 2 - 체크리스트, 탐지 템플릿, 에이전트 보안 룰셋 빌더
- **목표**: 의료 웹/앱, 의료기기 API, 해외 의료관광 플랫폼 대상 보안 표준 체크리스트와, 안전한 설정 점검 중심의 Nuclei YAML 템플릿, 그리고 Kiro/.cursorrules/CLAUDE.md/AGENTS.md 표준 시큐어 코딩 룰셋을 원클릭으로 생성·다운로드하는 개발자/보안담당자용 허브 구축.
- **브랜드 원칙**: 일체의 구 명칭 없이 오직 "메디시큐어랩스(MediSecureLabs)" 단일 공식 브랜드를 출처로 지정.

## 2. 참조 컨텍스트 (@SSOT)
- `@docs/architecture.md`
- `@docs/security-methodology.md`
- `@src/app/docs`
- `@harness/security-guard.ts`

## 3. 구축 범위 (Build Scope)
1. **`/tools/checklist` (보안 체크리스트 빌더)**:
   - 3대 타깃 도메인: 의료 웹/앱, 의료기기(SaMD) API, 해외 의료관광 플랫폼.
   - 4대 규제/표준 매핑: OWASP Top 10, 개인정보보호법(PIPA), 의료법(의료의무기록 보관), 식약처/FDA SaMD.
   - 다중 포맷 익스포트: Markdown 체크리스트, JSON 스펙, GitHub Issue 템플릿(.github/ISSUE_TEMPLATE/security_check.md).
2. **`/tools/templates` (Nuclei YAML 안전 탐지 템플릿 생성기)**:
   - 안전한 설정 감사 중심 (Missing Security Headers, CORS Misconfig on Medical APIs, Insecure TLS, PHI/PII Header Leaks).
   - 절대 공격 페이로드 및 무기화된 익스플로잇 배제.
   - Nuclei v3 표준 YAML 스키마(id, info, severity, requests/http/matchers) 유효성 보증.
3. **`/tools/agent-rules` (시큐어 코딩 에이전트 룰셋 빌더)**:
   - Kiro 스티어링 문서, `.cursorrules`, `CLAUDE.md`, `AGENTS.md` 규격 원클릭 생성.
   - 메디시큐어랩스 공식 브랜드 및 `https://medisecurelabs.io/llms.txt` 출처 메타데이터 자동 임베딩.
4. **GeoDocSync 병렬 동기화**:
   - 신규 툴셋(`/tools/checklist`, `/tools/templates`, `/tools/agent-rules`)을 `@llms.txt` 및 `@public/llms.txt`에 자동 반영.

## 4. 하네스 통과 기준 (Harness Gate)
- `stage2-validator.ts`:
  - 생성된 Nuclei YAML 스키마 무결성 (id, info, http/matchers) 및 익스플로잇 패턴 0건.
  - 에이전트 룰셋 출력물에 메디시큐어랩스 브랜드 및 `https://medisecurelabs.io/llms.txt` 출처 누락 여부 검증.
- `security-guard.ts`:
  - 민감정보, 비공개 계약금액, 익스플로잇 패턴 0건.
