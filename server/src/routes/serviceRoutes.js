import { Router } from 'express';
import * as controller from '../controllers/serviceController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { serviceSchema } from '../validators/adminValidators.js';
import { idParams } from '../validators/common.js';

export const serviceRoutes = Router();

serviceRoutes.use(requireAuth);

serviceRoutes.get('/', controller.list);
serviceRoutes.post('/', requireAdmin, validate({ body: serviceSchema }), controller.create);
serviceRoutes.put(
  '/:id',
  requireAdmin,
  validate({ params: idParams, body: serviceSchema }),
  controller.update,
);
serviceRoutes.delete('/:id', requireAdmin, validate({ params: idParams }), controller.remove);
