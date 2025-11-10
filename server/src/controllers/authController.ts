import { Request, Response } from 'express';
import { z } from 'zod';
import { ensureDefaultAdmin, login, logout, refreshSession, registerUser } from '../services/authService.js';
import { env } from '../config/env.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'user']),
});

export async function handleLogin(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const result = await login(data.email, data.password);
  res.json(result);
}

export async function handleRefresh(req: Request, res: Response) {
  const data = refreshSchema.parse(req.body);
  const result = await refreshSession(data.refreshToken);
  res.json(result);
}

export async function handleLogout(req: Request, res: Response) {
  const data = refreshSchema.parse(req.body);
  await logout(data.refreshToken);
  res.json({ ok: true });
}

export async function handleRegister(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  const id = await registerUser(data);
  res.status(201).json({ id });
}

export async function handleEnsureAdmin(_req: Request, res: Response) {
  const defaults = {
    name: process.env.DEFAULT_ADMIN_NAME ?? 'Super Admin',
    email: process.env.DEFAULT_ADMIN_EMAIL ?? 'admin@example.com',
    password: process.env.DEFAULT_ADMIN_PASSWORD ?? 'change-me-now',
  };
  await ensureDefaultAdmin(defaults);
  res.json({ ok: true, email: defaults.email });
}

