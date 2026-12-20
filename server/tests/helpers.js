import request from 'supertest';
import { createApp } from '../src/app.js';
import { Service } from '../src/models/Service.js';
import { User } from '../src/models/User.js';

export const app = createApp();
export const UNKNOWN_ID = '0123456789abcdef01234567';

let userCount = 0;

/** Registers a user and returns an agent that keeps the login cookie. */
export async function loginAs(role = 'member', name = 'Test User') {
  userCount += 1;
  const agent = request.agent(app);
  const response = await agent
    .post('/api/auth/register')
    .send({ name, email: `user${userCount}@example.com`, password: 'correct-horse' })
    .expect(201);

  if (role === 'admin') await User.updateOne({ _id: response.body.user.id }, { role });
  return { agent, user: response.body.user };
}

export function createService(name = 'Payments API') {
  return Service.create({ name });
}

export async function createIncident(agent, overrides = {}) {
  const service = overrides.service ?? (await createService(`Service ${Math.random()}`)).id;
  const response = await agent
    .post('/api/incidents')
    .send({
      title: 'Payments are failing',
      description: 'Customers see an error at checkout.',
      severity: 'high',
      ...overrides,
      service,
    })
    .expect(201);
  return response.body.incident;
}
