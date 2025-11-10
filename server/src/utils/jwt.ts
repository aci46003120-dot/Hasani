import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface JwtPayload {
  sub: string;
  role: 'admin' | 'user';
}

export function signAccessToken(payload: JwtPayload) {
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

export function signRefreshToken(payload: JwtPayload) {
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.refreshExpiresIn });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwt.secret) as JwtPayload & jwt.JwtPayload;
}

