import mongoose from 'mongoose';
import { STORE } from '../config/store.js';

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, required: true },
  productType: { type: String, required: true }, // collection name
  quantity: { type: Number, required: true, min: 1, max: STORE.maxQuantityPerItem },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
});

/** One cart per logged-in user. Prices are never stored here: they are always read fresh from the product. */
const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
