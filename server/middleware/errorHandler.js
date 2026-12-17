import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

/** 404 for any /api route that does not exist. */
export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Converts every error into a consistent JSON response:
 *   { success: false, message, errors? }
 * Known library errors (Mongoose, JWT, Multer, bad JSON) get proper status codes.
 * Stack traces are only included outside production.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let error = err;

  if (!(error instanceof ApiError)) {
    // Invalid MongoDB ObjectId, e.g. /api/products/abc
    if (err.name === 'CastError') {
      error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
    }
    // Mongoose schema validation
    else if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
      error = ApiError.unprocessable('Validation failed', errors);
    }
    // Duplicate unique key, e.g. email already registered
    else if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      error = ApiError.conflict(`An account or item with this ${field} already exists`);
    }
    // JWT problems
    else if (err.name === 'JsonWebTokenError') {
      error = ApiError.unauthorized('Invalid session. Please log in again.');
    } else if (err.name === 'TokenExpiredError') {
      error = ApiError.unauthorized('Your session has expired. Please log in again.');
    }
    // Multer upload errors
    else if (err.name === 'MulterError') {
      error = ApiError.badRequest(err.message);
    }
    // Malformed JSON body
    else if (err.type === 'entity.parse.failed') {
      error = ApiError.badRequest('Request body is not valid JSON');
    } else if (err.type === 'entity.too.large') {
      error = new ApiError(413, 'Request body is too large');
    } else {
      error = new ApiError(err.statusCode || 500, err.message || 'Internal server error');
      error.isOperational = false;
    }
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500 && !env.isTest) {
    console.error('✖ Unhandled error:', err);
  }

  const body = {
    success: false,
    // Never leak internal error details to customers in production.
    message:
      statusCode >= 500 && env.isProduction && !error.isOperational
        ? 'Something went wrong. Please try again later.'
        : error.message,
  };
  if (error.errors) body.errors = error.errors;
  if (!env.isProduction && statusCode >= 500) body.stack = err.stack;

  res.status(statusCode).json(body);
}
