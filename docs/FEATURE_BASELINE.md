# Amar Shopping — Protected Feature Baseline

Baseline started from `main` commit `14063d0539e55d3b63b06bb83ced6eab069e11ce` (2026-11-09) and refreshed against production `main` commit `5ddde4e991a91843f7408a33b4658a3befdbd5d6` on 2026-12-11.

## Protection rule

Existing production features are protected. A future change must be additive by default. No existing feature, route, UI control, database object, policy, RPC, authentication flow, payment behavior, or customer/admin data may be removed, replaced, renamed, or materially changed without the owner's explicit, change-specific approval.

A general request to add a feature is not approval to modify unrelated existing behavior.

## Feature inventory

The current repository is a Bengali-first, Bangladesh-focused multi-vendor storefront. The following feature groups are present in the current source/repository history and must be retained:

- Storefront shell, branding, responsive layout, navigation and hamburger menu
- Bengali/English language selection and storefront content
- Product catalogue, product cards/details, categories, search and filters
- Cart, checkout, stock validation and order placement
- Cash on Delivery and manual bKash/Nagad payment selection
- Customer signup/login, session and profile handling
- Customer order history and order tracking
- Seller applications, seller approval and seller product submission/image upload
- Admin private entry, password login and email OTP verification
- Admin dashboard, navigation and All-in-One / Master Control settings
- Admin product, category, order, customer, seller and store-management controls
- Order status history, customer order updates, realtime order subscriptions and polling
- Supabase Auth, database, Storage, RPC and Row Level Security integration
- SEO metadata, robots.txt and sitemap.xml
- Capacitor Android app configuration and Android release workflow

## Source-level sentinels

The current baseline includes these implementation anchors. The CI guard checks that the anchors remain present; this is a regression tripwire, not proof that every feature works end-to-end.

- `adminOtpVerifiedUserId` — admin OTP verification state
- `privateLogo` and `admin-reveal` — private admin entry gesture
- `email-otp/status` — server-side OTP status check
- `track_order_by_phone` — customer order tracking
- `amar-admin-orders-live` — realtime admin order channel
- `loadAdminOrders` — admin order refresh path
- `All-in-One` and `Master Control` — master control UI labels

## Known backend data inventory (read-only audit)

Previously observed Supabase objects include:

Tables observed in the latest read-only audit: `admin_email_otp_challenges`, `app_settings`, `customer_messages`, `order_items`, `order_status_history`, `orders`, `products`, `seller_applications`, `seller_commissions`, `users`, `affiliate_products`, `affiliate_integrations`, `team_admin_members`, `team_order_tasks`, `team_order_task_events`, `team_member_events`, `team_tool_permissions`, `maya_ai_audit_logs`, `maya_ai_approval_requests`, and `maya_ai_rate_limits`. Also observed the private `order_tracking_rate_limits` table.

Important existing integrations include order-status history, realtime publication for orders and order_status_history, and the orders status-history trigger.

Latest point-in-time read-only row counts (2026-12-11): `products` 54 (all approved); `orders` 10 (7 delivered, 3 cancelled; 7 paid, 3 unpaid); `users` 2 (1 admin, 1 customer); `seller_applications` 0; `team_admin_members` 1 approved; `team_order_tasks` 10; `order_status_history` 29; `maya_ai_audit_logs` 22. Counts may change after this snapshot.

**Do not treat this document as permission to modify the database.** Any schema, data, RLS, Auth, RPC, Storage, Edge Function, or payment change needs a separate impact review and explicit approval.

## Verification status and limitations

- Baseline commit and source anchors were inspected.
- Read-only Supabase audit completed on 2026-12-11; no database or Edge Function was changed.
- GitHub CI now checks storefront/admin module syntax, mobile navigation behavior, and storefront/admin feature contracts.
- JavaScript syntax and source-anchor checks are introduced by the companion CI workflow.
- Static checks do not prove browser behavior, payment settlement, email delivery, permissions, or full customer/admin journeys.
- Supabase advisors currently report two anon-callable SECURITY DEFINER RPC signatures (`checkout_order_customer` and `track_order_by_phone`), 27 authenticated-callable SECURITY DEFINER functions, leaked-password protection disabled, three multiple-permissive-policy warnings, five RLS-enabled tables without policies (including private/internal tables), eight unindexed foreign keys, and six unused indexes. These findings require function/policy-by-policy impact review; no automatic privilege changes were made.
- Before every production release, run the staging and end-to-end checklist in `docs/RELEASE_GATES.md`.
- If a test cannot be run, mark it **NOT VERIFIED**; never report it as passed.

## Recovery

Keep the last known-good production commit and deployment identifiable. If a release fails, stop further rollout, restore the previous known-good release, and investigate. Never clear production data or build caches as a routine recovery step.
