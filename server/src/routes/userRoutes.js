import { Router } from 'express';
import * as controller from '../controllers/userController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changeRoleSchema } from '../validators/adminValidators.js';
import { idParams } from '../validators/common.js';

export const userRoutes = Router();

userRoutes.use(requireAuth);

userRoutes.get('/', controller.list);
userRoutes.patch(
  '/:id/role',
  requireAdmin,
  validate({ params: idParams, body: changeRoleSchema }),
  controller.changeRole,
);
