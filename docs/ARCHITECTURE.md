# Shakeel'S Collections — Architecture

> Your Style, Your Choice, Our Collection.

## 1. Overview

A MERN monorepo with two independent apps:

| App | Stack | Port (dev) |
|---|---|---|
| `client/` | React 19 + Vite, React Router, Axios, Context API | 5173 |
| `server/` | Node 20+ / Express 5 REST API, Mongoose, JWT, bcrypt | 5000 |
| Database | MongoDB 6+ (local or Atlas) | 27017 |

In development, Vite proxies `/api` and `/uploads` to the Express server, so the browser only talks to one origin and no CORS issues appear. In production the client is built to static files and served by any CDN/host (Vercel, Netlify); the API runs on Render/Railway/VPS; MongoDB on Atlas.

```
 Browser (React SPA)
     │  Axios  (Authorization: Bearer <JWT>)
     ▼
 Express API  ──►  middleware: helmet → cors → rate-limit → json → sanitize → auth → admin
     │                 │
     │            routes → controllers → services → Mongoose models
     ▼
 MongoDB  (users, 8 product collections, orders, carts, reviews, banners, categories, …)
     │
 Images: Multer → server/uploads (admin uploads) · built-in artwork in server/public/seed
```

## 2. Layering rules (server)

- **routes/** — URL + HTTP verb + which middleware. No logic.
- **controllers/** — read `req`, call a service, send the response with the right status code.
- **services/** — all business logic (pricing, stock checks, order totals). Reusable and testable.
- **models/** — Mongoose schemas and indexes only.
- **middleware/** — auth, role checks, validation, upload, errors, rate limiting.
- **utils/** — small helpers (`ApiError`, pagination, slugify, token helpers).

Errors are thrown as `ApiError(status, message)` anywhere and turned into JSON by one central error handler. Express 5 forwards rejected promises from async handlers automatically, so no try/catch boilerplate is needed in controllers.

## 3. The product catalogue (separate collections, one codebase)

The brief asks for a separate MongoDB collection per product type. That is kept, with no duplicated code:

| Main category | Subcategory | MongoDB collection |
|---|---|---|
| Dress | Shirts | `shirts` |
| Dress | T-Shirts | `tshirts` |
| Dress | Pants | `pants` |
| Perfumes | — | `perfumes` |
| Shoes | — | `shoes` |
| Accessories | Rings | `rings` |
| Accessories | Chains | `chains` |
| Accessories | Watches | `watches` |

How it works:

1. **One shared schema** (`models/product/productSchema.js`) with every product field
   (name, slug, description, images, price, discountPrice, category, subcategory, sizes, colors,
   stock, rating, numReviews, soldCount, specifications, isFeatured, isNewArrival, isActive, timestamps).
2. **A model registry** (`models/product/productRegistry.js`) builds one Mongoose model per collection
   from that schema. Each `categories` document stores its `collectionName`, so a subcategory the admin
   adds later gets its own collection automatically, with no new code.
3. **One generic service** (`services/productService.js`) and **one controller** serve every collection.
4. **Cross-category queries** (search, "Trending", "New Arrivals", shop-all with filters, sort and
   pagination) use MongoDB's `$unionWith` aggregation stage, so the database merges the collections,
   sorts and paginates in one query, rather than Node merging 8 result sets.
5. **References** from carts, orders and reviews store `{ productId, productType }`, where
   `productType` is the collection name, so any product can be found with one indexed lookup.

Trade-off: a single `products` collection would be slightly simpler. The registry plus `$unionWith`
keeps the separate collections you asked for without losing search, sort or pagination across
categories. Requires MongoDB 4.4+ (Atlas free tier is 7/8, so fine).

## 4. Data model (collections)

| Collection | Key fields | Notes |
|---|---|---|
| users | name, email (unique), phone, password (bcrypt, `select:false`), role `customer\|admin`, addresses, wishlist[{productId, productType}], resetPasswordToken/Expires | |
| shirts … watches | shared product schema | indexes: `slug` unique, text index on name/description, `{isActive, createdAt}`, `{isActive, price}`, `{isActive, soldCount}` |
| categories | name, slug, parent (null for main), collectionName, image, order, isActive | tree of 4 main + subcategories |
| carts | user (unique), items[{productId, productType, qty, size, color}] | prices always re-read from DB, never trusted from the client |
| orders | orderNumber (unique, e.g. `SC-20261216-4F7K`), user, items snapshot (name, image, price at purchase), shipping (name, phone, email, address, city, emirate), paymentMethod `COD\|ONLINE`, paymentStatus, status `pending→processing→shipped→delivered\|cancelled`, statusHistory[], totals | stock decremented atomically when placed |
| reviews | productId, productType, user, rating 1–5, comment | one review per user per product; updates product rating |
| banners | title, subtitle, offerText, image, ctaText, ctaLink, isActive, order | drives the homepage hero |
| contactmessages | name, email, phone, subject, message, status `new\|read\|resolved` | |
| newsletters | email (unique), isActive | |

## 5. Authentication and authorisation

- Register/login return a **JWT** (1 day by default). "Remember me"
  issues a longer token (30 days). The token is stored in `localStorage` when "remember me"
  is ticked, otherwise `sessionStorage`, and sent as `Authorization: Bearer`.
- `protect` middleware verifies the token and loads the user; `adminOnly` checks `role === 'admin'`.
- Customers can never reach `/api/admin/*` (403) and the React `AdminRoute` guard hides the pages too.
  The server check is the real protection; the client guard is only for user experience.
- Forgot password: a random token is generated, its SHA-256 hash is stored with a 15-minute
  expiry, and a reset link is emailed (Nodemailer/SMTP; in development the link is printed to the console).
- The first admin is created by a seed script from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`. No
  public route can create an admin.

## 6. API surface

| Area | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password` (token in body), `GET /api/auth/me` |
| Users | `GET/PUT /api/users/profile`, `PUT /api/users/password`, `GET/POST/DELETE /api/users/wishlist` |
| Products | `GET /api/products` (search, category, subcategory, minPrice, maxPrice, inStock, sort, page, limit), `GET /api/products/:id`, `POST/PUT/DELETE /api/products/:id` (admin), `GET /api/products/:id/reviews`, `POST /api/products/:id/reviews` |
| Categories | `GET /api/categories`, `POST/PUT/DELETE /api/categories/:id` (admin) |
| Banners | `GET /api/banners` (active), admin CRUD under `/api/admin/banners` |
| Cart | `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:itemId`, `DELETE /api/cart/:itemId`, `DELETE /api/cart`, `POST /api/cart/merge`, `POST /api/cart/preview` (guests) |
| Orders | `POST /api/orders`, `GET /api/orders/my-orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`; admin: `GET /api/admin/orders`, `PUT /api/admin/orders/:id` |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/customers`, `GET /api/admin/customers/:id`, `PUT /api/admin/customers/:id` |
| Contact | `POST /api/contact`, `GET /api/admin/messages`, `PUT/DELETE /api/admin/messages/:id` |
| Uploads | `POST /api/admin/uploads?folder=products\|banners\|categories` (multipart, field `images`) |
| Subscribers | `GET /api/admin/subscribers`, `DELETE /api/admin/subscribers/:id` |
| Newsletter | `POST /api/newsletter` |

List endpoints return `{ success, data, pagination: { page, limit, total, pages } }`.
Errors return `{ success: false, message, errors? }` with correct status codes (400, 401, 403, 404, 409, 422, 429, 500).

## 7. Frontend structure

- **Layouts:** `MainLayout` (sticky navbar + footer) for the shop; `AdminLayout` (sidebar) for the dashboard.
- **State:** Context API: `AuthContext`, `CartContext` (synced to the server when logged in,
  to localStorage for guests and merged at login), `WishlistContext`.
- **Routing:** public routes, `ProtectedRoute` (logged-in), `AdminRoute` (admin), all lazy-loaded with `React.lazy` for small bundles.
- **Services:** one Axios instance (`services/api.js`) with interceptors that attach the token and
  log out on 401; one service file per resource (`productService.js`, `orderService.js`, …).
- **Styling:** plain CSS with design tokens (CSS variables) from the brand palette, plus CSS modules per component. No UI framework, so the luxury look is fully custom and the bundle stays small.

## 8. Brand system

| Token | Value | Use |
|---|---|---|
| `--color-black` | `#0B0B0B` | navbar, hero, footer, primary buttons |
| `--color-charcoal` | `#171717` | cards on dark, admin sidebar |
| `--color-gold` | `#D4AF37` | accents, prices, active states, focus rings |
| `--color-white` | `#FFFFFF` | page background |
| `--color-grey` | `#F5F5F5` | alternate sections |
| Display font | Playfair Display | headings (matches the serif "Shakeel'S" wordmark) |
| Body font | Inter | text, UI |
| Accent font | Great Vibes | tagline only (matches the script tagline in the logo) |

## 9. Security and performance checklist

helmet headers · CORS allow-list from env · global + auth-specific rate limits · body key
sanitising against NoSQL injection (plus Express 5's flat query parser and explicit input casting) · express-validator on every
write route · bcrypt (12 rounds) · JWT secret from env, checked at startup · passwords
`select:false` · body size limit · upload type and size checks · indexes on every filtered and
sorted field · server-side pagination · lazy-loaded routes and images · password changes
invalidate old sessions (token version) · centralised error handler that hides stack traces in production.

## 10. Development phases

1. **Setup & architecture** ✔
2. React UI foundation (design system, components) ✔
3. Homepage & navigation ✔
4. Shop, categories, product details ✔
5. MongoDB models + seed data (30+ products per collection) ✔
6. Express REST APIs ✔
7. Registration & login ✔
8. Cart & checkout ✔
9. Admin dashboard & product management ✔
10. Order management ✔
11. Testing, validation & security hardening ✔
12. Deployment
