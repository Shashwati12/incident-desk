import jwt from 'jsonwebtoken';
import { SESSION_DAYS } from '../config/constants.js';
import { env } from '../config/env.js';

export function createToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: `${SESSION_DAYS}d`,
  });
}

/** Returns the user id, or null when the token is missing, changed or expired. */
export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
  } catch {
    return null;
  }
}
