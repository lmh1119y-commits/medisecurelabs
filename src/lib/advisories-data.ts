export type CvdStatus =
  | 'DISCOVERED'      // 1. 내부 발견 (기밀 연구 단계)
  | 'NOTIFIED_90D'    // 2. 제조사 통보 90일 (조율 대기)
  | 'PATCH_VERIFIED'  // 3. 패치 확인 (제조사 핫픽스 검증 완료)
  | 'APPROVED'        // 4. 공개 승인 (보도자료/블로그/llms.txt 발행 준비 완료)
  | 'PUBLISHED';      // 5. 발행 완료 (공식 사이트 및 매체 공시)

export interface AdvisoryItem {
  id: string;
  title: string;
  targetSystem: string;
  targetVendor: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: CvdStatus;
  discoveredAt: string;
  notifiedAt?: string;
  daysRemaining?: number;
  patchVerifiedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  publishedAt?: string;
  summary: string;
  nonIntrusiveMitigation: string;
  cveId?: string;
  kveId?: string;
}

export const INITIAL_ADVISORIES: AdvisoryItem[] = [
  {
    id: 'CVE-2026-MED01',
    cveId: 'CVE-2026-21841',
    title: '의료영상(DICOM) 웹 뷰어 API 비인가 세션 탈취 방어 권고',
    targetSystem: 'Cloud DICOM Web Viewer v2.4',
    targetVendor: 'Global MedTech Solutions',
    severity: 'HIGH',
    status: 'PUBLISHED',
    discoveredAt: '2026-06-12',
    notifiedAt: '2026-06-18',
    patchVerifiedAt: '2026-09-10',
    approvedAt: '2026-09-18',
    approvedBy: '메디시큐어랩스 보안심의위원회',
    publishedAt: '2026-09-25',
    summary: 'DICOM 웹 전송 규격에서 JWT 서명 알고리즘 검증 부재로 환자 영상 조회 권한 우회가 가능했던 결함을 제조사와 공조 패치함.',
    nonIntrusiveMitigation: 'PACS 게이트웨이에서 Strict JWT RS256 서명 강제화 및 리버스 프록시 헤더 검증 적용.',
  },
  {
    id: 'KVE-2026-MED02',
    kveId: 'KVE-2026-0891',
    title: '병원 EMR 비대면 진료 연동 게이트웨이 인증 토큰 재전송 결함',
    targetSystem: 'Smart EMR Interop Gateway v3.1',
    targetVendor: 'A-Health Inno',
    severity: 'HIGH',
    status: 'APPROVED',
    discoveredAt: '2026-08-01',
    notifiedAt: '2026-08-05',
    patchVerifiedAt: '2026-11-04',
    approvedAt: '2026-11-15',
    approvedBy: '메디시큐어랩스 사이버보안 연구단',
    summary: '비대면 진료 플랫폼 연동 시 일회용 난수(Nonce) 검증 누락으로 발생할 수 있었던 세션 재전송 결함에 대한 패치 완료.',
    nonIntrusiveMitigation: 'OAuth 2.0 PKCE 필수 적용 및 세션 타임아웃 15분 강제화.',
  },
  {
    id: 'MSL-2026-VULN03',
    title: '스마트 인퓨전 펌프(Infusion Pump) 관리 인터페이스 취약점',
    targetSystem: 'Bedside Infusion Hub v1.8',
    targetVendor: 'Biomedical Devices Corp',
    severity: 'CRITICAL',
    status: 'PATCH_VERIFIED',
    discoveredAt: '2026-09-20',
    notifiedAt: '2026-09-25',
    patchVerifiedAt: '2026-11-20',
    summary: '[비공개 기밀 연구] 제조사 펌웨어 핫픽스 검증 단계 완료 (공개 미승인 상태).',
    nonIntrusiveMitigation: '내부 임상망 격리 VLAN 배치 및 관리 포트 443 mTLS 통신 강제.',
  },
  {
    id: 'MSL-2026-VULN04',
    title: '유전체 시퀀싱(NGS) 파이프라인 임시 파일 무결성 결함',
    targetSystem: 'BioGenome Pipeline Suite v4.0',
    targetVendor: 'Genomics Lab Platform',
    severity: 'MEDIUM',
    status: 'NOTIFIED_90D',
    discoveredAt: '2026-10-15',
    notifiedAt: '2026-10-22',
    daysRemaining: 56,
    summary: '[비공개 연구] 제조사 90일 조율 프로세스 진행 중 (패치 배포 대기).',
    nonIntrusiveMitigation: '임시 디렉터리 권한 700 제한 및 전송 파일 SHA-256 해시 검증.',
  },
  {
    id: 'MSL-2026-VULN05',
    title: '임상 결정 보조 AI 에이전트 간접 프롬프트 인젝션 취약점',
    targetSystem: 'Clinical Reasoning Agent v1.0',
    targetVendor: 'HealthAI Studio',
    severity: 'HIGH',
    status: 'DISCOVERED',
    discoveredAt: '2026-11-10',
    summary: '[내부 발견 기밀] 초기 연구 및 PoC 살균 분석 진행 중.',
    nonIntrusiveMitigation: '에이전트 입력 텍스트 전처리 필터 및 도구 호출 파라미터 화이트리스트 적용.',
  },
];
