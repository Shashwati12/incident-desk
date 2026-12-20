import * as incidentService from '../services/incidentService.js';

export async function list(req, res) {
  res.json(await incidentService.listIncidents(req.valid.query));
}

export async function get(req, res) {
  res.json({ incident: await incidentService.getIncident(req.valid.params.id) });
}

export async function create(req, res) {
  const incident = await incidentService.createIncident(req.valid.body, req.user);
  res.status(201).json({ incident });
}

export async function update(req, res) {
  const { params, body } = req.valid;
  res.json({ incident: await incidentService.updateIncident(params.id, body, req.user) });
}

export async function changeStatus(req, res) {
  const { params, body } = req.valid;
  res.json({ incident: await incidentService.changeStatus(params.id, body, req.user) });
}

export async function addUpdate(req, res) {
  const { params, body } = req.valid;
  const incident = await incidentService.addUpdate(params.id, body.message, req.user);
  res.status(201).json({ incident });
}

export async function remove(req, res) {
  await incidentService.deleteIncident(req.valid.params.id);
  res.status(204).end();
}
