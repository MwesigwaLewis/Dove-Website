# Dove Lawns & Accommodation Ltd.

A responsive Next.js website for **Dove Lawns & Accommodation Ltd.**, Gayaza–Bulamu, Wakiso, Uganda.

## Public website

- Home
- About
- Lawns & Events
- Accommodation
- Gallery
- Contact

The site is designed around the supplied Dove logo and its bright cyan identity, paired with a dark green brand color for readability and a more polished hospitality look.

## Contact details included

- Phone: 0761 299 733
- WhatsApp: 0761 299 733
- Email: mwesigwalewis15@gmail.com
- Location: Gayaza–Bulamu, Wakiso, Uganda
- Landmark: Near St Luke Bulamu Church of Uganda

Prices are intentionally not published; visitors are encouraged to contact Dove for current rates and availability.

## Admin panel

The existing secure admin workflow is preserved:

- `/admin/login`
- Edit homepage and page copy
- Edit event types and lawn facilities
- Edit accommodation amenities
- Upload, assign, reorder and delete photos
- Set separate desktop and mobile homepage hero photos
- Manage the gallery
- Update phone, email, location and map settings
- Review website enquiries and viewing requests in the Dove inbox, and send branded replies

Content and image assignments continue to use the existing Redis/KV and Vercel Blob integrations.
The Dove inbox stores website-submitted enquiries and viewing requests in Redis/KV; it does not sync mail sent directly to the business email account.

## SEO

The project includes:

- Metadata and Open Graph defaults
- `sitemap.xml` through `app/sitemap.ts`
- `robots.txt` through `app/robots.ts`
- Admin area excluded from crawling

Set `NEXT_PUBLIC_SITE_URL` in production to the real public domain so the sitemap and metadata use the correct canonical origin. It defaults to `http://localhost:3000` during local development.

## Environment variables

The existing project integrations remain supported:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `JWT_SECRET`
- `RESEND_API_KEY`
- `CONTACT_EMAIL` (defaults to `mwesigwalewis15@gmail.com`)
- `CONTACT_BCC_EMAILS` (optional comma- or semicolon-separated addresses BCC'd on viewing-request notifications)
- `CONTACT_FROM_EMAIL` (a sender address verified with Resend; required in production)
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` or legacy Vercel KV variables
- `BLOB_READ_WRITE_TOKEN`
- `NEXT_PUBLIC_SITE_URL`
- `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` are used as canonical URL fallbacks on Vercel.

For production, set `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and a randomly generated
`JWT_SECRET` of at least 32 characters. The login and contact endpoints use Redis-backed
rate limits in production and return a service-unavailable response if Redis is not
configured or reachable. The contact form and Dove inbox require Redis/KV to persist
website submissions and conversations. Email sending requires `RESEND_API_KEY` and
`CONTACT_FROM_EMAIL`; verify the sender's domain in Resend and configure its DNS records
before launch. Site email uses the Dove Lawns & Accommodation sender name and branded
email template.
Viewing requests are emailed to `CONTACT_EMAIL` with any addresses in
`CONTACT_BCC_EMAILS` copied privately.

Before launch, configure the real canonical domain, verify Redis and Blob access from
the deployment environment, verify the Resend sender domain, and replace sample imagery
with current property and room photos. Confirm all public contact details and the map
location with the business owner.

## Local development

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Run the release checks with `npm run lint`, `npm run typecheck`, and `npm run build`.
Do not run the production build while the development server is running: both use
`.next`, and concurrent writes can produce a development-server error.

When deploying outside Vercel, make sure the reverse proxy sets `x-real-ip` to the
client address and does not forward a client-supplied value. Vercel deployments use
the platform-provided `x-vercel-forwarded-for` header for rate-limit keys.

## Admin Site View

After signing in at `/admin/login`, use the single **Site View** button in the top-right of the admin header. Site View is optional: the normal Content, Photos and Contact screens remain the primary editors. Site View renders the public Dove website inside an administrator editing canvas:

- Switch between Home, About, Lawns & Events, Accommodation, Gallery and Contact without leaving the editor.
- Site View opens in preview mode; turn on **Edit this site** only when you want to edit directly from the page.
- Text and lists edit live in the preview.
- Photos can be changed from the same inspector, including uploading a new photo and assigning it immediately.
- Gallery content can be edited without leaving Site View.
- Changes remain local to the editor until **Save changes** is pressed.
- The separate Content, Photos and Contact screens remain available for traditional form-based management and do not send the admin into Site View.

### Image storage

Image uploads go directly from the browser to Vercel Blob using an authenticated upload token. The app does not resize, compress, or impose a file-size limit; Vercel Blob applies the limits of the configured provider plan. The photo manager accepts JPEG, PNG and WebP images. Blob uploads require `BLOB_READ_WRITE_TOKEN`. Upstash Redis stores the CMS content and image assignments and requires `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## Performance and caching

Public pages use Next.js route/data caching with a 5-minute revalidation window, so normal page visits do not repeatedly hit Redis for the same content. Successful admin saves invalidate the cached content, image data and public site routes immediately, so changes become visible without waiting for the five-minute window. Uploaded images use immutable Vercel Blob URLs and Next.js image optimization.
