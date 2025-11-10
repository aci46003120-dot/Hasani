import { Router } from 'express';
import { handleCreateWord, handleDeleteWord, handleListWords, handleUpdateWord } from '../controllers/wordController.js';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware.js';

export const wordRouter = Router();

wordRouter.get('/', async (req, res, next) => {
  try {
    await handleListWords(req, res);
  } catch (error) {
    next(error);
  }
});

wordRouter.post('/', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    await handleCreateWord(req, res);
  } catch (error) {
    next(error);
  }
});

wordRouter.put('/:wordId', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    await handleUpdateWord(req, res);
  } catch (error) {
    next(error);
  }
});

wordRouter.delete('/:wordId', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    await handleDeleteWord(req, res);
  } catch (error) {
    next(error);
  }
});

