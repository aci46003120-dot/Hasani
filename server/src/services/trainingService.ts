import { v4 as uuid } from 'uuid';
import {
  createTrainingEntry,
  listTrainingEntries,
  listTrainingEntriesForUser,
  updateTrainingStatus,
} from '../repositories/trainingRepository.js';

export async function listEntriesForRole(role: 'admin' | 'user', userId: string) {
  if (role === 'admin') {
    return listTrainingEntries();
  }
  return listTrainingEntriesForUser(userId);
}

export async function submitTrainingEntry(data: {
  title: string;
  content: string;
  category?: string | null;
  createdBy: string;
}) {
  const id = uuid();
  await createTrainingEntry({
    id,
    title: data.title,
    content: data.content,
    category: data.category ?? null,
    createdBy: data.createdBy,
  });
  return id;
}

export async function changeTrainingStatus(entryId: string, status: 'pending' | 'approved' | 'rejected') {
  await updateTrainingStatus(entryId, status);
}

