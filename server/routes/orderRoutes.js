import { Router } from 'express';
import * as orders from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.post('/', validate(rules.order), orders.createOrder);
router.get('/my-orders', orders.myOrders);
router.get('/:id', orders.getOrder);
router.put('/:id/cancel', orders.cancelOrder);

export default router;
