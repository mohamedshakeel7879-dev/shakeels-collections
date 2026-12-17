import mongoose from 'mongoose';

/* Smaller collections: reviews, banners, contact messages, newsletter subscribers. */

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    productType: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true }, // reviewer's display name at the time
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);
reviewSchema.index({ product: 1, user: 1 }, { unique: true }); // one review per customer per product
export const Review = mongoose.model('Review', reviewSchema);

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    subtitle: { type: String, trim: true, maxlength: 240, default: '' },
    offerText: { type: String, trim: true, maxlength: 80, default: '' },
    image: { type: String, default: '' },
    ctaText: { type: String, trim: true, maxlength: 40, default: 'Shop Now' },
    ctaLink: { type: String, trim: true, maxlength: 200, default: '/shop' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Banner = mongoose.model('Banner', bannerSchema);

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 25, default: '' },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['new', 'read', 'resolved'], default: 'new', index: true },
  },
  { timestamps: true }
);
export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema, 'contactmessages');

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Newsletter = mongoose.model('Newsletter', newsletterSchema, 'newsletters');
