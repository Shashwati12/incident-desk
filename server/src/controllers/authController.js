import { AUTH_COOKIE, SESSION_DAYS } from '../config/constants.js';
import { isProduction } from '../config/env.js';
import { checkCredentials, registerUser } from '../services/authService.js';
import { createToken } from '../services/tokenService.js';

const cookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read the token
  sameSite: 'strict', // other sites cannot send requests as the user
  secure: isProduction, // HTTPS only once deployed
  path: '/',
};

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

function startSession(res, user) {
  res.cookie(AUTH_COOKIE, createToken(user.id), {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

export async function register(req, res) {
  const user = await registerUser(req.valid.body);
  startSession(res, user);
  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req, res) {
  const user = await checkCredentials(req.valid.body);
  startSession(res, user);
  res.json({ user: toPublicUser(user) });
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
