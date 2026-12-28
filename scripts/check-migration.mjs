import { readFileSync } from 'node:fs';

const path = new URL('../supabase/migrations/20261228000100_101_club_core.sql', import.meta.url);
const sql = readFileSync(path, 'utf8');
const errors = [];

const tables = [
  'club_profiles',
  'club_memberships',
  'club_membership_events',
  'club_signals',
  'club_signal_events',
  'club_education_articles',
  'club_market_updates',
  'club_announcements',
  'club_support_tickets',
  'club_analytics_events',
  'club_audit_log',
];

for (const table of tables) {
  if (!sql.includes("'" + table + "'")) errors.push('RLS registry missing table: ' + table);
}
if (!sql.includes("alter table public.%I enable row level security")) {
  errors.push('RLS enablement loop is missing');
}

const functions = (sql.match(/create or replace function public\./g) || []).length;
const searchPaths = (sql.match(/set search_path = pg_catalog, public/g) || []).length;
if (functions !== searchPaths) {
  errors.push('Every SQL function must pin search_path (functions=' + functions + ', pinned=' + searchPaths + ')');
}

const required = [
  'club_profiles_read_self_admin',
  'club_profiles_admin_update',
  'club_memberships_read_self_admin',
  'club_memberships_admin_manage',
  'club_membership_events_read_self_admin',
  'club_signals_read_published',
  'club_signals_admin_manage',
  'club_signal_events_read_published',
  'club_signal_events_admin_insert',
  'club_education_public_read',
  'club_education_admin_manage',
  'club_market_public_read',
  'club_market_admin_manage',
  'club_announcements_public_read',
  'club_announcements_admin_manage',
  'club_support_own_read',
  'club_support_own_create',
  'club_support_admin_update',
  'club_analytics_own_insert',
  'club_analytics_admin_read',
  'club_audit_admin_read',
  'club_audit_admin_insert',
];
for (const policy of required) {
  if (!sql.includes('create policy ' + policy)) errors.push('Required RLS policy missing: ' + policy);
}

if (/grant[^;]*\bdelete\b/i.test(sql)) errors.push('Hard-delete privilege found in proposed grants');
if (!sql.includes('Published signal content is immutable')) errors.push('Published signal immutability guard missing');
if (!sql.includes('Terminal signal status cannot be changed')) errors.push('Terminal signal lifecycle guard missing');
if (!sql.includes('club_signals_audit_events')) errors.push('Signal audit trigger missing');
if (!sql.includes('club_memberships_audit_events')) errors.push('Membership audit trigger missing');
if (!sql.includes('revoke execute on function public.club_is_admin() from public, anon')) {
  errors.push('Admin helper execute privilege is not restricted');
}
if (!/^begin;/m.test(sql) || !/^commit;/m.test(sql)) errors.push('Migration transaction wrapper missing');

if (errors.length) {
  console.error('101 CLUB migration checks FAILED');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}

console.log('101 CLUB migration checks passed: ' + tables.length + ' RLS tables, ' + required.length + ' policies, ' + functions + ' pinned functions.');
