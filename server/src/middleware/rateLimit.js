import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const MINUTE = 60 * 1000;

function createLimiter({ message, ...options }) {
  return rateLimit({
    skip: () => env.NODE_ENV === 'test',
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { message } },
    ...options,
  });
}

/** Slows down password guessing. Successful logins do not count. */
export const loginLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 20,
  skipSuccessfulRequests: true,
  message: 'Too many attempts. Please try again in 15 minutes.',
});

/** Stops one address from creating accounts in bulk, so every request counts. */
export const registerLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 20,
  message: 'Too many registrations. Please try again in an hour.',
});

/** An export reads every matching incident. Runs after login, so it counts per user. */
export const exportLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 10,
  keyGenerator: (req) => req.user.id,
  message: 'Too many exports. Please try again in a minute.',
});
