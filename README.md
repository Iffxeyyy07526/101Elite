# 101ELITE — The Complete Trading Ecosystem

Premium dark-luxury trading SaaS starter built with React, Vite, TypeScript, Recharts and Supabase client.

## Included
- Responsive 101ELITE workspace UI
- Overview dashboard and performance chart (clearly labelled illustrative preview values)
- Supabase Auth sign-up/sign-in and protected workspace session
- Trading journal persisted per authenticated user with Row Level Security
- Database-backed signal desk with admin-only draft creation, publishing and audit records
- Market news panel connected to the free GDELT Edge Function feed
- Membership options and exact Kasper FX referral link
- Manual Kasper FX verification and UPI payment submission with private proof uploads
- Admin workspace with member list, payment/verification queues, signed proof links and approval/rejection workflows
- Supabase schema starter with RLS policies and audit tables

## Run locally
1. Install Node.js 20+.
2. `npm install`
3. Copy `.env.example` to `.env.local` (the project URL and publishable key are already populated for this Supabase project).
4. `npm run dev`

Build: `npm run build`

## Important production setup
The app is connected to the configured Supabase project for authentication, journal persistence, signals, manual membership submissions and admin review. It is not a payment processor or broker verification integration. Membership decisions remain manual. GDELT is a free general-news feed, not a licensed institutional real-time terminal.

### Supabase
The configured Supabase project already has the schema, private proof buckets, Edge Function and admin account role provisioned. For another environment, run `supabase/schema.sql`, create private storage buckets and set the Vite environment variables. Never expose a service-role key in frontend code.
6. Implement Edge Functions/server routes for review decisions, membership activation, signal publishing, and audit logging. Do not trust browser-submitted admin actions.

### Kasper FX verification
The supplied referral link is included exactly. The link does not grant API access to client account or deposit records. Connect an authorised Kasper FX IB API/reporting feed to a server-side verification function. Until then, administrators must independently verify accounts and deposits manually. Uploaded screenshots alone are not proof of a verified deposit.

### Payments
Connect a compliant payment gateway and verify payment webhooks server-side before activating direct memberships. Never activate membership based only on a client-side success screen.

### News
Choose a licensed financial-news provider. Store API keys server-side and proxy requests through a backend endpoint. The current client-side sample request uses a demo key and is not a production news integration; replace it with your provider endpoint before launch.

### Signals
Signal drafts and publishing are database-backed. Only admins can create and publish signals; audit events are recorded. Never present sample performance as live recommendations.

### Before public launch
- Configure Supabase Auth site URL and allowed redirect URLs for your deployed domain. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables (use the publishable key shown in `.env.example`).
- Enable leaked-password protection and review remaining Supabase security/performance advisories.
- Add rate limiting, input validation, secure file scanning and retention controls.
- Test signup, journal isolation, proof upload, admin review and signal visibility with separate accounts.
- Add a payment gateway or authorised broker verification feed only if you later request those integrations.
- Run automated E2E and security tests.
- Have legal/compliance counsel review broker affiliation, signals, risk disclosures, privacy and payment flows.

## Design system
Obsidian `#0D0C12`, Midnight Navy `#141729`, Deep Royal Navy `#1A1B47`, Royal Purple `#231F7B`, Electric Violet `#6127DB`, Neon Purple `#902FFF`, Lavender `#C4B3FF`, Ice White `#E3E4F9`, Win `#55D69A`, Loss `#F28BA8`, Breakeven `#A8A9C4`.

## Connected Supabase project

- Project: `101elite`
- Project ref: `vmzrapkgapcpqzajuyyk`
- Region: `ap-south-1` (Mumbai)
- Supabase URL and publishable key are prefilled in `.env.example` for this project.
- Never expose a service-role key in frontend code or any `VITE_` variable.

### Backend provisioned

The connected project has the following tables with RLS enabled: `profiles`, `memberships`, `verification_requests`, `journal_trades`, `trading_signals`, `signal_audit`, `admin_audit`, `payment_submissions`, and `app_settings`. Private Storage buckets `verification-proofs` and `journal-media` are created with owner-folder policies. New auth users receive a member profile automatically.

### Membership and verification

- Direct plan: ₹5,000/month.
- UPI payment address: `mdrasheikh23@oksbi`.
- Payment approval is manual; collect and review the UTR/reference and payment proof.
- Kasper FX: $200 minimum deposit; verification remains manual. The referral link is configured in the UI.
- Do not mark a membership active until an administrator has reviewed the payment or IB proof.

### Financial news

The `financial-news` Supabase Edge Function is deployed and uses the free GDELT DOC 2.0 public news API. It does not require an API key. Headlines are external links and should be checked at source; GDELT coverage, latency, and availability are not guaranteed.

### Required before production launch

1. Add your administrator account: sign up once, then set your own profile role to `admin` in the Supabase SQL editor using your exact auth email, for example:
   `update public.profiles set role='admin' where email='YOUR_SIGNUP_EMAIL';`
   Do not expose admin role editing in the client.
2. Configure Auth URL settings and allowed redirect URLs for your deployed domain.
3. Verify deployed-domain authentication redirects and complete end-to-end tests; frontend build could not be verified in this environment because npm dependency installation timed out.
4. Add a payment gateway only if you later want automated payment collection. Current UPI instructions are manual and do not verify payments.
5. Test signup, RLS, file uploads, manual approval, and admin access with separate member/admin accounts before production.
