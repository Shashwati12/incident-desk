import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { AppError } from '../utils/AppError.js';

export async function list(_req, res) {
  const services = await Service.find().sort({ name: 1 }).collation({ locale: 'en', strength: 2 });
  res.json({ services });
}

export async function create(req, res) {
  res.status(201).json({ service: await Service.create(req.valid.body) });
}

export async function update(req, res) {
  const service = await Service.findByIdAndUpdate(req.valid.params.id, req.valid.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!service) throw new AppError(404, 'Service not found');
  res.json({ service });
}

export async function remove(req, res) {
  const { id } = req.valid.params;
  if (await Incident.exists({ service: id })) {
    throw new AppError(409, 'This service has incidents, so it cannot be deleted');
  }
  const deleted = await Service.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'Service not found');
  res.status(204).end();
}
