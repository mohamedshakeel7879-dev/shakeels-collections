/**
 * Removes keys that start with "$" or contain "." from request bodies and
 * route params, which blocks MongoDB operator injection such as
 *   { "email": { "$gt": "" } }
 *
 * Express 5's default "simple" query parser does not build nested objects
 * from the query string, so req.query cannot carry operators and is left alone.
 */
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith('$') && !key.includes('.'))
        .map(([key, val]) => [key, clean(val)])
    );
  }
  return value;
}

export default function sanitize(req, _res, next) {
  if (req.body && typeof req.body === 'object') req.body = clean(req.body);
  if (req.params && typeof req.params === 'object') {
    for (const key of Object.keys(req.params)) req.params[key] = clean(req.params[key]);
  }
  next();
}
