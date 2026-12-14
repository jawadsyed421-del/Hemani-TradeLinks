# Hemani-TradeLinks

**Hemani Tradelinks — Chalti Firti Dukan.** A kirana (grocery) ordering website.

Customers pick items and quantities in English, हिंदी or ગુજરાતી, then send the whole
basket as one WhatsApp order to Sajju Bhai. No prices or bills are shown online —
prices are confirmed on WhatsApp.

## Files
- `index.html` — the page
- `styles.css` — design and layout
- `products.js` — WhatsApp number, categories and the product catalog (edit here)
- `app.js` — basket, language switch and WhatsApp order message

## Run locally
```
python -m http.server 5500
```
Then open http://localhost:5500

## Admin (edit prices, upload photos)

The site now runs on a small Node server so the admin can save changes.

1. Install Node.js (https://nodejs.org) if it isn't installed.
2. Copy `.env.example` to `.env` and put the admin username and password in it.
   `.env` is private and is never pushed to GitHub.
3. Start the site: `node server.js`
4. Shop: http://localhost:5500 — Admin: http://localhost:5500/admin

The admin page is not linked anywhere on the shop. Every save keeps a backup in `data/backups/`.

## Supabase (database for prices and photos)

1. Create a project at https://supabase.com.
2. In Supabase open **SQL Editor → New query**, paste everything from `supabase/setup.sql`, press **Run**.
3. In **Project Settings → API** copy the **Project URL** and the **service_role** key into `.env`
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`). Never put these keys in the code or share them.
4. Restart: `node server.js`. It prints "Saving to Supabase". On the first run it copies the current
   product list into the database. After that every admin save and photo upload goes to Supabase.

If the keys are empty, the site keeps working with the local `data/catalog.json` file.

## Deploy on Vercel

1. In Vercel: **Add New → Project → Import** this GitHub repo. Framework preset: **Other**. No build command.
2. In **Settings → Environment Variables** add:
   `ADMIN_USER`, `ADMIN_PASS`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET` (= `product-photos`),
   and optionally `SESSION_SECRET` (any long random text).
3. Deploy. Shop: `https://<your-site>.vercel.app` — Admin: `https://<your-site>.vercel.app/admin`.

How it runs on Vercel: the shop pages and photos are served as static files, and everything under `/api/*`
runs in `api/[...path].js` (code in `backend/api.js`). Prices and uploaded photos are saved in Supabase.
No `.env` file is ever committed.
