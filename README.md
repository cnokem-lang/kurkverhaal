# Kurkverhaal webshop

Node.js webshop and admin for Kurkverhaal: Next.js 15, PostgreSQL and Mollie. Everything customers see is in Dutch.

## What's in it

**Shop** (`app/(shop)`)
- Homepage with a scroll gallery in the hero: photos fly toward the visitor one by one while scrolling (`components/HeroGallery.js`). It stays still for people who turned on "reduce motion".
- Product page with a live preview: size, text, date, font and logo upload (`components/Configurator.js`).
- Cart, checkout with postcode lookup (PDOK) and discount codes, payment through Mollie, and a thank-you page.
- "Trek de kurk eruit" newsletter signup with one fixed welcome code for everyone.
- Story page, customer service page (shipping, returns, FAQ), SEO metadata and structured data.

**Admin** (`/admin`, behind a login; every admin page and admin API is checked in `middleware.js` and again on the page)
1. Orders: statuses, print file per item (SVG at real size) and the original logo, track-and-trace with an automatic email.
2. Products and categories: sizes, prices, photos and print size, ready for wine boxes later.
3. Discount codes, including the welcome code. Second-box codes are created automatically after each order.
4. Shipping: Netherlands on, Belgium with its own switch and price. Gift wrap price and company details are set here too.
5. Payments and refunds through Mollie, from the order page.
6. Content: homepage text, hero gallery photos, story, FAQ, social links and footer. Reviews: add real reviews and approve them before they show.
7. Customers and newsletter, with CSV export.
8. Invoices: PDF with 21% VAT, emailed with the order confirmation and downloadable in the admin.
9. Admin users with roles (owner, admin, production) and two-step verification (authenticator app). Login is rate limited.
10. Dashboard: revenue this week and month, orders to make, repeat customers, last 14 days.

**Customer value (LTV)**
- Second-box discount code in the confirmation email, valid for a set number of hours.
- Yearly anniversary email a week before the date on the box (`npm run cron:anniversary`, run once a day).
- Share buttons on the thank-you page, gift wrap, business orders.

## Setup

Requires Node.js 20+ and PostgreSQL 14+.

```bash
cp .env.example .env        # fill in the values
npm install
npm run db:migrate
npm run db:seed             # creates the owner account from ADMIN_EMAIL / ADMIN_PASSWORD
npm run build && npm start  # or: npm run dev
```

Then log in at `/admin`, turn on two-step verification under "Mijn account", and fill in:
- Verzending en instellingen: company details for invoices, Belgium when ready.
- Kortingscodes: set the welcome gift value and turn the `WELKOM` code on.
- Content: hero gallery photo links, social media links, and every `[placeholder]` in the texts.

### Mollie
Use a `test_` key while building. In the Mollie dashboard, enable iDEAL, Bancontact, cards, Apple Pay, Google Pay and Klarna, and leave PayPal off. Mollie must be able to reach `SITE_URL/api/webhooks/mollie`; for local testing, use a tunnel and set `MOLLIE_WEBHOOK_URL`.

### Daily job
Run `npm run cron:anniversary` once a day (cron, or your host's scheduler).

### Hosting notes
- Customer logos are stored in `storage/uploads`. Use a persistent disk, or swap `app/api/uploads` for S3 or R2 storage when hosting on a platform without one.
- Fonts (Archivo and Inter) load from Google Fonts. The print SVG uses Archivo for the "Modern" font, so install it on the computer that prints, or convert text to outlines before printing.

## Before launch
- Fill in every `[placeholder]`: delivery time, gift deadline, welcome gift, KvK and VAT numbers, email address.
- Confirm the FSC certificate before using "FSC" anywhere.
- Real product photos replace the coloured placeholder frames (admin, Content and Products).
- Add terms and conditions, a privacy policy and a cookie notice (not included).
