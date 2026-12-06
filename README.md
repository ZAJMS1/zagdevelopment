# ZAG Development

Marketing site for **ZAG Development**, a Springfield, MO startup that builds affordable, hand-coded Next.js websites for small businesses.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, React Three Fiber and Nodemailer. Deploys to Vercel. Copy, prices, portfolio projects and photos can be edited without code at `/configuration`.

## Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Styling:** Tailwind CSS v4 with custom design tokens
- **Type safety:** TypeScript + Zod (form validation)
- **3D:** three.js via React Three Fiber and drei (hero logo, laptop and phone scene)
- **Motion:** motion (scroll and reveal animations), Lenis (smooth scrolling)
- **Content:** JSON overrides edited at `/configuration`, published by GitHub commit
- **Email:** Nodemailer over SMTP (Gmail by default)
- **Payments:** Stripe Checkout (50% setup deposit)
- **Hosting:** Vercel

## Pages

| Route        | Purpose                                                           |
| ------------ | ----------------------------------------------------------------- |
| `/`          | 3D logo hero, scroll-driven laptop and phone story, what you get, work preview, pricing, CTA |
| `/services`  | New website + rebuild + add-ons + monthly maintenance              |
| `/process`   | 4-step concept-to-launch walkthrough                               |
| `/pricing`   | $750 setup + $75/mo retainer + FAQ + Stripe deposit button         |
| `/portfolio` | Client projects (9 Lives Tavern, Ichiban Buffet) in scrolling device mockups |
| `/about`     | Founder story (Zain Saquer, Andrew Stanfield, Gavin Luo)           |
| `/contact`   | Form that POSTs to `/api/contact`                                  |
| `/api/contact` | Server route: Zod-validated, rate-limited, sends email via SMTP |
| `/api/checkout` | Creates a Stripe Checkout session for the $375 deposit and redirects to it |
| `/api/stripe/webhook` | Verifies Stripe events; emails `CONTACT_TO` when a deposit is paid (card or delayed bank payment) |
| `/checkout/success` | Post-payment confirmation page |
| `/billing` | Unlisted page for existing clients to start the $75/mo plan by card |
| `/configuration` | Password-protected site editor (see below and [`SECURITY.md`](./SECURITY.md)) |

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in real SMTP creds
npm run dev
```

Open <http://localhost:3000>.

## Environment variables

The contact form needs SMTP credentials. See [`.env.example`](./.env.example) for the full list:

- `MAIL_SERVER`, `MAIL_PORT`, `MAIL_USE_TLS`
- `MAIL_USERNAME`, `MAIL_PASSWORD` (Gmail uses a 16-char App Password)
- `MAIL_DEFAULT_SENDER`
- `CONTACT_TO` (optional override, defaults to `MAIL_DEFAULT_SENDER`)

Stripe checkout needs:

- `STRIPE_SECRET_KEY` (`sk_test_...` locally, `sk_live_...` in production)
- `STRIPE_WEBHOOK_SECRET` (`whsec_...` for the webhook endpoint)

The site editor needs `ADMIN_PASSCODE_HASH`, Upstash Redis, and `GITHUB_TOKEN` + `GITHUB_CONTENT_REPO` in production. See [Site editor](#site-editor-configuration).

## Stripe

The "Pay $375 deposit" button on `/pricing` and the "Start monthly plan" button on `/billing` post to `/api/checkout` with `plan=deposit` or `plan=monthly`. Amounts are set on the server from the saved prices (the Prices section of `/configuration`), never from the request, and the Stripe page is branded to match the site via `branding_settings`. To move an existing client onto card payments, send them the `/billing` link on the day their next payment is due. No products need to exist in the Stripe dashboard. Each payment creates a Stripe Customer, so the launch balance and the $75/mo retainer can be billed to the same customer later with Invoices or Subscriptions in the dashboard.

Local testing:

```bash
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded \
  --forward-to localhost:3000/api/stripe/webhook   # prints a whsec_ for .env.local
```

Pay with test card `4242 4242 4242 4242`, any future expiry, any CVC.

Production: in the Stripe Dashboard → Developers → Webhooks, add an endpoint at `https://zagdevelopment.vercel.app/api/stripe/webhook` listening for `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Put its signing secret and the live secret key in Vercel's environment variables, then redeploy.

## Deploy

Production is [zagdevelopment.vercel.app](https://zagdevelopment.vercel.app), connected to this GitHub repo.

Push to `main` and Vercel deploys automatically:

```bash
git add -A
git commit -m "Your message"
git push origin main
```

SMTP env vars already live in the Vercel project settings. To change them, use the Vercel dashboard → Project Settings → Environment Variables.

## Brand

Three colors, defined in [`app/globals.css`](./app/globals.css):

- **Cobalt** `#2350ff`: main brand color, evolved from the navy in the logo
- **Ember** `#ff6a2b`: contrasting accent, used sparingly for status and emphasis
- **Steel** `#b9c3d1`: secondary accent, the silver stripe in the logo

Everything else is ink `#05070d` or paper `#f4f5f8`. Sections switch between them with `data-tone="dark"` or `data-tone="light"`.

The only typeface is **Archivo**, a variable font with a width axis. Headlines use it expanded to echo the wide ZAG wordmark. Geist Mono appears only in small code-style details.

The ZAG mark is traced into seven vector pieces in [`lib/mark.ts`](./lib/mark.ts). Both the SVG logo and the 3D hero use that file.

## Site editor (`/configuration`)

Sign in with the editor password to change text, prices, portfolio projects, team members and photos on every page. The editor works the same way as the one on the 9 Lives Tavern site:

- Defaults live in [`lib/content/defaults.ts`](./lib/content/defaults.ts). Saved edits are stored as a diff in [`content/site-content.json`](./content/site-content.json).
- In production, **Save and publish** commits that file to GitHub (and uploaded images to `public/uploads/`). Vercel then redeploys, and the change is live in about a minute.
- Locally, saves go straight to the file on disk and show up on refresh.
- Text can include `{setup}`, `{monthly}` or `{deposit}`, which are replaced with the current prices. Stripe checkout charges the same saved prices.

### Setup on Vercel

The editor fails closed until all three of these exist in the Vercel project:

1. `ADMIN_PASSCODE_HASH`: the password hash. Copy it from `.env.local`, or make a new one with `npm run hash-passcode`.
2. Upstash Redis: Vercel → Storage → Marketplace → Upstash Redis. Connecting it injects the two `UPSTASH_REDIS_REST_*` variables.
3. `GITHUB_TOKEN` and `GITHUB_CONTENT_REPO=ZAJMS1/zagdevelopment`: a fine-grained token with Contents read and write access on this repo only.

To change the password later, see [`SECURITY.md`](./SECURITY.md#changing-the-editor-password).

## Portfolio screenshots

The screenshots in `public/work/` are captured from the live client sites. The `*-full.jpeg` files are full-page captures that scroll inside the device mockups. The `*-screen.jpg` and `*-phone.jpg` files are the textures for the 3D laptop and phone on the home page. New projects can upload their own screenshots in the editor.

## What's intentionally not built yet

- **Analytics:** one click to enable Vercel Analytics after deploy.

## License

© 2026 ZAG Development. All rights reserved.
