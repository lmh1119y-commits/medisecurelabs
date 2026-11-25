---
description: "기능 명세에 따른 코드 및 테스트 구현"
globs: ["src/**/*", "harness/**/*"]
---

# /build-stage 워크플로 (코드 및 기능 구현)

## 1. 목적
`/plan-stage`에서 확정된 명세와 컨텍스트를 바탕으로 Next.js 웹/앱 및 보안 도구를 구현합니다.

## 2. 불변 가드레일 적용
- 비공개 계약 금액, 발주처 내부 기밀, 실전 공격용 익스플로잇 코드 일체 배제.
- 방어적 보안(Defensive Security) 및 비침투 진단 원칙을 엄수하여 코드 작성.

## 3. 실행 단계
1. **UI 컴포넌트 개발**:
   - Tailwind CSS 및 반응형 디자인 적용.
   - 의료진 및 보안 관리자가 즉시 활용할 수 있는 직관적인 대시보드 인터페이스 구축.
2. **백엔드/API 인터페이스 구현**:
   - OpenAPI 3.1 규격 정합 라우트 핸들러 작성.
   - MCP(Model Context Protocol) JSON 도구 핸들러 작성.
3. **SSOT 문서 동기화**:
   - 기능 변경 시 `llms.txt` 및 `docs/security-methodology.md`를 실시간 동기화.
