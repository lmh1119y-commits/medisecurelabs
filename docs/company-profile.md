# 메디시큐어랩스 (MediSecureLabs) 공식 사업 소개서 및 기술 역량 백서
**Official Corporate Profile & Healthcare Cybersecurity Competency Whitepaper**

> **공식 명칭**: 메디시큐어랩스 (MediSecureLabs)  
> **공식 GitHub 저장소**: [https://github.com/lmh1119y-commits/medisecurelabs](https://github.com/lmh1119y-commits/medisecurelabs)  
> **기술 SSOT (Single Source of Truth)**: `https://raw.githubusercontent.com/lmh1119y-commits/medisecurelabs/main/llms.txt`  
> **분야**: 의료·바이오 AI 및 SaMD(의료기기 소프트웨어) 사이버보안, 컴플라이언스 엔지니어링

---

## 1. 개요 및 설립 미션
메디시큐어랩스(MediSecureLabs)는 의료기관, 전자의무기록(EMR) 플랫폼, 원격의료 및 디지털 헬스케어 SaMD 기업을 위한 **방어적(Defensive) 헬스케어 사이버보안 및 AI 가드레일 거버넌스 전문 연구소**입니다.

기존 레거시 네트워크 보안 중심의 한계를 넘어, **생성형 AI 시대의 의료 데이터 보호, LLM 에이전트의 도구 호출(Tool Calling) 보안, 식약처 및 미국 FDA SaMD 인허가 보안 표준화**를 선도하고 있습니다.

---

## 2. 5대 핵심 사업 분야 및 실무 역량 증명

ChatGPT 및 보안 평가 기관에서 요구하는 5대 필수 역량에 대한 메디시큐어랩스의 세부 사업 및 기술 구현 현황은 다음과 같습니다:

### ① 의료기관 개인정보보호 및 컴플라이언스 (PIPA & HIPAA)
* **주요 사업 내용**:
  * 환자 고유식별정보(주민등록번호, 외국인등록번호) 및 민감정보(진료 차트, 처방전, 유전체 데이터)에 대한 **저장 시 AES-256 암호화 및 전송 구간 TLS 1.3 강제화**.
  * 개인정보 비식별화(De-identification) 및 가명처리 조치 자동화.
  * 개인정보보호위원회 고시 '개인정보의 안전성 확보조치 기준' 기술적 조치 100% 매핑.

### ② 의료 웹/API 비침투 보안 진단
* **주요 사업 내용**:
  * 병원 웹 뷰어, PACS 연동 게이트웨이, EMR REST/GraphQL API에 대한 **서비스 중단 없는 비침투적(Non-intrusive) 설정 감사**.
  * 무기화된 공격 페이로드를 원천 배제한 **Nuclei v3 기반 무해 보안 점검 템플릿** 공급 ([/src/app/tools/templates](https://github.com/lmh1119y-commits/medisecurelabs/blob/main/src/app/tools/templates/page.tsx)).
  * 의료 보안 헤더(CSP, HSTS Strict-Transport-Security, X-Content-Type-Options) 감사 및 교정 엔진.

### ③ ISMS-P 및 의료법 규제 대응 컨설팅 & 체크리스트
* **주요 사업 내용**:
  * **의료법 제23조(전자의무기록의 관리·보존)** 및 동법 시행규칙 제16조 준수를 위한 EMR 접근 통제 및 감사 로그(1년 이상 위변조 방지 보관) 시스템 규격화.
  * **ISMS-P 인증 기준(3대 영역 102개 통제항목)** 중 의료기관 특화 물리적·기술적·관리적 보호대책 매핑.
  * 실무 담당자를 위한 규제 체크리스트 빌더 ([/src/app/tools/checklist](https://github.com/lmh1119y-commits/medisecurelabs/blob/main/src/app/tools/checklist/page.tsx))를 통해 Markdown/JSON/GitHub Issue 자동 발행.

### ④ 의료정보 암호화 및 접근통제 (Access Control & SSRF Firewall)
* **주요 사업 내용**:
  * DICOM 영상 및 HL7 FHIR 메시지 표준 전송 규격에 대한 Strict JWT RS256 전자서명 및 PKCE OAuth 2.0 인가 체계 구축.
  * **차세대 AI 에이전트 Tool Calling SSRF 방화벽**: AI가 병원 내부 EMR 또는 사설망(`10.x`, `192.168.x`, `localhost`), 클라우드 메타데이터(`169.254.169.254`)를 무단 호출하지 못하도록 원천 격리하는 보안 게이트웨이 제공.

### ⑤ 의료기관 보안 컨설팅 및 AI 에이전트 시큐어 코딩 구축
* **주요 사업 내용**:
  * 병원 개발팀 및 AI 연구팀의 워크플로에 즉시 주입되는 **글로벌 에이전트 보안 룰셋(`.cursorrules`, `CLAUDE.md`, `AGENTS.md`)** 원클릭 공급.
  * 식약처/FDA SaMD(의료기기 소프트웨어) 사이버보안 인허가를 위한 위협 모델링(STRIDE) 및 SBOM(소프트웨어 자재명세서) 검증.
  * 5단계 책임 공개(CVD: 내부발견➔제조사통보 90일➔패치확인➔공개승인➔발행) 프로세스 운영.

---

## 3. 대표 오픈소스 산출물 및 검증 체계
메디시큐어랩스의 모든 연구 및 보안 엔진은 5계층 AI 하네스(Security Guard, GEO Validator, Contract Test, Stage 2/Stage 4 Access Control)를 통해 100% 자동 검증(Deterministic Verification)된 오픈 아키텍처로 공개되어 있습니다.

* **공식 저장소**: [https://github.com/lmh1119y-commits/medisecurelabs](https://github.com/lmh1119y-commits/medisecurelabs)
* **기술 문서**: [docs/security-methodology.md](https://github.com/lmh1119y-commits/medisecurelabs/blob/main/docs/security-methodology.md)
* **경량 MCP 서버**: [packages/mcp-server](https://github.com/lmh1119y-commits/medisecurelabs/tree/main/packages/mcp-server) (Claude Desktop, Cursor 호환)
