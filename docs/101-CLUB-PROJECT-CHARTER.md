# 101 CLUB by Pipsvillian — Project Charter

**Status:** Active discovery and build  
**Execution branch:** `101-club-foundation`  
**Parent repository:** [Iffxeyyy07526/101Elite](https://github.com/Iffxeyyy07526/101Elite)  
**Brand direction:** Premium, disciplined, data-led trading education and market intelligence. The supplied logo is a visual reference, not yet a production-ready vector asset.

## Product objective

Build a premium forex education, market intelligence and trader-community platform. The product must privilege transparent records, clear risk communication, privacy and operational integrity over promotional claims.

## Initial architecture decision

- Reuse the existing 101Elite repository as the starting codebase, subject to a complete code/security review.
- Keep the existing React/Vite implementation until its deployment and dependency state is verified; do not perform a framework migration without evidence that it is necessary.
- Do not connect production code to an inactive or unverified database.
- Treat the active Supabase project `101-club-agent` as a discovery candidate only. It currently exposes one public application table (`morning_messages`) and no Edge Functions; it is not yet a complete backend.
- No Vercel project is visible in the connected Hobby team. Deployment is blocked until a project can be linked or created under the connected account.
- No Telegram bot/channel IDs, bot token, market-data provider credentials, payment-provider credentials, or legal approvals have been verified. These are external integration gates.

## Non-negotiable product controls

1. No fabricated signals, track records, testimonials, member counts, prices, licences or returns.
2. No live trading, custody, brokerage deposits/withdrawals, or automated order execution.
3. Published signal changes must be auditable and versioned.
4. Member data must be isolated by database-enforced RLS and server-side authorisation.
5. Public market information must show source, timestamp and delay/caching status.
6. Payment collection and regulated financial activity remain disabled pending provider and legal review.
7. Every production claim must be backed by a reproducible test or external provider response.

## Acceptance criteria

- Public site and accessible responsive navigation.
- Secure auth and member/admin access separation.
- Database migrations, RLS policies, audit history and tested data isolation.
- Admin-managed educational content and signal lifecycle.
- Telegram workflows backed by verified bot access.
- Market data sourced from a legitimate provider with clear freshness labels.
- Meaningful automated tests, security review and verified deployment.
- Setup, operations, backup and incident documentation.

## Open blockers

- Vercel project/account scope currently returns zero projects.
- The intended Supabase project `101elite` is currently INACTIVE.
- Active `101-club-agent` has a minimal schema and security advisories; it is not ready to host the full product.
- Telegram and market-data credentials/provider agreements are not available in the inspected resources.
- Legal review is required before any paid signals/advisory-like product or performance advertising is enabled.
