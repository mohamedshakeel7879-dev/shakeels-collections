import api from './api';

/**
 * Every call the website makes to the Express API, grouped by area.
 * Each function returns the useful part of the response (not the Axios wrapper).
 */
const data = (promise) => promise.then((r) => r.data);

export const authApi = {
  login: (body) => data(api.post('/auth/login', body)),
  register: (body) => data(api.post('/auth/register', body)),
  logout: () => data(api.post('/auth/logout')),
  me: () => data(api.get('/auth/me')).then((d) => d.user),
  forgotPassword: (email) => data(api.post('/auth/forgot-password', { email })),
  resetPassword: (body) => data(api.post('/auth/reset-password', body)),
};

export const userApi = {
  updateProfile: (body) => data(api.put('/users/profile', body)),
  changePassword: (body) => data(api.put('/users/password', body)),
  getWishlist: () => data(api.get('/users/wishlist')).then((d) => d.data),
  addToWishlist: (productId) => data(api.post('/users/wishlist', { productId })),
  removeFromWishlist: (productId) => data(api.delete(`/users/wishlist/${productId}`)),
};

export const productApi = {
  list: (params) => data(api.get('/products', { params })),
  get: (id) => data(api.get(`/products/${id}`)),
  reviews: (id, params) => data(api.get(`/products/${id}/reviews`, { params })),
  addReview: (id, body) => data(api.post(`/products/${id}/reviews`, body)),
  // admin
  create: (body) => data(api.post('/products', body)),
  update: (id, body) => data(api.put(`/products/${id}`, body)),
  remove: (id) => data(api.delete(`/products/${id}`)),
};

export const catalogApi = {
  categories: (params) => data(api.get('/categories', { params })).then((d) => d.data),
  banners: () => data(api.get('/banners')).then((d) => d.data),
  settings: () => data(api.get('/settings')).then((d) => d.data),
  // admin
  createCategory: (body) => data(api.post('/categories', body)),
  updateCategory: (id, body) => data(api.put(`/categories/${id}`, body)),
  deleteCategory: (id) => data(api.delete(`/categories/${id}`)),
};

export const cartApi = {
  get: () => data(api.get('/cart')),
  add: (body) => data(api.post('/cart', body)),
  update: (itemId, quantity) => data(api.put(`/cart/${itemId}`, { quantity })),
  remove: (itemId) => data(api.delete(`/cart/${itemId}`)),
  clear: () => data(api.delete('/cart')),
  merge: (items) => data(api.post('/cart/merge', { items })),
  preview: (items) => data(api.post('/cart/preview', { items })),
};

export const orderApi = {
  create: (body) => data(api.post('/orders', body)).then((d) => d.data),
  mine: (params) => data(api.get('/orders/my-orders', { params })),
  get: (id) => data(api.get(`/orders/${id}`)).then((d) => d.data),
  cancel: (id) => data(api.put(`/orders/${id}/cancel`)),
};

export const contactApi = {
  send: (body) => data(api.post('/contact', body)),
  subscribe: (email) => data(api.post('/newsletter', { email })),
};

export const adminApi = {
  dashboard: () => data(api.get('/admin/dashboard')).then((d) => d.data),
  products: (params) => data(api.get('/products', { params: { ...params, admin: 'true' } })),
  product: (id) => data(api.get(`/products/${id}`)).then((d) => d.data),
  orders: (params) => data(api.get('/admin/orders', { params })),
  order: (id) => data(api.get(`/admin/orders/${id}`)).then((d) => d.data),
  updateOrder: (id, body) => data(api.put(`/admin/orders/${id}`, body)),
  customers: (params) => data(api.get('/admin/customers', { params })),
  customer: (id) => data(api.get(`/admin/customers/${id}`)).then((d) => d.data),
  updateCustomer: (id, body) => data(api.put(`/admin/customers/${id}`, body)),
  banners: () => data(api.get('/admin/banners')).then((d) => d.data),
  createBanner: (body) => data(api.post('/admin/banners', body)),
  updateBanner: (id, body) => data(api.put(`/admin/banners/${id}`, body)),
  deleteBanner: (id) => data(api.delete(`/admin/banners/${id}`)),
  messages: (params) => data(api.get('/admin/messages', { params })),
  updateMessage: (id, status) => data(api.put(`/admin/messages/${id}`, { status })),
  deleteMessage: (id) => data(api.delete(`/admin/messages/${id}`)),
  subscribers: (params) => data(api.get('/admin/subscribers', { params })),
  deleteSubscriber: (id) => data(api.delete(`/admin/subscribers/${id}`)),
  upload: (files, folder = 'products') => {
    const form = new FormData();
    [...files].forEach((f) => form.append('images', f));
    return data(api.post(`/admin/uploads?folder=${folder}`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 })).then((d) => d.urls);
  },
};
