import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { getProductModel } from '../models/product/productRegistry.js';
import { hydrateItems } from './cartService.js';
import { randomCode } from '../utils/helpers.js';
import { UAE_EMIRATES } from '../config/catalog.js';
import { STORE } from '../config/store.js';

/** Allowed status changes. Delivered and cancelled orders are final. */
const TRANSITIONS = {
  pending: ['processing', 'shipped', 'delivered', 'cancelled'],
  processing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear() % 100}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `SC-${ymd}-${randomCode(5)}`;
}

async function releaseStock(reserved) {
  await Promise.all(
    reserved.map(({ productType, product, quantity }) =>
      getProductModel(productType).updateOne({ _id: product }, { $inc: { stock: quantity, soldCount: -quantity } })
    )
  );
}

/**
 * Places an order from the customer's cart.
 * Stock is reserved one item at a time with an atomic "only if enough stock" update;
 * if any item fails, everything already reserved is released again.
 */
export async function createOrder(user, { shipping, paymentMethod, saveAddress = true }) {
  if (!UAE_EMIRATES.includes(shipping.emirate)) throw ApiError.badRequest('Please choose a valid emirate');
  if (paymentMethod === 'ONLINE' && !STORE.onlinePaymentEnabled) {
    throw ApiError.badRequest('Online card payment is coming soon. Please choose Cash on Delivery.');
  }

  const cart = await Cart.findOne({ user: user._id });
  const { items, totals } = await hydrateItems(cart?.items || []);
  if (!items.length) throw ApiError.badRequest('Your cart is empty');

  const reserved = [];
  try {
    for (const item of items) {
      const result = await getProductModel(item.product.productType).updateOne(
        { _id: item.product._id, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } }
      );
      if (result.modifiedCount !== 1) {
        throw ApiError.conflict(
          `Sorry, only ${item.product.stock} of "${item.product.name}" left in stock. Please update your cart.`
        );
      }
      reserved.push({ productType: item.product.productType, product: item.product._id, quantity: item.quantity });
    }

    const order = await Order.create({
      orderNumber: makeOrderNumber(),
      user: user._id,
      items: items.map((i) => ({
        product: i.product._id,
        productType: i.product.productType,
        name: i.product.name,
        image: i.product.image,
        unitPrice: i.product.finalPrice,
        originalPrice: i.product.price,
        quantity: i.quantity,
        size: i.size,
        color: i.color,
      })),
      shippingAddress: shipping,
      paymentMethod,
      status: 'pending',
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: totals.shippingFee,
      total: totals.total,
    });

    await Cart.updateOne({ user: user._id }, { items: [] });
    if (saveAddress) {
      await User.updateOne(
        { _id: user._id },
        { savedAddress: { address: shipping.address, city: shipping.city, emirate: shipping.emirate } }
      );
    }
    return order;
  } catch (err) {
    await releaseStock(reserved);
    throw err;
  }
}

export async function getOrderForUser(orderId, user) {
  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) throw ApiError.notFound('Order not found');
  if (user.role !== 'admin' && String(order.user._id) !== String(user._id)) {
    throw ApiError.notFound('Order not found'); // don't reveal that the order exists
  }
  return order;
}

export async function updateOrderStatus(orderId, { status, note = '' }) {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');
  if (status === order.status) return order;
  if (!TRANSITIONS[order.status]?.includes(status)) {
    throw ApiError.badRequest(`An order that is ${order.status} cannot be changed to ${status}`);
  }

  if (status === 'cancelled') {
    await releaseStock(order.items);
    order.cancelledAt = new Date();
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  }
  if (status === 'delivered') {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'COD') order.paymentStatus = 'paid';
  }
  order.status = status;
  order.statusHistory.push({ status, note: String(note).slice(0, 300) });
  await order.save();
  return order;
}

/** Customers may cancel their own order while it is still pending. */
export async function cancelOwnOrder(orderId, user) {
  const order = await getOrderForUser(orderId, user);
  if (order.status !== 'pending') {
    throw ApiError.badRequest('This order is already being processed. Please contact us to cancel it.');
  }
  return updateOrderStatus(orderId, { status: 'cancelled', note: 'Cancelled by customer' });
}
