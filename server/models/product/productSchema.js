import mongoose from 'mongoose';

/**
 * ONE schema shared by every product collection (shirts, tshirts, pants, perfumes,
 * shoes, rings, chains, watches, and any collection an admin adds later).
 */
const specSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 60, required: true },
    value: { type: String, trim: true, maxlength: 200, required: true },
  },
  { _id: false }
);

export const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 150 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    images: { type: [String], default: [] },

    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    discountPrice: { type: Number, min: 0, default: null },
    /** What the customer pays: discountPrice if it is lower than price, otherwise price. Used for filters and sorting. */
    finalPrice: { type: Number, min: 0 },

    category: { type: String, required: true, lowercase: true, trim: true }, // main category slug, e.g. "dress"
    categoryName: { type: String, trim: true },
    subcategory: { type: String, lowercase: true, trim: true, default: '' }, // e.g. "shirts"
    subcategoryName: { type: String, trim: true, default: '' },

    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
    specifications: { type: [specSchema], default: [] },

    rating: { type: Number, min: 0, max: 5, default: 0 },
    numReviews: { type: Number, min: 0, default: 0 },
    soldCount: { type: Number, min: 0, default: 0 },

    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.pre('validate', function setFinalPrice() {
  if (this.discountPrice !== null && this.discountPrice !== undefined && !(this.discountPrice < this.price)) {
    this.discountPrice = null; // a "discount" that isn't cheaper is ignored
  }
  if (this.discountPrice === 0) this.discountPrice = null;
  this.finalPrice = this.discountPrice ?? this.price;
});

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, finalPrice: 1 });
productSchema.index({ isActive: 1, soldCount: -1 });
productSchema.index({ isActive: 1, rating: -1 });
productSchema.index({ isFeatured: 1, isActive: 1 });
productSchema.index({ isNewArrival: 1, isActive: 1 });
productSchema.index({ name: 'text', description: 'text' });
