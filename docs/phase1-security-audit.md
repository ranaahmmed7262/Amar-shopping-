# Amar Shopping — Phase 1 Security Audit & Test Notes

## Scope and safety
- Repository: `ranaahmmed7262/Amar-shopping-`
- Production Supabase project: `amar-shopping` (ap-south-1)
- Test branch: `security/phase1-hardening-test`
- This branch contains audit/test artifacts only. No production code, database objects, grants, RLS policies, Auth settings, payment flows, or customer data have been changed.
- A Supabase development database branch was **not** created because the provider quoted **US$0.01344/hour**. No paid resource was created.

## Verified findings (2026-11-28)
1. Public base tables currently have RLS enabled.
2. Security Advisor reports 5 RLS-enabled/no-policy findings:
   - `private.order_tracking_rate_limits`
   - `public.admin_email_otp_challenges`
   - `public.maya_ai_approval_requests`
   - `public.maya_ai_audit_logs`
   - `public.maya_ai_rate_limits`
   The four public internal tables have no direct grants to `anon` or `authenticated`; `service_role` retains access. These are intentionally private backend tables, so adding public policies would be a regression.
3. Security Advisor reports anonymous execution for two SECURITY DEFINER RPCs:
   - `checkout_order_customer(...)`: intentionally preserves guest checkout.
   - `track_order_by_phone(bigint,text)`: intentionally supports public order tracking and currently uses `private.order_tracking_rate_limits`, with a 10-attempt guard per order in its 15-minute window.
   Do not blanket-revoke anonymous EXECUTE from either RPC.
4. Admin seller/product approval and user-role RPCs use SECURITY DEFINER, a fixed search_path, and in-function `is_marketplace_admin()` checks. Advisor visibility of authenticated EXECUTE alone does not establish an authorization bypass; the function checks must be preserved and tested.
5. Supabase Auth leaked-password protection is currently disabled. This is an Auth dashboard configuration, not a Postgres migration.

## Test
Run `supabase/tests/phase1_security_regression.sql` in the SQL Editor. It performs catalog-only assertions and raises an exception on a failed invariant. It does not mutate data or schema.

## Manual Auth configuration step
In Supabase Dashboard → Authentication → Settings / Password Security, review and enable leaked-password protection (Have I Been Pwned check). This setting cannot be safely changed or verified through the available database SQL interface. Confirm compatibility with the current sign-up/reset experience before applying it.

## Remaining validation before release
- Run the read-only SQL regression script and record the result.
- Test guest checkout end-to-end with an anonymous session and authenticated customer.
- Test order tracking with valid and invalid phone numbers, including the rate-limit threshold and cooldown.
- Test admin approval and role changes with admin and non-admin accounts.
- Test seller application and product submission/approval flows.
- Test Auth signup, password reset, and sign-in after leaked-password protection is enabled.
- Re-run Supabase Security Advisor and review all findings; do not remove intentional guest capabilities merely to silence lints.

## Release gate
No merge to `main`, Supabase production migration, Auth setting change, Render deployment, or production data change is authorized by this development approval. Obtain separate owner approval after reviewing the exact diff and test results.
