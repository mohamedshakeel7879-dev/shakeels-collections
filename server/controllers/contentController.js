import Category from '../models/Category.js';
import { Banner, ContactMessage, Newsletter } from '../models/Misc.js';
import ApiError from '../utils/ApiError.js';
import { pick, slugify } from '../utils/helpers.js';
import { getCategoryTree, clearCategoryCache } from '../services/categoryService.js';
import { getProductModel } from '../models/product/productRegistry.js';

/* ── Categories ── */

// GET /api/categories   (?all=true for admins: includes inactive)
export async function listCategories(req, res) {
  const includeInactive = req.user?.role === 'admin' && req.query.all === 'true';
  res.json({ success: true, data: await getCategoryTree({ includeInactive }) });
}

// POST /api/categories (admin)  body: { name, parent?, holdsProducts?, description, image, order, isActive }
export async function createCategory(req, res) {
  const data = pick(req.body, ['name', 'description', 'image', 'order', 'isActive']);
  const slug = slugify(data.name);
  if (!slug) throw ApiError.badRequest('Please enter a category name');
  if (await Category.exists({ slug })) throw ApiError.conflict('A category with this name already exists');

  let parent = null;
  if (req.body.parent) {
    parent = await Category.findById(req.body.parent);
    if (!parent || parent.parent) throw ApiError.badRequest('Subcategories can only be added to a main category');
    if (parent.collectionName) {
      throw ApiError.badRequest(`"${parent.name}" holds products directly, so it cannot have subcategories`);
    }
  }
  // Subcategories always hold products; a main category holds products only if asked.
  const holdsProducts = Boolean(parent) || req.body.holdsProducts === true || req.body.holdsProducts === 'true';
  const collectionName = holdsProducts ? slug.replace(/-/g, '').slice(0, 40) : undefined;
  if (collectionName && (await Category.exists({ collectionName }))) {
    throw ApiError.conflict('A category with a similar name already exists');
  }

  const category = await Category.create({ ...data, slug, parent: parent?._id || null, collectionName });
  if (collectionName) await getProductModel(collectionName).createCollection().catch(() => {});
  clearCategoryCache();
  res.status(201).json({ success: true, data: category, message: 'Category created' });
}

// PUT /api/categories/:id (admin) — slug and collection stay fixed so links and products keep working
export async function updateCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  Object.assign(category, pick(req.body, ['name', 'description', 'image', 'order', 'isActive']));
  await category.save();
  clearCategoryCache();
  res.json({ success: true, data: category, message: 'Category updated' });
}

// DELETE /api/categories/:id (admin) — only when it has no subcategories and no products
export async function deleteCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  if (await Category.exists({ parent: category._id })) {
    throw ApiError.badRequest('Delete or move its subcategories first');
  }
  if (category.collectionName) {
    const count = await getProductModel(category.collectionName).countDocuments();
    if (count > 0) {
      throw ApiError.badRequest(`This category still has ${count} products. Delete them or deactivate the category instead.`);
    }
  }
  await category.deleteOne();
  clearCategoryCache();
  res.json({ success: true, message: 'Category deleted' });
}

/* ── Banners ── */

const BANNER_FIELDS = ['title', 'subtitle', 'offerText', 'image', 'ctaText', 'ctaLink', 'order', 'isActive'];

// GET /api/banners (public, active only)
export async function listActiveBanners(_req, res) {
  res.json({ success: true, data: await Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean() });
}

// GET /api/admin/banners
export async function adminListBanners(_req, res) {
  res.json({ success: true, data: await Banner.find().sort({ order: 1, createdAt: -1 }).lean() });
}

export async function createBanner(req, res) {
  const banner = await Banner.create(pick(req.body, BANNER_FIELDS));
  res.status(201).json({ success: true, data: banner, message: 'Banner created' });
}

export async function updateBanner(req, res) {
  const banner = await Banner.findByIdAndUpdate(req.params.id, pick(req.body, BANNER_FIELDS), {
    new: true,
    runValidators: true,
  });
  if (!banner) throw ApiError.notFound('Banner not found');
  res.json({ success: true, data: banner, message: 'Banner updated' });
}

export async function deleteBanner(req, res) {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw ApiError.notFound('Banner not found');
  res.json({ success: true, message: 'Banner deleted' });
}

/* ── Contact & newsletter ── */

// POST /api/contact
export async function submitContact(req, res) {
  await ContactMessage.create(pick(req.body, ['name', 'email', 'phone', 'subject', 'message']));
  res.status(201).json({ success: true, message: "Thank you! We've received your message and will reply soon." });
}

// POST /api/newsletter
export async function subscribe(req, res) {
  await Newsletter.updateOne({ email: req.body.email }, { $set: { isActive: true } }, { upsert: true });
  res.status(201).json({ success: true, message: 'You are subscribed. Welcome to Shakeel\'S Collections!' });
}
