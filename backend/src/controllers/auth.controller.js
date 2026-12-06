import { signToken } from '../middleware/auth.js';
import * as users from '../services/user.service.js';
import { HttpError } from '../utils/httpError.js';

// Public sign-up always creates a normal USER; other roles are added by an admin.
export async function signup(req, res) {
  const user = await users.createUser({ ...req.valid.body, role: 'USER' });
  res.status(201).json({ token: signToken(user), user });
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await users.verifyCredentials(email, password);
  if (!user) throw new HttpError(401, 'Invalid email or password');
  res.json({ token: signToken(user), user });
}

export async function me(req, res) {
  const user = await users.findUserById(req.user.id);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  res.json({ user });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid.body;
  await users.changePassword(req.user.id, currentPassword, newPassword);
  res.json({ message: 'Password updated' });
}
