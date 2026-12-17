# Shakeel'S Collections

*Your Style, Your Choice, Our Collection.*

A complete men's fashion e-commerce website for the UAE: shop, cart, checkout, customer accounts and an admin dashboard.
Built with **React + Vite**, **Node.js + Express**, **MongoDB + Mongoose** and **JWT** login.

Everything is in this one folder. It comes with a full demo store: 240 products across 8 collections, customers, reviews, orders and banners.

---

## 1. What you need

- **Node.js 20 or newer**: <https://nodejs.org> (check with `node -v`)
- **MongoDB 6 or newer**, either:
  - on your computer: [MongoDB Community Server](https://www.mongodb.com/try/download/community), or
  - in the cloud: a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (copy its connection string)

## 2. Start the website (5 minutes)

Open a terminal **in this folder** and run:

```bash
# 1. Install everything
npm run install:all

# 2. Create your settings file
cp server/.env.example server/.env        # Windows: copy server\.env.example server\.env
```

Open `server/.env` and set:

| Setting | What to put |
|---|---|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/shakeels_collections` for local MongoDB, or your Atlas connection string |
| `JWT_SECRET` | a long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the admin login you want |

```bash
# 3. Load the demo store (products, categories, banners, customers, orders)
npm run seed

# 4. Run the website and the API together
npm run dev
```

Open **<http://localhost:5173>**. 🎉

| Log in as | Email | Password |
|---|---|---|
| Admin | your `ADMIN_EMAIL` | your `ADMIN_PASSWORD` |
| Customer | `customer@example.com` | `Customer123` |

The admin dashboard is at **<http://localhost:5173/admin>**.

> `npm run seed` refuses to touch a store that already has data. `npm run seed:fresh` **erases the whole database** and loads the demo store again.

## 3. What's included

**Customer website**
- Sticky black-and-gold navbar with Shopping mega-menu, live search, wishlist, cart count and account menu; hamburger menu on phones.
- **Home:** rotating hero banners (managed by the admin), trust strip, category cards, Trending, Special Offers, New Arrivals, Why Choose Us, newsletter and footer.
- **Shopping:** Dress (Shirts, T-Shirts, Pants), Perfumes, Shoes, Accessories (Rings, Chains, Watches).
  - Search, price filters, in-stock and on-sale filters, and sorting by newest, popularity, price or rating.
  - Pagination. Every filter is kept in the address, so results can be shared.
- **Product page:** gallery, colour and size selection, stock level, quantity, Add to Cart, Buy Now, wishlist, specifications, reviews (customers can write them) and related products.
- **Cart:** guests' carts are saved in the browser and merged into their account when they log in. Prices and stock are always checked by the server. Free delivery from AED 200, otherwise AED 15.
- **Checkout:** delivery details with UAE emirate, Cash on Delivery, and online card payment shown as "coming soon".
  - Placing an order generates an order number and reserves the stock.
- **Account:** profile, change password, order history, order tracking timeline, cancel a pending order, wishlist.
- Register, log in with "remember me", forgot password and reset password.
- **About Us** and **Contact Us** with your exact text, contact form (saved to MongoDB), WhatsApp button and Google Map. Plus Privacy Policy and Terms pages.

**Admin dashboard** (`/admin`, admins only; customers just see "page not found")
- **Dashboard:** sales, orders by status, products, categories, customers, new messages, a 7-day sales chart, recent orders, best-sellers and a low-stock alert.
- **Products:** search and filter; add, edit and delete products.
  - Upload multiple images. Set prices, discount, stock, sizes, colours and specifications.
  - Mark products as featured or new, or hide them without deleting.
- **Categories:** add main categories and subcategories (each new one gets its own MongoDB collection automatically), edit, hide or delete.
- **Banners:** upload homepage banners and change their text, offer and button. Switch them on and off, and set their order.
- **Orders:** filter and search. Mark orders as processing, shipped or delivered, or cancel them (stock is returned). Status notes and history are kept.
- **Customers:** see profiles and order history; deactivate an account.
- **Messages:** read contact-form inquiries, reply by email and mark them resolved. **Subscribers:** view the list and copy all emails.

Every admin change shows on the website immediately.

## 4. Folder structure

```
shakeels-collections/
├── package.json            root scripts (install:all, dev, seed, test, build)
├── docs/ARCHITECTURE.md    design decisions, data model, full API list, security
├── server/                 Express API
│   ├── config/             env.js (checked at startup), db.js, catalog.js, store.js (delivery fee etc.)
│   ├── models/             User, Category, Cart, Order, Misc (Review, Banner, ContactMessage, Newsletter)
│   │   └── product/        ONE shared product schema + registry → shirts, tshirts, pants, perfumes,
│   │                       shoes, rings, chains, watches collections
│   ├── services/           business logic: products ($unionWith across collections), cart, orders, email
│   ├── controllers/        auth, users, products, cart, orders, admin, content
│   ├── routes/             URL → middleware → controller
│   ├── middleware/         auth (JWT, admin), validate, upload, rate limits, sanitize, errors
│   ├── seed/               seed.js + data.js (demo store), artwork/generate.py
│   ├── public/seed/        built-in product artwork (SVG)
│   ├── uploads/            images uploaded from the admin dashboard
│   └── tests/              29 API tests (run against a real MongoDB test database)
└── client/                 React website
    └── src/
        ├── components/     ui/ (buttons, forms, modal…), product/, layout/ (navbar, footer), home/, admin/
        ├── context/        Auth, Cart, Wishlist, Toast
        ├── layouts/        MainLayout, AccountLayout, AdminLayout
        ├── pages/          Home, Shop, ProductDetails, Cart, Checkout, About, Contact, auth/, account/, admin/
        ├── routes/         AppRoutes (lazy-loaded) + guards (logged-in, admin)
        ├── services/       Axios instance + every API call
        └── styles/         brand colours and fonts (variables.css), global.css
```

**About the product collections:** as requested, each product type has its own MongoDB collection. They all share one schema and one set of controllers, so there's no duplicated code. Shop-wide search, sorting and pagination combine the collections inside MongoDB with `$unionWith`.

## 5. Useful commands

| Command (from this folder) | What it does |
|---|---|
| `npm run dev` | website + API with auto-reload |
| `npm test` | all tests: 29 API tests (needs MongoDB running) + 17 component tests |
| `npm run seed` / `npm run seed:fresh` | load the demo store / erase and reload it |
| `npm run build` | production build of the website into `client/dist` |
| `npm start` | start the API in production mode |

In development, `/styleguide` shows every UI component.

## 6. Your product photos

The demo products use built-in illustrations. To use real photos, open **Admin → Products → Edit** and upload images (JPG, PNG or WebP, up to 5 MB, ideally portrait 4:5). The first image is the main one; click the star on another to make it main.

When you're ready to launch with your real catalogue, you can delete the demo products in the admin. Or clear the database (`npm run seed:fresh`) and then delete the demo items.

## 7. Settings you may want to change

- **Delivery fee and free-delivery threshold:** `server/config/store.js`
- **Online card payment:** set `onlinePaymentEnabled: true` in `server/config/store.js` once a payment gateway (e.g. Stripe, Telr, Network International) is connected. That integration is the next step for card payments.
- **Password-reset emails:** fill `SMTP_*` in `server/.env` (e.g. Gmail app password, Zoho, SendGrid). Without SMTP, reset links are printed in the server terminal, and shown on screen in development.
- **Contact details, Instagram, WhatsApp:** `client/src/utils/constants.js`
- **Colours and fonts:** `client/src/styles/variables.css`
- **Privacy Policy and Terms:** `client/src/pages/Legal.jsx`. These are starting templates, so have them reviewed for your business.

## 8. Going live (summary)

1. Create a MongoDB Atlas cluster and put its URI in the server's environment.
2. Deploy `server/` to a Node host (Render, Railway or a VPS):
   - start command `npm start`
   - set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-site.com`, and the `ADMIN_*` settings
   - run `npm run seed` once
3. Deploy `client/` to Vercel or Netlify:
   - build command `npm run build`, output folder `dist`
   - set `VITE_API_URL=https://your-api-host.com`
   - add a rewrite so all routes serve `index.html`
4. Uploaded images are stored in `server/uploads`. Use a host with a persistent disk, or move uploads to Cloudinary or S3 before launch.

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed` | Start MongoDB (Windows: *Services → MongoDB Server*; macOS: `brew services start mongodb-community`), or check the Atlas URI, password and *Network Access* IP list. |
| `Missing required environment variables` | `server/.env` is missing or incomplete (step 2). |
| Website says "Cannot reach the server" | The API isn't running on port 5000; look at the `[api]` lines in the terminal. |
| Admin login fails | Use the exact `ADMIN_EMAIL`/`ADMIN_PASSWORD` that were in `.env` **when you ran the seed**. Changed them later? Run `npm run seed:fresh`. |
| Port already in use | Change `PORT` in `server/.env` and `VITE_PROXY_TARGET` in `client/.env`. |
