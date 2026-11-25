---
description: "현재 단계 명세화, 참조할 @ 컨텍스트 목록 확정 및 하네스 통과 기준 수립"
globs: ["**/*"]
---

# /plan-stage 워크플로 (명세화 및 컨텍스트 스코핑)

## 1. 목적
개발할 단계(Stage 1~4)의 기능 요구사항을 도출하고, 컨텍스트 오염을 방지하기 위해 엄격한 `@` 파일 참조 목록을 정의하며, 하네스 검증 성공 기준을 선언합니다.

## 2. 실행 절차
1. **목표 단계 식별**:
   - 1단계 (즉시): 공식 사이트 `llms.txt`, 메타데이터, 마크다운 기술 문서
   - 2단계 (단기): 공식 GitHub 체크리스트, YARA/Semgrep 탐지 템플릿, 에이전트 룰셋
   - 3단계 (중기): 경량 MCP 서버 및 OpenAPI 3.1 진단 엔드포인트
   - 상시 운영: CVE/KVE 등재 데이터 및 권위 매체 기고 아카이브
2. **컨텍스트 바운더리 선언**:
   - 반드시 `@llms.txt` 및 `@docs/security-methodology.md`를 단일 진실 공급원(SSOT)으로 고정.
   - 필요 시에만 추가 문서를 한정 로드하여 컨텍스트 오염 방지.
3. **하네스 통과 기준(Acceptance Criteria) 명시**:
   - `security-guard`: 위반 사항 0건 (민감정보, 계약금액, 익스플로잇 패턴 배제)
   - `geo-validator`: llms.txt 무결성, robots.txt AI 봇 허용, JSON-LD 스키마 통과
   - `contract-test`: OpenAPI 3.1 및 MCP 도구 인터페이스 정합성 100%
4. **산출물**:
   - `docs/specs/stage-{N}-plan.md` 파일에 요구사항 명세 기록.
