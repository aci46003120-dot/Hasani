import { Router } from 'express';
import { handleCreateUser, handleGetProfile, handleListUsers, handleUpdateUserRole } from '../controllers/userController.js';
import { requireRole } from '../middlewares/authMiddleware.js';

export const userRouter = Router();

userRouter.get('/me', async (req, res, next) => {
  try {
    await handleGetProfile(req, res);
  } catch (error) {
    next(error);
  }
});

userRouter.get('/', requireRole('admin'), async (req, res, next) => {
  try {
    await handleListUsers(req, res);
  } catch (error) {
    next(error);
  }
});

userRouter.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    await handleCreateUser(req, res);
  } catch (error) {
    next(error);
  }
});

userRouter.patch('/:userId/role', requireRole('admin'), async (req, res, next) => {
  try {
    await handleUpdateUserRole(req, res);
  } catch (error) {
    next(error);
  }
});

