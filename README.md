# Cyber Bugs — GitHub Pages + Supabase

Responsive digital studio website with Supabase admin dashboard.

## Deploy
1. Open GitHub → **Settings → Pages**.
2. Set the source to **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
3. GitHub Pages publishes the static site at `https://cyberbugswork.github.io/cyberbug-website/`. No build command is required. Vercel can also host the same static files if preferred.

## Supabase
1. Run `supabase.sql` in the Supabase SQL Editor.
2. Create an Auth user for the admin.
3. Grant admin access: `insert into admins select id from auth.users where email='cyberbugs.work@gmail.com';`
4. Keep the project URL and publishable/anon key in `config.js`. Never expose the service-role key.
5. The `images` storage bucket is used by admin image uploads (maximum 5 MB). The public website only reads published items; the authenticated administrator can manage drafts and all enquiries.

## Admin
Open `/admin.html`. Admin access is checked with Supabase Auth and the `is_admin()` database function. Manage services, portfolio entries and customer enquiries there.

## Assistant, reviews and imagery
The floating assistant calls the `assistant` Supabase Edge Function. To enable live AI answers, add `OPENAI_API_KEY` in Supabase → Edge Functions → Secrets. The function uses the OpenAI Responses API and `gpt-6-luna`; the key stays server-side and is never included in browser code. Without that secret, the widget gracefully falls back to its built-in FAQ replies. The public function includes an origin allowlist and basic per-IP rate limiting. The portfolio uses illustrative Unsplash images and the review-style cards describe service standards, not real customer testimonials. Replace concept visuals with genuine project work and publish reviews only with customer permission.

## Contact
WhatsApp contact is provided through the website button. Email: cyberbugs.work@gmail.com.
