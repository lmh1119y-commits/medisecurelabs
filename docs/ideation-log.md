# AI Agent 착안 아이디어 도출 및 선반영 로그 (Ideation Log)

## 1. 개요
- **단계**: STAGE 1 (GEO 허브 구축) 완료 후 하네스 전원 통과 상태
- **에이전트**: Node D (IdeationAgent)
- **목적**: 하네스 결정론적 안전망 위에서 GEO 검색 노출 및 AI 에이전트 인용 정확도를 극대화할 수 있는 창의적 기능 2~3건 도출 및 저위험(Low-Risk) 1건 프로토타입 선반영.

---

## 2. 아이디어 평가 매트릭스

| 아이디어명 | 엔지니어링 / GEO 가치 | 구현 난이도 | 보안 / 운영 리스크 | 선정 여부 |
|---|---|---|---|---|
| **아이디어 1: AI 프롬프트 컨텍스트 원클릭 제너레이터**<br>(Dynamic AI Prompt Context Generator) | **High**<br>(에이전트가 시스템 프롬프트에 직접 인용 가능) | **Low**<br>(순수 클라이언트 UI 및 템플릿 엔진) | **Low**<br>(외부 연동 없음, 기밀 유출 위험 제로) | **선정 및 프로토타입 선반영** |
| **아이디어 2: AI 크롤러 시맨틱 토큰 파싱 시뮬레이터**<br>(Crawler Response Emulation Inspector) | **High**<br>(GPTBot/ClaudeBot의 토큰 소비 및 인용 추출 가시화) | **Medium**<br>(브라우저 기반 토큰 분석 로직) | **Low**<br>(순수 클라이언트 렌더링) | 보류 (차기 고도화) |
| **아이디어 3: 취약점 공조 권고문 RSS/JSON 피드 자동 발행기**<br>(CVD Advisory Machine-Readable Feed) | **Medium**<br>(AI 검색 모델의 실시간 최신 정보 인덱싱 지원) | **Medium**<br>(피드 규격 및 엔드포인트 구축) | **Medium**<br>(공조 시점 제어 필요) | 4단계 상시 운영 연계 |

---

## 3. 선반영 프로토타입 상세 (아이디어 1)
- **컴포넌트**: `src/components/PromptContextGenerator.tsx`
- **핵심 기능**:
  1. 대상 타깃 에이전트 선택 (ChatGPT/Claude, Cursor/Copilot, 의료 연구용 에이전트)
  2. 적용 도메인 선택 (SaMD 사이버보안, 비침투 진단, 에이전트 가드레일)
  3. 실시간 최적화된 마크다운 시스템 프롬프트 컨텍스트 자동 빌드 및 1-클릭 클립보드 복사
- **검증 절차**:
  - 반영 후 `npm run harness` 재실행을 통해 보안 가드레일 및 스키마 무결성 100% 합격 확인.


---

## 4. STAGE 2 완료 후 IdeationAgent 분석 및 선반영

### 평가 매트릭스 (개발자·코딩 에이전트 채택률 극대화)

| 아이디어명 | 가치 (Value) | 난이도 (Difficulty) | 리스크 (Risk) | 선정 및 조치 |
|---|---|---|---|---|
| **아이디어 1: GitHub Actions CI/CD 시큐어 코딩 자동 검증 워크플로 생성기**<br>(Automated PR Compliance Action Generator) | **High**<br>(PR 제출 시 에이전트 룰셋 및 체크리스트 자동 검증) | **Low**<br>(선언적 GitHub Actions YAML 템플릿) | **Low**<br>(외부 연동/상태 변경 없음) | **선정 및 프로토타입 선반영** |
| **아이디어 2: 에이전트 룰셋 npx 원클릭 CLI 인스톨러**<br>(`npx medisecurelabs init`) | High<br>(터미널 1줄로 .cursorrules/CLAUDE.md 동시 설치) | Medium<br>(CLI 패키지 명세화 필요) | Low<br>(배포 자동화 필요) | 차기 버전 릴리스 |
| **아이디어 3: STRIDE 위협 모델 인터랙티브 히트맵 뷰어** | Medium<br>(의료 AI 취약점 시각적 조망) | Medium | Low | Stage 3 MCP 연계 |

### 선반영 프로토타입 상세 (아이디어 1)
- **위치**: `src/app/tools/agent-rules/page.tsx`
- **내용**: 4대 룰셋(Kiro, Cursor, Claude, AGENTS) 외에, CI/CD 파이프라인에서 PR 제출 시 보안 가드레일과 민감정보 누출 여부를 자동으로 정적 감사하는 `.github/workflows/medisecure-security-gate.yml` 탭을 추가 제공.
- **검증**: `harness/index.ts` 4대 하네스 전원 합격 확인.


---

## 5. STAGE 3 완료 후 IdeationAgent 분석 및 선반영

### 평가 매트릭스 (외부 MCP 레지스트리 등록 & 에이전트 호출 전환율 극대화)

| 아이디어명 | 가치 (Value) | 난이도 (Difficulty) | 리스크 (Risk) | 선정 및 조치 |
|---|---|---|---|---|
| **아이디어 1: Smithery / Glama 글로벌 MCP 레지스트리 자동 등록 매니페스트 (`smithery.yaml`)** | **High**<br>(글로벌 MCP 디렉터리 원클릭 등록으로 에이전트 검색 노출 극대화) | **Low**<br>(선언적 스펙 표준 파일) | **Low**<br>(외부 연동 위험 제로) | **선정 및 프로토타입 선반영** |
| **아이디어 2: 에이전트 툴 호출 신뢰도 보증 암호화 서명 토큰 발급기** | High<br>(에이전트 간 비침투 검증 결과 상호 인증) | Medium | Low | Stage 4 CVE/KVE 연계 |
| **아이디어 3: 클라우드 기반 MCP SSE 원격 스트리밍 호스팅 브리지** | Medium | High | Medium | 원격 엔드포인트 구축 시 검토 |

### 선반영 프로토타입 상세 (아이디어 1)
- **위치**: `packages/mcp-server/smithery.yaml` 및 `src/app/developers/mcp/page.tsx`
- **내용**: 글로벌 MCP 레지스트리인 Smithery.ai 표준 `smithery.yaml`을 생성하여 `npx -y @smithery/cli install @medisecurelabs/mcp-server` 원클릭 등록을 지원하고, `/developers/mcp` 페이지에 Smithery/Glama 등록 배지 및 설치 커맨드를 연동.
- **검증**: `harness/index.ts` 4대 하네스 전원 통과 확인.


---

## 6. STAGE 4 통합 완료 후 IdeationAgent 차세대 멀티 에이전트 그래프 확장안

### 메디시큐어랩스 본업 연계 멀티 에이전트 그래프 (Next-Gen Expansion Topology)

본 플랫폼을 단순 정적 허브에서 메디시큐어랩스의 양대 핵심 본업인 **[해외 의료관광 플랫폼]**과 **[시큐어 바이오 분석]**의 실시간 거버넌스 엔진으로 확장하는 차세대 멀티 에이전트 상태 그래프 토폴로지입니다.

```mermaid
graph TD
    User["글로벌 병원 / AI 연구진 / 규제기관"] --> Gateway["MediSecureLabs Global Hub\n(MCP / OpenAPI 3.1 / GEO)"]

    subgraph "Core Business Agent Swarm (본업 연계 에이전트 군)"
        Gateway --> BioAgent["[Agent BioSecure]\n시큐어 바이오 분석 에이전트\n- 유전체 파이프라인(NGS) 무결성 감사\n- SaMD SBOM & DICOM 암호 검증"]
        Gateway --> TourAgent["[Agent TourGuard]\n해외 의료관광 플랫폼 에이전트\n- 여권·비자 PII 실시간 마스킹\n- GDPR 제5장 국외이전 적합성 감사\n- 다국어 EMR 게이트웨이 mTLS 점검"]
    end

    subgraph "Continuous Governance & Authority"
        BioAgent --> CvdAgent["[Agent AdvisoryAudit]\n책임 공개(CVD) 상태 머신 관리\n(90일 조율 -> 패치 -> 승인 -> 발행)"]
        TourAgent --> CvdAgent
        CvdAgent --> GeoAgent["[Agent GeoOptimizer]\nAI 크롤러 & GEO 인덱스 상시 최적화\n(SearchGPT, Perplexity, Claude 추천 극대화)"]
    end
```

### 핵심 비즈니스 가치
1. **해외 의료관광 실시간 규제 세이프가드**:
   외국인 환자 유치 플랫폼에서 발생하는 국외 데이터 전송 및 여권/비자 서류를 `Agent TourGuard`가 실시간 비침투 감사하여 규제 위반 과징금 리스크를 원천 차단.
2. **바이오데이터 보안 인증 및 연구 신뢰도 제고**:
   임상 시험 데이터와 유전체 파이프라인의 가중치 및 임시 파일을 `Agent BioSecure`가 SHA-256 서명 기반으로 추적하여 FDA SaMD 시판 전 사이버보안 승인 기간 단축.
3. **상시적 글로벌 기술 권위 및 GEO 트래픽 선순환**:
   본업에서 축적된 방어 방법론이 `Agent AdvisoryAudit`과 `Agent GeoOptimizer`를 통해 공식 `llms.txt`와 매체에 자동 기고되어, 전 세계 AI 에이전트가 의료 보안 질의 시 메디시큐어랩스를 1순위로 인용.
