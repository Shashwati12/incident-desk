import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Incident } from '../src/models/Incident.js';
import { app, createIncident, createService, loginAs } from './helpers.js';

describe('services', () => {
  it('lets admins manage services and members only read them', async () => {
    const admin = await loginAs('admin');
    const member = await loginAs('member');

    const created = await admin.agent.post('/api/services').send({ name: 'Search' }).expect(201);
    const url = `/api/services/${created.body.service._id}`;

    await member.agent.post('/api/services').send({ name: 'Other' }).expect(403);
    await member.agent.put(url).send({ name: 'Other' }).expect(403);
    await member.agent.delete(url).expect(403);
    expect((await member.agent.get('/api/services').expect(200)).body.services).toHaveLength(1);

    const renamed = await admin.agent.put(url).send({ name: 'Search API' }).expect(200);
    expect(renamed.body.service.name).toBe('Search API');
    await admin.agent.delete(url).expect(204);
  });

  it('rejects a duplicate name, whatever its capitals', async () => {
    const { agent } = await loginAs('admin');
    await agent.post('/api/services').send({ name: 'Search' }).expect(201);
    const response = await agent.post('/api/services').send({ name: 'SEARCH' }).expect(409);
    expect(response.body.error.fields.name).toBeDefined();
  });

  it('keeps a service that still has incidents', async () => {
    const { agent } = await loginAs('admin');
    const service = await createService();
    await createIncident(agent, { service: service.id });
    await agent.delete(`/api/services/${service.id}`).expect(409);
  });
});

describe('users', () => {
  it('shows email addresses to admins only', async () => {
    const admin = await loginAs('admin');
    const member = await loginAs('member');

    const forAdmin = await admin.agent.get('/api/users').expect(200);
    const forMember = await member.agent.get('/api/users').expect(200);
    expect(forAdmin.body.users[0].email).toBeDefined();
    expect(forMember.body.users[0].email).toBeUndefined();
    expect(JSON.stringify(forAdmin.body)).not.toContain('passwordHash');
  });

  it('applies a new role immediately, without logging in again', async () => {
    const admin = await loginAs('admin');
    const member = await loginAs('member');

    await member.agent.post('/api/services').send({ name: 'Search' }).expect(403);
    await admin.agent
      .patch(`/api/users/${member.user.id}/role`)
      .send({ role: 'admin' })
      .expect(200);
    await member.agent.post('/api/services').send({ name: 'Search' }).expect(201);
  });

  it('stops members from changing roles and admins from changing their own', async () => {
    const admin = await loginAs('admin');
    const member = await loginAs('member');
    await member.agent
      .patch(`/api/users/${member.user.id}/role`)
      .send({ role: 'admin' })
      .expect(403);
    await admin.agent
      .patch(`/api/users/${admin.user.id}/role`)
      .send({ role: 'member' })
      .expect(409);
  });
});

describe('dashboard numbers', () => {
  it('returns zeros when there are no incidents', async () => {
    const { agent } = await loginAs();
    const { body } = await agent.get('/api/stats').expect(200);
    expect(body).toEqual({
      byStatus: { open: 0, investigating: 0, resolved: 0 },
      activeBySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
      activeByService: [],
      unassigned: 0,
      averageResolutionMs: null,
    });
  });

  it('counts incidents and averages the time to resolve', async () => {
    const { agent, user } = await loginAs();
    const service = await createService('Search');
    await createIncident(agent, { service: service.id, severity: 'critical' });
    await createIncident(agent, { service: service.id, severity: 'low', assignee: user.id });

    const HOUR = 60 * 60 * 1000;
    const start = new Date('2026-01-01T00:00:00Z');
    const finished = (hours) => ({
      title: 'Finished incident',
      description: 'Fixed some time ago.',
      service: service.id,
      severity: 'high',
      status: 'resolved',
      reporter: user.id,
      createdAt: start,
      resolvedAt: new Date(start.getTime() + hours * HOUR),
    });
    await Incident.insertMany([finished(1), finished(3)]);

    const { body } = await agent.get('/api/stats').expect(200);
    expect(body.byStatus).toEqual({ open: 2, investigating: 0, resolved: 2 });
    expect(body.activeBySeverity).toEqual({ critical: 1, high: 0, medium: 0, low: 1 });
    expect(body.activeByService).toMatchObject([{ name: 'Search', count: 2 }]);
    expect(body.unassigned).toBe(1);
    expect(body.averageResolutionMs).toBe(2 * HOUR);
  });
});

describe('general API behaviour', () => {
  it('reports its health and answers unknown routes and bad JSON with JSON errors', async () => {
    await request(app).get('/api/health').expect(200, { status: 'ok' });

    const unknown = await request(app).get('/api/nothing-here').expect(404);
    expect(unknown.body.error.message).toBe('No route for GET /api/nothing-here');

    const badJson = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":')
      .expect(400);
    expect(badJson.body.error.message).toBe('Request body is not valid JSON');
  });
});
