# Potts Radio & Scanner Programming

Marketing website, quote and contact system, and admin dashboard.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, MongoDB with Mongoose, Zod, Framer Motion, Nodemailer.

## Local setup

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run db:seed              # creates indexes and starting content
npm run admin:create         # creates the admin login
npm run dev                  # http://localhost:3000
```

To work without Atlas, run `npm run db:local` in a second terminal and set `MONGODB_URI=mongodb://127.0.0.1:27018/potts`. Data is kept in `.local-db/`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Connection string including the database name |
| `SESSION_SECRET` | Yes | 32+ random characters. Changing it signs everyone out |
| `NEXT_PUBLIC_SITE_URL` | Yes | Live address without a trailing slash. Used for canonical links, sitemap and email links |
| `ADMIN_EMAIL` | Yes | Admin login, and where notifications are sent |
| `ADMIN_INITIAL_PASSWORD` | Once | Used only by `npm run admin:create`, 12+ characters |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`, `EMAIL_FROM` | For email | See Email |
| `EMAIL_CUSTOMER_ACK` | No | `true` also emails the customer a confirmation |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## MongoDB Atlas

1. Create a cluster and a database user limited to this database.
2. Under Network Access, allow your own address and Vercel. Vercel functions do not use fixed addresses on standard plans, so this normally means `0.0.0.0/0` with a strong password.
3. Copy the connection string, add the database name (`/potts`), and set it as `MONGODB_URI`.
4. Run `npm run db:seed` with that value. **This step is required:** it creates the unique and expiry indexes.

Seeding is safe to repeat. It never overwrites edits and does not bring back deleted items.

## Admin account

There is no public registration and no default password.

1. Set `ADMIN_EMAIL` and `ADMIN_INITIAL_PASSWORD` in `.env.local`.
2. Run `npm run admin:create`. The password is hashed and never printed.
3. Sign in at `/admin/login`, change the password under Settings, and delete `ADMIN_INITIAL_PASSWORD`. It does not need to be set on Vercel.

Forgotten password: set a new `ADMIN_INITIAL_PASSWORD` and run `npm run admin:create -- --reset`. This also signs out every device.

## Email

Set the SMTP variables from your mail provider. Port 465 uses `SMTP_SECURE=true`; port 587 uses `false`. The `EMAIL_FROM` address must be one the provider allows you to send from.

Submissions are saved before any email is attempted. Each quote and message in the dashboard shows whether its notification was delivered, with a button to send it again.

## Deploying to Vercel

1. Push the project to a Git repository and import it in Vercel.
2. Add the environment variables for Production. Set `NEXT_PUBLIC_SITE_URL` to the live domain **before** building.
3. Seed the production database and create the admin account from your computer, using the production `MONGODB_URI`.
4. Deploy, then connect the domain.
5. Submit a test quote and confirm it appears in the dashboard and by email.

If `MONGODB_URI` is set but unreachable, the build stops on purpose instead of publishing default content over the client's edits. If it is not set, the site builds with the supplied starting content and the forms report an error.

## How it works

- **Caching:** Public pages are static and refresh hourly. Saving in the admin expires the related cache tag, so changes appear on the next visit. Admin and submission data is never cached. Running the seed script against a live site can take up to an hour to show.
- **Images:** Uploads are stored in MongoDB (`StoredUpload`) and served from `/api/uploads/...`. Files over 4MB are resized in the browser first because Vercel limits request bodies to 4.5MB. Unused images are removed automatically.
- **Pricing:** When a published product is linked to a service, the product's price and availability are shown on the website.
- **Rate limits:** Quotes and messages allow 6 per hour per address; reviews allow 4; sign-in allows 10 attempts per 15 minutes. Addresses are stored only as keyed hashes. The limits rely on the `x-real-ip` header, which Vercel sets. On another host, make sure the proxy overwrites that header.

```
app/(website)   Public pages            lib/content     Editable fields and default copy
app/admin       Dashboard               lib/data        Cached public reads, admin reads
app/api         Forms and admin API     lib/validation  Zod schemas
pages/api       Image serving only      models          Mongoose models
components      UI by area              scripts         Seed, admin account, local database
```

Image serving is in `pages/api` because App Router handlers remove the `Content-Length` header.

## Online payments

The Pay Online page sends customers to a payment link hosted by the provider. Paste the link under Admin > Settings > Online payments. Use a link that lets the customer enter the amount and a reference, because prices are quoted individually. Until a link is saved, the page asks customers to make contact instead.

The website does not take card details, and payments are not matched to quotes automatically: check the provider's dashboard, then update the quote status. Full Stripe Checkout is not built. The Stripe variables in `.env.example` are reserved and not read by the application.

## Reviews

Customers submit reviews at `/reviews`. Each one is saved as pending and appears only after it is published under Admin > Reviews. Admins can publish, hide, or delete a review but not edit it. Email addresses are never shown publicly.

## Testing

```bash
npm run typecheck && npm run lint && npm test
```

End-to-end tests write data, so they only run against localhost and a local database whose name ends in `_e2e`:

```bash
npm run db:local                                                      # terminal 1
export MONGODB_URI=mongodb://127.0.0.1:27018/potts_e2e
npm run db:seed && npm run admin:create && npm run build
SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false EMAIL_FROM=test@example.com npx next start -p 3100   # terminal 2
npm run test:e2e                                                      # terminal 3, same MONGODB_URI
```

Set `NEXT_PUBLIC_SITE_URL=http://localhost:3100` in `.env.local` for this, and run `npx playwright install chromium` once. Delete `.next` and rebuild afterwards.

## Images

All site images and the logo were supplied by the client. The hero, service, desk, and social images show the client's Uniden SDS150, Uniden SDS200, and Unication G5+ photos. Originals are kept in `design-assets/`, which is not published with the site.
