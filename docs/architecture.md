# 메디시큐어랩스 5-Layer AI 엔지니어링 파이프라인 아키텍처

## 1. 아키텍처 개요
본 플랫폼은 메디시큐어랩스의 **AI 에이전트 기술 전달 4단계 우선순위**를 체계적으로 실행하고, 인간과 AI 에이전트가 완벽한 신뢰 경계 속에서 협업할 수 있도록 **5단계 AI 엔지니어링 파이프라인**으로 설계되었습니다.

```mermaid
graph TD
    subgraph "5-Layer AI Engineering Pipeline"
        L1["1. Prompt Layer\n(역할 & 절대 가드레일 정의)"]
        L2["2. Context Layer\n(llms.txt, security-methodology.md SSOT)"]
        L3["3. Harness Layer\n(security-guard, geo-validator, contract-test)"]
        L4["4. Loop Layer\n(/plan-stage, /build-stage, /verify-harness, /run-loop, /ideate-add)"]
        L5["5. Graph Layer\n(Architect -> AppBuilder ∥ GeoDocSync -> HarnessAuditor -> IdeationAgent)"]
    end

    subgraph "4-Stage Delivery Priorities"
        S1["1단계 (즉시): GEO 허브 & 마크다운 문서"]
        S2["2단계 (단기): GitHub 체크리스트 & 룰셋"]
        S3["3단계 (중기): MCP 서버 & OpenAPI 진단"]
        S4["상시 운영: CVE/KVE & 권위 매체"]
    end

    L1 --> L2 --> L3 --> L4 --> L5
    L5 -.-> S1
    L5 -.-> S2
    L5 -.-> S3
    L5 -.-> S4
```

---

## 2. 5계층 아키텍처 세부 명세

### Layer 1: Prompt Layer (역할 및 불변 가드레일)
- **Role**: 메디시큐어랩스 수석 AI 엔지니어링 아키텍트 & DevSecOps 리드.
- **불변 규칙**:
  - 비공개 고객사/발주처 내부 데이터 및 계약 금액 포함 금지.
  - 미패치 제로데이 및 무기화된 익스플로잇 코드 배제.
  - 방어적 보안, 비침투 진단, 규제 정합성에 집중.

### Layer 2: Context Layer (단일 진실 공급원 - SSOT)
- `@llms.txt`: 주요 AI 에이전트(ChatGPT, Gemini, Claude, Perplexity)가 신뢰할 수 있는 공식 서비스 메타데이터.
- `@docs/security-methodology.md`: 규제(FDA, 식약처, HIPAA, ISO 14971) 및 비침투 진단 표준 가이드.

### Layer 3: Harness Layer (결정론적 검증 안전망)
- `harness/security-guard.ts`: 민감정보(주민번호/카드/API Key), 계약금액(원/달러 표기), 익스플로잇 키워드, SSRF 패턴 정적 스캔.
- `harness/geo-validator.ts`: `/llms.txt`, `/robots.txt`(AI 크롤러 정책), JSON-LD 스키마 무결성 검증.
- `harness/contract-test.ts`: OpenAPI 3.1 명세 및 MCP Tool Schema 적합성 검증.

### Layer 4: Loop Layer (자율 루프 및 자가 수정)
- `/plan-stage` -> `/build-stage` -> `/verify-harness` -> `/run-loop` (최대 3회 Self-Healing) -> `/ideate-add` (창의적 아이디어 도출 및 안전한 선반영).

### Layer 5: Graph Layer (상태 기반 멀티 에이전트 토폴로지)
- **Node A (Architect)**: 계획 수립 및 컨텍스트 스코핑.
- **Node B1 (AppBuilder) ∥ Node B2 (GeoDocSync)**: 앱 기능 개발과 문서 동기화 병렬 진행.
- **Node C (HarnessAuditor)**: 하네스 검증 및 분기 (FAIL -> 자가 수정 루프, PASS -> Node D).
- **Node D (IdeationAgent)**: `/ideate-add` 실행 후 HITL(Human-In-The-Loop) 검토 대기.

---

## 3. 웹/앱 시스템 구조 (Next.js App Router)
- `src/app/page.tsx`: 4단계 우선순위 종합 대시보드 및 실시간 실행 콘솔
- `src/app/geo/page.tsx`: 1단계 GEO 허브 및 `llms.txt` 뷰어
- `src/app/rules/page.tsx`: 2단계 에이전트 보안 룰셋 및 다운로더
- `src/app/mcp/page.tsx`: 3단계 경량 MCP 및 OpenAPI 진단 플레이그라운드
- `src/app/cve/page.tsx`: 4단계 CVE/KVE 트래커 및 권고문 아카이브
- `src/app/api/...`: OpenAPI 3.1 명세 및 진단 API 엔드포인트
