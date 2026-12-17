import crypto from 'node:crypto';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import { signToken, hashToken } from '../utils/helpers.js';
import { sendEmail, passwordResetEmail } from '../services/emailService.js';

function authResponse(res, user, status = 200, remember = false) {
  res.status(status).json({ success: true, token: signToken(user, remember), user: user.toPublic() });
}

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, phone, password } = req.body;
  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists');
  const user = await User.create({ name, email, phone, password, role: 'customer' });
  authResponse(res, user, 201);
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password, remember } = req.body;
  const user = await User.findOne({ email }).select('+password +tokenVersion');
  // Same message for unknown email and wrong password, so emails can't be discovered.
  if (!user || !(await user.matchPassword(String(password)))) {
    throw ApiError.unauthorized('Incorrect email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated. Please contact us.');
  user.lastLoginAt = new Date();
  await user.save({ validateModifiedOnly: true });
  authResponse(res, user, 200, remember === true || remember === 'true');
}

// POST /api/auth/logout (tokens are stateless; the browser deletes its copy)
export function logout(_req, res) {
  res.json({ success: true, message: 'Logged out' });
}

// GET /api/auth/me
export function me(req, res) {
  res.json({ success: true, user: req.user.toPublic() });
}

// POST /api/auth/forgot-password
export async function forgotPassword(req, res) {
  const user = await User.findOne({ email: req.body.email, isActive: true });
  const response = {
    success: true,
    message: 'If an account exists for this email, a password reset link has been sent.',
  };

  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashToken(token);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateModifiedOnly: true });

    const url = `${env.clientUrls[0]}/reset-password/${token}`;
    const mail = passwordResetEmail(user.name, url);
    const { delivered } = await sendEmail({ to: user.email, ...mail });
    // Development convenience only: lets you test the flow without an email server.
    if (!delivered && !env.isProduction) response.devResetUrl = url;
  }
  res.json(response);
}

// POST /api/auth/reset-password   body: { token, password, confirmPassword }
export async function resetPassword(req, res) {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.body.token),
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires +tokenVersion');
  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired. Please request a new one.');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  authResponse(res, user);
}
