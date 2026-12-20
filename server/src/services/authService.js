import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const BCRYPT_ROUNDS = 10;

// Compared against when the email is unknown, so that both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync('no account uses this password', BCRYPT_ROUNDS);

export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/** New accounts are always members. Only an admin can promote someone. */
export async function registerUser({ name, email, password }) {
  return User.create({ name, email, passwordHash: await hashPassword(password) });
}

export async function checkCredentials({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  // Same message either way, so the form does not reveal which part was wrong.
  if (!user || !matches) throw new AppError(401, 'Incorrect email or password');
  return user;
}
