import { Response } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { changeTrainingStatus, listEntriesForRole, submitTrainingEntry } from '../services/trainingService.js';

const createTrainingSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(20),
  category: z.string().optional().nullable(),
});

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});

export async function handleListTraining(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: 'غير مصرح.' });
  }
  const entries = await listEntriesForRole(req.user.role, req.user.id);
  res.json(entries);
}

export async function handleCreateTraining(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: 'غير مصرح.' });
  }
  const data = createTrainingSchema.parse(req.body);
  const id = await submitTrainingEntry({
    ...data,
    createdBy: req.user.id,
  });
  res.status(201).json({ id });
}

export async function handleUpdateTrainingStatus(req: AuthenticatedRequest, res: Response) {
  const data = updateStatusSchema.parse(req.body);
  const { entryId } = z.object({ entryId: z.string().uuid() }).parse(req.params);
  await changeTrainingStatus(entryId, data.status);
  res.json({ ok: true });
}

