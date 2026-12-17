import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { pick, isValidId, signToken } from '../utils/helpers.js';
import { findProductsByIds, getProductById } from '../services/productService.js';

// GET /api/users/profile
export function getProfile(req, res) {
  res.json({ success: true, user: req.user.toPublic() });
}

// PUT /api/users/profile
export async function updateProfile(req, res) {
  const data = pick(req.body, ['name', 'email', 'phone']);
  if (data.email && data.email.toLowerCase() !== req.user.email) {
    if (await User.exists({ email: data.email.toLowerCase(), _id: { $ne: req.user._id } })) {
      throw ApiError.conflict('Another account already uses this email');
    }
  }
  if (req.body.savedAddress && typeof req.body.savedAddress === 'object') {
    data.savedAddress = pick(req.body.savedAddress, ['address', 'city', 'emirate']);
  }
  Object.assign(req.user, data);
  await req.user.save({ validateModifiedOnly: true });
  res.json({ success: true, user: req.user.toPublic(), message: 'Profile updated' });
}

// PUT /api/users/password
export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password +tokenVersion');
  if (!(await user.matchPassword(String(req.body.currentPassword)))) {
    throw ApiError.badRequest('Your current password is incorrect');
  }
  user.password = req.body.newPassword;
  await user.save();
  // Other sessions are now invalid; give this browser a fresh token.
  res.json({ success: true, message: 'Password changed', token: signToken(user) });
}

// GET /api/users/wishlist
export async function getWishlist(req, res) {
  const ids = req.user.wishlist.map((w) => w.product);
  const products = await findProductsByIds(ids, { includeInactive: false });
  const data = req.user.wishlist
    .map((w) => products.get(String(w.product)))
    .filter(Boolean)
    .reverse(); // newest first
  res.json({ success: true, data });
}

// POST /api/users/wishlist   body: { productId }
export async function addToWishlist(req, res) {
  const { productId } = req.body;
  if (!isValidId(productId)) throw ApiError.badRequest('Invalid product');
  await getProductById(productId); // 404 if it doesn't exist
  if (!req.user.wishlist.some((w) => String(w.product) === String(productId))) {
    if (req.user.wishlist.length >= 200) throw ApiError.badRequest('Your wishlist is full');
    req.user.wishlist.push({ product: productId });
    await req.user.save({ validateModifiedOnly: true });
  }
  res.status(201).json({ success: true, ids: req.user.wishlist.map((w) => String(w.product)) });
}

// DELETE /api/users/wishlist/:productId
export async function removeFromWishlist(req, res) {
  req.user.wishlist = req.user.wishlist.filter((w) => String(w.product) !== String(req.params.productId));
  await req.user.save({ validateModifiedOnly: true });
  res.json({ success: true, ids: req.user.wishlist.map((w) => String(w.product)) });
}
