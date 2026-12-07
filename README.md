# ASAV General Trading LLC — corporate website and B2B enquiry platform

The company name is managed in one place: `src/content/brand.ts`. Change it there and run `npm run build`.

React (server-rendered) + TypeScript + a small Node server. No database server and no third-party
service is required to run it.

## Deploy on Vercel

Import the repository with the "Other" preset and leave build settings at their defaults. `npm run build` produces what Vercel needs.
Vercel has no permanent disk, so the admin dashboard is off there, and enquiry forms only work after you set
`RESEND_API_KEY`, `ENQUIRY_TO` and `ENQUIRY_FROM` (or `CRM_WEBHOOK_URL`) under Project → Settings → Environment Variables, then redeploy.
Attachments are emailed, up to 4 MB in total.

## Run locally

Requires Node.js 22.9 or newer.

```bash
npm install
cp .env.example .env      # then set ADMIN_PASSWORD
npm run dev               # builds and serves http://localhost:3000
```

`npm install` also brings in Manrope, Plus Jakarta Sans and IBM Plex Mono, which the build self-hosts.
Without them the site uses the bundled open-licence fallbacks.

## Before going live

1. `/admin → Company`: name, email, phone, WhatsApp, address, hours, social links.
2. `/admin → Products`: replace the 29 sample listings.
3. Replace the illustrative visuals with real photography and footage (see below).
4. Have a legal adviser complete the Privacy Policy and Terms (`src/pages/pages.tsx`).
5. Confirm the "proposed" industries and product categories (`src/content/`).
6. Replace the placeholder logo (`Logo` in `src/components/chrome.tsx`, and `public/favicon.svg`).
7. Set up email or CRM routing, then send a test enquiry.
8. Set `SITE_URL` to your https address and `SITE_INDEXABLE=true`.

## What needs credentials or company input

Enquiry emails go to info@ and manoj@asavgeneraltradingcollc.com by default (override with `ENQUIRY_TO`). They are sent only once `RESEND_API_KEY` and `ENQUIRY_FROM` are set.


| Feature | Needs |
|---|---|
| Email notification of enquiries | Resend account, verified domain (`RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM`) |
| CRM sync | A webhook URL (`CRM_WEBHOOK_URL`) |
| WhatsApp buttons | Business number in `/admin → Company` |
| Admin dashboard | `ADMIN_PASSWORD` |
| Search indexing | Domain, then `SITE_INDEXABLE=true` |

Without email or CRM configured, enquiries are still saved and visible in `/admin`, but **nobody is notified**.
SMTP is not built in.

## Deploy

The build output in `dist/` is self-contained: the server needs Node only, no `node_modules`.

**VPS** (recommended):

```bash
npm ci || npm install && npm run build
npm install -g pm2
pm2 start "npm start" --name website && pm2 save
```

Put Nginx or Caddy in front for HTTPS, set `TRUST_PROXY=true`, and set the proxy body limit to at least
26 MB (Nginx: `client_max_body_size 26m;`).

**Managed Node hosting** (Render, Railway, Hostinger Node.js apps and similar): build command
`npm install && npm run build`, start command `npm start`, add the variables from `.env.example`,
and attach a **persistent disk** for `DATA_DIR`. Without one, enquiries and edits are lost on redeploy.

Not suitable for static-only or serverless hosting (GitHub Pages, default Vercel/Netlify), because
enquiries and uploads are written to disk.

## Structure

```
src/content/     company defaults, divisions, products, industries, process
src/components/  header, footer, forms, map, shared UI
src/pages/       home, division pages (seven layouts), other pages
src/client/      browser behaviour: menus, motion, catalogue, basket, forms, video
src/server/      routing, SEO files, enquiry API, admin, storage
src/styles/      design system
public/media/    images and videos
tools/render/    source of the illustrative 3D visuals
```

## Replacing media

Keep the file names and nothing else needs to change.

- Images: `public/media/<name>-640.webp`, `-1200.webp`, `-1920.webp` (16:10)
- Product images: `prod-<name>-800.webp` (4:3)
- Videos: `<name>.mp4`, `<name>-sm.mp4` — `hero`, `journey`, `loop-<division image>`

Then run `npm run build`.

The visuals are AI-generated illustrative images and clips supplied for this project. They are labelled as
illustrative and do not show company facilities, staff or stock.

## Security and data

Enquiry protection: honeypot, signed time-limited token, rate limit, origin check, file type and content
checks, 3 files of 8 MB. Uploads are stored outside the public folder and downloadable only by an admin.
They are **not virus-scanned**; scan before opening. Back up `DATA_DIR`. The JSON store suits one server
instance; move to PostgreSQL (replace `src/server/store.ts`) before running several.

## Languages

English only. Layout uses logical CSS properties where it matters, to ease a later Arabic/RTL version,
but page text is not yet extracted into translation files and RTL has not been tested.

## Differences from the original brief

- Next.js, Tailwind CSS, GSAP, Motion and a database were not used; see the stack above.
  Motion is done with CSS and small scripts.
- No lockfile is included. Run `npm install` once and commit the one it creates.
- Visuals are 3D renders, not photography. No people are depicted.
