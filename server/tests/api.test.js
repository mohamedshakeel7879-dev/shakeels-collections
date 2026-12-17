/**
 * End-to-end API tests against a real MongoDB, using a separate test database
 * (shakeels_collections_test) that is erased at the start and end.
 * If MongoDB isn't running, these tests are skipped.
 *
 * Run:  npm test   (from the server folder)
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET ||= 'test-secret-that-is-definitely-longer-than-32-characters';
const baseUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shakeels_collections';
process.env.MONGO_URI = baseUri.replace(/\/([^/?]+)(\?|$)/, '/shakeels_collections_test$2');

const { default: request } = await import('supertest');
const { default: mongoose } = await import('mongoose');
const { createApp } = await import('../app.js');
const { default: User } = await import('../models/User.js');
const { default: Category } = await import('../models/Category.js');
const { getProductModel } = await import('../models/product/productRegistry.js');
const { clearCategoryCache } = await import('../services/categoryService.js');

const app = createApp();
let dbUp = true;
const api = () => request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const ctx = {};

before(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
  } catch {
    dbUp = false;
    return;
  }
  await mongoose.connection.dropDatabase();
  clearCategoryCache();

  const dress = await Category.create({ name: 'Dress', slug: 'dress' });
  await Category.create({ name: 'Shirts', slug: 'shirts', parent: dress._id, collectionName: 'shirts' });
  await Category.create({ name: 'Perfumes', slug: 'perfumes', collectionName: 'perfumes' });

  const Shirts = getProductModel('shirts');
  const Perfumes = getProductModel('perfumes');
  const base = { category: 'dress', categoryName: 'Dress', subcategory: 'shirts', subcategoryName: 'Shirts' };
  const [s1, s2] = await Shirts.create([
    { ...base, name: 'Oxford Shirt', slug: 'oxford-shirt', price: 200, discountPrice: 150, stock: 3, sizes: ['M', 'L'], colors: ['Navy'] },
    { ...base, name: 'Linen Shirt', slug: 'linen-shirt', price: 120, stock: 10, sizes: ['M'] },
  ]);
  const [p1] = await Perfumes.create([
    { category: 'perfumes', categoryName: 'Perfumes', name: 'Oud Noir', slug: 'oud-noir', price: 400, stock: 5 },
    { category: 'perfumes', categoryName: 'Perfumes', name: 'Hidden Perfume', slug: 'hidden', price: 90, stock: 5, isActive: false },
  ]);
  ctx.shirt = s1;
  ctx.linen = s2;
  ctx.perfume = p1;

  await User.create({ name: 'Admin', email: 'admin@test.com', password: 'Admin12345', role: 'admin' });
  const res = await api().post('/api/auth/login').send({ email: 'admin@test.com', password: 'Admin12345' });
  ctx.adminToken = res.body.token;
});

after(async () => {
  if (dbUp) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

const it = (name, fn) => test(name, async (t) => (dbUp ? fn(t) : t.skip('MongoDB not running')));

it('registers a customer and rejects weak passwords and duplicates', async () => {
  const weak = await api().post('/api/auth/register').send({
    name: 'Ali', email: 'ali@test.com', phone: '+971501234567', password: 'short', confirmPassword: 'short',
  });
  assert.equal(weak.status, 422);

  const ok = await api().post('/api/auth/register').send({
    name: 'Ali Hassan', email: 'Ali@Test.com', phone: '+971 50 123 4567', password: 'Password1', confirmPassword: 'Password1',
  });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.user.role, 'customer');
  assert.equal(ok.body.user.email, 'ali@test.com');
  assert.equal(ok.body.user.password, undefined);
  ctx.token = ok.body.token;

  const dup = await api().post('/api/auth/register').send({
    name: 'Ali', email: 'ali@test.com', phone: '+971501234567', password: 'Password1', confirmPassword: 'Password1',
  });
  assert.equal(dup.status, 409);
});

it('logs in, rejects wrong passwords and returns the current user', async () => {
  const bad = await api().post('/api/auth/login').send({ email: 'ali@test.com', password: 'Wrong1234' });
  assert.equal(bad.status, 401);
  const me = await api().get('/api/auth/me').set(auth(ctx.token));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.name, 'Ali Hassan');
  const none = await api().get('/api/auth/me');
  assert.equal(none.status, 401);
});

it('blocks customers from every admin route', async () => {
  for (const url of ['/api/admin/dashboard', '/api/admin/orders', '/api/admin/customers', '/api/admin/messages']) {
    const res = await api().get(url).set(auth(ctx.token));
    assert.equal(res.status, 403, url);
  }
  const create = await api().post('/api/products').set(auth(ctx.token)).send({ name: 'X', price: 1, stock: 1, productType: 'shirts' });
  assert.equal(create.status, 403);
});

it('lists products across collections with filters, sorting and pagination', async () => {
  const all = await api().get('/api/products');
  assert.equal(all.status, 200);
  assert.equal(all.body.pagination.total, 3); // hidden perfume excluded
  assert.ok(all.body.data.every((p) => p.productType));

  const dress = await api().get('/api/products?category=dress&sort=price_asc');
  assert.deepEqual(dress.body.data.map((p) => p.name), ['Linen Shirt', 'Oxford Shirt']); // 120 < 150 (sale)

  const search = await api().get('/api/products?search=oud');
  assert.equal(search.body.data[0].name, 'Oud Noir');

  const price = await api().get('/api/products?minPrice=140&maxPrice=300');
  assert.deepEqual(price.body.data.map((p) => p.name), ['Oxford Shirt']);

  const onSale = await api().get('/api/products?onSale=true');
  assert.equal(onSale.body.pagination.total, 1);

  const paged = await api().get('/api/products?limit=2&page=2');
  assert.equal(paged.body.data.length, 1);
  assert.equal(paged.body.pagination.pages, 2);
});

it('returns product details with related products, and 404 for hidden ones', async () => {
  const res = await api().get(`/api/products/${ctx.shirt._id}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.productType, 'shirts');
  assert.equal(res.body.data.finalPrice, 150);
  assert.equal(res.body.related[0].name, 'Linen Shirt');
  const bad = await api().get('/api/products/not-an-id');
  assert.equal(bad.status, 404);
});

it('manages the cart with prices from the database and stock limits', async () => {
  const add = await api().post('/api/cart').set(auth(ctx.token)).send({ productId: String(ctx.shirt._id), quantity: 5, size: 'L' });
  assert.equal(add.status, 201);
  assert.equal(add.body.items[0].quantity, 3); // clamped to stock
  assert.equal(add.body.items[0].size, 'L');

  const badSize = await api().post('/api/cart').set(auth(ctx.token)).send({ productId: String(ctx.shirt._id), size: 'XXXL' });
  assert.equal(badSize.status, 400);

  const update = await api().put(`/api/cart/${add.body.items[0]._id}`).set(auth(ctx.token)).send({ quantity: 2 });
  assert.equal(update.body.items[0].quantity, 2);

  await api().post('/api/cart').set(auth(ctx.token)).send({ productId: String(ctx.linen._id) });
  const cart = await api().get('/api/cart').set(auth(ctx.token));
  // 2 × 200 + 120 = 520 subtotal, discount 2 × 50 = 100, total 420 (free shipping ≥ 200)
  assert.deepEqual(
    { subtotal: cart.body.totals.subtotal, discount: cart.body.totals.discount, shipping: cart.body.totals.shippingFee, total: cart.body.totals.total },
    { subtotal: 520, discount: 100, shipping: 0, total: 420 }
  );
});

it('prices a guest cart without saving it', async () => {
  const res = await api().post('/api/cart/preview').send({ items: [{ key: 'g1', productId: String(ctx.linen._id), quantity: 1 }] });
  assert.equal(res.status, 200);
  assert.equal(res.body.totals.shippingFee, 15); // under AED 200
  assert.equal(res.body.totals.total, 135);
});

it('places an order, reduces stock and empties the cart', async () => {
  const invalid = await api().post('/api/orders').set(auth(ctx.token)).send({ shipping: { fullName: 'A' }, paymentMethod: 'COD' });
  assert.equal(invalid.status, 422);

  const res = await api().post('/api/orders').set(auth(ctx.token)).send({
    shipping: { fullName: 'Ali Hassan', phone: '+971501234567', email: 'ali@test.com', address: 'Villa 1, Street 2', city: 'Al Barsha', emirate: 'Dubai' },
    paymentMethod: 'COD',
  });
  assert.equal(res.status, 201);
  assert.match(res.body.data.orderNumber, /^SC-\d{6}-[A-Z0-9]{5}$/);
  assert.equal(res.body.data.total, 420);
  ctx.orderId = res.body.data._id;

  const shirt = await getProductModel('shirts').findById(ctx.shirt._id);
  assert.equal(shirt.stock, 1);
  assert.equal(shirt.soldCount, 2);

  const cart = await api().get('/api/cart').set(auth(ctx.token));
  assert.equal(cart.body.items.length, 0);

  const mine = await api().get('/api/orders/my-orders').set(auth(ctx.token));
  assert.equal(mine.body.data.length, 1);
});

it('refuses an order when stock ran out and releases what was reserved', async () => {
  const linenBefore = (await getProductModel('shirts').findById(ctx.linen._id)).stock;
  await api().post('/api/cart').set(auth(ctx.token)).send({ productId: String(ctx.linen._id), quantity: 2 });
  await api().post('/api/cart').set(auth(ctx.token)).send({ productId: String(ctx.shirt._id), quantity: 1 });
  await getProductModel('shirts').updateOne({ _id: ctx.shirt._id }, { stock: 0 }); // someone else bought it
  const res = await api().post('/api/orders').set(auth(ctx.token)).send({
    shipping: { fullName: 'Ali Hassan', phone: '+971501234567', email: 'ali@test.com', address: 'Villa 1, Street 2', city: 'Al Barsha', emirate: 'Dubai' },
    paymentMethod: 'COD',
  });
  await getProductModel('shirts').updateOne({ _id: ctx.shirt._id }, { stock: 1 });
  assert.equal(res.status, 409);
  assert.match(res.body.message, /Oxford Shirt/);
  // The linen shirts reserved before the failure were put back
  const linen = await getProductModel('shirts').findById(ctx.linen._id);
  assert.equal(linen.stock, linenBefore);
  await api().delete('/api/cart').set(auth(ctx.token));
});

it("hides other customers' orders", async () => {
  const other = await api().post('/api/auth/register').send({
    name: 'Other Person', email: 'other@test.com', phone: '+971501111111', password: 'Password1', confirmPassword: 'Password1',
  });
  const res = await api().get(`/api/orders/${ctx.orderId}`).set(auth(other.body.token));
  assert.equal(res.status, 404);
});

it('lets the admin move an order through its statuses and restocks on cancel', async () => {
  const proc = await api().put(`/api/admin/orders/${ctx.orderId}`).set(auth(ctx.adminToken)).send({ status: 'processing' });
  assert.equal(proc.status, 200);
  const cancel = await api().put(`/api/admin/orders/${ctx.orderId}`).set(auth(ctx.adminToken)).send({ status: 'cancelled' });
  assert.equal(cancel.body.data.status, 'cancelled');
  const shirt = await getProductModel('shirts').findById(ctx.shirt._id);
  assert.equal(shirt.stock, 3);
  const again = await api().put(`/api/admin/orders/${ctx.orderId}`).set(auth(ctx.adminToken)).send({ status: 'shipped' });
  assert.equal(again.status, 400);
});

it('updates the product rating from reviews (one per customer)', async () => {
  await api().post(`/api/products/${ctx.perfume._id}/reviews`).set(auth(ctx.token)).send({ rating: 4, comment: 'Lovely' });
  await api().post(`/api/products/${ctx.perfume._id}/reviews`).set(auth(ctx.token)).send({ rating: 5, comment: 'Even better' });
  const res = await api().get(`/api/products/${ctx.perfume._id}`);
  assert.equal(res.body.data.rating, 5);
  assert.equal(res.body.data.numReviews, 1);
});

it('saves a wishlist', async () => {
  await api().post('/api/users/wishlist').set(auth(ctx.token)).send({ productId: String(ctx.perfume._id) });
  const res = await api().get('/api/users/wishlist').set(auth(ctx.token));
  assert.equal(res.body.data[0].name, 'Oud Noir');
});

it('lets an admin create, edit, move and delete a product', async () => {
  const created = await api().post('/api/products').set(auth(ctx.adminToken)).send({
    name: 'Test Watch', price: 500, discountPrice: 450, stock: 4, productType: 'perfumes', sizes: 'A, B',
  });
  assert.equal(created.status, 201);
  assert.deepEqual(created.body.data.sizes, ['A', 'B']);
  const id = created.body.data._id;

  const moved = await api().put(`/api/products/${id}`).set(auth(ctx.adminToken)).send({ productType: 'shirts', stock: 9 });
  assert.equal(moved.body.data.productType, 'shirts');
  assert.equal(moved.body.data.subcategory, 'shirts');
  assert.equal(await getProductModel('perfumes').countDocuments({ _id: id }), 0);

  const del = await api().delete(`/api/products/${id}`).set(auth(ctx.adminToken));
  assert.equal(del.status, 200);
});

it('lets an admin add a category that gets its own collection', async () => {
  const res = await api().post('/api/categories').set(auth(ctx.adminToken)).send({ name: 'Bags', holdsProducts: true });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.collectionName, 'bags');
  const prod = await api().post('/api/products').set(auth(ctx.adminToken)).send({ name: 'Leather Bag', price: 300, stock: 2, productType: 'bags' });
  assert.equal(prod.status, 201);
  const list = await api().get('/api/products?category=bags');
  assert.equal(list.body.data[0].name, 'Leather Bag');
});

it('returns dashboard statistics', async () => {
  const res = await api().get('/api/admin/dashboard').set(auth(ctx.adminToken));
  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalOrders, 1);
  assert.equal(res.body.data.cancelledOrders, 1);
  assert.equal(res.body.data.salesLast7Days.length, 7);
  assert.ok(res.body.data.totalProducts >= 5);
});

it('resets a forgotten password and invalidates old sessions', async () => {
  const forgot = await api().post('/api/auth/forgot-password').send({ email: 'ali@test.com' });
  const token = forgot.body.devResetUrl.split('/').pop();
  const reset = await api().post('/api/auth/reset-password').send({ token, password: 'NewPass123', confirmPassword: 'NewPass123' });
  assert.equal(reset.status, 200);
  const old = await api().get('/api/auth/me').set(auth(ctx.token));
  assert.equal(old.status, 401);
  const login = await api().post('/api/auth/login').send({ email: 'ali@test.com', password: 'NewPass123' });
  assert.equal(login.status, 200);
  const reused = await api().post('/api/auth/reset-password').send({ token, password: 'Another123', confirmPassword: 'Another123' });
  assert.equal(reused.status, 400);
});

it('stores contact messages and newsletter sign-ups', async () => {
  const msg = await api().post('/api/contact').send({ name: 'Sara', email: 'sara@test.com', subject: 'Hello', message: 'Do you deliver to Ajman?' });
  assert.equal(msg.status, 201);
  const sub = await api().post('/api/newsletter').send({ email: 'sara@test.com' });
  assert.equal(sub.status, 201);
  const again = await api().post('/api/newsletter').send({ email: 'sara@test.com' });
  assert.equal(again.status, 201); // no duplicate error
  const list = await api().get('/api/admin/messages').set(auth(ctx.adminToken));
  assert.equal(list.body.data[0].subject, 'Hello');
});

it('ignores injected MongoDB operators in login', async () => {
  const res = await api().post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
  assert.ok([401, 422].includes(res.status));
});
