# 101 CLUB — Admin Bootstrap Runbook

**Status:** Instructions only. No administrator account has been created or promoted by this migration.

## Preconditions
1. Confirm the canonical Supabase project and environment.
2. Apply the reviewed 101 CLUB migration in a test environment first.
3. Configure the production Auth Site URL and redirect allowlist.
4. Have the intended administrator create an account through the approved signup flow and complete email verification.
5. Confirm the exact account identity through the organisation's secure admin process.

## First administrator promotion
Run only in the Supabase SQL Editor for the confirmed target project, after verifying the intended account exists. Replace the placeholder with the exact verified email. Do not paste account details into GitHub or source code.

    update public.club_profiles p
    set role = 'admin', updated_at = now()
    from auth.users u
    where p.id = u.id
      and lower(u.email) = lower('ADMIN_EMAIL_TO_CONFIRM');

Then verify the intended profile only:

    select p.id, p.display_name, p.role
    from public.club_profiles p
    join auth.users u on u.id = p.id
    where lower(u.email) = lower('ADMIN_EMAIL_TO_CONFIRM');

Do not expose role editing in the member-facing client. Revoke admin access promptly when an administrator leaves or is compromised. Maintain at least two trusted administrators only after the organisation has a verified access-management process.

## Operational checks
- Confirm a member account cannot select another member's private rows.
- Confirm a member cannot create/update memberships or publish signals.
- Confirm an admin can manage content and memberships.
- Confirm signal publication writes an event and published content cannot be silently edited.
- Record the bootstrap operator, approval evidence and date in the private organisational audit process.
