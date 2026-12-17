import * as cartService from '../services/cartService.js';

const send = (res, cart, status = 200) => res.status(status).json({ success: true, ...cart });

export async function getCart(req, res) {
  send(res, await cartService.getCart(req.user._id));
}

export async function addToCart(req, res) {
  send(res, await cartService.addToCart(req.user._id, req.body), 201);
}

export async function updateItem(req, res) {
  send(res, await cartService.updateCartItem(req.user._id, req.params.itemId, req.body.quantity));
}

export async function removeItem(req, res) {
  send(res, await cartService.removeCartItem(req.user._id, req.params.itemId));
}

export async function clearCart(req, res) {
  send(res, await cartService.clearCart(req.user._id));
}

// POST /api/cart/merge  body: { items: [{ productId, quantity, size, color }] }
export async function mergeCart(req, res) {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  send(res, await cartService.mergeCart(req.user._id, items));
}

// POST /api/cart/preview (public) — prices a guest cart stored in the browser
export async function previewCart(req, res) {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  send(res, await cartService.previewCart(items));
}
