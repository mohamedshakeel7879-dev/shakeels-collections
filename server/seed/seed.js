/**
 * Fills the database with a complete demo store.
 *
 *   npm run seed          first-time setup (refuses to run if the store already has users)
 *   npm run seed:fresh    ERASES the whole database, then seeds again
 *
 * Creates: the category tree, the admin account (from ADMIN_* in .env), 8 demo customers,
 * 240 products (30 in each of the 8 collections), ~800 reviews, 3 homepage banners,
 * 30 orders, contact messages and newsletter subscribers.
 */
import mongoose from 'mongoose';
import env from '../config/env.js';
import { connectDB } from '../config/db.js';
import { CATALOG, ORDER_STATUSES } from '../config/catalog.js';
import { STORE } from '../config/store.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import { Review, Banner, ContactMessage, Newsletter } from '../models/Misc.js';
import { getProductModel } from '../models/product/productRegistry.js';
import { slugify, round2 } from '../utils/helpers.js';
import {
  CATEGORY_CONTENT, COLLECTION_CONTENT, CUSTOMERS, CUSTOMER_PASSWORD, ADDRESSES,
  REVIEW_COMMENTS, BANNERS, MESSAGES, SUBSCRIBERS,
} from './data.js';

const fresh = process.argv.includes('--fresh');

// Deterministic random numbers, so every seed produces the same store.
let seedValue = 20261216;
function rand() {
  seedValue = (seedValue * 1664525 + 1013904223) % 4294967296;
  return seedValue / 4294967296;
}
const between = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pickOne = (list) => list[Math.floor(rand() * list.length)];
const pickSome = (list, n) => [...list].sort(() => rand() - 0.5).slice(0, n);
const daysAgo = (d, h = between(8, 22)) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(h, between(0, 59), between(0, 59), 0);
  return date;
};
/** 238 → 239, 1024 → 1029: prices that end in 9 */
const priceEnding9 = (n) => Math.max(9, Math.round(n / 10) * 10 - 1);

async function seedCategories() {
  const leaves = [];
  let order = 0;
  for (const main of CATALOG) {
    order += 1;
    const content = CATEGORY_CONTENT[main.slug] || {};
    const mainDoc = await Category.create({
      name: main.name,
      slug: main.slug,
      parent: null,
      collectionName: main.subcategories.length ? undefined : main.collection,
      order,
      ...content,
    });
    if (!main.subcategories.length) leaves.push({ doc: mainDoc, parent: null });
    let subOrder = 0;
    for (const sub of main.subcategories) {
      subOrder += 1;
      const subDoc = await Category.create({
        name: sub.name,
        slug: sub.slug,
        parent: mainDoc._id,
        collectionName: sub.collection,
        order: subOrder,
        ...(CATEGORY_CONTENT[sub.slug] || {}),
      });
      leaves.push({ doc: subDoc, parent: mainDoc });
    }
  }
  return leaves;
}

function buildProducts(collection, leaf, parent) {
  const c = COLLECTION_CONTENT[collection];
  const categoryInfo = parent
    ? { category: parent.slug, categoryName: parent.name, subcategory: leaf.slug, subcategoryName: leaf.name }
    : { category: leaf.slug, categoryName: leaf.name, subcategory: '', subcategoryName: '' };

  const products = [];
  for (let i = 0; i < 30; i += 1) {
    let name;
    let colors = [];
    let images = [];
    let sizes = c.sizes || [];
    let description;
    let specifications;

    if (collection === 'perfumes') {
      name = `${c.names[i]} Eau de Parfum 100ml`;
      const variant = c.variants[i % c.variants.length];
      images = [c.image(variant)];
      const notes = c.notes[i % c.notes.length];
      description = c.description(c.names[i]);
      specifications = [
        { label: 'Concentration', value: 'Eau de Parfum' },
        { label: 'Volume', value: '100 ml' },
        { label: 'Top notes', value: notes[0] },
        { label: 'Heart notes', value: notes[1] },
        { label: 'Base notes', value: notes[2] },
        { label: 'Longevity', value: '8–12 hours' },
      ];
    } else {
      const style = c.styles[i % c.styles.length];
      const prefix = c.prefixes[Math.floor(i / c.styles.length) % c.prefixes.length];
      colors = pickSome(c.colours, between(1, Math.min(3, c.colours.length)));
      images = colors.slice(0, 2).map(c.image);

      if (collection === 'shoes') {
        name = `${prefix} ${style}`;
        const m = pickOne(c.material);
        description = c.description(name, m);
        specifications = c.specs(m);
      } else if (collection === 'rings') {
        name = `${prefix} ${style} ${c.noun}`;
        description = c.description(name);
        specifications = c.specs(prefix);
      } else if (collection === 'chains') {
        name = `${style} ${c.noun} ${prefix}`;
        description = c.description(`${style} chain`);
        specifications = c.specs(prefix);
      } else if (collection === 'watches') {
        name = `${prefix} ${style} ${c.noun}`;
        const mv = pickOne(c.movement);
        description = c.description(name, mv);
        specifications = c.specs(mv);
        sizes = [];
      } else {
        name = `${prefix} ${style} ${c.noun}`;
        const m = pickOne(c.material);
        const f = pickOne(c.fit);
        description = c.description(name, m, f);
        specifications = c.specs(m, f);
      }
    }

    const price = priceEnding9(between(c.price[0], c.price[1]));
    const onSale = rand() < 0.35;
    const discountPrice = onSale ? priceEnding9(price * (0.68 + rand() * 0.17)) : null;
    let stock = between(6, 60);
    if (i === 7 || i === 23) stock = 0; // a couple sold out
    if (i === 4 || i === 15 || i === 27) stock = between(1, 4); // a few low in stock
    const createdAt = daysAgo(i < 6 ? between(0, 12) : between(15, 160));

    products.push({
      _id: new mongoose.Types.ObjectId(),
      name,
      slug: `${slugify(name)}-${collection}-${i + 1}`,
      description,
      images,
      price,
      discountPrice: discountPrice && discountPrice < price ? discountPrice : null,
      finalPrice: discountPrice && discountPrice < price ? discountPrice : price,
      ...categoryInfo,
      sizes,
      colors,
      stock,
      specifications,
      soldCount: Math.floor(rand() ** 2 * 400),
      isFeatured: rand() < 0.2,
      isNewArrival: i < 6,
      isActive: true,
      createdAt,
      updatedAt: createdAt,
    });
  }
  return products;
}

function buildReviews(products, productType, customers) {
  const reviews = [];
  for (const product of products) {
    const reviewers = pickSome(customers, between(1, 6));
    let sum = 0;
    for (const user of reviewers) {
      const r = rand();
      const rating = r < 0.6 ? 5 : r < 0.92 ? 4 : 3;
      sum += rating;
      reviews.push({
        product: product._id,
        productType,
        user: user._id,
        name: user.name,
        rating,
        comment: pickOne(REVIEW_COMMENTS[rating]),
        createdAt: daysAgo(between(0, 60)),
      });
    }
    product.rating = Math.round((sum / reviewers.length) * 10) / 10;
    product.numReviews = reviewers.length;
  }
  return reviews;
}

function buildOrders(allProducts, customers) {
  const orders = [];
  const statusPlan = [
    ...Array(6).fill('pending'), ...Array(5).fill('processing'), ...Array(5).fill('shipped'),
    ...Array(11).fill('delivered'), ...Array(3).fill('cancelled'),
  ];
  statusPlan.forEach((status, n) => {
    const user = customers[n % customers.length];
    const lines = pickSome(allProducts.filter((p) => p.stock > 0), between(1, 3)).map((p) => ({
      product: p._id,
      productType: p.productType,
      name: p.name,
      image: p.images[0] || '',
      unitPrice: p.finalPrice,
      originalPrice: p.price,
      quantity: between(1, 2),
      size: p.sizes[0] || '',
      color: p.colors[0] || '',
    }));
    const subtotal = round2(lines.reduce((s, l) => s + l.originalPrice * l.quantity, 0));
    const after = round2(lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0));
    const shippingFee = after >= STORE.freeShippingThreshold ? 0 : STORE.shippingFee;
    const ageDays = status === 'pending' ? between(0, 2) : status === 'processing' ? between(1, 4) : between(3, 28);
    const createdAt = daysAgo(ageDays);
    const flow = ORDER_STATUSES.slice(0, ORDER_STATUSES.indexOf(status) + 1).filter((s) => s !== 'cancelled');
    const history = (status === 'cancelled' ? ['pending', 'cancelled'] : flow).map((s, i) => ({
      status: s,
      note: s === 'pending' ? 'Order placed' : s === 'cancelled' ? 'Cancelled by customer' : '',
      date: new Date(createdAt.getTime() + i * 26 * 3600 * 1000),
    }));
    const address = ADDRESSES[n % ADDRESSES.length];
    const ymd = createdAt.toISOString().slice(2, 10).replace(/-/g, '');
    const paymentMethod = n % 5 === 0 ? 'ONLINE' : 'COD';
    orders.push({
      orderNumber: `SC-${ymd}-${String(1000 + n * 37).slice(-4)}${'ABCDEFGHJK'[n % 10]}`,
      user: user._id,
      items: lines,
      shippingAddress: { fullName: user.name, phone: user.phone, email: user.email, ...address, notes: '' },
      paymentMethod,
      paymentStatus: status === 'delivered' || paymentMethod === 'ONLINE' ? (status === 'cancelled' ? 'refunded' : 'paid') : 'pending',
      status,
      statusHistory: history,
      subtotal,
      discount: round2(subtotal - after),
      shippingFee,
      total: round2(after + shippingFee),
      deliveredAt: status === 'delivered' ? history.at(-1).date : undefined,
      cancelledAt: status === 'cancelled' ? history.at(-1).date : undefined,
      createdAt,
      updatedAt: history.at(-1).date,
    });
  });
  return orders;
}

async function main() {
  await connectDB({ retries: 2 });

  const hasData = await User.exists({});
  if (hasData && !fresh) {
    console.log('\nThe database already has data, so nothing was changed.');
    console.log('To ERASE everything and load the demo store again, run:  npm run seed:fresh\n');
    await mongoose.disconnect();
    return;
  }
  if (fresh) {
    console.log(`Erasing database "${mongoose.connection.name}"…`);
    await mongoose.connection.dropDatabase();
  }

  if (!env.admin.email || !env.admin.password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding.');
  }

  console.log('Creating categories…');
  const leaves = await seedCategories();

  console.log('Creating users…');
  const admin = await User.create({ name: env.admin.name, email: env.admin.email, password: env.admin.password, role: 'admin', phone: '+971 54 705 7752' });
  const customers = [];
  for (const [i, c] of CUSTOMERS.entries()) {
    customers.push(await User.create({ ...c, password: CUSTOMER_PASSWORD, savedAddress: ADDRESSES[i % ADDRESSES.length], createdAt: daysAgo(between(10, 200)) }));
  }

  console.log('Creating products and reviews…');
  const allProducts = [];
  let reviewCount = 0;
  for (const { doc: leaf, parent } of leaves) {
    const Model = getProductModel(leaf.collectionName);
    await Model.syncIndexes();
    const products = buildProducts(leaf.collectionName, leaf, parent);
    const reviews = buildReviews(products, leaf.collectionName, customers);
    await Model.insertMany(products, { timestamps: false });
    await Review.insertMany(reviews, { timestamps: false });
    reviewCount += reviews.length;
    allProducts.push(...products.map((p) => ({ ...p, productType: leaf.collectionName })));
    console.log(`  ✔ ${leaf.name.padEnd(10)} → ${leaf.collectionName} (${products.length} products)`);
  }

  // Give the demo customer a wishlist
  customers[0].wishlist = pickSome(allProducts, 4).map((p) => ({ product: p._id }));
  await customers[0].save();

  console.log('Creating orders, banners, messages and subscribers…');
  await Order.insertMany(buildOrders(allProducts, customers), { timestamps: false });
  await Banner.insertMany(BANNERS);
  await ContactMessage.insertMany(MESSAGES.map((m, i) => ({ ...m, createdAt: daysAgo(i * 2 + 1) })), { timestamps: false });
  await Newsletter.insertMany(SUBSCRIBERS.map((email) => ({ email })));
  await Promise.all([User, Category, Order, Cart, Review, Banner, ContactMessage, Newsletter].map((m) => m.syncIndexes()));

  console.log(`
✔ Demo store ready: ${allProducts.length} products, ${reviewCount} reviews, ${customers.length} customers, 30 orders.

  Admin login     ${admin.email}  /  (ADMIN_PASSWORD from server/.env)
  Customer login  customer@example.com  /  ${CUSTOMER_PASSWORD}
`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('✖ Seeding failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
