import { AUTH_COOKIE } from '../config/constants.js';
import { User } from '../models/User.js';
import { verifyToken } from '../services/tokenService.js';
import { AppError } from '../utils/AppError.js';

/**
 * Requires a valid login. The user is loaded on every request, so a role
 * change applies immediately instead of when the token expires.
 */
export async function requireAuth(req, _res, next) {
  const userId = verifyToken(req.cookies[AUTH_COOKIE]);
  const user = userId && (await User.findById(userId));
  if (!user) throw new AppError(401, 'Please log in to continue');

  req.user = user;
  next();
}

export function requireAdmin(req, _res, next) {
  if (req.user.role !== 'admin') throw new AppError(403, 'Only admins can do this');
  next();
}
