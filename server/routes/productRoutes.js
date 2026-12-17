import { Router } from 'express';
import * as products from '../controllers/productController.js';
import { protect, optionalAuth, adminOnly } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';

const router = Router();

router
  .route('/')
  .get(optionalAuth, products.listProducts)
  .post(protect, adminOnly, validate(rules.product), products.createProduct);

router
  .route('/:id')
  .get(optionalAuth, products.getProduct)
  .put(protect, adminOnly, validate(rules.productUpdate), products.updateProduct)
  .delete(protect, adminOnly, products.deleteProduct);

router
  .route('/:id/reviews')
  .get(products.listReviews)
  .post(protect, validate(rules.review), products.addReview);

export default router;
