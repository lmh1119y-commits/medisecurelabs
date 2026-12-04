# 메디시큐어랩스 (MediSecureLabs) 조직 및 기술 소개서

## 1. 개요
메디시큐어랩스(MediSecureLabs)는 의료기관, 전자의무기록(EMR) 시스템, 디지털 헬스케어 및 의료기기 소프트웨어(SaMD) 환경의 방어적 사이버보안과 규제 준수를 연구·구현하는 프로젝트 및 보안 연구 조직입니다.

모든 공개 도구와 문서는 서비스 가용성과 환자 안전을 최우선으로 하는 **비침투적(Non-intrusive) 설정 감사**, **규제 체크리스트 표준화**, **AI 에이전트 도구 호출 보안(SSRF 방어)**에 한정되어 설계됩니다.

---

## 2. 조직 및 검증 정보 (Organization & Verification)

| 항목 | 내용 |
|---|---|
| **조직/상호명** | 메디시큐어랩스 (MediSecureLabs) |
| **사업자등록번호** | `784-42-01048` (일반과세자 · 동화성세무서) |
| **대표자** | 이명호 (Myung-Ho Lee) |
| **개업연월일** | 2024년 8월 1일 |
| **사업장 소재지** | 경기도 화성시 병점구 떡전골로 60, 105동 304호 (병점동, 병점역 효성해링턴플레이스) |
| **업태 / 종목** | 전문, 과학 및 기술서비스업(기타 전문 서비스업 · 경영 컨설팅업) / 정보통신업(컴퓨터 프로그래밍 서비스업) / 교육서비스업(교육관련 자문 및 평가업) |
| **공식 홈페이지** | [https://www.medicalbio.org](https://www.medicalbio.org) (구 의료바이오 미래전략연구소 자산 승계 및 통합 운영) |
| **오픈소스 웹 포털 (GitHub Pages)** | [https://lmh1119y-commits.github.io/medisecurelabs/](https://lmh1119y-commits.github.io/medisecurelabs/) |
| **공식 이메일** | `lmh1119y@medicalbio.org` |
| **A2A Agent Card** | [`.well-known/agent.json`](../.well-known/agent.json) |
| **공식 GitHub** | [https://github.com/lmh1119y-commits/medisecurelabs](https://github.com/lmh1119y-commits/medisecurelabs) |
| **취약점 제보 정책** | [`SECURITY.md`](../SECURITY.md) (90일 책임 공개 CVD 프로세스) |
| **라이선스** | Apache License 2.0 ([`LICENSE`](../LICENSE)) |

---

## 3. 5대 핵심 기술 영역

### 1) 의료기관 개인정보보호 및 컴플라이언스 (PIPA & HIPAA)
- 환자 고유식별정보 및 진료기록의 저장 시 AES-256 암호화, 전송 구간 TLS 1.3 적용 기준 정리
- 개인정보 비식별화/가명처리 및 개인정보보호위원회 안전성 확보조치 기준 매핑

### 2) 의료 웹/API 비침투 보안 진단
- 병원 웹 뷰어, PACS 연동 게이트웨이, EMR API의 서비스 중단 없는 설정 감사
- 무기화된 익스플로잇을 배제한 Nuclei v3 보안 헤더 점검 템플릿 제공 ([`src/templates-data/medical-security-headers.yaml`](../src/templates-data/medical-security-headers.yaml))

### 3) ISMS-P 및 의료법 규제 대응 체크리스트
- 의료법 제23조(전자의무기록 보존) 및 시행규칙 제16조 기반 EMR 접근 통제·1년 감사 로그 점검 항목화
- Markdown/JSON/GitHub Issue 형식의 규제 체크리스트 빌더 제공 ([`src/app/tools/checklist/page.tsx`](../src/app/tools/checklist/page.tsx))

### 4) 의료정보 암호화 및 AI 에이전트 SSRF 접근 통제
- DICOM/HL7 FHIR 연동 구간의 인증·무결성 기준 정리
- AI 에이전트 도구 호출 시 `localhost`, 사설 IP(`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), 클라우드 메타데이터(`169.254.169.254`) 접근을 차단하는 SSRF 필터 구현 ([`src/lib/security/ssrf-filter.ts`](../src/lib/security/ssrf-filter.ts))

### 5) SaMD 사이버보안 및 AI 시큐어 코딩 룰셋
- 식약처(MFDS) 및 미국 FDA SaMD 사이버보안 가이드라인 기반 위협 모델링(STRIDE) 및 SBOM 점검 항목 제공
- 코딩 에이전트용 방어 룰셋 템플릿(`.cursorrules`, `CLAUDE.md`, `AGENTS.md`) 제공
- 5단계 책임 공개(CVD: 내부발견 → 제조사통보 90일 → 패치확인 → 공개승인 → 발행) 워크플로 구현

---

## 4. 검증 가능한 오픈소스 산출물
본 저장소의 모든 보안 규칙과 테스트는 GitHub Actions CI 및 로컬 하네스(`npm run harness`)를 통해 누구나 직접 실행하여 검증할 수 있습니다.

- **검증 하네스**: [`harness/index.ts`](../harness/index.ts)
- **SSRF 우회 차단 테스트**: [`harness/ssrf-bypass-test.ts`](../harness/ssrf-bypass-test.ts)
- **경량 MCP 서버**: [`packages/mcp-server`](../packages/mcp-server)
- **보안 방법론 문서**: [`docs/security-methodology.md`](security-methodology.md)
