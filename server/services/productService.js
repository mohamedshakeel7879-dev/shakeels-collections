import mongoose from 'mongoose';
import { getProductModel } from '../models/product/productRegistry.js';
import { Review } from '../models/Misc.js';
import { resolveCollections, getLeafCategories, describeCollection } from './categoryService.js';
import ApiError from '../utils/ApiError.js';
import { escapeRegex, isValidId, pick, randomCode, slugify } from '../utils/helpers.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';
import { STORE } from '../config/store.js';

/**
 * One service for every product collection.
 * Cross-collection lists use MongoDB's $unionWith, so search, filters, sorting and
 * pagination happen inside the database in a single query.
 */

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { finalPrice: 1, _id: 1 },
  price_desc: { finalPrice: -1, _id: -1 },
  popular: { soldCount: -1, _id: -1 },
  rating: { rating: -1, numReviews: -1, _id: -1 },
  name: { name: 1, _id: 1 },
};

const EDITABLE_FIELDS = [
  'name', 'description', 'images', 'price', 'discountPrice', 'sizes', 'colors', 'stock',
  'specifications', 'isFeatured', 'isNewArrival', 'isActive',
];

const num = (v) => (v === undefined || v === '' || v === null ? undefined : Number(v));

function buildMatch(query, { admin }) {
  const match = {};

  if (!admin || !query.status || query.status === 'active') match.isActive = true;
  if (admin && query.status === 'inactive') match.isActive = false;
  if (admin && query.status === 'all') delete match.isActive;

  if (query.search) {
    const rx = new RegExp(escapeRegex(String(query.search).trim().slice(0, 80)), 'i');
    match.$or = [{ name: rx }, { subcategoryName: rx }, { categoryName: rx }, { colors: rx }];
  }

  const min = num(query.minPrice);
  const max = num(query.maxPrice);
  if (Number.isFinite(min) || Number.isFinite(max)) {
    match.finalPrice = {};
    if (Number.isFinite(min)) match.finalPrice.$gte = min;
    if (Number.isFinite(max)) match.finalPrice.$lte = max;
  }

  if (query.inStock === 'true') match.stock = { $gt: 0 };
  if (admin && query.lowStock === 'true') match.stock = { $lte: STORE.lowStockThreshold };
  if (query.featured === 'true') match.isFeatured = true;
  if (query.newArrival === 'true') match.isNewArrival = true;
  if (query.onSale === 'true') match.discountPrice = { $gt: 0 };
  if (query.minRating) match.rating = { $gte: Number(query.minRating) || 0 };

  if (query.exclude && isValidId(query.exclude)) {
    match._id = { $ne: new mongoose.Types.ObjectId(String(query.exclude)) };
  }
  return match;
}

/**
 * GET /api/products
 * query: search, category, subcategory, minPrice, maxPrice, inStock, featured, newArrival,
 *        onSale, sort, page, limit   (+ admin: status, lowStock)
 */
export async function listProducts(query = {}, { admin = false } = {}) {
  const collections = await resolveCollections({
    category: query.category,
    subcategory: query.subcategory,
    includeInactive: admin,
  });
  const { page, limit, skip } = getPagination(query, { defaultLimit: 12, maxLimit: 60 });
  if (!collections.length) return { data: [], pagination: buildPaginationMeta({ page, limit, total: 0 }) };

  const match = buildMatch(query, { admin });
  const sort = SORTS[query.sort] || SORTS.newest;
  const tag = (c) => ({ $addFields: { productType: c } });
  const listProjection = admin
    ? { description: 0 }
    : { description: 0, specifications: 0, isActive: 0, __v: 0 };

  const [first, ...rest] = collections;
  const pipeline = [
    { $match: match },
    tag(first),
    ...rest.map((c) => ({ $unionWith: { coll: c, pipeline: [{ $match: match }, tag(c)] } })),
    { $sort: sort },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: limit }, { $project: listProjection }],
        total: [{ $count: 'n' }],
      },
    },
  ];

  const [result] = await getProductModel(first).aggregate(pipeline);
  const total = result?.total[0]?.n || 0;
  return { data: result?.data || [], pagination: buildPaginationMeta({ page, limit, total }) };
}

/** Finds products by id across every collection. Returns Map(id → product with productType). */
export async function findProductsByIds(ids, { includeInactive = true } = {}) {
  const validIds = [...new Set(ids.map(String))].filter(isValidId);
  const map = new Map();
  if (!validIds.length) return map;
  const leaves = await getLeafCategories({ includeInactive: true });
  const results = await Promise.all(
    leaves.map(async ({ collectionName }) => {
      const docs = await getProductModel(collectionName).find({ _id: { $in: validIds } }).lean();
      return docs.map((d) => ({ ...d, productType: collectionName }));
    })
  );
  for (const doc of results.flat()) {
    if (includeInactive || doc.isActive) map.set(String(doc._id), doc);
  }
  return map;
}

export async function getProductById(id, { admin = false } = {}) {
  if (!isValidId(id)) throw ApiError.notFound('Product not found');
  const product = (await findProductsByIds([id])).get(String(id));
  if (!product || (!admin && !product.isActive)) throw ApiError.notFound('Product not found');
  return product;
}

export async function getRelatedProducts(product, limit = 4) {
  const { data } = await listProducts({
    subcategory: product.subcategory || undefined,
    category: product.subcategory ? undefined : product.category,
    exclude: String(product._id),
    sort: 'popular',
    limit,
  });
  return data;
}

function cleanProductInput(body) {
  const data = pick(body, EDITABLE_FIELDS);
  if (data.price !== undefined) data.price = Number(data.price);
  if (data.discountPrice !== undefined) {
    data.discountPrice = data.discountPrice === '' || data.discountPrice === null ? null : Number(data.discountPrice);
  }
  if (data.stock !== undefined) data.stock = Math.max(0, Math.floor(Number(data.stock)));
  for (const key of ['sizes', 'colors', 'images']) {
    if (data[key] !== undefined) {
      data[key] = (Array.isArray(data[key]) ? data[key] : String(data[key]).split(','))
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, key === 'images' ? 10 : 30);
    }
  }
  if (data.specifications !== undefined) {
    data.specifications = (Array.isArray(data.specifications) ? data.specifications : [])
      .filter((s) => s && s.label && s.value)
      .map((s) => ({ label: String(s.label), value: String(s.value) }))
      .slice(0, 20);
  }
  for (const key of ['isFeatured', 'isNewArrival', 'isActive']) {
    if (data[key] !== undefined) data[key] = data[key] === true || data[key] === 'true';
  }
  return data;
}

async function assertCollection(productType) {
  const leaves = await getLeafCategories({ includeInactive: true });
  if (!leaves.some((c) => c.collectionName === productType)) {
    throw ApiError.badRequest('Please choose a valid category for this product');
  }
  return describeCollection(productType);
}

export async function createProduct(body) {
  const productType = String(body.productType || '');
  const categoryInfo = await assertCollection(productType);
  const data = cleanProductInput(body);
  const Model = getProductModel(productType);
  const doc = await Model.create({
    ...data,
    ...categoryInfo,
    slug: `${slugify(data.name || 'product')}-${randomCode(5).toLowerCase()}`,
  });
  return { ...doc.toObject(), productType };
}

export async function updateProduct(id, body) {
  const existing = await getProductById(id, { admin: true });
  const data = cleanProductInput(body);
  const newType = body.productType ? String(body.productType) : existing.productType;

  if (newType !== existing.productType) {
    // Category changed: move the document to the other collection, keeping its _id.
    const categoryInfo = await assertCollection(newType);
    const merged = { ...existing, ...data, ...categoryInfo };
    delete merged.productType;
    delete merged.__v;
    const moved = await getProductModel(newType).create(merged);
    await getProductModel(existing.productType).deleteOne({ _id: existing._id });
    await Review.updateMany({ product: existing._id }, { productType: newType });
    return { ...moved.toObject(), productType: newType };
  }

  const doc = await getProductModel(existing.productType).findById(id);
  Object.assign(doc, data);
  if (data.name && data.name !== existing.name) {
    doc.slug = `${slugify(data.name)}-${randomCode(5).toLowerCase()}`;
  }
  await doc.save();
  return { ...doc.toObject(), productType: existing.productType };
}

export async function deleteProduct(id) {
  const existing = await getProductById(id, { admin: true });
  await getProductModel(existing.productType).deleteOne({ _id: existing._id });
  await Review.deleteMany({ product: existing._id });
  return existing;
}

/** Recalculates a product's average rating and review count from its reviews. */
export async function refreshRating(productId, productType) {
  const [stats] = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await getProductModel(productType).updateOne(
    { _id: productId },
    { rating: stats ? Math.round(stats.avg * 10) / 10 : 0, numReviews: stats?.count || 0 }
  );
}

/** Total number of products across all collections (admin dashboard). */
export async function countAllProducts() {
  const leaves = await getLeafCategories({ includeInactive: true });
  const counts = await Promise.all(leaves.map((c) => getProductModel(c.collectionName).estimatedDocumentCount()));
  return counts.reduce((a, b) => a + b, 0);
}
