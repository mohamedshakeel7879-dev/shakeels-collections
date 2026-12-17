/**
 * Phase 1 smoke tests. They run without a database:
 * the health route should report "degraded" (503) until MongoDB is connected.
 *
 * Run:  npm test   (from the server folder)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/shakeels_test';
process.env.JWT_SECRET ||= 'test-secret-that-is-definitely-longer-than-32-characters';

const { default: request } = await import('supertest');
const { createApp } = await import('../app.js');
const { CATALOG, PRODUCT_COLLECTIONS } = await import('../config/catalog.js');
const { getPagination } = await import('../utils/pagination.js');

const app = createApp();

test('GET / returns the API banner', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('GET /api/health reports the database state', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 503); // no database in this test
  assert.equal(res.body.database, 'disconnected');
  assert.equal(res.body.status, 'degraded');
});

test('GET /api/catalog returns the 4 main categories', async () => {
  const res = await request(app).get('/api/catalog');
  assert.equal(res.status, 200);
  assert.deepEqual(
    res.body.data.map((c) => c.name),
    ['Dress', 'Perfumes', 'Shoes', 'Accessories']
  );
});

test('the catalogue maps to the 8 product collections', () => {
  assert.deepEqual(PRODUCT_COLLECTIONS, [
    'shirts', 'tshirts', 'pants', 'perfumes', 'shoes', 'rings', 'chains', 'watches',
  ]);
  assert.equal(CATALOG.length, 4);
});

test('unknown API routes return JSON 404', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Route not found/);
});

test('malformed JSON returns 400, not 500', async () => {
  const res = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{"bad json');
  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Request body is not valid JSON');
});

test('security headers are set and x-powered-by is hidden', async () => {
  const res = await request(app).get('/api/catalog');
  assert.equal(res.headers['x-powered-by'], undefined);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.ok(res.headers['ratelimit-policy'] || res.headers['ratelimit'], 'rate limit headers present');
});

test('CORS allows the configured client and blocks others', async () => {
  const ok = await request(app).get('/api/catalog').set('Origin', 'http://localhost:5173');
  assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
  const blocked = await request(app).get('/api/catalog').set('Origin', 'https://evil.example');
  assert.equal(blocked.headers['access-control-allow-origin'], undefined);
});

test('sanitize middleware strips $ operators from bodies', async () => {
  const { default: sanitize } = await import('../middleware/sanitize.js');
  const req = { body: { email: { $gt: '' }, name: 'Ali', nested: { 'a.b': 1, ok: 2 } }, params: {} };
  sanitize(req, {}, () => {});
  assert.deepEqual(req.body, { email: {}, name: 'Ali', nested: { ok: 2 } });
});

test('pagination caps the limit and floors the page', () => {
  assert.deepEqual(getPagination({ page: '0', limit: '1000' }), { page: 1, limit: 60, skip: 0 });
  assert.deepEqual(getPagination({ page: '3', limit: '12' }), { page: 3, limit: 12, skip: 24 });
});
