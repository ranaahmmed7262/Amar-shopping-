# Amar Shopping — Production Capability Audit

Audit date: 2026-12-11  
Live URL: https://amar-shopping-bd-live.onrender.com/  
Production source branch: `main`

## Verified source capabilities

The current storefront source and loaded modules include:

- Bengali-first responsive marketplace, language selector, category tiles, campaign banners, search, category/brand/color/size/discount/price filters, sorting, product details, wishlist, cart and stock-checked checkout.
- Customer signup/login, profile, order list/tracking, support chat, password change and email reset link.
- Seller application, admin review, seller product submission and image upload.
- Private Admin entry, password login, six-digit email OTP verification, Admin dashboard, product/category/seller/customer/order controls, finance/report sections and platform-control links.
- Dedicated order desk with date/payment/status filters, CSV export, tracking fields, status history and customer chat.
- Customer register with search, active/deactive controls and CSV export.
- Internal team membership, CEO-controlled tool permissions, order task assignment, stepwise handoffs and audit events. Internal task status is separate from customer order status.
- Maya Admin Assistant: built-in rules/FAQ Free Mode, admin + verified OTP gate, owner-only approval decisions, audit logging and 12 requests/minute rate limiting.
- Sitemap, robots.txt, Google verification metadata, Android Capacitor configuration and Android build workflow.
- Responsive mobile quick navigation: Home, Products, Track, Cart and Account.

## Read-only production snapshot

Counts observed during the audit; these are point-in-time values and can change:

| Resource | Count |
|---|---:|
| Users | 2 (1 admin, 1 customer) |
| Approved products | 54 |
| Orders | 10 |
| Delivered orders | 7 |
| Cancelled orders | 3 |
| Paid orders | 7 |
| Unpaid orders | 3 |
| Order status history rows | 29 |
| Team order tasks | 10 |
| Approved team members | 1 |
| Maya audit log rows | 22 |

No customer names, email addresses, phone numbers, order contents or secrets are included in this report.

## External services and operational boundaries

- Hosting: Render Static Site, existing URL retained. Auto-deploy is disabled; releases are manually triggered.
- Data/Auth/Storage: Supabase project. The browser uses a publishable key; no service-role key is present in the storefront HTML.
- Admin email OTP is implemented through the existing `amar-shopping` Edge Function and the six-digit OTP UI.
- Maya runs in built-in rules mode; it does not call a paid generative AI API and does not perform website/database changes automatically.
- bKash/Nagad/Rocket are payment-method selections/manual verification paths. No live merchant payment gateway or payment callback was evidenced in the code.
- Courier name, tracking number and tracking note fields exist; no external courier API integration was evidenced.
- No seller payout/bank-transfer automation was evidenced.
- Google Search Console verification metadata exists; indexing outcomes are controlled by Google and are not guaranteed by source changes.

## Security and performance observations

Supabase advisors returned these findings during the audit:

- Two public/anon-executable SECURITY DEFINER RPC findings: the checkout RPC and phone-based order tracking RPC. These may be intentional public workflows, but their function bodies and grants require a separate security review before changing permissions.
- Twenty-seven authenticated-executable SECURITY DEFINER function findings. These require per-function authorization review; a blanket revoke could break checkout, admin, team and customer features.
- Leaked-password protection is disabled in Supabase Auth.
- Three multiple-permissive-policy performance warnings.
- Eight foreign-key indexes are reported missing.
- Five RLS-enabled tables without policies are reported; these include private/OTP/Maya tables. Their access model must be reviewed rather than adding broad policies.
- Six indexes are reported unused. Do not remove them solely from a low-traffic snapshot.

These are review items, not proof of an exploitable vulnerability. No RLS, RPC, Auth, Storage, schema, secret, customer, product or order data was changed during this audit.

## Verification boundaries

- GitHub Actions run #297 passed the source regression guard, external JavaScript syntax checks, inline JavaScript syntax checks, mobile navigation behavior tests and storefront feature contract tests.
- Static tests confirm expected source contracts are present; they do not prove real-browser rendering, live customer/admin journeys, payment settlement, email deliverability, courier handoff or Android installation.
- A live browser smoke test was not available in this execution environment. The Render deployment status was verified as live for the previously merged mobile-navigation commit; this audit branch has not been deployed.
- Before integrating additional runtime changes, use an isolated staging environment and safe test accounts. Do not use production customer/order records for destructive testing.

## Release and recovery rules

- Keep the existing URL and production branch.
- Preserve the existing admin OTP, checkout, RLS, products, orders and customer records.
- Any change to database grants, policies, RPCs, auth settings, payment providers or customer data needs a specific reviewed change and safe staging verification.
- Keep the known-good production commit/deploy identifiable; Render rollback should target the previous live deploy if a future release fails.
