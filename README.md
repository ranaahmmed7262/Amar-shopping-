# Amar Shopping

Bangladesh-focused Bengali-first multi-vendor marketplace using Bangladeshi taka (৳), Supabase Auth, Postgres, Storage and Edge Functions.

## Production URL and source

- Live storefront: https://amar-shopping-bd-live.onrender.com/
- GitHub: https://github.com/ranaahmmed7262/Amar-shopping-
- Render: static site `amar-shopping-bd-live`, deployed from `main`; manual deploy is currently used (auto-deploy disabled).
- Supabase: project `amar-shopping` (`awqnglmraehpxyhezhdx`).

## Implemented storefront

- Bengali-first responsive storefront with English and other Google Translate language choices.
- Product catalogue, search, category filters, brand/colour/size/discount filters, price range and sorting.
- Product details, wishlist, persistent cart, stock-checked checkout and order confirmation.
- Customer registration/login, profile editing, password change/reset, own order history and support chat.
- Public order tracking by order ID plus order phone, with status history and courier/tracking details.
- Seller application, admin approval and seller product submission with image upload.
- COD and manual bKash/Nagad/Rocket payment selection; payment status is recorded by admin.
- Responsive campaign/collection cards, promotional banners, scroll progress, back-to-top and mobile quick navigation.

## Admin and team operations

- Private admin entry, password login and 6-digit email OTP verification.
- Admin overview, orders, order history, customer support, customer directory, active/deactive status and CSV export.
- Product approval, all products, category/attribute management and seller application review.
- Website/contact/banner, payment/delivery, roles, commissions and order report controls.
- Dedicated order management dashboard with filters, tracking/courier fields and CSV export.
- CEO-controlled team membership, permissions, task assignments, stepwise internal handoffs and audit history.
- Internal team task stages are separate from customer order status.
- Maya is an admin-only, OTP-verified, rate-limited, audited **built-in rules/FAQ assistant**. It does not use a paid generative AI provider and does not execute site changes.

## Current production data snapshot (read-only audit, 2026-12-11)

- Products: 54 approved.
- Orders: 10 total; 7 delivered and paid, 3 cancelled and unpaid.
- User profiles: 1 admin and 1 customer.
- Seller applications: 0.
- Approved team members: 1.
- The counts are a point-in-time audit, not a promise of current totals.

## Important operating limitations

- bKash/Nagad/Rocket are manual payment choices only; no live merchant gateway, automatic settlement or payment callback is configured.
- Courier booking/label generation and courier webhooks are not configured; courier name/tracking fields are maintained manually.
- SMS/WhatsApp automation and seller payout transfers are not configured.
- Google indexing depends on Google Search Console and Google's own crawl/index decisions.
- The live custom domain has not been configured; keep the Render URL unchanged.
- Maya uses deterministic built-in responses, not unrestricted ChatGPT-like generative answers.
- Browser end-to-end tests against production accounts, real payment settlement, OTP email delivery and courier integrations have not been performed as part of the static CI checks.

## Security and release policy

- Keep Supabase service-role/secret keys out of browser code; only the public publishable key belongs in the frontend.
- Preserve the existing admin OTP, Supabase RLS, customer ownership rules, seller restrictions and checkout safeguards.
- Do not change production database schema/data, RLS, Auth, Edge Functions, payment behavior, dependencies or deployment configuration without a specific owner-approved change.
- Every production release requires the separate explicit approval described in `CHANGE_APPROVAL_POLICY.md` and the checks in `docs/RELEASE_GATES.md`.
- GitHub Actions runs the source regression guard, mobile navigation behavior test and storefront contract tests.

## Development checks

```bash
node scripts/guard-storefront.mjs
npm run test:mobile-nav
npm run test:storefront-contracts
```
