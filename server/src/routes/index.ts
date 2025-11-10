import { Router } from 'express';
import { authRouter } from './authRoutes.js';
import { userRouter } from './userRoutes.js';
import { trainingRouter } from './trainingRoutes.js';
import { wordRouter } from './wordRoutes.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

export const router = Router();

router.use('/auth', authRouter);
router.use('/users', authMiddleware, userRouter);
router.use('/training', authMiddleware, trainingRouter);
router.use('/words', wordRouter);

