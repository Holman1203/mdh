# MAMREX HUB website

Official website for Mamrex Digital Hub Ltd. Next.js (App Router) + TypeScript + Tailwind CSS, statically exported. No database and no paid services.

## Run locally

```bash
npm install
cp .env.example .env.local     # then edit the values (see below)
npm run dev                    # http://localhost:3000
```

Production check: `npm run build` creates the static site in `out/`.

## Edit the content

All page text lives in **`lib/site-data.ts`** (headings, paragraphs, tables, contact details). Change the text there; no layout code needs touching. The original profile is kept in `content/mamrex-profile.md` for reference.

- Brand colours: `tailwind.config.ts` (`brand` = indigo `#120186`, `accent` = orange `#FF4221`). Only four colours are used; softer shades use opacity (e.g. `text-black/60`, `bg-brand/5`).
- Logos: `public/logo-full.png`, `public/logo-icon.png` (also the favicon). Open Graph image: `public/og-image.png` (1200×630).
- Corporate profile PDF: add your file as **`public/mamrex-corporate-profile.pdf`**. The "Download Corporate Profile (PDF)" buttons point to it.
- Search the code for `TODO` to find the placeholders to replace (real photos, a white logo for dark areas).

Deliberately **not** published: TIN, stamp duty certificate number, share capital, and the "certifications to be confirmed" placeholder.

## Set up the contact form (Web3Forms)

1. Go to <https://web3forms.com>, enter `info@mamrexng.com.ng` and copy the free access key they email you.
2. Locally: put it in `.env.local` as `NEXT_PUBLIC_WEB3FORMS_KEY=your-key`.
3. On Vercel: Project → Settings → Environment Variables → add `NEXT_PUBLIC_WEB3FORMS_KEY` with the same value (and redeploy).

Until a real key is set the form shows a polite "not connected yet" message. (The key is public by design with Web3Forms; you can restrict it to your domain in their dashboard.)

## Deploy to Vercel via GitHub (free)

1. Create a GitHub repository and push this folder (`.env.local` is git-ignored).
2. On <https://vercel.com>, choose **Add New → Project**, import the repository. Vercel detects Next.js; leave the defaults.
3. Add the environment variables: `NEXT_PUBLIC_WEB3FORMS_KEY` and `NEXT_PUBLIC_SITE_URL` (your final address, e.g. `https://www.yourdomain.com`; used for the sitemap, Open Graph and schema).
4. Click **Deploy**. Every push to `main` redeploys automatically.

### Custom domain

Project → Settings → Domains → add your domain and follow the DNS instructions Vercel shows (an `A` record for the root domain and a `CNAME` for `www`). HTTPS is automatic. After the domain is live, set `NEXT_PUBLIC_SITE_URL` to it and redeploy.

## Hero

The home-page hero fades slowly between six photos of young African and Nigerian people in learning and tech, with a gentle slow zoom, entirely on its own: it does not react to the mouse. The headline, subtitle and both buttons change together with each photo. A small button pauses it, and visitors who prefer reduced motion see a still photo. The code is `components/HeroScene.tsx`; the photos, wording and buttons for each slide are in `lib/site-data.ts` (`heroSlides`) and `public/hero/`.

Photos (free under the Unsplash Licence; credit is optional):

- Developers in Lagos: <https://unsplash.com/photos/man-using-black-laptop-computer-kwzWjTnDPLk>
- Young man with a laptop (Asaba, Nigeria): <https://unsplash.com/photos/2kyMYSkI5ys>
- School pupils in Lagos: <https://unsplash.com/photos/jEEYZsaxbH4>
- Young woman at her laptop: <https://unsplash.com/photos/young-woman-smiling-while-working-on-a-laptop-at-desk-UHfJI_lZoPo>
- Couple with a laptop: <https://unsplash.com/photos/a-man-and-a-woman-are-looking-at-a-laptop-KljeL88lgkk>
- Young woman with headphones: <https://unsplash.com/photos/a-woman-sitting-in-front-of-a-laptop-computer-r2fZ65O6lWY>

Swap in real photos of your own hub when you have them.

## Mamrex Learn (free self-paced courses)

- Courses and lessons live in `lib/courses.ts` (one course per pillar). Edit text there; add a lesson by copying a lesson object.
- Sign-up, enrolment and progress use **Supabase** (free tier):
  1. Create a project at https://supabase.com.
  2. SQL Editor -> paste `supabase/schema.sql` -> Run (once).
  3. Project Settings -> API: copy the Project URL and the `anon` public key into `.env.local` as
     `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and add the same two variables in Vercel (Settings -> Environment Variables), then redeploy.
  4. Authentication -> URL Configuration: set Site URL to your live address and add `https://YOUR-DOMAIN/learn/**` as a redirect URL.
  5. See who registered and their progress in Supabase -> Table Editor -> `learner_report`.
- Without the two keys the platform runs in **preview mode** (data saved only in the visitor's browser) and shows a notice.

### Page header photos
Each inner page header uses a free Unsplash photo (Unsplash License), set in `components/PageHero.tsx`:
about `bD3DiLuuOPM`, services `J-IBERCeDTY`, partner `n95VMLxqM2I`, leadership `wW-2WGAPoDA`, contact `P67JZsh6wr0`, learn `GhRO_RkDPlc`
(see https://unsplash.com/photos/ID). Roadmap, donate and other pages reuse photos from `public/hero/`.

## Learner emails (confirmation links)

Supabase's built-in email sender only allows a few emails per hour. For real use, send through Resend (free: 3,000 emails a month):

1. Create a free account at https://resend.com and add the domain `mamrexng.com.ng` (Domains -> Add domain).
2. Resend shows DNS records (an MX and TXT record on `send.mamrexng.com.ng`, and a DKIM TXT record `resend._domainkey`).
   Add them in **WhoGoHost** (the domain's DNS host): client area -> Domains -> mamrexng.com.ng -> DNS Management. Wait until Resend shows "Verified".
3. Resend -> API Keys -> create a key with "Sending access".
4. Supabase -> mamrex-learn -> Authentication -> Emails -> SMTP Settings -> enable custom SMTP:
   host `smtp.resend.com`, port `465`, username `resend`, password = the API key,
   sender email `no-reply@mamrexng.com.ng`, sender name `Mamrex Learn`.
5. Supabase -> Authentication -> Rate Limits: raise "emails sent per hour" (for example to 100).
6. Supabase -> Authentication -> Emails -> Templates -> Confirm signup: subject
   `Confirm your email to start learning with Mamrex Learn`, body = `supabase/email-templates/confirm-signup.html`.
7. Same place -> Reset password template: subject `Reset your Mamrex Learn password`, body = `supabase/email-templates/reset-password.html`.

### New-learner email to mamrexhub@gmail.com
When a learner completes their registration, the Supabase Edge Function `notify-registration` emails their details to
mamrexhub@gmail.com (database trigger `on_profile_completed` on `public.profiles`). One-time setup:
Supabase -> mamrex-learn -> Edge Functions -> Secrets -> add `RESEND_API_KEY` = your Resend API key.
To change the address, edit `NOTIFY_TO` in the function and redeploy.

### Learner accounts
Each learner has a profile page at `/learn/profile/` to update their details, change their password and see their courses.
