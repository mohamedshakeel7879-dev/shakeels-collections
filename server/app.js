import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';

import env from './config/env.js';
import apiRoutes from './routes/index.js';
import sanitize from './middleware/sanitize.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Builds the Express app without starting it, so tests can import it
 * and drive it with supertest without opening a port.
 */
export function createApp() {
  const app = express();

  // Behind Render/Railway/Nginx the client IP is in X-Forwarded-For.
  // Needed for the rate limiter to see real IPs.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // ── Security headers ──
  app.use(
    helmet({
      // Allow the React app (different origin in prod) to load uploaded product images.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // ── CORS: only the configured frontend URLs ──
  app.use(
    cors({
      origin(origin, callback) {
        // Same-origin requests, curl and server-to-server calls have no Origin header.
        if (!origin || env.clientUrls.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(compression());
  if (!env.isTest) app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  // ── Body parsing with size limits ──
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(sanitize);

  // ── Uploaded images (local provider). Long cache: file names are unique. ──
  app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'), { maxAge: '30d', immutable: true })
  );

  // ── Built-in store artwork (seed product images, banners) ──
  app.use('/static', express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));

  // ── API ──
  app.use('/api', apiLimiter, apiRoutes);

  app.get('/', (_req, res) => {
    res.json({ success: true, message: "Shakeel'S Collections API. See /api/health" });
  });

  // ── Errors (must be last) ──
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
