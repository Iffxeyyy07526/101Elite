# 101 CLUB — Execution Backlog

Statuses: DONE, IN PROGRESS, BLOCKED, NOT STARTED. A draft or design is not a deployed feature.

## Phase 0 — Infrastructure audit
- [x] Inspect connected GitHub repositories and identify reusable candidates.
- [x] Inspect Supabase organisations/projects, schemas, migrations, Edge Functions and security advisors.
- [x] Inspect Vercel team, projects and deployments.
- [x] Create isolated implementation branch.
- [x] Record audit, decisions and blockers.
- [ ] Confirm canonical Supabase project and safe recovery path. **BLOCKED**
- [ ] Confirm Vercel project/team scope. **BLOCKED**

## Phase 1 — Market, competitor and regulatory research
- [x] Initial competitor positioning snapshot from selected public providers.
- [x] Initial RBI / SEBI regulatory issue map and counsel checklist.
- [ ] Full audience interviews, market sizing and validated pricing. **NOT STARTED**
- [ ] Qualified legal classification for exact instruments, services and jurisdictions. **BLOCKED**

## Phase 2 — Product and brand strategy
- [x] Product boundaries and user roles documented.
- [x] Positioning: Trade the plan. Own the process.
- [x] Brand voice, visual system and product guardrails documented.
- [ ] Validate audience, membership tiers and offer with real users. **NOT STARTED**

## Phase 3 — Brand identity and creative assets
- [x] Initial compact mark, wordmark, favicon and social share SVG assets.
- [x] Brand guidelines committed.
- [x] Create reusable SVG signal-card, market-brief, education-carousel and Instagram-story templates.
- [ ] Export final raster sizes and Telegram avatar/channel banners. **IN PROGRESS**
- [ ] Trademark / brand clearance. **NOT STARTED**

## Phase 4 — Product and technical architecture
- [x] Product/service map, roles, domains and deployment model documented.
- [x] Proposed domain model and signal lifecycle documented.
- [x] Proposed Supabase migration authored.
- [ ] Review migration in an isolated test project. **BLOCKED**

## Phase 5 — Database and security
- [x] Proposed RLS-first schema, role helper, updated_at handling and signal immutability/event logging drafted.
- [x] Existing active Supabase candidate's RLS/search_path advisories identified.
- [ ] Select canonical project and apply reviewed migration in test environment. **BLOCKED**
- [ ] Verify RLS with separate member/admin accounts. **NOT TESTED**
- [ ] Storage, rate limiting, file scanning, backup and recovery implementation. **NOT STARTED**

## Phase 6 — Public website
- [x] Public landing experience rebranded to 101 CLUB by Pipsvillian.
- [x] Unverified price and broker-linked membership claims removed from public membership section.
- [x] Metadata and favicon updated.
- [ ] Expand to full page/navigation coverage and publish reviewed legal pages. **IN PROGRESS**
- [ ] Run build, responsive, accessibility and SEO checks. **BLOCKED**

## Phase 7 — Member and admin portals
- [x] Existing journal/workspace UI retained as a starting point.
- [x] Payment/broker-linked activation journeys disabled in the visible membership/admin UI.
- [ ] Validate authentication and data isolation against a canonical backend. **BLOCKED**
- [ ] Implement education, support, announcements and membership lifecycle against the new schema. **NOT STARTED**

## Phase 8 — Telegram
- [x] Channel topology, bot command contract, onboarding copy, rules and operations runbook drafted.
- [ ] Create bot and channels; configure secrets and IDs. **BLOCKED — founder-owned Telegram access required**
- [ ] Deploy webhook, verify secret, deduplicate updates and test member/admin permissions. **NOT STARTED**

## Phase 9 — Signals and market intelligence
- [x] Proposed signal lifecycle and immutable event history designed.
- [x] Source/freshness data model documented.
- [ ] Select legitimate market-data provider and verify redistribution rights. **BLOCKED**
- [ ] Build and test provider integration. **NOT STARTED**
- [ ] Authorised signal publisher, publishing policy and legal approval. **BLOCKED**

## Phase 10 — Content and marketing
- [x] 30 Instagram post drafts.
- [x] 30 short-form video scripts.
- [x] 15 educational carousel outlines.
- [x] 30 Telegram message drafts.
- [x] 10 YouTube concepts and 10 Shorts scripts.
- [x] 5 campaign concepts and launch/onboarding sequences.
- [ ] Design final post templates and schedule only after channels exist. **IN PROGRESS**

## Phase 11 — Integrations and analytics
- [x] Metric definitions and measurement plan documented.
- [ ] Add privacy-aware analytics instrumentation and consent controls. **NOT STARTED**
- [ ] Connect Telegram, market-data, email and support providers. **BLOCKED / NOT STARTED**

## Phase 12 — Quality assurance
- [x] GitHub Actions build workflow added (Node.js 24 LTS).
- [x] Static migration safety check executed against the proposed SQL: 11 RLS tables, 22 policies and 6 pinned functions passed.
- [x] First CI build identified a missing LockKeyhole import; fixed in the implementation branch.
- [ ] Rerun typecheck / production build after the fix. **PENDING — no post-fix workflow run returned**
- [ ] Unit, integration, E2E, RLS and accessibility tests. **NOT TESTED**
- [ ] Security review and dependency audit. **NOT TESTED**
- [ ] Fix all release-blocking failures. **NOT STARTED**

## Phase 13–14 — Preview and production
- [ ] Vercel preview deployment. **BLOCKED — no project returned by connected team**
- [ ] Domain, auth redirects and environment variables. **BLOCKED**
- [ ] Production deployment and post-deploy checks. **NOT STARTED**
- [ ] Legal/compliance sign-off. **BLOCKED**

## Phase 15 — Documentation and handoff
- [x] Project charter, audit, decision log and backlog.
- [x] Brand, architecture, Telegram, content, regulatory research and legal review docs.
- [x] README updated to reflect actual state.
- [ ] Final runbook, incident response, backup and support SOP. **IN PROGRESS**

## Founder / external blockers
- Vercel project listing is empty for the connected Hobby team.
- Existing intended Supabase project 101elite is inactive; active 101-club-agent is not yet the canonical application backend.
- Telegram bot token, username and target channel IDs are not available in inspected resources.
- No approved financial data provider credentials or redistribution terms are available.
- Qualified legal review is required before paid signals, broker referrals, payment collection or performance marketing.
- No new paid infrastructure, production migration or live signal publication has been initiated.
