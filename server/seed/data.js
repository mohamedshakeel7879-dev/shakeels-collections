/**
 * Demo catalogue content used by seed.js.
 * Every product is generated from these lists: 30 per collection, 240 in total.
 * Images are the built-in artwork in server/public/seed (served at /static/seed/...).
 */

const IMG = (file) => `/static/seed/${file}.svg`;
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

export const CATEGORY_CONTENT = {
  dress: { image: IMG('category-dress'), description: 'Shirts, T-shirts and trousers tailored for the modern gentleman.' },
  shirts: { image: IMG('category-shirts'), description: 'Crisp formal and smart-casual shirts in premium cotton and linen.' },
  't-shirts': { image: IMG('category-t-shirts'), description: 'Soft, breathable essentials made for the UAE climate.' },
  pants: { image: IMG('category-pants'), description: 'Chinos, formal trousers and denim with a sharp, modern fit.' },
  perfumes: { image: IMG('category-perfumes'), description: 'Long-lasting oud, amber and fresh fragrances.' },
  shoes: { image: IMG('category-shoes'), description: 'Handcrafted leather loafers, boots and sneakers.' },
  accessories: { image: IMG('category-accessories'), description: 'Rings, chains and watches to complete every look.' },
  rings: { image: IMG('category-rings'), description: 'Statement and signet rings in silver, gold and titanium.' },
  chains: { image: IMG('category-chains'), description: 'Cuban, rope and figaro chains with a premium finish.' },
  watches: { image: IMG('category-watches'), description: 'Automatic, chronograph and dress watches.' },
};

const APPAREL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const COLLECTION_CONTENT = {
  shirts: {
    styles: ['Oxford', 'Linen', 'Poplin', 'Twill', 'Chambray', 'Satin Finish', 'Flannel', 'Mandarin Collar', 'Cuban Collar', 'Dobby'],
    prefixes: ['Signature', 'Classic', 'Executive'],
    noun: 'Shirt',
    price: [129, 349],
    colours: ['White', 'Sky Blue', 'Navy', 'Black', 'Olive', 'Maroon', 'Beige', 'Charcoal'],
    image: (colour) => IMG(`shirts-${slug(colour)}`),
    sizes: APPAREL_SIZES,
    material: ['100% Cotton', 'Cotton-Linen Blend', 'Egyptian Cotton', 'Pure Linen'],
    fit: ['Slim Fit', 'Regular Fit', 'Tailored Fit'],
    description: (n, m, f) =>
      `The ${n} is cut in a ${f.toLowerCase()} from ${m.toLowerCase()} that stays crisp from the office to the evening. Finished with a structured collar, reinforced buttons and clean stitching, it pairs as well with tailored trousers as it does with chinos.`,
    specs: (m, f) => [
      { label: 'Material', value: m },
      { label: 'Fit', value: f },
      { label: 'Sleeve', value: 'Long sleeve' },
      { label: 'Care', value: 'Machine wash cold, iron medium' },
    ],
  },
  tshirts: {
    styles: ['Crew Neck', 'V-Neck', 'Polo', 'Henley', 'Oversized', 'Pima Cotton', 'Pocket', 'Longline', 'Monogram', 'Textured Knit'],
    prefixes: ['Essential', 'Signature', 'Premium'],
    noun: 'T-Shirt',
    price: [59, 179],
    colours: ['Black', 'White', 'Grey', 'Navy', 'Olive', 'Maroon', 'Sand', 'Emerald'],
    image: (colour) => IMG(`tshirts-${slug(colour)}`),
    sizes: APPAREL_SIZES,
    material: ['100% Combed Cotton', 'Pima Cotton', 'Cotton-Modal Blend', 'Organic Cotton'],
    fit: ['Regular Fit', 'Slim Fit', 'Relaxed Fit'],
    description: (n, m, f) =>
      `Everyday comfort, elevated. The ${n} is made from soft, breathable ${m.toLowerCase()} in a ${f.toLowerCase()}, with a neckline that keeps its shape wash after wash. Ideal for warm UAE days.`,
    specs: (m, f) => [
      { label: 'Material', value: m },
      { label: 'Fit', value: f },
      { label: 'Fabric weight', value: '180 GSM' },
      { label: 'Care', value: 'Machine wash cold, do not tumble dry' },
    ],
  },
  pants: {
    styles: ['Chino', 'Formal', 'Cargo', 'Linen', 'Jogger', 'Pleated', 'Slim Denim', 'Straight Denim', 'Corduroy', 'Tailored'],
    prefixes: ['Essential', 'Signature', 'Premium'],
    noun: 'Trousers',
    price: [129, 299],
    colours: ['Black', 'Navy', 'Khaki', 'Charcoal', 'Beige', 'Olive', 'Grey', 'Brown'],
    image: (colour) => IMG(`pants-${slug(colour)}`),
    sizes: ['30', '32', '34', '36', '38'],
    material: ['Cotton Twill with Stretch', 'Wool Blend', 'Pure Linen', 'Stretch Denim'],
    fit: ['Slim Fit', 'Regular Fit', 'Tapered Fit'],
    description: (n, m, f) =>
      `The ${n} combine a ${f.toLowerCase()} with ${m.toLowerCase()} for all-day ease. A clean waistband, deep pockets and a sharp crease make them a versatile foundation for smart and casual outfits.`,
    specs: (m, f) => [
      { label: 'Material', value: m },
      { label: 'Fit', value: f },
      { label: 'Closure', value: 'Zip fly with button' },
      { label: 'Care', value: 'Machine wash cold, hang dry' },
    ],
  },
  perfumes: {
    names: [
      'Oud Noir', 'Amber Royale', 'Desert Rose', 'Midnight Musk', 'Saffron Gold', 'Velvet Oud', 'Arabian Nights',
      'Cedar Legacy', 'Ocean Breeze', 'Black Leather', 'Royal Bakhoor', 'Silver Vetiver', 'Smoked Vanilla',
      'Majlis Oud', 'Citrus Prestige', 'Golden Sands', 'Emerald Fig', 'Noble Tobacco', 'White Musk Elite',
      'Dubai Nights', 'Sandalwood Reserve', 'Iris Imperial', 'Bergamot Blue', 'Incense Royale', 'Mystic Agarwood',
      'Patchouli Noir', 'Spiced Cardamom', 'Crystal Aqua', 'Rose Oud Intense', 'Signature Elixir',
    ],
    price: [199, 699],
    variants: ['amber', 'noir', 'gold', 'crystal', 'rose', 'emerald', 'navy', 'smoke'],
    image: (variant) => IMG(`perfumes-${variant}`),
    notes: [
      ['Bergamot, saffron', 'Rose, oud', 'Amber, musk'],
      ['Cardamom, pink pepper', 'Leather, iris', 'Vetiver, cedar'],
      ['Lemon, mint', 'Lavender, sea salt', 'White musk, ambergris'],
      ['Black pepper, elemi', 'Incense, tobacco', 'Vanilla, sandalwood'],
    ],
    description: (n) =>
      `${n} is a long-lasting Eau de Parfum crafted for the confident gentleman. Rich, refined and unmistakably Arabian, it opens bright, settles into a warm heart and lingers for hours on skin and clothing.`,
  },
  shoes: {
    styles: ['Penny Loafers', 'Tassel Loafers', 'Chelsea Boots', 'Derby Shoes', 'Oxford Shoes', 'Driving Moccasins', 'Monk Strap Shoes', 'Leather Sneakers', 'Brogues', 'Suede Loafers'],
    prefixes: ['Italian', 'Handcrafted', 'Classic'],
    price: [249, 899],
    colours: ['Black', 'Brown', 'Tan', 'Burgundy', 'Navy', 'Grey'],
    image: (colour) => IMG(`shoes-${slug(colour)}`),
    sizes: ['40', '41', '42', '43', '44', '45'],
    material: ['Full-grain Leather', 'Italian Calf Leather', 'Premium Suede', 'Nubuck Leather'],
    description: (n, m) =>
      `${n} in ${m.toLowerCase()}, finished by hand with a cushioned leather insole and a durable, flexible sole. A refined silhouette that moves easily from boardroom to dinner.`,
    specs: (m) => [
      { label: 'Upper', value: m },
      { label: 'Lining', value: 'Leather' },
      { label: 'Sole', value: 'Rubber with leather finish' },
      { label: 'Sizing', value: 'EU sizes, true to size' },
    ],
  },
  rings: {
    styles: ['Signet', 'Band', 'Onyx Stone', 'Solitaire', 'Braided', 'Hammered', 'Celtic Knot', 'Eternity', 'Cuban Link', 'Calligraphy'],
    prefixes: ['Sterling Silver', 'Titanium', '18K Gold Plated'],
    noun: 'Ring',
    price: [99, 449],
    colours: ['Gold', 'Silver', 'Rose Gold', 'Black'],
    image: (colour) => IMG(`rings-${slug(colour)}`),
    sizes: ['8', '9', '10', '11', '12'],
    description: (n) =>
      `The ${n} brings quiet confidence to any outfit. Polished by hand to a mirror finish, it is hypoallergenic, tarnish-resistant and comfortable enough to wear every day.`,
    specs: (m) => [
      { label: 'Material', value: m },
      { label: 'Finish', value: 'High polish' },
      { label: 'Sizes', value: 'US 8–12' },
      { label: 'Packaging', value: 'Signature gift box' },
    ],
  },
  chains: {
    styles: ['Cuban Link', 'Rope', 'Figaro', 'Box', 'Franco', 'Snake', 'Wheat', 'Curb', 'Byzantine', 'Mariner'],
    prefixes: ['4mm', '6mm', '8mm'],
    noun: 'Chain',
    price: [129, 599],
    colours: ['Gold', 'Silver', 'Rose Gold', 'Black'],
    image: (colour) => IMG(`chains-${slug(colour)}`),
    sizes: ['18"', '20"', '22"', '24"'],
    description: (n) =>
      `A bold, beautifully weighted ${n.toLowerCase()} with a secure lobster clasp. Plated to resist tarnish and designed to layer with pendants or stand alone.`,
    specs: (w) => [
      { label: 'Width', value: w },
      { label: 'Material', value: 'Stainless steel, 18K plated' },
      { label: 'Clasp', value: 'Lobster clasp' },
      { label: 'Water resistant', value: 'Yes' },
    ],
  },
  watches: {
    styles: ['Chronograph', 'Automatic', 'Dress', 'Diver', 'Skeleton', 'Minimalist', 'GMT', 'Pilot', 'Moonphase', 'Field'],
    prefixes: ['Royal', 'Heritage', 'Steel'],
    noun: 'Watch',
    price: [399, 1999],
    colours: ['Black', 'Silver', 'Gold', 'Blue', 'Brown', 'Green'],
    image: (colour) => IMG(`watches-${slug(colour)}`),
    sizes: [],
    movement: ['Japanese Quartz', 'Automatic Mechanical', 'Swiss Quartz'],
    description: (n, mv) =>
      `The ${n} pairs a 42mm stainless steel case with a scratch-resistant sapphire crystal and a precise ${mv.toLowerCase()} movement. Water resistant to 50m and finished with the Shakeel'S monogram.`,
    specs: (mv) => [
      { label: 'Movement', value: mv },
      { label: 'Case', value: '42mm stainless steel' },
      { label: 'Glass', value: 'Sapphire crystal' },
      { label: 'Water resistance', value: '5 ATM (50m)' },
      { label: 'Warranty', value: '2 years' },
    ],
  },
};

export const CUSTOMERS = [
  { name: 'Demo Customer', email: 'customer@example.com', phone: '+971 50 123 4567' },
  { name: 'Ahmed Al Mansoori', email: 'ahmed@example.com', phone: '+971 50 234 5678' },
  { name: 'Omar Khan', email: 'omar@example.com', phone: '+971 55 345 6789' },
  { name: 'Rahul Menon', email: 'rahul@example.com', phone: '+971 52 456 7890' },
  { name: 'Yousef Haddad', email: 'yousef@example.com', phone: '+971 56 567 8901' },
  { name: 'Bilal Qureshi', email: 'bilal@example.com', phone: '+971 54 678 9012' },
  { name: 'Faisal Rahman', email: 'faisal@example.com', phone: '+971 58 789 0123' },
  { name: 'Daniel Mathews', email: 'daniel@example.com', phone: '+971 50 890 1234' },
];
export const CUSTOMER_PASSWORD = 'Customer123';

export const ADDRESSES = [
  { address: 'Apartment 1204, Marina Gate Tower 2, Dubai Marina', city: 'Dubai Marina', emirate: 'Dubai' },
  { address: 'Villa 18, Street 9, Al Barsha 2', city: 'Al Barsha', emirate: 'Dubai' },
  { address: 'Flat 305, Al Nahda Building, Al Nahda 1', city: 'Al Nahda', emirate: 'Sharjah' },
  { address: 'Office 702, Corniche Tower, Corniche Road', city: 'Abu Dhabi City', emirate: 'Abu Dhabi' },
  { address: 'Villa 6, Al Rashidiya 3', city: 'Al Rashidiya', emirate: 'Ajman' },
  { address: 'Flat 110, Al Nakheel Building', city: 'Al Nakheel', emirate: 'Ras Al Khaimah' },
];

export const REVIEW_COMMENTS = {
  5: [
    'Excellent quality, exactly as described. Delivery was fast too.',
    'Absolutely love it. Feels premium and looks even better in person.',
    'Great value for money. Will definitely order again.',
    'Perfect fit and beautiful finish. Highly recommended.',
    'Bought this as a gift and he loved it. Lovely packaging.',
  ],
  4: [
    'Very good quality. Delivery took a day longer than expected but worth it.',
    'Looks great and feels comfortable. Happy with the purchase.',
    'Nice product, good finishing. Sizing was spot on.',
    'Good quality for the price. Would buy again.',
  ],
  3: ['Decent product, but I expected the colour to be slightly darker.', 'Good overall, the size runs a little large.'],
};

export const BANNERS = [
  {
    title: "Upgrade Your Style with Shakeel'S Collections.",
    subtitle: 'Discover Premium Fashion, Fragrances & Accessories.',
    offerText: 'Winter Sale · Up to 30% off',
    image: IMG('banner-signature'),
    ctaText: 'Shop Now',
    ctaLink: '/shop',
    order: 1,
  },
  {
    title: 'Signature Fragrances for Every Occasion',
    subtitle: 'Long-lasting oud, amber and musk. Free gift wrapping on every perfume.',
    offerText: 'New Season Scents',
    image: IMG('banner-fragrance'),
    ctaText: 'Explore Perfumes',
    ctaLink: '/shop?category=perfumes',
    order: 2,
  },
  {
    title: 'Timeless Accessories, Crafted to Last',
    subtitle: 'Watches, chains and rings that complete every look.',
    offerText: 'From AED 99',
    image: IMG('banner-accessories'),
    ctaText: 'Shop Accessories',
    ctaLink: '/shop?category=accessories',
    order: 3,
  },
];

export const MESSAGES = [
  { name: 'Khalid Saeed', email: 'khalid@example.com', phone: '+971 50 111 2222', subject: 'Size exchange', message: 'Hello, I ordered a shirt in size M but I need L. Can I exchange it when the courier delivers?', status: 'new' },
  { name: 'Imran Patel', email: 'imran@example.com', phone: '', subject: 'Bulk order for corporate gifts', message: 'We would like to order 25 perfumes as corporate gifts for Eid. Do you offer custom packaging and a discount?', status: 'read' },
  { name: 'Sami Youssef', email: 'sami@example.com', phone: '+971 55 333 4444', subject: 'Delivery to Fujairah', message: 'Do you deliver to Fujairah and how long does it usually take? Thank you.', status: 'resolved' },
];

export const SUBSCRIBERS = ['khalid@example.com', 'imran@example.com', 'sami@example.com', 'ahmed@example.com', 'style.lover@example.com', 'fashion.dxb@example.com'];
