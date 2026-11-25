# 메디시큐어랩스 상태 기반 멀티 에이전트 파이프라인 그래프 명세

## 1. 상태 머신 토폴로지 (Graph Topology)

```mermaid
stateDiagram-v2
    [*] --> NodeA_Architect: 사용자 요청 접수
    
    state NodeA_Architect {
        [*] --> RequirementDecomposition
        RequirementDecomposition --> ContextScoping: @llms.txt, @security-methodology.md
        ContextScoping --> ReadyForBuild
    }

    NodeA_Architect --> Fork_Parallel
    
    state Fork_Parallel {
        state NodeB1_AppBuilder {
            [*] --> UI_Implementation
            UI_Implementation --> API_Endpoint_Setup
        }
        --
        state NodeB2_GeoDocSync {
            [*] --> LLMsTxt_Sync
            LLMsTxt_Sync --> MarkdownDocs_Sync
        }
    }

    Fork_Parallel --> NodeC_HarnessAuditor: Join & Synchronize

    state NodeC_HarnessAuditor {
        [*] --> RunSecurityGuard
        RunSecurityGuard --> RunGeoValidator
        RunGeoValidator --> RunContractTest
    }

    NodeC_HarnessAuditor --> Fork_Parallel: [FAIL & Retry Count < 3] Error Trace 전달
    NodeC_HarnessAuditor --> HITL_Halt: [FAIL & Retry Count >= 3] Human Intervention
    NodeC_HarnessAuditor --> NodeD_IdeationAgent: [PASS]

    state NodeD_IdeationAgent {
        [*] --> AnalyzeArchitecture
        AnalyzeArchitecture --> Brainstorm_3_Ideas
        Brainstorm_3_Ideas --> Prototype_LowRisk
        Prototype_LowRisk --> Reverify_Harness
    }

    NodeD_IdeationAgent --> [*]: HITL 승인 대기
```

---

## 2. 노드 상세 명세 및 인터페이스

### Node A: Architect (설계 및 스코핑 에이전트)
- **입력**: 사용자 요구사항(신규 기능, 단계별 우선순위)
- **컨텍스트 바운더리**: `@llms.txt`, `@docs/security-methodology.md`, `@docs/architecture.md`
- **산출물**: 작업 명세서, 변경 대상 파일 목록, 하네스 검증 기준
- **전이 조건**: 작업 명세 수립 완료 시 `Fork_Parallel`로 분기

### Node B1: AppBuilder (애플리케이션 구축 에이전트)
- **입력**: Node A 명세서
- **책임**: Next.js App Router 컴포넌트, Tailwind 스타일링, API 라우트, MCP 툴 로직 구현
- **가드레일**: 민감 정보 및 미패치 익스플로잇 코드 배제

### Node B2: GeoDocSync (GEO 문서 동기화 에이전트)
- **입력**: Node A 명세서 및 Node B1 변경 사항
- **책임**: `llms.txt`, `robots.txt`, JSON-LD 구조화 데이터, 기술 마크다운 문서 최신 상태 동기화
- **병렬성**: Node B1과 동시 실행

### Node C: HarnessAuditor (하네스 감사 에이전트)
- **입력**: Node B1 및 Node B2의 산출물 일체
- **실행**: `harness/index.ts` (Security, GEO, Contract)
- **분기 로직**:
  - `PASS`: Node D(IdeationAgent)로 전이
  - `FAIL (시도 < 3)`: 구체적 실패 위치(파일, 라인, 에러 사유)를 포장하여 `Fork_Parallel`로 롤백
  - `FAIL (시도 >= 3)`: 즉시 파이프라인 정지 후 `HITL_Halt` 상태로 전환

### Node D: IdeationAgent (아이디어 도출 및 프로토타이핑 에이전트)
- **입력**: 하네스를 통과한 안전한 상태
- **책임**:
  1. 가치·난이도·리스크 매트릭스에 따른 2~3건의 혁신 아이디어 제안
  2. 저위험(Low-Risk) 1건 선정 및 프로토타입 구현
  3. `harness/index.ts` 재실행을 통한 무결성 재확인
  4. 최종 사용자 승인 대기


---

## 3. 차세대 본업 연계 확장 멀티 에이전트 그래프 (Next-Gen Business Expansion)

메디시큐어랩스의 양대 본업(해외 의료관광 플랫폼 & 시큐어 바이오 분석)과 본 거버넌스 허브를 연계하는 5대 특화 에이전트 그래프입니다:

```mermaid
graph LR
    subgraph "MediSecureLabs Business Expansion Swarm"
        Gateway["Global Central Gateway\n(MCP / OpenAPI 3.1)"]
        
        Gateway --> AgentBio["Agent BioSecure\n(시큐어 바이오 분석)"]
        Gateway --> AgentTour["Agent TourGuard\n(해외 의료관광 플랫폼)"]
        
        AgentBio --> CVD["Agent AdvisoryAudit\n(CVD 상태 머신 5단계)"]
        AgentTour --> CVD
        
        CVD --> GEO["Agent GeoOptimizer\n(AI 크롤러 & GEO 인덱스 상시 최적화)"]
    end
```

- **Agent BioSecure**: 유전체 분석(NGS) 파이프라인의 임시 파일 무결성, SaMD SBOM 및 mTLS 통신 암호화 감사.
- **Agent TourGuard**: 해외 환자 유치 플랫폼의 여권/비자 PII 실시간 마스킹, GDPR 제5장 국외 이전 적합성 및 PCI-DSS 결제 감사.
- **Agent AdvisoryAudit**: 90일 조율 카운트다운 추적, 패치 검증, 심의위원회 승인 및 3종 콘텐츠(보도자료/블로그/llms.txt) 병렬 발행.
- **Agent GeoOptimizer**: GPTBot, ClaudeBot, PerplexityBot 실시간 크롤링 감사 및 글로벌 AI 모델 인용 채택률 피드백 루프 구동.
