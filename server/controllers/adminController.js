import User from '../models/User.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import { ContactMessage, Newsletter } from '../models/Misc.js';
import ApiError from '../utils/ApiError.js';
import { escapeRegex, isValidId, round2 } from '../utils/helpers.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';
import { countAllProducts, listProducts } from '../services/productService.js';

// GET /api/admin/dashboard
export async function dashboard(_req, res) {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 6);

  const [
    totalProducts, totalCategories, totalCustomers, statusCounts, salesAgg,
    recentOrders, bestSellers, lowStock, dailySales, newMessages,
  ] = await Promise.all([
    countAllProducts(),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name').lean(),
    listProducts({ sort: 'popular', limit: 5, status: 'all' }, { admin: true }),
    listProducts({ lowStock: 'true', sort: 'popular', limit: 6, status: 'active' }, { admin: true }),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Dubai' } },
          total: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
    ]),
    ContactMessage.countDocuments({ status: 'new' }),
  ]);

  const byStatus = Object.fromEntries(statusCounts.map((s) => [s._id, s.count]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' });
    const found = dailySales.find((x) => x._id === key);
    return { date: key, total: round2(found?.total || 0), orders: found?.orders || 0 };
  });

  res.json({
    success: true,
    data: {
      totalProducts,
      totalCategories,
      totalCustomers,
      totalOrders: Object.values(byStatus).reduce((a, b) => a + b, 0),
      pendingOrders: byStatus.pending || 0,
      processingOrders: (byStatus.processing || 0) + (byStatus.shipped || 0),
      completedOrders: byStatus.delivered || 0,
      cancelledOrders: byStatus.cancelled || 0,
      totalSales: round2(salesAgg[0]?.total || 0),
      newMessages,
      recentOrders,
      bestSellers: bestSellers.data,
      lowStock: lowStock.data,
      salesLast7Days: days,
    },
  });
}

// GET /api/admin/customers?search=&page=
export async function listCustomers(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 15, maxLimit: 100 });
  const filter = { role: 'customer' };
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  const stats = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) } } },
    {
      $group: {
        _id: '$user',
        orders: { $sum: 1 },
        spent: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 0, '$total'] } },
      },
    },
  ]);
  const data = users.map((u) => {
    const s = stats.find((x) => String(x._id) === String(u._id));
    return {
      _id: u._id, name: u.name, email: u.email, phone: u.phone, isActive: u.isActive,
      createdAt: u.createdAt, lastLoginAt: u.lastLoginAt, orders: s?.orders || 0, spent: round2(s?.spent || 0),
    };
  });
  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, total }) });
}

// GET /api/admin/customers/:id
export async function getCustomer(req, res) {
  if (!isValidId(req.params.id)) throw ApiError.notFound('Customer not found');
  const user = await User.findOne({ _id: req.params.id, role: 'customer' }).lean();
  if (!user) throw ApiError.notFound('Customer not found');
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).lean();
  const { password, resetPasswordToken, ...safe } = user;
  res.json({ success: true, data: { ...safe, wishlistCount: user.wishlist?.length || 0, orders } });
}

// PUT /api/admin/customers/:id   body: { isActive }
export async function updateCustomer(req, res) {
  if (!isValidId(req.params.id)) throw ApiError.notFound('Customer not found');
  const user = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!user) throw ApiError.notFound('Customer not found');
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive === true || req.body.isActive === 'true';
  await user.save({ validateModifiedOnly: true });
  res.json({
    success: true,
    data: { _id: user._id, isActive: user.isActive },
    message: user.isActive ? 'Customer account activated' : 'Customer account deactivated',
  });
}

// GET /api/admin/messages?status=
export async function listMessages(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = ['new', 'read', 'resolved'].includes(req.query.status) ? { status: req.query.status } : {};
  const [data, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, total }) });
}

// PUT /api/admin/messages/:id   body: { status }
export async function updateMessage(req, res) {
  if (!['new', 'read', 'resolved'].includes(req.body.status)) throw ApiError.badRequest('Invalid status');
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!msg) throw ApiError.notFound('Message not found');
  res.json({ success: true, data: msg });
}

export async function deleteMessage(req, res) {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw ApiError.notFound('Message not found');
  res.json({ success: true, message: 'Message deleted' });
}

// GET /api/admin/subscribers
export async function listSubscribers(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 30, maxLimit: 200 });
  const [data, total] = await Promise.all([
    Newsletter.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Newsletter.countDocuments(),
  ]);
  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, total }) });
}

export async function deleteSubscriber(req, res) {
  const sub = await Newsletter.findByIdAndDelete(req.params.id);
  if (!sub) throw ApiError.notFound('Subscriber not found');
  res.json({ success: true, message: 'Subscriber removed' });
}

// POST /api/admin/uploads?folder=products|banners|categories
export function uploadImages(req, res) {
  if (!req.files?.length) throw ApiError.badRequest('Please choose at least one image');
  const folder = ['products', 'banners', 'categories'].includes(req.query.folder) ? req.query.folder : 'products';
  res.status(201).json({ success: true, urls: req.files.map((f) => `/uploads/${folder}/${f.filename}`) });
}
