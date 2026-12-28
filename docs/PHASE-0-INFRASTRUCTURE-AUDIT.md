# Phase 0 — Infrastructure and Capability Audit

**Audit date:** 2026-12-28  
**Scope:** Connected GitHub, Supabase and Vercel integrations. Read-only discovery; no database or production configuration changes.

## GitHub

- Authenticated GitHub connection responded successfully.
- 54 repositories were returned in the first accessible page.
- Relevant candidates identified:
  - `Iffxeyyy07526/101Elite` — public, default branch `main`, reported size 114 KB. Contains a React 18 + Vite + TypeScript trading workspace, landing page, Supabase client integration, journal, signal UI, membership/admin flows, and schema source.
  - `Iffxeyyy07526/fxgold-desk` — private, default branch `main`, reported size 447 KB. README describes a Python practice-only forex/XAUUSD assistant with fail-closed risk gates. It explicitly does not support live-money execution and should remain isolated from member-facing signal publication.
  - `Iffxeyyy07526/iq-traders-hub` — private, default branch `main`, reported size 60 KB; further inspection required.
- No exact repository named 101 CLUB or Pipsvillian was found in the inspected repository list/search.
- The 101Elite README and selected source files were inspected. Its README states that the connected `101elite` Supabase project is the intended backend, but that project currently reports INACTIVE.
- A non-destructive branch `101-club-foundation` was created from `main` in `Iffxeyyy07526/101Elite` for project documentation and implementation work.

## Supabase

One organisation was returned: `iffxeyyy07526's projects`. Six projects were listed:

| Project | Ref | Status | Initial disposition |
|---|---|---|---|
| 101elite | `vmzrapkgapcpqzajuyyk` | INACTIVE | Existing app's intended DB; cannot be treated as operational until restored/verified |
| reelforge-ai | `ggvxvnwxkzbueszlbsfj` | INACTIVE | Unrelated |
| vcp-intelligence | `malzqhskrlaszraaqykc` | ACTIVE_HEALTHY | Unrelated; do not repurpose |
| pipsvillian-ai | `qgfrhqxbrzhemoruboop` | INACTIVE | Potentially related, but currently unavailable |
| nexus-kasper | `gmmruthkickkpfhagypr` | INACTIVE | Unrelated/unclear |
| 101-club-agent | `kewfxdsanmrppqpbrxyw` | ACTIVE_HEALTHY | Closest active name match; inspect further before reuse |

For active `101-club-agent`:
- Public schema contains one application table: `public.morning_messages` (5 rows; RLS enabled).
- Two migrations are recorded: `create_morning_messages` and `create_pipsvillian_ai_tables`.
- No Supabase Edge Functions were listed.
- Security advisor findings:
  - `public.morning_messages` has RLS enabled but no policies.
  - `public.set_updated_at` has a mutable search_path.
- Performance advisor returned no findings.
- No schema changes were made. The existing table and function are not assumed safe for public/member use until the advisories are resolved.

## Vercel

- Connected Vercel account exposes one Hobby team: `iffxeyyy07526's projects`.
- Project listing returned zero projects both with the default scope and with the explicit team ID.
- Deployment listing returned zero records.
- A lookup for `101-club-agent` returned 404 / project not found.
- No deployment URL, linked repository, domain or environment configuration could be verified.
- No Vercel project was created because account access/ownership and project provisioning must be confirmed first; no billable resource was created.

## Existing codebase observations

The 101Elite README and source show:
- React/Vite/TypeScript frontend, Supabase JS client, Recharts and Lucide icons.
- Member workspace UI for overview, journal, signals, news and membership.
- Admin UI and a database RPC for manual membership review.
- The source schema includes profiles, memberships, verification requests, journal trades, signals and audit tables.
- The README itself warns that its configured Supabase project is not a payment processor or broker verification integration, that its news feed is not an institutional real-time terminal, and that E2E/security checks remain outstanding.
- The README reports a previous npm install timeout and unverified build. This audit did not run a local build.

## Phase 0 disposition

**Reuse candidate:** 101Elite repository as a starting frontend/codebase, not as a verified production system.  
**Backend:** no safe operational backend selected yet. The inactive 101elite DB is not currently usable; active 101-club-agent is minimal and has security findings.  
**Hosting:** blocked by zero Vercel projects returned from the connected team.  
**No destructive actions or paid infrastructure changes performed.**

## Next inspection / execution

1. Inspect all 101Elite source modules, schema, storage policies, RPCs, and auth settings; reproduce the build and test state.
2. Determine whether `101elite` can be safely restored and whether the owner intends it to be the canonical backend; do not restore or modify production data without explicit approval if recovery may affect billing/data.
3. Confirm Vercel access/team scope and create/link a preview project only after the intended team and billing impact are clear.
4. Resolve RLS and function search_path advisories before exposing the active 101-club-agent project to users.
5. Establish Telegram bot and market-data provider access before implementing live integrations.
