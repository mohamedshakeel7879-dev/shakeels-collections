import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import cartRoutes from './cartRoutes.js';
import orderRoutes from './orderRoutes.js';
import adminRoutes from './adminRoutes.js';
import * as content from '../controllers/contentController.js';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';
import { formLimiter } from '../middleware/rateLimiter.js';
import { CATALOG, UAE_EMIRATES } from '../config/catalog.js';
import { STORE } from '../config/store.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);

// Categories: public read, admin write
router.get('/categories', optionalAuth, content.listCategories);
router.post('/categories', protect, adminOnly, validate(rules.category), content.createCategory);
router.put('/categories/:id', protect, adminOnly, content.updateCategory);
router.delete('/categories/:id', protect, adminOnly, content.deleteCategory);

router.get('/banners', content.listActiveBanners);
router.post('/contact', formLimiter, validate(rules.contact), content.submitContact);
router.post('/newsletter', formLimiter, validate(rules.newsletter), content.subscribe);

// Static store settings for the frontend
router.get('/catalog', (_req, res) => res.json({ success: true, data: CATALOG }));
router.get('/settings', (_req, res) => res.json({ success: true, data: { ...STORE, emirates: UAE_EMIRATES } }));

export default router;
