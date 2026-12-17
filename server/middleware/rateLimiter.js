import { rateLimit } from 'express-rate-limit';
import env from '../config/env.js';

const json = (message) => ({ success: false, message });

/** Applies to every /api request. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 10_000 : 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: json('Too many requests. Please try again in a few minutes.'),
});

/** Stricter limit for login, register and password reset, against brute force. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isTest ? 10_000 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: json('Too many attempts. Please wait 15 minutes and try again.'),
});

/** For public forms (contact, newsletter) to limit spam. */
export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: env.isTest ? 10_000 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: json('Too many submissions. Please try again later.'),
});
