-- Amar Shopping Phase 1 security regression checks
-- Read-only catalog assertions. Safe to run against production for verification.
-- This file does not change grants, policies, functions, Auth settings, or customer data.

do $$
declare
  v_missing text;
  v_def text;
  v_checkout regprocedure;
  v_track regprocedure := to_regprocedure('public.track_order_by_phone(bigint,text)');
  v_admin_seller regprocedure := to_regprocedure('public.admin_review_seller_application(bigint,boolean)');
  v_admin_product regprocedure := to_regprocedure('public.admin_review_product(bigint,boolean)');
  v_admin_role regprocedure := to_regprocedure('public.admin_set_user_role(bigint,text)');
  v_internal text[] := array[
    'public.admin_email_otp_challenges',
    'public.maya_ai_approval_requests',
    'public.maya_ai_audit_logs',
    'public.maya_ai_rate_limits'
  ];
  v_table text;
begin
  -- 1. Every public base table must keep RLS enabled.
  select string_agg(format('%I.%I', schemaname, tablename), ', ')
    into v_missing
  from pg_tables t
  where schemaname = 'public'
    and not coalesce((
      select c.relrowsecurity
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = t.schemaname and c.relname = t.tablename
    ), false);
  if v_missing is not null then
    raise exception 'FAIL: public tables without RLS: %', v_missing;
  end if;

  -- 2. Internal OTP / Maya tables must remain RLS protected and inaccessible
  --    directly to anon/authenticated; backend service_role remains available.
  foreach v_table in array v_internal loop
    if to_regclass(v_table) is null then
      raise exception 'FAIL: expected internal table missing: %', v_table;
    end if;
    if not (select relrowsecurity from pg_class where oid = to_regclass(v_table)) then
      raise exception 'FAIL: RLS is disabled on %', v_table;
    end if;
    if has_table_privilege('anon', v_table, 'SELECT')
       or has_table_privilege('anon', v_table, 'INSERT')
       or has_table_privilege('anon', v_table, 'UPDATE')
       or has_table_privilege('anon', v_table, 'DELETE')
       or has_table_privilege('authenticated', v_table, 'SELECT')
       or has_table_privilege('authenticated', v_table, 'INSERT')
       or has_table_privilege('authenticated', v_table, 'UPDATE')
       or has_table_privilege('authenticated', v_table, 'DELETE') then
      raise exception 'FAIL: anon/authenticated has direct table privileges on %', v_table;
    end if;
    if exists (
      select 1 from pg_policies
      where schemaname = split_part(v_table,'.',1)
        and tablename = split_part(v_table,'.',2)
    ) then
      raise exception 'FAIL: unexpected direct RLS policy exists on internal table %; review before changing', v_table;
    end if;
  end loop;

  -- 3. Admin approval/role RPCs stay SECURITY DEFINER with a fixed search_path
  --    and retain their in-function admin authorization check.
  foreach v_def in array array[
    case when v_admin_seller is not null then pg_get_functiondef(v_admin_seller) end,
    case when v_admin_product is not null then pg_get_functiondef(v_admin_product) end,
    case when v_admin_role is not null then pg_get_functiondef(v_admin_role) end
  ] loop
    if v_def is null then
      raise exception 'FAIL: one or more expected admin RPCs are missing';
    end if;
    if position('SECURITY DEFINER' in upper(v_def)) = 0
       or position('search_path' in lower(v_def)) = 0
       or position('is_marketplace_admin' in lower(v_def)) = 0 then
      raise exception 'FAIL: admin RPC missing SECURITY DEFINER, fixed search_path, or in-function admin check';
    end if;
  end loop;

  -- 4. Preserve anonymous guest checkout deliberately; do not blanket-revoke it.
  v_checkout := to_regprocedure('public.checkout_order_customer(bigint,jsonb,text,text,text,text,text,text,text,text)');
  if v_checkout is null then
    v_checkout := to_regprocedure('public.checkout_order_customer(bigint,jsonb,text,text,text,text,text,text,text)');
  end if;
  if v_checkout is null then
    raise exception 'FAIL: guest checkout RPC signature not found';
  end if;
  if not has_function_privilege('anon', v_checkout, 'EXECUTE') then
    raise exception 'FAIL: anon guest-checkout EXECUTE grant missing; investigate before changing checkout';
  end if;

  -- 5. Preserve anonymous order tracking only with its private rate limiter.
  if v_track is null then
    raise exception 'FAIL: order tracking RPC missing';
  end if;
  v_def := pg_get_functiondef(v_track);
  if position('order_tracking_rate_limits' in lower(v_def)) = 0
     or position('v_attempts > 10' in lower(v_def)) = 0 then
    raise exception 'FAIL: order tracking rate-limit guard not found';
  end if;
  if not has_function_privilege('anon', v_track, 'EXECUTE') then
    raise exception 'FAIL: public order-tracking execute grant missing; investigate before changing tracking';
  end if;

  raise notice 'PASS: Phase 1 read-only security catalog checks completed';
end
$$;
