import { addHours } from 'date-fns';
import { v4 as uuid } from 'uuid';
import { findUserByEmail, createUser, DbUser, findUserById } from '../repositories/userRepository.js';
import { deleteRefreshToken, deleteRefreshTokensForUser, findRefreshToken, storeRefreshToken } from '../repositories/refreshTokenRepository.js';
import { verifyPassword, hashPassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken } from '../utils/jwt.js';

interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user';
  };
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const user = await findUserByEmail(email);
  if (!user) {
    throw Object.assign(new Error('بيانات الدخول غير صحيحة.'), { status: 401 });
  }

  const isValidPassword = await verifyPassword(password, user.password_hash);
  if (!isValidPassword) {
    throw Object.assign(new Error('بيانات الدخول غير صحيحة.'), { status: 401 });
  }

  const payload = { sub: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await deleteRefreshTokensForUser(user.id);
  await storeRefreshToken({
    id: uuid(),
    userId: user.id,
    token: refreshToken,
    expiresAt: addHours(new Date(), 24 * 7), // 7 days
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function refreshSession(token: string): Promise<LoginResult> {
  const stored = await findRefreshToken(token);
  if (!stored) {
    throw Object.assign(new Error('رمز التحديث غير صالح.'), { status: 401 });
  }

  if (stored.expires_at && new Date(stored.expires_at) < new Date()) {
    await deleteRefreshToken(token);
    throw Object.assign(new Error('رمز التحديث منتهي الصلاحية.'), { status: 401 });
  }

  const user = await findUserById(stored.user_id);
  if (!user) {
    await deleteRefreshToken(token);
    throw Object.assign(new Error('المستخدم غير موجود.'), { status: 401 });
  }

  const payload = { sub: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await deleteRefreshToken(token);
  await storeRefreshToken({
    id: uuid(),
    userId: user.id,
    token: refreshToken,
    expiresAt: addHours(new Date(), 24 * 7),
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function logout(token: string) {
  await deleteRefreshToken(token);
}

export async function registerUser(data: { name: string; email: string; password: string; role: 'admin' | 'user' }) {
  const existing = await findUserByEmail(data.email);
  if (existing) {
    throw Object.assign(new Error('هذا البريد مستخدم بالفعل.'), { status: 409 });
  }

  const passwordHash = await hashPassword(data.password);
  const id = uuid();

  await createUser({
    id,
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role,
  });

  return id;
}

export async function ensureDefaultAdmin(adminConfig: { name: string; email: string; password: string }) {
  const existing = await findUserByEmail(adminConfig.email);
  if (existing) {
    return;
  }

  await registerUser({ ...adminConfig, role: 'admin' });
  console.log('Created default admin user:', adminConfig.email);
}

