import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import * as orders from '../controllers/orderController.js';
import * as content from '../controllers/contentController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';
import { uploadImages } from '../middleware/upload.js';

/** Every route here requires a logged-in admin. Customers get 403. */
const router = Router();
router.use(protect, adminOnly);

router.get('/dashboard', admin.dashboard);

router.get('/orders', orders.adminListOrders);
router.get('/orders/:id', orders.getOrder);
router.put('/orders/:id', validate(rules.orderStatus), orders.adminUpdateOrder);

router.get('/customers', admin.listCustomers);
router.route('/customers/:id').get(admin.getCustomer).put(admin.updateCustomer);

router.route('/banners').get(content.adminListBanners).post(validate(rules.banner), content.createBanner);
router.route('/banners/:id').put(content.updateBanner).delete(content.deleteBanner);

router.get('/messages', admin.listMessages);
router.route('/messages/:id').put(admin.updateMessage).delete(admin.deleteMessage);

router.get('/subscribers', admin.listSubscribers);
router.delete('/subscribers/:id', admin.deleteSubscriber);

router.post('/uploads', uploadImages, admin.uploadImages);

export default router;
