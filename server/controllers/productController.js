import * as productService from '../services/productService.js';
import { Review } from '../models/Misc.js';
import ApiError from '../utils/ApiError.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';

const isAdmin = (req) => req.user?.role === 'admin';

// GET /api/products
export async function listProducts(req, res) {
  const result = await productService.listProducts(req.query, { admin: isAdmin(req) && req.query.admin === 'true' });
  res.json({ success: true, ...result });
}

// GET /api/products/:id
export async function getProduct(req, res) {
  const product = await productService.getProductById(req.params.id, { admin: isAdmin(req) });
  const related = await productService.getRelatedProducts(product);
  res.json({ success: true, data: product, related });
}

// POST /api/products (admin)
export async function createProduct(req, res) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product, message: 'Product created' });
}

// PUT /api/products/:id (admin)
export async function updateProduct(req, res) {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.json({ success: true, data: product, message: 'Product updated' });
}

// DELETE /api/products/:id (admin)
export async function deleteProduct(req, res) {
  await productService.deleteProduct(req.params.id);
  res.json({ success: true, message: 'Product deleted' });
}

// GET /api/products/:id/reviews
export async function listReviews(req, res) {
  const product = await productService.getProductById(req.params.id);
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 5, maxLimit: 20 });
  const [data, total, breakdown] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments({ product: product._id }),
    Review.aggregate([{ $match: { product: product._id } }, { $group: { _id: '$rating', count: { $sum: 1 } } }]),
  ]);
  const counts = Object.fromEntries([5, 4, 3, 2, 1].map((r) => [r, breakdown.find((b) => b._id === r)?.count || 0]));
  res.json({ success: true, data, breakdown: counts, pagination: buildPaginationMeta({ page, limit, total }) });
}

// POST /api/products/:id/reviews (logged in) — one review per customer; posting again updates it
export async function addReview(req, res) {
  const product = await productService.getProductById(req.params.id);
  if (req.user.role === 'admin') throw ApiError.forbidden('Admins cannot review products');
  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      productType: product.productType,
      name: req.user.name,
      rating: Number(req.body.rating),
      comment: String(req.body.comment || ''),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
  await productService.refreshRating(product._id, product.productType);
  res.status(201).json({ success: true, data: review, message: 'Thank you for your review!' });
}
