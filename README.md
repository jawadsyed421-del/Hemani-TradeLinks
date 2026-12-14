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
