import { Request, Response } from 'express';
import { z } from 'zod';
import { addWord, editWord, getWords, removeWord } from '../services/wordService.js';

const createWordSchema = z.object({
  hassaniya: z.string().min(1),
  arabic: z.string().min(1),
  partOfSpeech: z.string().optional(),
  notes: z.string().optional().nullable(),
});

const updateWordSchema = createWordSchema.partial({
  hassaniya: false,
  arabic: false,
});

export async function handleListWords(_req: Request, res: Response) {
  const rows = await getWords();
  res.json(rows);
}

export async function handleCreateWord(req: Request, res: Response) {
  const data = createWordSchema.parse(req.body);
  const id = await addWord({
    hassaniya: data.hassaniya.trim(),
    arabic: data.arabic.trim(),
    partOfSpeech: (data.partOfSpeech ?? 'غير محدد').trim(),
    notes: data.notes ?? null,
  });
  res.status(201).json({ id });
}

export async function handleUpdateWord(req: Request, res: Response) {
  const { wordId } = z.object({ wordId: z.string().uuid() }).parse(req.params);
  const data = updateWordSchema.parse(req.body);

  await editWord(wordId, {
    hassaniya: data.hassaniya.trim(),
    arabic: data.arabic.trim(),
    partOfSpeech: (data.partOfSpeech ?? 'غير محدد').trim(),
    notes: data.notes ?? null,
  });

  res.json({ ok: true });
}

export async function handleDeleteWord(req: Request, res: Response) {
  const { wordId } = z.object({ wordId: z.string().uuid() }).parse(req.params);
  await removeWord(wordId);
  res.json({ ok: true });
}

