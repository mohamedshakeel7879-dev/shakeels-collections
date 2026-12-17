import Category from '../models/Category.js';

/**
 * Categories change rarely but are read on every product request,
 * so they are cached in memory for a short time and refreshed after admin edits.
 */
let cache = null;
let cachedAt = 0;
const TTL_MS = 30_000;

export async function getAllCategories() {
  if (!cache || Date.now() - cachedAt > TTL_MS) {
    cache = await Category.find().sort({ order: 1, name: 1 }).lean();
    cachedAt = Date.now();
  }
  return cache;
}

export function clearCategoryCache() {
  cache = null;
}

/** Categories that hold products (have a collection). */
export async function getLeafCategories({ includeInactive = false } = {}) {
  const all = await getAllCategories();
  return all.filter((c) => c.collectionName && (includeInactive || c.isActive));
}

/** Main categories with their subcategories nested, for menus. */
export async function getCategoryTree({ includeInactive = false } = {}) {
  const all = (await getAllCategories()).filter((c) => includeInactive || c.isActive);
  const mains = all.filter((c) => !c.parent);
  return mains.map((main) => ({
    ...main,
    subcategories: all.filter((c) => String(c.parent) === String(main._id)),
  }));
}

/**
 * Which collections to search for a shop filter.
 *   { category: 'dress' }        → ['shirts', 'tshirts', 'pants']
 *   { subcategory: 'shirts' }    → ['shirts']
 *   {}                           → all
 */
export async function resolveCollections({ category, subcategory, includeInactive = false } = {}) {
  const all = await getAllCategories();
  let leaves = all.filter((c) => c.collectionName && (includeInactive || c.isActive));

  if (subcategory) {
    leaves = leaves.filter((c) => c.slug === String(subcategory));
  } else if (category) {
    const main = all.find((c) => c.slug === String(category) && !c.parent);
    if (!main) return [];
    leaves = leaves.filter((c) => String(c._id) === String(main._id) || String(c.parent) === String(main._id));
  }
  return leaves.map((c) => c.collectionName);
}

/** Main + sub category names/slugs for a collection, stored on each product. */
export async function describeCollection(collectionName) {
  const all = await getAllCategories();
  const leaf = all.find((c) => c.collectionName === collectionName);
  if (!leaf) return null;
  const parent = leaf.parent ? all.find((c) => String(c._id) === String(leaf.parent)) : null;
  return parent
    ? { category: parent.slug, categoryName: parent.name, subcategory: leaf.slug, subcategoryName: leaf.name }
    : { category: leaf.slug, categoryName: leaf.name, subcategory: '', subcategoryName: '' };
}
