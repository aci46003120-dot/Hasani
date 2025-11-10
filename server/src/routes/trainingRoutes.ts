import { Router } from 'express';
import { handleCreateTraining, handleListTraining, handleUpdateTrainingStatus } from '../controllers/trainingController.js';
import { requireRole } from '../middlewares/authMiddleware.js';

export const trainingRouter = Router();

trainingRouter.get('/', async (req, res, next) => {
  try {
    await handleListTraining(req, res);
  } catch (error) {
    next(error);
  }
});

trainingRouter.post('/', async (req, res, next) => {
  try {
    await handleCreateTraining(req, res);
  } catch (error) {
    next(error);
  }
});

trainingRouter.patch('/:entryId/status', requireRole('admin'), async (req, res, next) => {
  try {
    await handleUpdateTrainingStatus(req, res);
  } catch (error) {
    next(error);
  }
});

