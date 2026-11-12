// lib/jwt.ts
import { jwtDecode } from "jwt-decode";

interface TokenPayload {
  sub: string;
  exp: number;
}

export function getUserIdFromToken(token: string): number | null {
  try {
    const payload = jwtDecode<TokenPayload>(token);
    return Number(payload.sub);
  } catch {
    return null;
  }
}