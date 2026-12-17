import { Router } from 'express';
import * as cart from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';

const router = Router();

router.post('/preview', cart.previewCart); // guests

router.use(protect);
router
  .route('/')
  .get(cart.getCart)
  .post(validate(rules.cartAdd), cart.addToCart)
  .delete(cart.clearCart);
router.post('/merge', cart.mergeCart);
router
  .route('/:itemId')
  .put(validate(rules.cartUpdate), cart.updateItem)
  .delete(cart.removeItem);

export default router;
