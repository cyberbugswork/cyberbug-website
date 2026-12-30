# Cyber Bugs — Vercel deployment

Responsive digital studio website with Supabase admin dashboard.

## Deploy
1. Import this GitHub repository into Vercel.
2. Framework preset: **Other**; build command: empty; output directory: `.`.
3. Deploy. This project uses static HTML/CSS/JS and needs no build step.

## Supabase
1. Run `supabase.sql` in the Supabase SQL Editor.
2. Create an Auth user for the admin.
3. Grant admin access: `insert into admins select id from auth.users where email='cyberbugs.work@gmail.com';`
4. Keep the project URL and publishable/anon key in `config.js`. Never expose the service-role key.
5. The `images` storage bucket is used by admin image uploads (maximum 5 MB).

## Admin
Open `/admin.html`. Admin access is checked with Supabase Auth and the `is_admin()` database function. Manage services, portfolio entries and customer enquiries there.

## Assistant, reviews and imagery
The floating assistant calls the Vercel serverless endpoint at `/api/assistant`. Add `OPENAI_API_KEY` in Vercel → Project Settings → Environment Variables to enable live AI answers. Without that secret, the widget gracefully falls back to its built-in FAQ replies. Never put the API key in `app.js` or other browser files. The endpoint uses the OpenAI Responses API and the `gpt-6-luna` model. The portfolio uses illustrative Unsplash images and the review-style cards describe service standards, not real customer testimonials. Replace concept visuals with genuine project work and publish reviews only with customer permission.

## Contact
WhatsApp contact is provided through the website button. Email: cyberbugs.work@gmail.com.
