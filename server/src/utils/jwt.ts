import jwt from 'jsonwebtoken';
import type { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface JwtPayload {
  sub: string;
  role: 'admin' | 'user';
}

/**
 * يحول قيمة expires من string إلى نوع مناسب لـ SignOptions
 * يقبل أرقام أو نصوص مثل "1h", "15m"
 */
function parseExpires(value: string): SignOptions['expiresIn'] {
  const asNumber = Number(value);
  if (!Number.isNaN(asNumber)) {
    return asNumber; // عدد بالثواني
  }
  // تجاوز TypeScript لقبول أي string صالح
  return value as unknown as SignOptions['expiresIn'];
}

export function signAccessToken(payload: JwtPayload) {
  const options: SignOptions = { expiresIn: parseExpires(env.jwt.expiresIn) };
  return jwt.sign(payload, env.jwt.secret as Secret, options);
}

export function signRefreshToken(payload: JwtPayload) {
  const options: SignOptions = { expiresIn: parseExpires(env.jwt.refreshExpiresIn) };
  return jwt.sign(payload, env.jwt.secret as Secret, options);
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwt.secret as Secret) as JwtPayload & jwt.JwtPayload;
}
