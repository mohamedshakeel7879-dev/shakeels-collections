import mongoose from 'mongoose';

/**
 * Category tree. Main categories have parent = null.
 * A category that holds products directly (a subcategory, or a main category
 * without subcategories such as Perfumes) has a `collectionName`: the MongoDB
 * collection where its products live.
 */
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Category name is required'], trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    collectionName: { type: String, trim: true, default: undefined },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    image: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ collectionName: 1 }, { unique: true, sparse: true });

export default mongoose.model('Category', categorySchema);
