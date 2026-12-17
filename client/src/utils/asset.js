const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/**
 * Image paths from the API are relative (/uploads/…, /static/…).
 * In development Vite proxies them; in production they are prefixed with the API's address.
 */
export function assetUrl(src) {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${API_ORIGIN}${src}`;
}
