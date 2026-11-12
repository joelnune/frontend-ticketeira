// utils/jwt.ts
interface JwtPayload {
  sub: string;
  exp: number;
  [key: string]: unknown;
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payloadBase64 = token.split(".")[1];
    const payloadJson = atob(payloadBase64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(payloadJson) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token);

  if (!payload || !payload.exp) {
    return true;
  }

  const nowInSeconds = Date.now() / 1000;
  return payload.exp < nowInSeconds;
}