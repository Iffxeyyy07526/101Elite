# 101 CLUB — Product & Technical Architecture

**Status:** Proposed target architecture; not deployed.  
**Current implementation base:** React 18 + Vite + TypeScript + Supabase JS.

## Product boundaries
101 CLUB provides trading education, market research, community tools, journaling and transparent signal records. It does not execute orders, hold funds, receive brokerage deposits or guarantee trading outcomes.

## User roles
- Visitor: public pages and published educational material.
- Member: own profile, journal, authorised member content and published signals.
- Editor: create/update educational and market content when delegated by admin.
- Admin: member access, publishing, moderation, audit review and configuration.
- Service role: backend-only automation; never browser-exposed.

## Target service map
Visitor/member → responsive web app → Supabase Auth → Postgres with RLS and private Storage. Admin workspace uses server/database-enforced permissions. Edge Functions or scheduled jobs connect to Telegram and approved market-data providers. Privileged actions append audit events. Analytics collect only necessary, consent-aware events.

## Domain model
- profiles: identity and role.
- memberships: access state and expiry; admin-controlled.
- signals and signal_events: immutable publication facts and append-only event history.
- education_articles: lessons, guides and structured learning paths.
- market_updates: sourced headlines/briefs with source and retrieval timestamps.
- announcements: member notices.
- support_tickets: member support requests.
- analytics_events: minimal, consent-aware product events.
- audit_log: privileged actions.

## Security model
- RLS enabled on every member-facing table; default deny.
- Role checks are database/server enforced, not based on hidden UI controls.
- Members read only their own private records; published educational content may be public.
- Membership state changes, signal publishing and admin actions are server-controlled and audited.
- Use private storage buckets, short-lived signed URLs, file-size/type validation and retention rules.
- Keep service-role keys and Telegram bot tokens server-side. Never put them in VITE variables.
- Validate request bodies and rate-limit auth, support and bot endpoints.

## Signal lifecycle
DRAFT → PUBLISHED → ACTIVE → TP_HIT / SL_HIT / BREAKEVEN / CLOSED / CANCELLED.
- Drafts are admin/editor-only.
- Publication creates an immutable event.
- Corrections create a new event with before/after values and a reason; never silently rewrite published facts.
- Closure requires author, timestamp, status and evidence/reference note.
- Performance reports use only verified, fully defined records and disclose period, sample size, methodology and exclusions.
- No broker execution or auto-order integration.

## Market information
Every item includes provider/source, source URL, event time, retrieval time, timezone and freshness label: LIVE, DELAYED, CACHED or UNAVAILABLE. Provider terms and redistribution rights must be checked before public display. Never invent prices, calendar results or news.

## Analytics definitions
- Acquisition: unique landing sessions and source/medium where consent permits.
- Activation: verified account completing a first meaningful workspace action.
- Retention: members with meaningful activity in a defined cohort window.
- Membership conversion: eligible accounts converting to approved membership.
- Churn: memberships expiring/cancelled in period divided by active memberships at period start.
- Content engagement: impressions and meaningful interactions from supported platform analytics.
- Signal outcomes: event-sourced records with explicit methodology; not a promise of future results.

## Deployment target
Vercel preview and production environments with separate environment variables. Supabase migrations are reviewed and applied deliberately. CI runs typecheck/build and tests before preview review. Production promotion requires a verified preview, configured auth redirect URLs, backup/recovery plan and legal/compliance approval for the features actually enabled.

## Current implementation gaps
- Existing repository is Vite/React, not Next.js. Keep the existing stack until there is a measured reason to migrate.
- The old README points to inactive Supabase project 101elite.
- The active candidate 101-club-agent is not yet the canonical application backend.
- No Vercel project, Telegram bot credentials or approved market-data provider was verified.
- This architecture is not evidence of a deployed backend.
