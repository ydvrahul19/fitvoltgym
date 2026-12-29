# FitVolt Gym — Website (Next.js)

A complete gym website: Home, About, Programs (with a page for each program), Pricing, Trainers,
Class schedule, Blog and Contact. It has floating WhatsApp and call buttons on every page, and the
enquiry form opens WhatsApp with the visitor's details already typed in.

FitVolt Gym · P.No 366, Vaishali West Rd, near Amaltas Apartment, Kanakpura, Jaipur 302034 · Open 5 AM–11 PM daily.
WhatsApp / phone: +91 73004 08437. Prices, coach names and the class timetable are sample content to replace.

## Pages
| URL | What's there |
|---|---|
| `/` | Auto-scrolling photo banner (5 slides), programs, why us, BMI calculator, pricing, coaches, latest blog posts, FAQ |
| `/about` | Story, values, facilities |
| `/services` and `/services/<program>` | All programs, plus a detail page for each |
| `/pricing` | Membership plans, add-ons, FAQ |
| `/trainers` | Coaching team |
| `/schedule` | Weekly class timetable by day, with a "Reserve" button for each class (opens WhatsApp) |
| `/blog` and `/blog/<post>` | Public blog, filterable by category |
| `/contact` | Enquiry form → WhatsApp, call, email, address, hours, map |
| `/admin` | **Hidden** blog admin: sign in, write and edit posts, upload photos (not linked in the menu) |

Visitors never see a login. Only `/admin` needs one, so nobody else can post on your blog.
Admin login: `Demo@123` / `Demo@123`. Change it with the `ADMIN_USER` and `ADMIN_PASSWORD` environment variables.

## Change your details (one file)
Open **`src/config/site.js`** and edit:
- `name`, `shortName`, `tagline`: gym name (FitVolt Gym), used everywhere including the logo
- `whatsapp`: your WhatsApp number **with country code and no + or spaces**, for example `919876543210`
  (currently set to `917300408437`, i.e. +91 73004 08437)
- `phone`, `email` (empty = hidden), `address`, `hours`, `social`

Other content:
- Home page photo banner (5 auto-scrolling slides: photo, headline, buttons): `src/data/banners.js`.
  Current photos are free stock photos from Pexels. To use your own, put e.g. `banner-1.jpg` in `public/images/`
  and set `src: '/images/banner-1.jpg'` (you can delete the `srcSet` line for that slide).
- Programs: `src/data/services.js`
- Prices, coaches (add a `photo: '/images/coach1.jpg'`), timetable, facilities, FAQ: `src/data/content.js`
- About page story: `src/app/(site)/about/page.jsx`
- Logo: `src/components/Logo.jsx` (or swap in your own image)

## How the WhatsApp parts work
- **Floating button / "Free trial" / plan / program / class buttons**: open `https://wa.me/<number>` with a message that fits that button.
- **Contact form**: checks name and phone, then opens WhatsApp with every answer typed in. The visitor just presses Send.
  Nothing is stored on the website.
- **Call button**: a `tel:` link, so phones dial straight away.

## Deploy to Vercel (new GitHub repo + new Vercel project)

This folder is already a Git repository with one commit on `main`. You only need to push it.

### 1. Push to a new GitHub repo
1. On GitHub click **New repository**, name it e.g. `fitvolt-gym`, keep it **empty** (no README, no .gitignore), and create it.
2. In a terminal, inside this folder:
   ```
   git remote add origin https://github.com/<your-username>/fitvolt-gym.git
   git push -u origin main
   ```
   (No terminal? On the empty repo page choose **uploading an existing file** and drag in everything in this folder
   except `node_modules` and `.next`.)

### 2. Create the Vercel project
1. Go to https://vercel.com/new and **Import** the `fitvolt-gym` repo.
2. Framework Preset: **Next.js** (auto-detected). Leave Build Command, Output Directory and Install Command as default.
3. Click **Deploy**. The whole website works right away. Only the blog says "database not connected" until step 3.

### 3. Connect the blog database and photo storage
In the new Vercel project → **Storage**:
1. **Neon (Postgres)**: choose **Connect** on your existing Neon database to keep your old posts,
   or **Create** a new free one. Connect it to this project (all environments). This adds `DATABASE_URL`.
2. **Blob**: connect your existing Blob store or create a new one. This adds `BLOB_READ_WRITE_TOKEN`.

### 4. Add the admin secret
**Settings → Environment Variables** → add:

| Name | Value |
|---|---|
| `SESSION_SECRET` | any long random text, 32+ characters (e.g. run `openssl rand -base64 32`, or type a long random sentence) |
| `ADMIN_USER` | optional, default `Demo@123` |
| `ADMIN_PASSWORD` | optional, default `Demo@123`. **Change it before sharing the site.** |
| `NEXT_PUBLIC_SITE_URL` | optional, your final address, e.g. `https://fitvolt-gym.vercel.app` or your own domain |

### 5. Redeploy
**Deployments** → menu (⋯) on the latest deployment → **Redeploy**. Environment variables only apply after a redeploy.

Then check:
- `https://<your-project>.vercel.app` → the site
- `/blog` → the 2 gym sample posts (plus your old posts, if you connected the existing database)
- `/admin` → sign in and publish a test post with a photo

### Updating later
Edit files, then `git add . && git commit -m "Update" && git push`. Vercel redeploys automatically in about a minute.

### Custom domain (optional)
Vercel project → **Settings → Domains** → add e.g. `fitvoltgym.in` and follow the DNS steps shown.
Then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.

## Google Analytics & Search Console
- **Analytics:** add `NEXT_PUBLIC_GA_ID` (your `G-...` Measurement ID, or the `GTM-...` Google tag ID) in Vercel → Environment Variables (type: Config, Production), then redeploy.
  The site also records these events: `whatsapp_click`, `call_click`, `directions_click`, and `generate_lead` (contact form / free-trial form).
- **Search Console:** verify the domain with the TXT record Google gives you (add it in Hostinger DNS), then submit `sitemap.xml`.

## Run locally
```
npm install
npm run dev     # http://localhost:3000
```
Without `DATABASE_URL` the blog uses `.data/posts.json` on your computer. To use the live database locally:
`npx vercel link` then `npx vercel env pull .env.local`.

## Tech
Next.js 16 (App Router), React 19, plain CSS (`src/app/globals.css`), self-hosted fonts (Anton + Inter),
Neon Postgres, Vercel Blob, `sanitize-html` for blog HTML. SEO: page titles and descriptions, Open Graph,
`sitemap.xml`, `robots.txt`, and gym schema data for Google.

## Billing portal (member bills)

Open **/billing** (for example https://www.fitvoltgym.com/billing). It uses the same login as /admin
(`ADMIN_USER` / `ADMIN_PASSWORD` in Vercel). Bills are saved in the same Neon Postgres database as the blog.

- You type the **member ID** yourself. Typing an existing ID fills in that member's details.
- Pick the membership plan: price, launch discount and expiry date are filled in for you (all editable). One membership per bill.
- Payment: Cash or Card. Every bill is paid in full.
- Every bill gets an automatic number (FV-1001, FV-1002 …) and a private link `/bill/<code>` that opens the PDF any time.
- Download the PDF, send it to the member on WhatsApp, edit, renew, or export all bills to Excel (CSV).
- Change bill details (terms, GSTIN, bill number prefix, plan prices) in `src/config/billing.js`.

## Body report converter

Open **/body-report**. A visitor picks a smart scale report PDF and gets it back with the FitVolt header
(Fitelo header and the "Transform your body…" section removed). Everything runs inside the visitor's browser:
the PDF is never uploaded to the server and nothing is saved. Code: `src/lib/reportConvert.js`.

## Enquiry management (admin + staff)

Open **/enquiries**. Saved in the same Neon database (table `enquiries`).
- **Admin** (ADMIN_USER / ADMIN_PASSWORD): add, edit (inline, saves automatically) and delete enquiries.
- **Staff** (STAFF_USER / STAFF_PASSWORD in Vercel): view only. Staff cannot open billing or the blog editor.
  Staff login stays off until both variables are set.
- **Import Excel / CSV** (admin): add many enquiries at once from a sheet with the same column names. Rows already in the list (same name + phone) are skipped.
- **Download Excel**: same layout as the sheet, with dropdowns, colours, filters and a live Follow-up Alert. CSV also available.
- Change dropdown options, colours and staff names in `src/config/enquiries.js`.
