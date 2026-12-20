import { Router } from 'express';
import * as controller from '../controllers/incidentController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import {
  addUpdateSchema,
  changeStatusSchema,
  createIncidentSchema,
  listIncidentsSchema,
  updateIncidentSchema,
} from '../validators/incidentValidators.js';

export const incidentRoutes = Router();

incidentRoutes.use(requireAuth);

incidentRoutes.get('/', validate({ query: listIncidentsSchema }), controller.list);
incidentRoutes.post('/', validate({ body: createIncidentSchema }), controller.create);
incidentRoutes.get('/:id', validate({ params: idParams }), controller.get);
incidentRoutes.patch(
  '/:id',
  validate({ params: idParams, body: updateIncidentSchema }),
  controller.update,
);
incidentRoutes.post(
  '/:id/status',
  validate({ params: idParams, body: changeStatusSchema }),
  controller.changeStatus,
);
incidentRoutes.post(
  '/:id/updates',
  validate({ params: idParams, body: addUpdateSchema }),
  controller.addUpdate,
);
incidentRoutes.delete('/:id', requireAdmin, validate({ params: idParams }), controller.remove);
