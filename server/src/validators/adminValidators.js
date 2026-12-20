import { z } from 'zod';
import { ROLES } from '../config/constants.js';
import { text } from './common.js';

export const serviceSchema = z.object({
  name: text('Name', { min: 2, max: 60 }),
  description: z
    .string()
    .trim()
    .max(300, 'Description must be at most 300 characters')
    .default(''),
});

export const changeRoleSchema = z.object({
  role: z.enum(ROLES, { error: 'Choose a valid role' }),
});
