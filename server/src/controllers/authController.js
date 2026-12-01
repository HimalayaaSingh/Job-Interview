import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, CandidateProfile } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const issueToken = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN || '7d'
});

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name?.trim() || !email?.trim() || !password || !role) {
    throw httpError(400, 'Name, email, password, and role are required.');
  }
  if (!['candidate', 'employer'].includes(role)) {
    throw httpError(400, 'Role must be candidate or employer.');
  }
  if (password.length < 8) throw httpError(400, 'Password must be at least 8 characters.');
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw httpError(400, 'Enter a valid email address.');
  if (await User.exists({ email: normalizedEmail })) throw httpError(409, 'An account with this email already exists.');

  const user = await User.create({
    name: name.trim(), email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 12), role
  });
  if (role === 'candidate') await CandidateProfile.create({ userId: user.id });
  res.status(201).json({ token: issueToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) throw httpError(400, 'Email and password are required.');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, 'Email or password is incorrect.');
  }
  if (!user.isActive) throw httpError(403, 'This account is inactive. Please contact support.');
  res.json({ token: issueToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw httpError(400, 'Current and new passwords are required.');
  if (newPassword.length < 8) throw httpError(400, 'New password must be at least 8 characters.');
  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw httpError(400, 'Current password is incorrect.');
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password changed successfully.' });
});
