import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

/** Members need names for the assignee list. Only admins see email addresses. */
export async function list(req, res) {
  const isAdmin = req.user.role === 'admin';
  const users = await User.find()
    .select(isAdmin ? 'name email role createdAt' : 'name')
    .sort({ name: 1 });
  res.json({ users });
}

export async function changeRole(req, res) {
  const { id } = req.valid.params;
  // Stops the last admin from locking everyone out by accident.
  if (id === req.user.id) throw new AppError(409, 'You cannot change your own role');

  const user = await User.findByIdAndUpdate(
    id,
    { role: req.valid.body.role },
    { returnDocument: 'after', runValidators: true },
  ).select('name email role createdAt');
  if (!user) throw new AppError(404, 'User not found');
  res.json({ user });
}
