---
description: "상태 기반 멀티 에이전트 파이프라인 그래프 오케스트레이션 실행"
globs: ["orchestrator/**/*", "**/*"]
---

# /run-graph 워크플로 (멀티 에이전트 오케스트레이터)

## 1. 목적
`orchestrator/pipeline-graph.md`에 정의된 상태 머신 기반 토폴로지를 따라 멀티 에이전트 협업 파이프라인(Architect -> AppBuilder ∥ GeoDocSync -> HarnessAuditor -> IdeationAgent)을 구동합니다.

## 2. 토폴로지 실행 흐름
```mermaid
flowchart TD
    NodeA["Node A: Architect\n(요구사항 분해 & @ 컨텍스트 스코핑)"] --> Fork{{"Parallel Fork"}}
    Fork --> NodeB1["Node B1: AppBuilder\n(웹/앱 기능 및 컴포넌트 개발)"]
    Fork --> NodeB2["Node B2: GeoDocSync\n(llms.txt 및 기술 문서 실시간 동기화)"]
    NodeB1 --> Join{{"Join & Sync"}}
    NodeB2 --> Join
    Join --> NodeC["Node C: HarnessAuditor\n(harness/* 검증)"]
    NodeC -->|FAIL: Error Trace 반환| NodeB1
    NodeC -->|PASS| NodeD["Node D: IdeationAgent\n(/ideate-add 실행)"]
    NodeD --> HITLGate["HITL Gate (최종 승인 대기)"]
```

## 3. 노드별 책임
- **Node A (Architect)**: `@llms.txt`, `@docs/security-methodology.md` 기반 범위 확정.
- **Node B1 (AppBuilder)**: 프론트엔드 및 백엔드 로직 구현.
- **Node B2 (GeoDocSync)**: 메타데이터 및 AI 검색 최적화 문서 실시간 정합성 유지.
- **Node C (HarnessAuditor)**: `harness/index.ts` 실행 및 통과 판정.
- **Node D (IdeationAgent)**: 추가 가치 아이디어 제안 및 저위험 항목 프로토타이핑.
