import mongoose from 'mongoose';
import { productSchema } from './productSchema.js';

/**
 * Builds (once) and returns the Mongoose model for a product collection.
 * Every collection uses the same schema, so there is no duplicated code:
 *
 *   getProductModel('shirts')   → model bound to the "shirts" collection
 *   getProductModel('bags')     → created on demand for a category an admin added
 */
const cache = new Map();

export function getProductModel(collectionName) {
  if (!/^[a-z][a-z0-9_]{1,40}$/.test(collectionName || '')) {
    throw new Error(`Invalid product collection name: ${collectionName}`);
  }
  if (!cache.has(collectionName)) {
    const modelName = `Product_${collectionName}`;
    const model = mongoose.models[modelName] || mongoose.model(modelName, productSchema, collectionName);
    cache.set(collectionName, model);
  }
  return cache.get(collectionName);
}
