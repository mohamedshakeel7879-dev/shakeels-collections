import crypto from 'node:crypto';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/** "Classic Oxford Shirt!" → "classic-oxford-shirt" */
export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Makes user text safe to use inside a RegExp (search boxes). */
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isValidId(id) {
  return mongoose.isValidObjectId(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
}

export function randomCode(length = 4) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

export function signToken(user, remember = false) {
  return jwt.sign({ id: String(user._id), role: user.role, tv: user.tokenVersion || 0 }, env.jwtSecret, {
    expiresIn: remember ? env.jwtRememberExpiresIn : env.jwtExpiresIn,
  });
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Keep only the listed keys of an object (protects against mass assignment). */
export function pick(source, keys) {
  return Object.fromEntries(keys.filter((k) => source[k] !== undefined).map((k) => [k, source[k]]));
}

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
