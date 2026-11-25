interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const ipRequestMap = new Map<string, RateLimitEntry>();

// 기본 설정: 분당 최대 30회 요청 허용
const DEFAULT_LIMIT = 30;
const WINDOW_MS = 60 * 1000;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
  errorResponse?: {
    statusCode: 429;
    error: string;
    message: string;
  };
}

export function checkRateLimit(
  clientIp: string,
  limit: number = DEFAULT_LIMIT
): RateLimitResult {
  const now = Date.now();
  const entry = ipRequestMap.get(clientIp);

  if (!entry || now > entry.resetAt) {
    ipRequestMap.set(clientIp, {
      count: 1,
      resetAt: now + WINDOW_MS,
    });
    return {
      allowed: true,
      limit,
      remaining: limit - 1,
      resetInSeconds: Math.ceil(WINDOW_MS / 1000),
    };
  }

  if (entry.count >= limit) {
    const resetInSeconds = Math.ceil((entry.resetAt - now) / 1000);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetInSeconds,
      errorResponse: {
        statusCode: 429,
        error: 'Too Many Requests',
        message: `요청 한도를 초과했습니다 (429). ${resetInSeconds}초 후에 다시 시도하십시오.`,
      },
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    limit,
    remaining: limit - entry.count,
    resetInSeconds: Math.ceil((entry.resetAt - now) / 1000),
  };
}
