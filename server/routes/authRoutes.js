import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authLimiter, validate(rules.register), auth.register);
router.post('/login', authLimiter, validate(rules.login), auth.login);
router.post('/logout', auth.logout);
router.post('/forgot-password', authLimiter, validate(rules.forgotPassword), auth.forgotPassword);
router.post('/reset-password', authLimiter, validate(rules.resetPassword), auth.resetPassword);
router.get('/me', protect, auth.me);

export default router;
