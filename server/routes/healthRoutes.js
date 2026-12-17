import { Router } from 'express';
import { dbState } from '../config/db.js';

const router = Router();

/**
 * GET /api/health
 * Used by the frontend setup check, uptime monitors and the deployment platform.
 */
router.get('/', (_req, res) => {
  const database = dbState();
  res.status(database === 'connected' ? 200 : 503).json({
    success: database === 'connected',
    service: "Shakeel'S Collections API",
    status: database === 'connected' ? 'ok' : 'degraded',
    database,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
