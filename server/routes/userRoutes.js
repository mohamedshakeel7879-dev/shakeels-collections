import { Router } from 'express';
import * as users from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate, rules } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.route('/profile').get(users.getProfile).put(validate(rules.updateProfile), users.updateProfile);
router.put('/password', validate(rules.changePassword), users.changePassword);
router.route('/wishlist').get(users.getWishlist).post(users.addToWishlist);
router.delete('/wishlist/:productId', users.removeFromWishlist);

export default router;
