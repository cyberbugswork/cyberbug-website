# Cyber Bugs website setup
1. Create a free project at supabase.com.
2. SQL Editor: paste all of supabase.sql and Run.
3. Authentication > Users > Add user (your email and a strong password).
4. SQL Editor, run (with your email):
   insert into admins select id from auth.users where email='cyberbugs.work@gmail.com';
5. Copy the Project URL and publishable (anon) key into config.js. Never use the secret / service_role key.
6. Upload this whole folder to Netlify, Vercel or Cloudflare Pages.
7. Open yoursite/admin.html and log in.
