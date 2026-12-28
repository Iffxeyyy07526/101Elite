# 101 CLUB — Decision Log

## 2026-12-28

### D-001 — Use 101Elite as the initial codebase
**Decision:** Use `Iffxeyyy07526/101Elite` as the initial repository because it contains the closest inspected trading-community application implementation.  
**Status:** Provisional.  
**Reason:** It already has a React/Vite UI, Supabase client wiring, member/admin workspace and a schema source.  
**Guardrail:** Do not assume the old database is active or secure. Inspect and test before reusing any backend behaviour.

### D-002 — Do not repurpose unrelated projects
**Decision:** Leave `vcp-intelligence`, `reelforge-ai`, `nexus-kasper` and unrelated repositories untouched.  
**Reason:** Their purpose is not established as 101 CLUB.

### D-003 — No production DB changes during Phase 0
**Decision:** Read-only inspection only.  
**Reason:** `101elite` is inactive; active `101-club-agent` is minimal and has RLS/search_path advisories. No backup/recovery state or owner intent was verified.

### D-004 — Deployment remains blocked
**Decision:** Do not claim a preview or production deployment.  
**Reason:** Vercel team/project listing returned zero projects and no deployment history.

### D-005 — Keep trading execution outside the platform
**Decision:** 101 CLUB will not execute trades or custody funds.  
**Reason:** Product brief explicitly excludes brokerage deposits/withdrawals, custody and live order execution. The private `fxgold-desk` project is practice-only and should not be connected to public member flows.
