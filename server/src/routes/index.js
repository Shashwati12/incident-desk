import { Router } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import * as statsController from '../controllers/statsController.js';
import { requireAuth } from '../middleware/auth.js';
import { authRoutes } from './authRoutes.js';
import { incidentRoutes } from './incidentRoutes.js';
import { serviceRoutes } from './serviceRoutes.js';
import { userRoutes } from './userRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database unavailable' });
});
apiRoutes.get('/config', (_req, res) => res.json({ demoMode: env.DEMO_MODE }));

apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/incidents', incidentRoutes);
apiRoutes.use('/services', serviceRoutes);
apiRoutes.use('/users', userRoutes);
apiRoutes.get('/stats', requireAuth, statsController.get);
