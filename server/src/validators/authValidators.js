import { z } from 'zod';
import { text } from './common.js';

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address'));

// bcrypt only reads the first 72 bytes, so anything longer is rejected
// rather than silently cut.
const newPassword = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');

export const registerSchema = z.object({
  name: text('Name', { min: 2, max: 60 }),
  email,
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});
