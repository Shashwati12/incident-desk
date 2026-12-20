import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Incident } from '../src/models/Incident.js';
import { UNKNOWN_ID, app, createIncident, createService, loginAs } from './helpers.js';

const RESOLUTION = 'Rolled back the broken deploy.';

const setStatus = (agent, id, status, note) =>
  agent.post(`/api/incidents/${id}/status`).send({ status, note });

describe('reporting and reading incidents', () => {
  it('requires a login', async () => {
    await request(app).get('/api/incidents').expect(401);
    await request(app).post('/api/incidents').send({}).expect(401);
  });

  it('saves a new incident as open, with its reporter and first timeline entry', async () => {
    const { agent, user } = await loginAs('member', 'Riya');
    const incident = await createIncident(agent);

    expect(incident).toMatchObject({ status: 'open', resolvedAt: null, assignee: null });
    expect(incident.reporter.name).toBe('Riya');
    expect(incident.timeline).toHaveLength(1);

    const saved = await Incident.findById(incident._id);
    expect(String(saved.reporter)).toBe(user.id);
  });

  it('rejects missing fields and services that do not exist', async () => {
    const { agent } = await loginAs();
    const empty = await agent.post('/api/incidents').send({}).expect(400);
    expect(Object.keys(empty.body.error.fields).sort()).toEqual([
      'description',
      'service',
      'severity',
      'title',
    ]);

    const response = await agent
      .post('/api/incidents')
      .send({
        title: 'Valid title',
        description: 'Valid description',
        severity: 'low',
        service: UNKNOWN_ID,
      })
      .expect(400);
    expect(response.body.error.fields.service).toBeDefined();
    expect(await Incident.countDocuments()).toBe(0);
  });

  it('returns 404 for an unknown incident and 400 for a malformed id', async () => {
    const { agent } = await loginAs();
    await agent.get(`/api/incidents/${UNKNOWN_ID}`).expect(404);
    await agent.get('/api/incidents/not-an-id').expect(400);
  });
});

describe('listing incidents', () => {
  it('filters, searches and splits results into pages', async () => {
    const { agent } = await loginAs();
    const service = (await createService()).id;
    await createIncident(agent, { service, title: 'Login is slow', severity: 'low' });
    await createIncident(agent, { service, title: 'Checkout (EU) is down', severity: 'critical' });
    await createIncident(agent, { service, title: 'Checkout total is wrong', severity: 'low' });

    const titles = async (query) => {
      const response = await agent.get('/api/incidents').query(query).expect(200);
      return response.body.incidents.map((incident) => incident.title);
    };

    expect(await titles({})).toHaveLength(3);
    expect(await titles({ severity: 'critical' })).toEqual(['Checkout (EU) is down']);
    expect(await titles({ search: 'checkout' })).toHaveLength(2);
    // Brackets have a special meaning in a regex and must be taken literally.
    expect(await titles({ search: '(eu)' })).toEqual(['Checkout (EU) is down']);
    expect(await titles({ search: 'checkout', severity: 'low' })).toEqual([
      'Checkout total is wrong',
    ]);

    const page = await agent.get('/api/incidents').query({ limit: 2, page: 2 }).expect(200);
    expect(page.body).toMatchObject({ total: 3, page: 2, pages: 2 });
    expect(page.body.incidents).toHaveLength(1);
  });

  it('can list everything that is not resolved yet', async () => {
    const { agent } = await loginAs();
    const open = await createIncident(agent);
    const investigating = await createIncident(agent);
    const resolved = await createIncident(agent);
    await setStatus(agent, investigating._id, 'investigating').expect(200);
    await setStatus(agent, resolved._id, 'investigating').expect(200);
    await setStatus(agent, resolved._id, 'resolved', RESOLUTION).expect(200);

    const { body } = await agent.get('/api/incidents?status=unresolved').expect(200);
    expect(body.incidents.map((incident) => incident._id).sort()).toEqual(
      [open._id, investigating._id].sort(),
    );
  });

  it('rejects filters it does not understand', async () => {
    const { agent } = await loginAs();
    await agent.get('/api/incidents?status=broken').expect(400);
    await agent.get('/api/incidents?status[$ne]=open').expect(400);
    await agent.get('/api/incidents?limit=5000').expect(400);
  });
});

describe('status changes', () => {
  it('moves from open to resolved, and can be reopened', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);

    await setStatus(agent, id, 'investigating').expect(200);

    const resolved = await setStatus(agent, id, 'resolved', RESOLUTION).expect(200);
    expect(resolved.body.incident.resolvedAt).not.toBeNull();
    expect(resolved.body.incident.timeline.at(-1)).toMatchObject({
      type: 'status',
      fromStatus: 'investigating',
      toStatus: 'resolved',
      message: RESOLUTION,
    });

    const reopened = await setStatus(agent, id, 'investigating').expect(200);
    expect(reopened.body.incident.resolvedAt).toBeNull();
  });

  it('does not allow skipping a step', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);
    const response = await setStatus(agent, id, 'resolved', RESOLUTION).expect(409);
    expect(response.body.error.message).toContain('from open to resolved');
  });

  it('needs an explanation before resolving', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);
    await setStatus(agent, id, 'investigating').expect(200);
    const response = await setStatus(agent, id, 'resolved').expect(400);
    expect(response.body.error.fields.note).toBeDefined();
  });

  it('applies only one of two changes made at the same time', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);

    const responses = await Promise.all([
      setStatus(agent, id, 'investigating'),
      setStatus(agent, id, 'investigating'),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);

    const saved = await Incident.findById(id);
    expect(saved.timeline).toHaveLength(2);
  });
});

describe('editing and updates', () => {
  it('records what changed and who was assigned', async () => {
    const { agent, user } = await loginAs('member', 'Mohit');
    const { _id: id } = await createIncident(agent, { severity: 'low' });

    const response = await agent
      .patch(`/api/incidents/${id}`)
      .send({ severity: 'critical', assignee: user.id })
      .expect(200);
    expect(response.body.incident.assignee.name).toBe('Mohit');
    expect(response.body.incident.timeline.at(-1).message).toBe(
      'Changed severity from low to critical. Assigned to Mohit',
    );
  });

  it('adds no timeline entry when nothing really changed', async () => {
    const { agent } = await loginAs();
    const incident = await createIncident(agent);
    const response = await agent
      .patch(`/api/incidents/${incident._id}`)
      .send({ title: incident.title })
      .expect(200);
    expect(response.body.incident.timeline).toHaveLength(1);
  });

  it('does not let an edit change the status directly', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);
    await agent.patch(`/api/incidents/${id}`).send({ status: 'resolved' }).expect(400);
  });

  it('adds an update to the timeline and rejects an empty one', async () => {
    const { agent } = await loginAs();
    const { _id: id } = await createIncident(agent);
    const response = await agent
      .post(`/api/incidents/${id}/updates`)
      .send({ message: 'Restarted the server' })
      .expect(201);
    expect(response.body.incident.timeline.at(-1)).toMatchObject({
      type: 'comment',
      message: 'Restarted the server',
    });
    await agent.post(`/api/incidents/${id}/updates`).send({ message: '  ' }).expect(400);
  });
});

describe('deleting incidents', () => {
  it('is for admins only', async () => {
    const member = await loginAs('member');
    const admin = await loginAs('admin');
    const { _id: id } = await createIncident(member.agent);

    await member.agent.delete(`/api/incidents/${id}`).expect(403);
    await admin.agent.delete(`/api/incidents/${id}`).expect(204);
    await admin.agent.get(`/api/incidents/${id}`).expect(404);
  });
});
