---
description: "Build -> Verify 자율 실행 루프 및 최대 3회 자가 치유(Self-Healing), 초과 시 HITL 중단"
globs: ["**/*"]
---

# /run-loop 워크플로 (Self-Healing Loop & HITL Fallback)

## 1. 목적
`/build-stage`와 `/verify-harness`를 결합하여, 하네스 실패 시 인간의 개입 없이 최대 3회 자가 수정을 수행하고, 3회 초과 실패 시 안전하게 멈추어 인간 감독자(HITL)에게 보고합니다.

## 2. 루프 실행 메커니즘
```mermaid
flowchart TD
    Start["/build-stage 실행"] --> Verify["/verify-harness 실행"]
    Verify -->|PASS| Success["성공 종료 -> /ideate-add 진행 가능"]
    Verify -->|FAIL| CheckCount{"실패 횟수 < 3?"}
    CheckCount -->|Yes| Heal["에러 트레이스 분석 후 자가 수정(Self-Healing)\n[시도 횟수 + 1]"]
    Heal --> Verify
    CheckCount -->|No| HITL["HITL Gate 발동: 원인 상세 보고 및 인간 승인 대기"]
```

## 3. 세부 규칙
1. **Self-Healing 조건**:
   - `security-guard` 위반 시: 민감 단어 대체, 모의 데이터 살균 처리, 방어 시그니처로 전환.
   - `geo-validator` 위반 시: `llms.txt` 누락 섹션 보강, `robots.txt` AI 크롤러 룰 정정.
   - `contract-test` 위반 시: OpenAPI/MCP JSON 스키마 필드 및 타입 불일치 수정.
2. **HITL 중단 조건**:
   - 3회 연속 검증 실패 시 즉시 코드 수정을 중단하고 현재 상태, 에러 원인, 권고 조치안을 브리핑.
