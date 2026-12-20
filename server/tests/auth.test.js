import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { app, loginAs } from './helpers.js';

const account = { name: 'Asha', email: 'asha@example.com', password: 'correct-horse' };

describe('registration', () => {
  it('creates a member, logs them in and stores only a password hash', async () => {
    const response = await request(app).post('/api/auth/register').send(account).expect(201);

    expect(response.body.user).toMatchObject({ email: account.email, role: 'member' });
    expect(JSON.stringify(response.body)).not.toContain('password');
    expect(response.headers['set-cookie'][0]).toMatch(/HttpOnly/);
    expect(response.headers['set-cookie'][0]).toMatch(/SameSite=Strict/);

    const saved = await User.findOne({ email: account.email }).select('+passwordHash');
    expect(saved.passwordHash).not.toBe(account.password);
  });

  it('ignores an attempt to register as an admin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...account, role: 'admin' })
      .expect(201);
    expect(response.body.user.role).toBe('member');
  });

  it('rejects an email that is already used, whatever its capitals', async () => {
    await request(app).post('/api/auth/register').send(account).expect(201);
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...account, email: 'ASHA@example.com' })
      .expect(409);
    expect(response.body.error.fields.email).toBeDefined();
  });

  it('reports every invalid field', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'nope', password: 'short' })
      .expect(400);
    expect(Object.keys(response.body.error.fields).sort()).toEqual(['email', 'name', 'password']);
  });
});

describe('login and session', () => {
  it('logs in, remembers the user and logs out', async () => {
    await request(app).post('/api/auth/register').send(account);
    const agent = request.agent(app);

    await agent.post('/api/auth/login').send(account).expect(200);
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user.email).toBe(account.email);

    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await request(app).post('/api/auth/register').send(account);
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: account.email, password: 'wrong' })
      .expect(401);
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong' })
      .expect(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects a query object in place of an email (NoSQL injection)', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: null }, password: { $ne: null } })
      .expect(400);
  });

  it('rejects forged and expired tokens', async () => {
    const { user } = await loginAs();
    const forged = jwt.sign({ sub: user.id }, 'some-other-secret');
    const expired = jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: -10 });

    for (const token of [forged, expired, 'garbage']) {
      await request(app)
        .get('/api/auth/me')
        .set('Cookie', `incident_desk_token=${token}`)
        .expect(401);
    }
  });
});
