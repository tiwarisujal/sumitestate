# Complete setup & deployment — Sumit Real Estate

Follow the steps in order. You do not need GitHub for Netlify Drop. You need a Supabase account, Netlify account, Node.js and internet access.

## 1. Full-stack architecture

Visitor/Admin → Next.js / React / Tailwind frontend (Netlify)
                  ↓ HTTPS API requests
               Supabase Auth + PostgreSQL + Storage
                  ↓ privileged admin operations
               Supabase Edge Function

The frontend uses a static Next.js export. The backend runs separately on Supabase. No secret backend credentials belong in the public frontend.

## 2. Install tools and extract the archive

1. Install Node.js 22 LTS or newer from https://nodejs.org/ and VS Code from https://code.visualstudio.com/.
2. Right-click the ZIP → Extract All.
3. Open the extracted Sumit Real Estate folder in VS Code (File → Open Folder).
4. Use Terminal → New Terminal. Confirm the folder contains package.json, src and supabase.
5. Run these commands in the terminal:

    node -v
    npm -v
    npm install

Wait for npm to finish. It creates node_modules and package-lock.json. Internet access is required. Do not upload node_modules to Netlify.

## 3. Run the local public website

    npm run dev

Open http://localhost:3000. Without database configuration, the public pages and sample assistant are available, but login and enquiry submission are disabled. Press Ctrl+C to stop the server.

## 4. Create your Supabase project

1. Sign in at https://supabase.com/dashboard.
2. Create a new project, e.g. sumit-real-estate.
3. Choose a suitable region and a strong database password. Save that password privately; it is not your admin login password.
4. Wait until the project is ready.
5. Select SQL Editor → New query.
6. Open supabase/schema.sql in VS Code. Copy the entire file to SQL Editor.
7. Run it once. It creates projects, enquiries, admins, functions, storage bucket and access rules, and inserts six sample projects.
8. Check Table Editor → projects (six rows), enquiries (empty), admins (empty).

Run this on a fresh project only. It is not a migration for a previously populated database; do not delete existing production tables to rerun it.

## 5. Connect frontend to Supabase

Find the Project URL and publishable key (or legacy anon key) in Supabase's Connect dialog or Settings → API keys.

In the project root run (Windows PowerShell):

    Copy-Item .env.example .env.local

Open .env.local and fill in your actual values:

    NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-OR-ANON-KEY

The variable name ANON_KEY also accepts the newer publishable key. The file must be in the directory containing package.json.

NEVER paste a service_role key, secret key, database password, admin password or AI API key into NEXT_PUBLIC variables. Those values are included in the browser bundle. Supabase supplies privileged secrets to Edge Functions. .env.local is ignored by Git.

Restart your dev server:

    npm run dev

## 6. Configure sign-up, email and OTP

In Supabase → Authentication:

- URL Configuration: set Site URL to http://localhost:3000 during development. Add http://localhost:3000/ to Redirect URLs.
- Sign-in / Providers: enable Email. Keep email confirmation enabled for real users. Set minimum password length to 8 characters.
- Configure your SMTP provider for reliable customer email delivery. Supabase's built-in mail service is limited.
- Email Templates → Change Email Address: include {{ .Token }} in the email alongside the confirmation link, so customers can enter a code. If Secure email change is enabled (recommended), confirm both old and new inboxes as required by Supabase. The UI supports the new-address code and the confirmation link.
- For mobile OTP, enable the Phone provider, configure a supported SMS provider (e.g. Twilio) using your own account, and enable phone confirmations. Supabase sends and validates the real code. SMS may cost money. Use country code plus digits for phone numbers.
- If confirmation is enabled, signup requires email verification before login. This is intentional. In a temporary test project only, signup may return a session immediately if email confirmation is disabled; do not disable verification for real customers.

Verify email and SMS delivery with your test accounts and numbers. Phone confirmation must remain enabled so unverified changes are not accepted immediately.

## 7. Create your founder/admin login

1. Supabase → Authentication → Users → Add user → Create new user.
2. Use your founder's email and choose a strong unique password. Verify the email or use dashboard auto-confirm only for an account you control.
3. Copy that user's UUID from the Users table.
4. SQL Editor → New query. Replace the placeholder with the copy of that user's UUID:

    insert into public.admins (user_id)
    values ('PASTE-FOUNDER-USER-UUID-HERE');

5. Run it. Open the website → Menu → Admin Login. Use the founder email and password.
6. Normal website signup never grants administrator access. To create a second trusted admin, repeat the process with another authorized account. Do not share a password.

## 8. Deploy the protected customer backend

This function is needed to list customer accounts, edit account details, delete accounts and reset passwords. Project and enquiry administration use database access rules.

Open a terminal in the project root. Stop the development server if necessary. Run:

    npx supabase login
    npx supabase link --project-ref YOUR-PROJECT-REF
    npx supabase functions deploy admin-customers

Replace YOUR-PROJECT-REF with the reference from your project's URL (the part before .supabase.co). Follow the login prompt. If prompted for the database password, use the one chosen in step 4 privately.

You may also install the CLI with npm install --save-dev supabase. See https://supabase.com/docs/guides/functions/deploy for the current workflow. If the CLI requires a container runtime, follow the official instructions or use the Supabase Dashboard Edge Function deployment workflow with the included JavaScript source.

The included supabase/config.toml configures the function to verify the access token inside its code instead of using the legacy gateway check. DO NOT remove the internal Auth and admin role checks. The function denies requests without a validated user token and matching admin role, and protects other admin accounts.

Check Edge Functions → admin-customers. In your website's Admin Dashboard → Customer Management, customers should appear after signup. Their original password cannot be retrieved; a new password can be set securely. The eye icon lets you view only the new password you are typing.

## 9. Update company info and website content

- Open src/data/company.js. Replace sample address, mobile, email, WhatsApp number and actual company social profile URLs. Set sample to false after verifying them.
- The WhatsApp number must contain country code and digits only, no + sign or spaces.
- Add/edit/delete properties in Admin Dashboard. Add Sample Project creates a sample record. Delete it after testing.
- Add Enquiry / Add Sample Enquiry creates manual leads. A matching verified customer email links the enquiry to their account.
- Customer Management permits viewing/editing accounts, resetting passwords, viewing/deleting associated enquiries and deleting customers. Deleting an account retains the office enquiry records.
- Customer-side Delete hides that enquiry from the account, not from admin.
- Uploaded photos persist in Supabase Storage. Delete unused files from Storage manually if no project references them.
- Edit journal content in src/data/sampleData.js, FAQs in src/data/faqs.js, chatbot logic in src/lib/propertyAssistant.js, and images in public. Only publish authorized photos and verified listing information.

## 10. Test checklist before publishing

Use a test Supabase project and fictional customer info first.

- [ ] Light/dark mode, homepage hero rotation, menu, property pages, gallery, journal, About, Contact, Help on desktop and mobile.
- [ ] Sign up customer A, confirm email, log out, sign in. Eye starts crossed and password hidden; click to reveal. Repeat with customer B in a different browser.
- [ ] Submit enquiries as A and B. Preferred date/time and email are required. Success popup is shown for five seconds then the form returns.
- [ ] Admin sees both customers' enquiries and can edit/delete/add a sample/manual enquiry.
- [ ] Each customer sees only their own enquiries. Delete an enquiry from A; confirm that it remains in admin.
- [ ] Admin manually enters an enquiry with an existing verified customer's email. It appears in that customer's account.
- [ ] Admin adds a project, edits price, uploads image, then deletes project. Check from another browser (refresh or wait for periodic data refresh).
- [ ] Customer A cannot access admin controls or privileged APIs. Non-admin access token should receive 403 from admin-customers.
- [ ] Test real mobile OTP, incorrect/expired code, email confirmation and new email change.
- [ ] Test customer password reset and admin reset using disposable accounts. Old password must fail on fresh login.
- [ ] Chat answers names/locations, prices, availability, booking and FAQ numbers. Enter sends; Shift+Enter adds a new line.
- [ ] WhatsApp, contact and social URLs open verified destinations.
- [ ] RLS verified; no secret key in frontend. Add privacy policy, robust rate limiting/CAPTCHA and retention process before collecting real customer data.

Run automated checks:

    npm test
    npm run build

Optional browser smoke test: install Python and run pip install playwright, then python -m playwright install chromium. Without .env.local, build the public demo. Terminal 1: python -m http.server 8765 --directory out. Terminal 2: python tests/browser_smoke.py. The included test covers public navigation, hero height, theme, password visibility and assistant. Adapt it for your own test environment.

## 11. Publish via Netlify Drop (no GitHub)

Stop the dev server, ensure .env.local has the actual PUBLIC project URL and key, then run:

    npm run build

Next.js generates the out folder inside your Sumit Real Estate project. It is the static frontend build.

1. Sign in at https://app.netlify.com/.
2. Open https://app.netlify.com/drop.
3. Drop the out folder (not the source ZIP, not node_modules).
4. Wait for Netlify to publish, then open the live URL.
5. Supabase → Authentication → URL Configuration:
   - Set Site URL to the actual https://your-site.netlify.app address.
   - Add https://your-site.netlify.app/ to allowed Redirect URLs.
   - Keep localhost allowed only as needed during development.
6. Test signup, email verification, login, enquiry and admin on the live HTTPS site.

The public configuration is built into the frontend at build time. If you change the Supabase URL, public key, company info or code, build again and upload the new out folder to the existing Netlify site's Deploys section. No rebuild is needed for live database edits made in Admin Dashboard.

## 12. Troubleshooting

- npm not recognized: install Node.js, restart VS Code.
- Invalid API key / failed connection: check Project URL and publishable key. Restart dev server; rebuild for Netlify.
- Admin login rejected: check credentials and founder UUID in admins.
- Customer Management unavailable: deploy admin-customers and check Edge Function logs. Never log credentials or request bodies.
- No email/OTP: check provider configuration, delivery, rate limits, templates and verification settings.
- Netlify 404: upload out (with index.html, _next and images), not the project folder or ZIP.
- Database errors: check Supabase logs and RLS. Never disable RLS just to avoid errors.
- Back up project source and database regularly.

## Official documentation

- Next.js static export: https://nextjs.org/docs/app/guides/static-exports
- Supabase Auth: https://supabase.com/docs/guides/auth
- Edge Functions: https://supabase.com/docs/guides/functions/deploy
- Netlify manual publishing: https://docs.netlify.com/manage/projects/add-new-project/
