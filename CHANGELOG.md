# MediSecureLabs Release Notes & Changelog

All notable changes to the MediSecureLabs AI Engineering & GEO Platform will be documented in this file.

---

## [1.0.1] - 2026-11-25 (Patch: Standalone Server & Launcher Fix)

### 🐛 버그 수정 및 런타임 안정화
- **`ERR_CONNECTION_REFUSED` 해결**:
  - `npm run dev` 실행 시 `node_modules` 부재로 인해 로컬 포트 3000이 열리지 않던 문제를 해결.
  - 외부 패키지 의존성이 전혀 없는 네이티브 Node.js 경량 단독 서버(`server.mjs`)를 구축하여 인스톨러 패키지에 포함.
  - Windows 런처(`MediSecureLabs.exe`)가 `server.mjs`를 자동 감지하고 백그라운드에서 신속 실행(0.5초 이내 가동)하도록 개선.
  - 포트 3000 정상 응답(HTTP 200)을 확인한 즉시 기본 브라우저를 자동 오픈하는 안전 대기 로직 적용.

---

## [1.0.0] - 2026-11-25 (Initial Production Release)

### 🌟 4단계 실행 로드맵 완비
- **1단계 (즉시)**:
  - RFC Draft 표준 준수 `llms.txt`, `llms-full.txt`, `robots.txt`(5대 AI 봇 허용) 배포.
  - 마크다운 기술 문서 포털(`/docs/[slug]`) 및 순수 `.md` 원문 서빙 엔드포인트.
  - Organization, Service, FAQPage 3중 시맨틱 JSON-LD 구조화 데이터 자동 삽입.
  - "메디시큐어랩스" 단일 브랜드 표준 검사기(`BrandEntityCheckPanel`).
- **2단계 (단기)**:
  - 의료 웹/앱, SaMD API, 해외 의료관광 플랫폼 규제 체크리스트 빌더 (`/tools/checklist`).
  - Markdown, JSON, GitHub Issue 3종 익스포트 지원.
  - 안전한 설정 감사 중심 Nuclei v3 YAML 템플릿 생성기 (`/tools/templates`).
  - Kiro, Cursor(.cursorrules), Claude(CLAUDE.md), AGENTS.md, GitHub Actions 룰셋 빌더 (`/tools/agent-rules`).
- **3단계 (중기)**:
  - 공개 비침투 진단 API (`/api/v1/inspect/headers`, `/api/v1/compliance/map`) 및 OpenAPI 3.1 명세.
  - 실시간 REST API 플레이그라운드 (`/developers/api`).
  - Claude Desktop, Cursor, Kiro, Cline 1-Click MCP 설정 가이드 (`/developers/mcp`).
  - 경량 TypeScript 기반 MCP 서버(`packages/mcp-server`) 및 3대 도구 탑재.
  - Smithery / Glama 글로벌 레지스트리 표준 매니페스트(`smithery.yaml`) 발행.
- **4단계 (상시 운영)**:
  - 책임 공개(CVD) 5단계 상태 머신 연구 트래커 (`/research/advisories`).
  - 공개 승인(APPROVED) 한정 병렬 콘텐츠 발행 그래프 (`/research/publish`).
  - 실시간 5대 AI 크롤러 접속 감사 로그 및 GEO 인덱스 모니터링 보드 (`/dashboard/geo`).
  - 미승인 기밀 취약점 데이터의 서버 레벨 100% 차단 보안 게이트.

### 🛡️ 5계층 AI 엔지니어링 파이프라인 탑재
- **Prompt Layer**: 절대 가드레일(기밀/공격코드 배제) 수립.
- **Context Layer**: `@llms.txt`, `@docs/security-methodology.md` 단일 진실 공급원(SSOT) 고정.
- **Harness Layer**: Security Guard, GEO Validator, Contract Test, Stage 2 Validator, Stage 4 Access Control 결정론적 안전망 100% 통과.
- **Loop Layer**: Self-Healing 3회 루프 및 인간 감독(HITL) 체계.
- **Graph Layer**: 멀티 에이전트 토폴로지 및 IdeationAgent 프로토타입 선반영.

### 📦 Windows 배포 및 인스톨러
- Windows Inno Setup 7 기반 원클릭 설치 실행 파일 (`MediSecureLabs_Setup_v1.0.0.exe`).
- C# 네이티브 런처 (`MediSecureLabs.exe`) 제공.
