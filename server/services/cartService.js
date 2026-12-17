import Cart from '../models/Cart.js';
import ApiError from '../utils/ApiError.js';
import { STORE } from '../config/store.js';
import { round2, isValidId } from '../utils/helpers.js';
import { findProductsByIds } from './productService.js';

/**
 * Turns stored cart lines into what the shop displays: current product data,
 * prices and stock, plus totals. Lines whose product was deleted or deactivated
 * are dropped; quantities are clamped to stock.
 */
export async function hydrateItems(lines) {
  const products = await findProductsByIds(lines.map((l) => l.product));
  const items = [];
  for (const line of lines) {
    const p = products.get(String(line.product));
    if (!p || !p.isActive) continue;
    const quantity = Math.max(1, Math.min(Number(line.quantity) || 1, STORE.maxQuantityPerItem));
    items.push({
      _id: String(line._id),
      quantity,
      size: line.size || '',
      color: line.color || '',
      inStock: p.stock > 0,
      exceedsStock: quantity > p.stock,
      lineTotal: round2(p.finalPrice * quantity),
      product: {
        _id: p._id,
        productType: p.productType,
        name: p.name,
        slug: p.slug,
        image: p.images?.[0] || '',
        price: p.price,
        discountPrice: p.discountPrice,
        finalPrice: p.finalPrice,
        stock: p.stock,
        sizes: p.sizes,
        colors: p.colors,
        categoryName: p.subcategoryName || p.categoryName,
      },
    });
  }
  return { items, totals: calculateTotals(items) };
}

export function calculateTotals(items) {
  const subtotal = round2(items.reduce((s, i) => s + i.product.price * i.quantity, 0));
  const afterDiscount = round2(items.reduce((s, i) => s + i.product.finalPrice * i.quantity, 0));
  const discount = round2(subtotal - afterDiscount);
  const shippingFee = items.length === 0 || afterDiscount >= STORE.freeShippingThreshold ? 0 : STORE.shippingFee;
  return {
    itemCount: items.reduce((s, i) => s + i.quantity, 0),
    subtotal,
    discount,
    shippingFee,
    total: round2(afterDiscount + shippingFee),
    freeShippingThreshold: STORE.freeShippingThreshold,
  };
}

async function getOrCreateCart(userId) {
  return (await Cart.findOne({ user: userId })) || Cart.create({ user: userId, items: [] });
}

export async function getCart(userId) {
  const cart = await getOrCreateCart(userId);
  return hydrateItems(cart.items);
}

function pickVariant(product, value, list, label) {
  if (!list?.length) return '';
  if (!value) return list[0]; // quick add from a product card: first option
  if (!list.includes(value)) throw ApiError.badRequest(`Please choose a valid ${label}`);
  return value;
}

/** Validates a requested line against the product and returns the normalised line. */
async function validateLine({ productId, quantity = 1, size, color }) {
  if (!isValidId(productId)) throw ApiError.badRequest('Invalid product');
  const product = (await findProductsByIds([productId])).get(String(productId));
  if (!product || !product.isActive) throw ApiError.notFound('This product is no longer available');
  if (product.stock <= 0) throw ApiError.conflict(`${product.name} is out of stock`);
  return {
    product,
    line: {
      product: product._id,
      productType: product.productType,
      quantity: Math.max(1, Math.floor(Number(quantity) || 1)),
      size: pickVariant(product, size && String(size), product.sizes, 'size'),
      color: pickVariant(product, color && String(color), product.colors, 'colour'),
    },
  };
}

function addLine(cart, line, product) {
  const existing = cart.items.find(
    (i) => String(i.product) === String(line.product) && i.size === line.size && i.color === line.color
  );
  const limit = Math.min(product.stock, STORE.maxQuantityPerItem);
  if (existing) existing.quantity = Math.min(existing.quantity + line.quantity, limit);
  else cart.items.push({ ...line, quantity: Math.min(line.quantity, limit) });
}

export async function addToCart(userId, input) {
  const { product, line } = await validateLine(input);
  const cart = await getOrCreateCart(userId);
  addLine(cart, line, product);
  await cart.save();
  return hydrateItems(cart.items);
}

export async function updateCartItem(userId, itemId, quantity) {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound('Item not found in your cart');
  const product = (await findProductsByIds([item.product])).get(String(item.product));
  const limit = Math.min(product?.stock || 1, STORE.maxQuantityPerItem);
  item.quantity = Math.max(1, Math.min(Math.floor(Number(quantity) || 1), limit));
  await cart.save();
  return hydrateItems(cart.items);
}

export async function removeCartItem(userId, itemId) {
  const cart = await getOrCreateCart(userId);
  cart.items = cart.items.filter((i) => String(i._id) !== String(itemId));
  await cart.save();
  return hydrateItems(cart.items);
}

export async function clearCart(userId) {
  await Cart.updateOne({ user: userId }, { items: [] });
  return hydrateItems([]);
}

/** Merges a guest's browser cart into their account after login. Invalid lines are skipped. */
export async function mergeCart(userId, guestItems = []) {
  const cart = await getOrCreateCart(userId);
  for (const raw of guestItems.slice(0, 50)) {
    try {
      const { product, line } = await validateLine(raw);
      addLine(cart, line, product);
    } catch {
      /* skip products that no longer exist or are sold out */
    }
  }
  await cart.save();
  return hydrateItems(cart.items);
}

/** Prices a guest's browser cart without saving anything. */
export async function previewCart(guestItems = []) {
  const lines = guestItems.slice(0, 50).map((i) => ({
    _id: i.key || i.productId,
    product: i.productId,
    quantity: i.quantity,
    size: i.size,
    color: i.color,
  }));
  return hydrateItems(lines.filter((l) => isValidId(l.product)));
}
