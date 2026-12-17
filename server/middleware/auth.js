import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

async function userFromToken(token) {
  const payload = jwt.verify(token, env.jwtSecret); // throws on invalid/expired
  const user = await User.findById(payload.id).select('+tokenVersion');
  if (!user) throw ApiError.unauthorized('This account no longer exists');
  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated. Please contact us.');
  if ((payload.tv || 0) !== (user.tokenVersion || 0)) {
    throw ApiError.unauthorized('Your password was changed. Please log in again.');
  }
  return user;
}

/** Requires a logged-in user. */
export async function protect(req, _res, next) {
  const token = readToken(req);
  if (!token) throw ApiError.unauthorized();
  req.user = await userFromToken(token);
  next();
}

/** Attaches the user if a valid token is present, otherwise continues as a guest. */
export async function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch {
      req.user = undefined;
    }
  }
  next();
}

/** Must come after protect. Customers get 403 on every admin route. */
export function adminOnly(req, _res, next) {
  if (req.user?.role !== 'admin') throw ApiError.forbidden('Admin access only');
  next();
}
