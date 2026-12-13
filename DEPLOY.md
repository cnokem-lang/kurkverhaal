# Deploying Kurkverhaal on Railway

The repo already carries `railway.json` (build with Nixpacks, run `npm run db:migrate` before each deploy, start with `npm start`).

## 1. Create the project
1. In Railway: New Project > Deploy from GitHub repo > pick this repo.
2. In the same project: New > Database > PostgreSQL. Railway creates it with a `DATABASE_URL`.

## 2. Variables on the app service
Set these under the app service > Variables:

| Variable | Value |
| --- | --- |
| DATABASE_URL | `${{Postgres.DATABASE_URL}}` (reference the Postgres service) |
| SESSION_SECRET | 32+ random characters (`openssl rand -hex 32`) |
| ADMIN_EMAIL | the owner login email |
| ADMIN_PASSWORD | 12+ characters, only used by the seed |
| SITE_URL | the public URL, e.g. `https://kurkverhaal.nl` or the Railway domain |
| MOLLIE_API_KEY | `test_...` for now, `live_...` at launch |
| SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / MAIL_FROM | any SMTP provider; without SMTP_HOST mails only appear in the logs |

## 3. First deploy
1. Deploy. The pre-deploy step creates the tables.
2. Seed once (owner account, product, default content): app service > Settings > open a one-off shell, or temporarily set the pre-deploy command to `npm run db:migrate && npm run db:seed`, deploy, then set it back. Seeding is safe to re-run; it never overwrites existing rows.
3. Open `/admin`, log in, and turn on two-step verification under Mijn account.

## 4. Volume for customer logos
Uploads are written to `storage/uploads`. Add a Volume to the app service with mount path `/app/storage`, otherwise logo uploads disappear on each deploy.

## 5. Anniversary emails (cron)
New service from the same repo, no domain. Set its start command to `npm run cron:anniversary`, give it the same variables, and under Settings > Cron Schedule use `0 9 * * *`. It runs daily and exits.

## 6. Domain and Mollie
1. App service > Settings > Networking: add the custom domain and point the DNS at Railway.
2. Set SITE_URL to that domain and redeploy, so Mollie webhooks and emails use it.
3. In the Mollie dashboard, enable iDEAL, Bancontact, cards, Apple Pay, Google Pay and Klarna. Leave PayPal off. No webhook setup needed there; the site passes its webhook URL with each payment.
