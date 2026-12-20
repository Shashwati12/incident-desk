import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProduction } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';

const clientBuild = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../client/dist',
);

export function createApp() {
  const app = express();

  // Hosting adds proxies in front of the app. Express needs their exact number to
  // find the visitor's IP for the rate limiter: too few gives a proxy's address,
  // too many lets visitors fake theirs.
  app.set('trust proxy', env.TRUSTED_PROXIES);

  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  if (env.NODE_ENV !== 'test') app.use(morgan(isProduction ? 'combined' : 'dev'));

  app.use('/api', apiRoutes);
  app.use('/api', notFound);

  // Once built, the React app is served from here, so one process runs it all.
  if (fs.existsSync(clientBuild)) {
    app.use(express.static(clientBuild));
    app.get('/{*path}', (_req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
