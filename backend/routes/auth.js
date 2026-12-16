import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models.js';
import { fail, str } from '../utils.js';

const router = Router();

// Registration is only for students
router.post('/register', async (req, res) => {
  const fullName = str(req.body?.fullName), username = str(req.body?.username);
  const password = String(req.body?.password ?? '');
  if (!fullName) fail(400, 'Full name is required.');
  if (username.length < 4) fail(400, 'Username must be at least 4 characters.');
  if (password.length < 6) fail(400, 'Password must be at least 6 characters.');
  if (await User.exists({ username })) fail(400, 'This username is already taken.');
  await User.create({ fullName, username, password: await bcrypt.hash(password, 10), role: 'STUDENT' });
  res.json({ message: 'Registration successful. Please login.' });
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ username: str(req.body?.username) });
  if (!user || !(await bcrypt.compare(String(req.body?.password ?? ''), user.password)))
    fail(401, 'Invalid username or password.');
  res.json({ username: user.username, role: user.role, fullName: user.fullName || user.username });
});

export default router;
