import { Router } from 'express';
import { handleLogin, handleLogout, handleRefresh, handleRegister } from '../controllers/authController.js';
import { authMiddleware, requireRole } from '../middlewares/authMiddleware.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res, next) => {
  try {
    await handleLogin(req, res);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    await handleRefresh(req, res);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    await handleLogout(req, res);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/register', authMiddleware, requireRole('admin'), async (req, res, next) => {
  try {
    await handleRegister(req, res);
  } catch (error) {
    next(error);
  }
});

