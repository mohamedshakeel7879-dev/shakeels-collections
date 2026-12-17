/**
 * Demo products for the style guide only. Real products come from MongoDB
 * (seeded in Phase 5, then managed in the admin dashboard).
 * No images on purpose: they show the branded placeholder that appears
 * whenever a product has no photo yet.
 */
export const SAMPLE_PRODUCTS = [
  {
    _id: 'demo-1',
    name: 'Classic Oxford Cotton Shirt, Slim Fit',
    categoryName: 'Dress',
    subcategoryName: 'Shirts',
    images: [],
    price: 189,
    discountPrice: 149,
    rating: 4.6,
    numReviews: 38,
    stock: 24,
    isNewArrival: false,
  },
  {
    _id: 'demo-2',
    name: 'Oud Noir Eau de Parfum 100ml',
    categoryName: 'Perfumes',
    images: [],
    price: 320,
    discountPrice: null,
    rating: 4.9,
    numReviews: 112,
    stock: 3,
    isNewArrival: true,
  },
  {
    _id: 'demo-3',
    name: 'Chronograph Steel Watch, Black Dial',
    categoryName: 'Accessories',
    subcategoryName: 'Watches',
    images: [],
    price: 899,
    discountPrice: 699,
    rating: 4.3,
    numReviews: 19,
    stock: 11,
    isNewArrival: true,
  },
  {
    _id: 'demo-4',
    name: 'Italian Leather Loafers',
    categoryName: 'Shoes',
    images: [],
    price: 450,
    discountPrice: null,
    rating: 4.1,
    numReviews: 7,
    stock: 0,
    isNewArrival: false,
  },
];
