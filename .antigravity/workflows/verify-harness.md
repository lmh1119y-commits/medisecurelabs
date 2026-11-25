---
description: "harness/* 결정론적 검증 스크립트 일괄 실행 및 종합 판정 리포트 생성"
globs: ["harness/**/*"]
---

# /verify-harness 워크플로 (결정론적 안전망 검증)

## 1. 목적
AI가 생성한 모든 코드와 문서가 불변 규칙(보안, GEO, 계약 정합성)을 준수하는지 결정론적으로 검증합니다.

## 2. 실행 절차
1. 아래 3대 하네스 검증기를 순차 실행:
   - `npm run harness:security` (Security Guard: 기밀 누출/익스플로잇/SSRF 방지)
   - `npm run harness:geo` (GEO Validator: llms.txt, robots.txt, JSON-LD)
   - `npm run harness:contract` (Contract Test: OpenAPI 3.1 & MCP Tool 스키마)
2. 통합 검증 실행:
   - `npm run harness` (전체 검증 스위트 실행 및 통계 수집)
3. 판정 및 리포팅:
   - 모든 항목 PASS 시: 성공 종료 (Exit code 0)
   - 1개 이상 항목 FAIL 시: 실패 항목의 파일, 라인 번호, 실패 원인 에러 트레이스 출력 (Exit code 1)
