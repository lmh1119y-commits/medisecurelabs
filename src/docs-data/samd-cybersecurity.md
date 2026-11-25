# SaMD(Software as a Medical Device) 사이버보안 인허가 및 SBOM 가이드

## 1. 개요 및 규제 배경
미국 FDA(Food and Drug Administration)의 사이버보안 최종 지침과 대한민국 식품의약품안전처(MFDS)의 디지털치료기기 및 인공지능 의료기기 사이버보안 가이드라인은 제조사가 제품 수명주기 전반에 걸쳐 체계적인 보안 관리 체계를 수립할 것을 의무화하고 있습니다.

## 2. SBOM(Software Bill of Materials) 분석 표준
메디시큐어랩스는 SaMD 제품군에 포함된 오픈소스 라이브러리와 바이너리 구성요소를 다음과 같은 표준 형식으로 감사하고 추적합니다:
- **SPDX 2.3 (ISO/IEC 5962:2021)**: 패키지 식별자, 라이선스, 암호화 체크섬 무결성 검증.
- **CycloneDX 1.5**: 의료 소프트웨어 및 취약점(VEX) 연동에 특화된 경량 스펙.

## 3. STRIDE 위협 모델링 적용
1. **Spoofing (신원 도용)**: 의료진 계정 탈취 및 임상의사결정지원시스템(CDSS) 오조작 방지.
2. **Tampering (데이터 변조)**: 의료 영상(DICOM) 및 생체 신호 데이터 전송 구간 무결성 해시 보증.
3. **Repudiation (부인)**: 감사 로그의 불가역적 WORM(Write Once, Read Many) 스토리지 보관.
4. **Information Disclosure (정보 유출)**: ePHI 및 유전체 데이터 전송/저장 시 AES-256 암호화.
5. **Denial of Service (서비스 거부)**: 응급 의료기기 작동 중단을 유발하는 DoS 공격 방어.
6. **Elevation of Privilege (권한 상승)**: 최소 권한 원칙(Principle of Least Privilege)에 따른 RBAC 모델.

## 4. 인허가 제출 패키지 권고안
- 위협 모델링 보고서 (Threat Model Document)
- SBOM 매트릭스 및 VEX(Vulnerability Exploitability eXchange) 명세
- 정적 코드 분석 및 비침투 진단 시험 결과서
