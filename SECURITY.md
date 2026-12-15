# Security

The public site has a contact form and Stripe checkout. The only privileged
surface is the site editor at `/configuration`. It uses the same design as the
9 Lives Tavern editor.

## Editor (`/configuration`)

- **Password.** It is checked only on the server and never sent to the
  browser. It is stored as a salted scrypt hash
  (`scrypt:N:r:p:salt:hash`) in the `ADMIN_PASSCODE_HASH` environment variable.
  There is no default password, so without that variable the editor refuses
  every sign-in.
- **Lockout.** Five attempts per 15 minutes per client IP. Every attempt is
  counted in Redis before the password is checked, so parallel guesses and
  separate function instances share one counter. A locked client gets `429`
  even with the right password. A correct password clears the counter.
- **Sessions.** A random 32-byte token goes in the `zag_admin` cookie
  (`HttpOnly; Secure; SameSite=Strict; Path=/`, 12 hours). Redis stores only an
  HMAC of the token. Signing out deletes it, so a copied cookie stops working
  at once.
- **Every admin route** (`/api/admin/content` and `/api/admin/upload`) returns
  `401` without a valid session.
- **Fails closed.** On Vercel, the editor refuses every sign-in if Upstash Redis or the password hash is missing. Saving is refused
  without the GitHub publishing settings.
- `/configuration` is `noindex`, `no-store`, and can't be framed by any site.

## What the editor can save

- Content is sanitized on the server against the shape of
  `lib/content/defaults.ts`. Unknown fields are dropped, and text is capped and
  stripped of control characters.
- Links go through `safeUrl`, which blocks `javascript:`, `data:` and
  protocol-relative URLs.
- Image fields only accept paths on this site, so no hotlinking is possible.
- Prices are clamped to whole dollars between 1 and 50,000, and the deposit
  can't exceed the setup fee. Stripe checkout charges exactly the saved
  values, the same ones the pages show.
- Text is rendered as React text, never as HTML. We checked this by saving
  `<img src=x onerror=alert(1)>` as the home headline: it rendered as escaped
  text.
- Uploads are capped at 8 MB. The type is read from the file's own bytes, so
  only JPG, PNG, WEBP, AVIF and GIF are accepted. SVG is refused because it can
  carry script.

## Contact and checkout privacy

- Contact and checkout each allow five requests per minute per client. The
  counter key is an HMAC of the form name and IP. Redis sets the initial
  expiry in the same operation as the increment. Without shared storage,
  the public forms use expiring in-memory counters on each server instance.
- Messages go to the team mailbox. The app does not keep a message database.
  Contact subjects omit names and business details. Checkout does not request
  a phone number. Payment notices omit the checkout session ID.
- Error logs use fixed messages for payment, mail, editor and storage failures.
  Retention of hosting logs, payment records and email is managed separately
  by each provider. Review those settings when changing providers.
- Uploads use generated filenames. Treat image contents and metadata as public.

## HTTP headers (`next.config.ts`)

`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`, HSTS and
`Cross-Origin-Opener-Policy` are set site-wide. `/configuration` overrides them
with `DENY`, `frame-ancestors 'none'` and same-origin form submissions. The
editor, its API, contact and checkout endpoints, and the checkout result
page request no caching and suppress referrers. `X-Powered-By` is off.

## Environment variables

| Variable | Purpose |
|---|---|
| `ADMIN_PASSCODE_HASH` | Editor password hash (required) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Sessions and lockout (required on Vercel) |
| `GITHUB_TOKEN` / `GITHUB_CONTENT_REPO` | Publishing saves and uploads (required on Vercel) |

## Changing the editor password

1. Run `npm run hash-passcode` and type the new password at the prompt. Add
   `-- --allow-short` if it's under 16 characters.
2. In Vercel, go to Project, then Settings, then Environment Variables, and
   replace `ADMIN_PASSCODE_HASH` for Production (and Preview if you use it).
3. Redeploy. The new password works immediately. Sessions that are already
   signed in stay valid until they expire (12 hours at most).
