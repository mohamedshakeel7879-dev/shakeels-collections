import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');
const FOLDERS = ['products', 'banners', 'categories'];
const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };

for (const folder of FOLDERS) fs.mkdirSync(path.join(UPLOAD_ROOT, folder), { recursive: true });

/**
 * Image uploads for the admin dashboard, saved to server/uploads/<folder>/.
 * Only JPEG, PNG, WebP and AVIF up to 5 MB; file names are random, so
 * uploaded names can never overwrite files or reach other folders.
 */
const storage = multer.diskStorage({
  destination(req, _file, cb) {
    const folder = FOLDERS.includes(req.query.folder) ? req.query.folder : 'products';
    cb(null, path.join(UPLOAD_ROOT, folder));
  },
  filename(_req, file, cb) {
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${TYPES[file.mimetype]}`);
  },
});

export const uploadImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter(_req, file, cb) {
    if (TYPES[file.mimetype]) cb(null, true);
    else cb(ApiError.badRequest('Only JPG, PNG, WebP or AVIF images are allowed'));
  },
}).array('images', 8);
