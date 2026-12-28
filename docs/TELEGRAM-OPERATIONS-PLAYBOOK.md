# 101 CLUB — Telegram Operations Playbook

**Status:** Ready-to-configure operating design. No bot or channel is claimed live.

## Recommended channel topology
Start with fewer channels and clear permissions:
1. **101 CLUB | Announcements** — admin-only official notices and product updates.
2. **101 CLUB | Market Brief** — sourced market context and scheduled-event reminders.
3. **101 CLUB | Education** — lessons, risk education and learning prompts.
4. **101 CLUB | Community** — moderated discussion.
5. **101 CLUB | Signals** — only if an authorised publisher, methodology and compliance review are in place.

A separate support group can be added after moderation capacity exists. Avoid creating empty channels merely to appear larger.

## Bot command contract
| Command | Behaviour | Backend requirement |
|---|---|---|
| /start | Consent-aware welcome and account-link instructions | Bot config + deep-link flow |
| /help | Show supported commands | Static |
| /status | Explain Telegram link and membership state | Verified account-link token |
| /signals | Show latest authorised published items | Signals API; never expose drafts |
| /market | Show latest sourced market brief | Market provider feed + freshness |
| /calendar | Show upcoming verified events and timezone | Calendar provider |
| /rules | Community rules | Static |
| /support | Open support instructions/ticket flow | Support endpoint |
| /subscribe | Explain official membership process | Approved terms and payment flow only |

Do not implement a command until its backing data and permission checks work.

## Security and privacy
- Create the bot with Telegram's official BotFather flow.
- Store the bot token only in a server-side secret store.
- Use a webhook secret token and verify it on every update.
- Validate update payloads and deduplicate by Telegram update ID.
- Store Telegram user/chat identifiers only when necessary and disclose the purpose.
- Link Telegram accounts to website accounts with one-time, short-lived, single-use tokens.
- Never accept screenshots as proof of broker deposits or payments.
- Never publish member email addresses, account numbers or private support messages.
- Restrict broadcast capability to authorised admins; log each send.
- Provide a human moderation and incident escalation route.

## Onboarding copy
**Welcome:** Welcome to 101 CLUB by Pipsvillian. This is a space for traders who value preparation, market context, risk awareness and honest review. Start with /rules, then /help to see the tools currently available. Educational material is not a promise of results. Trading involves risk.

**Community rules:** Be respectful; no harassment, spam or unsolicited DMs. No guaranteed-profit claims or fabricated screenshots. No impersonation of admins, brokers or the Pipsvillian team. Do not post personal, account or payment information. No referral spam or unauthorised promotions. Label opinions as opinions and cite sources for market facts. Do not treat community posts as personalised financial advice. Admins may remove content that compromises member safety.

**Market post format:** MARKET BRIEF · [DATE TIME UTC] / Topic: [verified event/headline] / What happened: [sourced factual summary] / Why it matters: [neutral context] / Source: [provider + URL] / Freshness: [LIVE / DELAYED / CACHED] / Risk note: Markets can move sharply; verify source data before acting.

**Signal post format (only after approval):** Unique ID / Instrument / Direction / Timeframe / Entry zone / Invalidation / Targets / Risk context / Rationale / Author / Published timestamp / Status / Correction history / Risk disclaimer. Never post an unapproved or fabricated signal.

## Admin runbook
- Daily: review bot health, failed webhook deliveries, moderation queue and scheduled content.
- Weekly: review admin access, channel permissions, bot command usage and stale links.
- Monthly: review retention, exports, inactive admins and incident log.
- Incident: revoke compromised bot token, disable webhook/broadcast, preserve logs, notify affected members where required, rotate secrets, then restore only after verification.

## Launch checklist
- [ ] Bot created and username verified.
- [ ] Channel ownership and admin permissions verified.
- [ ] Server-side secret configured (not committed).
- [ ] Webhook endpoint deployed and secret verification tested.
- [ ] Duplicate update idempotency tested.
- [ ] Account-link token expiry and single-use tested.
- [ ] Member vs admin command permissions tested.
- [ ] Broadcast approval and audit log tested.
- [ ] Privacy notice and retention policy published.
- [ ] Human moderation coverage confirmed.
