export interface UrlValidationResult {
  isSafe: boolean;
  reason?: string;
  parsedUrl?: URL;
}

const BLOCKED_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '[::1]',
  '0:0:0:0:0:0:0:1',
  '[0:0:0:0:0:0:0:1]',
  '::ffff:127.0.0.1',
  '[::ffff:127.0.0.1]',
  '169.254.169.254', // AWS/GCP/Azure/Oracle Cloud Instance Metadata
  '[169.254.169.254]',
]);

const BLOCKED_EXTENSIONS = ['.local', '.internal', '.corp', '.lan', '.home', '.arpa', '.nip.io', '.sslip.io'];

export function validateSafeUrl(urlString: string): UrlValidationResult {
  if (!urlString || typeof urlString !== 'string') {
    return { isSafe: false, reason: 'URL이 입력되지 않았습니다.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(urlString.trim());
  } catch {
    return { isSafe: false, reason: '올바른 URL 형식이 아닙니다.' };
  }

  // 1. 프로토콜 검사 (HTTP/HTTPS만 허용)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { isSafe: false, reason: 'HTTP 및 HTTPS 프로토콜만 허용됩니다.' };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 2. 루프백 및 클라우드 메타데이터 단일 IP 차단
  if (BLOCKED_HOSTS.has(hostname) || hostname.endsWith('.localhost')) {
    return {
      isSafe: false,
      reason: `보안 가드레일: 로컬호스트 및 클라우드 메타데이터(${hostname}) 접근은 엄격히 차단됩니다.`,
    };
  }

  // 3. Hex/Octal/Decimal 표기 및 IPv6 우회 차단
  if (/^0x[0-9a-f]+/i.test(hostname) || /^\d+$/.test(hostname)) {
    return { isSafe: false, reason: '10진수/16진수 IP 인코딩을 통한 SSRF 우회가 차단되었습니다.' };
  }
  if (hostname.includes(':') && (hostname.includes('127.0.0.1') || hostname === '::1' || hostname === '[::1]')) {
    return { isSafe: false, reason: 'IPv6 변형 표기를 통한 로컬호스트 접근이 차단되었습니다.' };
  }

  // 3. 사설망 IP 대역 정규식 검사
  // 10.0.0.0 ~ 10.255.255.255
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return { isSafe: false, reason: '사설 IP 대역(10.x.x.x) 접근이 차단되었습니다.' };
  }

  // 172.16.0.0 ~ 172.31.255.255
  if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return { isSafe: false, reason: '사설 IP 대역(172.16~31.x.x) 접근이 차단되었습니다.' };
  }

  // 192.168.0.0 ~ 192.168.255.255
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return { isSafe: false, reason: '사설 IP 대역(192.168.x.x) 접근이 차단되었습니다.' };
  }

  // 127.0.0.0/8 대역
  if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
    return { isSafe: false, reason: '루프백 대역(127.x.x.x) 접근이 차단되었습니다.' };
  }

  // 4. 내부 도메인 확장자 차단 (.local, .internal 등)
  for (const ext of BLOCKED_EXTENSIONS) {
    if (hostname.endsWith(ext)) {
      return { isSafe: false, reason: `내부망 도메인(*${ext}) 접근이 차단되었습니다.` };
    }
  }

  return { isSafe: true, parsedUrl: parsed };
}
