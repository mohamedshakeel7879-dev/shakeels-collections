import Order from '../models/Order.js';
import * as orderService from '../services/orderService.js';
import { pick, isValidId, escapeRegex } from '../utils/helpers.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';
import ApiError from '../utils/ApiError.js';
import { ORDER_STATUSES } from '../config/catalog.js';

// POST /api/orders
export async function createOrder(req, res) {
  const shipping = pick(req.body.shipping || {}, ['fullName', 'phone', 'email', 'address', 'city', 'emirate', 'notes']);
  const order = await orderService.createOrder(req.user, {
    shipping,
    paymentMethod: req.body.paymentMethod,
    saveAddress: req.body.saveAddress !== false,
  });
  res.status(201).json({ success: true, data: order, message: 'Order placed successfully' });
}

// GET /api/orders/my-orders
export async function myOrders(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10, maxLimit: 50 });
  const filter = { user: req.user._id };
  const [data, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, total }) });
}

// GET /api/orders/:id
export async function getOrder(req, res) {
  if (!isValidId(req.params.id)) throw ApiError.notFound('Order not found');
  const order = await orderService.getOrderForUser(req.params.id, req.user);
  res.json({ success: true, data: order });
}

// PUT /api/orders/:id/cancel
export async function cancelOrder(req, res) {
  if (!isValidId(req.params.id)) throw ApiError.notFound('Order not found');
  const order = await orderService.cancelOwnOrder(req.params.id, req.user);
  res.json({ success: true, data: order, message: 'Your order has been cancelled' });
}

// GET /api/admin/orders?status=&search=&page=
export async function adminListOrders(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 15, maxLimit: 100 });
  const filter = {};
  if (ORDER_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ orderNumber: rx }, { 'shippingAddress.fullName': rx }, { 'shippingAddress.phone': rx }, { 'shippingAddress.email': rx }];
  }
  const [data, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'name email').lean(),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, total }) });
}

// PUT /api/admin/orders/:id   body: { status, note }
export async function adminUpdateOrder(req, res) {
  if (!isValidId(req.params.id)) throw ApiError.notFound('Order not found');
  await orderService.updateOrderStatus(req.params.id, { status: req.body.status, note: req.body.note });
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  res.json({ success: true, data: order, message: `Order marked as ${order.status}` });
}
