# Sumit Real Estate — Full-stack project

Next.js · React · JavaScript (JS / JSX, no TypeScript) · Tailwind CSS · Supabase · Netlify

The approved Sumit Real Estate preview migrated to a modular project, retaining the original images, design, themes, English content, navigation and assistant. The frontend uses the approved client-side hash routes so it can be published by Netlify Drop without a Next.js server. Supabase provides database, authentication, image storage and protected server-side admin operations.

**Read SETUP.md first.** It explains each step on Windows, including Supabase project creation, SQL, environment variables, OTP setup, admin creation, Netlify Drop, testing and maintenance.

## Source map

| File | Purpose |
| --- | --- |
| src/app/page.js | Next.js entry point |
| src/app/layout.js | Layout and metadata |
| src/app/globals.css | Original responsive and light/dark CSS plus Tailwind |
| src/components/ApprovedWebsite.jsx | Public website pages and navigation |
| src/components/AdminDashboard.jsx | Manage projects and all enquiries |
| src/components/AdminCustomers.jsx | Manage customer accounts and enquiries |
| src/components/CustomerProfile.jsx | Account, verification and enquiry history |
| src/components/PasswordInput.jsx | Eye/cross password visibility |
| src/components/EnquiryDetails.jsx | Shared enquiry detail panel |
| src/hooks/useWebsiteData.js | Session, role, shared data and CRUD |
| src/lib/supabase.js | Browser Supabase client |
| src/lib/database.js | Database, RPC, storage and edge-function access |
| src/lib/propertyAssistant.js | Context-aware real-estate FAQ assistant |
| src/data/company.js | Company contact details, WhatsApp and social links |
| src/data/sampleData.js | Sample property/journal content |
| src/data/faqs.js | Default FAQ content |
| public/ | Property/journal JPEG files |
| supabase/schema.sql | PostgreSQL schema, RLS, functions, sample projects |
| supabase/functions/admin-customers/index.js | Privileged customer operations (server only) |
| supabase/config.toml | Edge Function configuration |
| .env.example | Public configuration template |
| netlify.toml | Netlify build/publish configuration |
| tests/ | Automated smoke checks |

## Important

- No original customer passwords can be retrieved, including by admins. The founder can securely reset passwords via the protected function.
- There are no default admin credentials, fake OTPs or browser-local customer passwords.
- Phone verification needs an SMS provider, email verification needs appropriate email delivery and templates, and the admin function must be deployed.
- The assistant is the approved website-data/FAQ assistant, not a connected generative AI service.
- Replace sample company details, properties, photos and social links with verified information before public use.
- Verify RLS, OTPs and account management using your own Supabase project. Add CAPTCHA/robust rate limiting and a privacy notice and retention policy before collecting real data. A basic per-email enquiry throttle is included.
- Build and JavaScript smoke tests completed in the preparation environment. Live browser and Supabase tests were not verified; use SETUP.md.
