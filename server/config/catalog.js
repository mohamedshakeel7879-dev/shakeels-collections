/**
 * The store's catalogue tree. This is the single source of truth that:
 *  - the seed script writes into the `categories` collection (Phase 5),
 *  - the product model registry uses to create one Mongoose model per collection,
 *  - the frontend mirrors for its menus until categories load from the API.
 *
 * `collection` is the MongoDB collection that stores that product type.
 * Main categories with subcategories have no collection of their own.
 */
export const CATALOG = [
  {
    name: 'Dress',
    slug: 'dress',
    subcategories: [
      { name: 'Shirts', slug: 'shirts', collection: 'shirts' },
      { name: 'T-Shirts', slug: 't-shirts', collection: 'tshirts' },
      { name: 'Pants', slug: 'pants', collection: 'pants' },
    ],
  },
  { name: 'Perfumes', slug: 'perfumes', collection: 'perfumes', subcategories: [] },
  { name: 'Shoes', slug: 'shoes', collection: 'shoes', subcategories: [] },
  {
    name: 'Accessories',
    slug: 'accessories',
    subcategories: [
      { name: 'Rings', slug: 'rings', collection: 'rings' },
      { name: 'Chains', slug: 'chains', collection: 'chains' },
      { name: 'Watches', slug: 'watches', collection: 'watches' },
    ],
  },
];

/** Every product collection name, e.g. ['shirts', 'tshirts', ...]. */
export const PRODUCT_COLLECTIONS = CATALOG.flatMap((main) =>
  main.subcategories.length ? main.subcategories.map((sub) => sub.collection) : [main.collection]
);

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
export const PAYMENT_METHODS = ['COD', 'ONLINE'];
export const ROLES = ['customer', 'admin'];

export const UAE_EMIRATES = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah',
];
