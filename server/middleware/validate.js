import { body, validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';
import { UAE_EMIRATES, PAYMENT_METHODS, ORDER_STATUSES } from '../config/catalog.js';

/** Runs the given express-validator rules and returns 422 with field messages if any fail. */
export const validate = (rules) => [
  ...rules,
  (req, _res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
    return next(ApiError.unprocessable(errors[0].message, errors));
  },
];

const PHONE = /^\+?[0-9\s()-]{7,20}$/;
const strongPassword = (field = 'password') =>
  body(field)
    .isString()
    .isLength({ min: 8, max: 100 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number');

const email = (field = 'email') =>
  body(field).trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail({ gmail_remove_dots: false });

export const rules = {
  register: [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your full name'),
    email(),
    body('phone').trim().matches(PHONE).withMessage('Please enter a valid phone number'),
    strongPassword(),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match'),
  ],
  login: [email(), body('password').isString().notEmpty().withMessage('Please enter your password')],
  forgotPassword: [email()],
  resetPassword: [
    body('token').isString().isLength({ min: 20, max: 200 }).withMessage('This reset link is invalid'),
    strongPassword(),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match'),
  ],
  updateProfile: [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your full name'),
    body('email').optional().trim().isEmail().withMessage('Please enter a valid email address'),
    body('phone').optional().trim().matches(PHONE).withMessage('Please enter a valid phone number'),
  ],
  changePassword: [
    body('currentPassword').isString().notEmpty().withMessage('Please enter your current password'),
    strongPassword('newPassword'),
  ],
  cartAdd: [
    body('productId').isMongoId().withMessage('Invalid product'),
    body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Quantity must be between 1 and 10'),
  ],
  cartUpdate: [body('quantity').isInt({ min: 1, max: 10 }).withMessage('Quantity must be between 1 and 10')],
  order: [
    body('shipping.fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your full name'),
    body('shipping.phone').trim().matches(PHONE).withMessage('Please enter a valid phone number'),
    body('shipping.email').trim().isEmail().withMessage('Please enter a valid email address'),
    body('shipping.address').trim().isLength({ min: 5, max: 300 }).withMessage('Please enter your delivery address'),
    body('shipping.city').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your city or area'),
    body('shipping.emirate').isIn(UAE_EMIRATES).withMessage('Please choose your emirate'),
    body('shipping.notes').optional().trim().isLength({ max: 300 }),
    body('paymentMethod').isIn(PAYMENT_METHODS).withMessage('Please choose a payment method'),
  ],
  orderStatus: [body('status').isIn(ORDER_STATUSES).withMessage('Invalid order status')],
  review: [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Please choose a rating from 1 to 5 stars'),
    body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Review is too long'),
  ],
  product: [
    body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Product name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('discountPrice')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0 })
      .withMessage('Discount price must be a positive number')
      .custom((v, { req }) => Number(v) < Number(req.body.price))
      .withMessage('Discount price must be lower than the price'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be 0 or more'),
  ],
  productUpdate: [
    body('name').optional().trim().isLength({ min: 2, max: 150 }).withMessage('Product name is required'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('discountPrice')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0 })
      .withMessage('Discount price must be a positive number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be 0 or more'),
  ],
  category: [body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Category name is required')],
  banner: [body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Banner title is required')],
  contact: [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your name'),
    email(),
    body('phone').optional({ values: 'falsy' }).trim().matches(PHONE).withMessage('Please enter a valid phone number'),
    body('subject').trim().isLength({ min: 2, max: 150 }).withMessage('Please enter a subject'),
    body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Please write a message of at least 10 characters'),
  ],
  newsletter: [email()],
};
