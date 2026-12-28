# 101 CLUB by Pipsvillian

A premium trading education and market-intelligence community built around preparation, transparent research, risk awareness and honest review.

**Positioning:** Trade the plan. Own the process.

## Current implementation

- React 18, Vite 6 and TypeScript.
- Responsive public landing experience and authenticated workspace UI.
- Supabase client integration scaffold.
- Private trading journal UI and personal performance calculations.
- Signal desk UI scaffold.
- Brand vector assets, identity guide and editable signal-card / market-brief / education / story templates.
- Initial content library and Telegram operations playbook.
- Proposed Supabase schema migration with row-level security policies.
- GitHub Actions build workflow.

## Review dashboard

A consolidated owner review dashboard is available at `public/review-dashboard.html`. Open it at `/review-dashboard.html` once the Vercel preview is configured, or inspect the source directly in GitHub.

## Repository

- Default branch: main (legacy baseline)
- 101 CLUB work: 101-club-foundation
- Brand guide: docs/BRAND-GUIDELINES.md
- Product architecture: docs/PRODUCT-AND-TECHNICAL-ARCHITECTURE.md
- Infrastructure audit: docs/PHASE-0-INFRASTRUCTURE-AUDIT.md
- Content library: docs/CONTENT-LIBRARY.md
- Telegram runbook: docs/TELEGRAM-OPERATIONS-PLAYBOOK.md

## Local development

Requires Node.js 24 LTS.

1. Install dependencies: npm install
2. Copy .env.example to .env.local only after selecting the correct Supabase project.
3. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a verified project URL and public publishable key.
4. Start development: npm run dev
5. Build: npm run build

Never place a Supabase service-role key, Telegram bot token or other secret in a VITE_ variable or commit it to Git.

## Infrastructure status — 2026-12-28

- GitHub repository and implementation branch are accessible.
- Existing Supabase project 101elite is inactive.
- Active candidate 101-club-agent is not yet the canonical application backend and has a minimal application schema plus security advisor findings.
- Vercel team is accessible but returned zero projects and zero deployments.
- Telegram bot credentials and target channel IDs have not been verified.
- No approved market-data provider credentials or redistribution agreement have been verified.

The application is not yet deployed or production-ready. Do not infer live backend connectivity from a configured Supabase client.

## Financial and membership boundaries

Payment collection and broker-linked verification are paused in the 101 CLUB interface. No trade execution, custody, brokerage deposits or withdrawals are supported. Membership prices and paid features will not be advertised until terms, payment provider and applicable compliance requirements are confirmed.

Signals must not be fabricated. Drafts, published calls and closed outcomes must be separately recorded with timestamps and an auditable event history. Do not publish actual signals until an authorised publisher and publishing policy exist.

## Database migration

The file supabase/migrations/20261228000100_101_club_core.sql is a proposed additive schema for a future verified project. It has **not** been applied. Review it, confirm the target project and backup/recovery posture, then test it in a non-production environment before applying.

## Quality checks

GitHub Actions runs npm install and npm run build for the implementation branch and pull requests targeting main or the implementation branch. A green workflow is necessary but not sufficient for launch.

Required before production:
- Confirm the canonical Supabase project and apply reviewed migrations in a test environment.
- Verify RLS and member/admin isolation with separate test accounts.
- Configure authentication URLs and redirect allowlists.
- Add rate limiting, secure file upload controls and retention policy.
- Configure Telegram secrets and test webhook verification/idempotency.
- Select legitimate market-data providers and verify licensing/freshness.
- Complete responsive, accessibility, security and end-to-end tests.
- Configure Vercel project, environment variables, domain and preview workflow.
- Obtain qualified legal/compliance review for the actual services and jurisdictions.

## Brand

Obsidian #090811, graphite #12101D, midnight #191626, electric violet #9B3DFF, deep violet #5311A3, lavender #D8C0FF and chrome #D9DBEA. See docs/BRAND-GUIDELINES.md.

## Disclaimer

Educational and informational content only. Trading involves substantial risk and may not be suitable for every person. Nothing on this site should be interpreted as a guarantee of returns or personalised investment advice.
