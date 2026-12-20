import { z } from 'zod';
import { SEVERITIES, STATUSES } from '../config/constants.js';
import { objectId, text } from './common.js';

const fields = {
  title: text('Title', { min: 5, max: 120 }),
  description: text('Description', { min: 10, max: 4000 }),
  service: z.string({ error: 'Choose a service' }).min(1, 'Choose a service').pipe(objectId),
  severity: z.enum(SEVERITIES, { error: 'Choose a severity' }),
  assignee: objectId.nullable(),
};

export const createIncidentSchema = z.object({
  ...fields,
  assignee: fields.assignee.default(null),
});

export const updateIncidentSchema = z
  .strictObject(fields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Send at least one field to change');

export const changeStatusSchema = z
  .object({
    status: z.enum(STATUSES, { error: 'Choose a valid status' }),
    note: z.string().trim().max(2000, 'Note must be at most 2000 characters').default(''),
  })
  .refine((body) => body.status !== 'resolved' || body.note.length >= 10, {
    path: ['note'],
    message: 'Explain how it was resolved (at least 10 characters)',
  });

export const addUpdateSchema = z.object({
  message: text('Update', { min: 2, max: 2000 }),
});

// Strict, so a mistyped filter is an error instead of silently returning everything.
export const listIncidentsSchema = z.strictObject({
  status: z.enum([...STATUSES, 'unresolved']).optional(),
  severity: z.enum(SEVERITIES).optional(),
  service: objectId.optional(),
  assignee: objectId.optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// The export takes the same filters but always returns every match.
export const exportIncidentsSchema = listIncidentsSchema.omit({ page: true, limit: true });
