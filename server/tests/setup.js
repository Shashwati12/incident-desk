import { afterAll, beforeAll, beforeEach } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Incident } from '../src/models/Incident.js';
import { Service } from '../src/models/Service.js';
import { User } from '../src/models/User.js';

const models = [User, Service, Incident];

beforeAll(async () => {
  await connectDatabase(env.MONGO_URI);
  // Waits for the indexes, because uniqueness depends on them.
  await Promise.all(models.map((model) => model.init()));
});

beforeEach(async () => {
  await Promise.all(models.map((model) => model.deleteMany()));
});

afterAll(disconnectDatabase);
