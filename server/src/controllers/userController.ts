import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { createNewUser, getAllUsers, getUserProfile, updateUserRoleById } from '../services/userService.js';

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'user']),
});

const updateRoleSchema = z.object({
  role: z.enum(['admin', 'user']),
});

export async function handleGetProfile(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: 'غير مصرح.' });
  }
  const user = await getUserProfile(req.user.id);
  res.json(user);
}

export async function handleListUsers(_req: AuthenticatedRequest, res: Response) {
  const users = await getAllUsers();
  res.json(users);
}

export async function handleCreateUser(req: AuthenticatedRequest, res: Response) {
  const data = createUserSchema.parse(req.body);
  const id = await createNewUser(data);
  res.status(201).json({ id });
}

export async function handleUpdateUserRole(req: AuthenticatedRequest, res: Response) {
  const data = updateRoleSchema.parse(req.body);
  const { userId } = z.object({ userId: z.string().uuid() }).parse(req.params);
  await updateUserRoleById(userId, data.role);
  res.json({ ok: true });
}

