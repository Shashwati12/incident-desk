import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';

export const authRoutes = Router();

authRoutes.post(
  '/register',
  registerLimiter,
  validate({ body: registerSchema }),
  controller.register,
);
authRoutes.post('/login', loginLimiter, validate({ body: loginSchema }), controller.login);
authRoutes.post('/logout', controller.logout);
authRoutes.get('/me', requireAuth, controller.me);
