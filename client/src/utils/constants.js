/** Brand and store details used across the site (navbar, footer, contact page, SEO). */
export const BRAND = {
  name: "Shakeel'S Collections",
  shortName: "Shakeel'S",
  tagline: 'Your Style, Your Choice, Our Collection.',
  email: 'shafeelnia06@gmail.com',
  phone: '+971 54 705 7752',
  whatsappNumber: '971547057752', // digits only, for https://wa.me/
  location: 'Dubai, United Arab Emirates',
  mapsUrl: 'https://www.google.com/maps/@25.2940603,55.3805741,15z',
  mapCoords: { lat: 25.2940603, lng: 55.3805741 },
  instagramUrl: 'https://www.instagram.com/shakee7879',
  currency: 'AED',
};

/** Main navigation (the four menus from the brief). */
export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shopping', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

/**
 * Catalogue tree, mirrored from server/config/catalog.js.
 * Used for menus before the API loads; Phase 6 replaces it with /api/categories.
 */
export const CATALOG = [
  {
    name: 'Dress',
    slug: 'dress',
    subcategories: [
      { name: 'Shirts', slug: 'shirts' },
      { name: 'T-Shirts', slug: 't-shirts' },
      { name: 'Pants', slug: 'pants' },
    ],
  },
  { name: 'Perfumes', slug: 'perfumes', subcategories: [] },
  { name: 'Shoes', slug: 'shoes', subcategories: [] },
  {
    name: 'Accessories',
    slug: 'accessories',
    subcategories: [
      { name: 'Rings', slug: 'rings' },
      { name: 'Chains', slug: 'chains' },
      { name: 'Watches', slug: 'watches' },
    ],
  },
];

export const UAE_EMIRATES = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Umm Al Quwain',
  'Ras Al Khaimah',
  'Fujairah',
];

export const TOKEN_KEY = 'sc_token';
