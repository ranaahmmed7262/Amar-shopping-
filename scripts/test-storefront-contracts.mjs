import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const html = read("index.html");
const modules = {
  "customer-account-dashboard.js": [
    "mountAmarShoppingCustomerDashboard", "cadProfileForm", "cadTrackingRefresh",
    "cadPasswordForm", "signOut"
  ],
  "customer-management-dashboard.js": [
    "mountAmarShoppingCustomerDashboard", "adminOtpVerified", "amcExport",
    "admin_set_customer_status"
  ],
  "order-management-dashboard.js": [
    "mountAmarShoppingOrderDashboard", "aomDateFrom", "aomPaymentFilter",
    "aomTracking", "order_status_history"
  ],
  "admin-team-management.js": [
    "mountAmarShoppingTeamManager", "mountAmarShoppingTeamStaff",
    "orders.view_assigned", "orders.work.update", "orders.work.forward",
    "team_forward_order_task", "Customer Order Status / Payment Status"
  ],
  "admin-command-center.js": [
    "All-in-One", "Master Operations", "installCommandPalette",
    "amar-admin-favorites-v3"
  ],
  "mobile-bottom-navigation.js": [
    "amarMobileNav", "IntersectionObserver", "prefers-reduced-motion"
  ]
};

for (const [file, anchors] of Object.entries(modules)) {
  const source = read(file);
  for (const anchor of anchors) {
    assert.ok(source.includes(anchor), file + " missing required behavior anchor: " + anchor);
  }
  assert.ok(html.includes("./" + file), "index.html does not load " + file);
}

const requiredIds = [
  "homeHero", "products", "productDetail", "wishlistSection", "cartBtn",
  "accountBtn", "menuTrigger", "sideDrawer", "publicOrderTracking",
  "publicOrderTrackForm", "dashboard", "dashContent", "adminOverview",
  "adminMenuSettings", "adminMasterControl", "platformControlCenter",
  "adminHealth", "roleManager", "commissionReport", "pendingProducts",
  "manageProducts", "categoryManager", "pendingSellers", "siteSettingsForm",
  "adminDelivery", "customerList", "adminChats", "allOrders", "mayaAIManager",
  "mayaAiChatForm", "mayaAiApprovalForm"
];
for (const id of requiredIds) {
  assert.match(html, new RegExp("\\bid=[\"']" + id + "[\"']"), "Missing storefront/admin section: " + id);
}

const requiredText = [
  "pattern=\"[0-9]{6}\"", "maxlength=\"6\"", "track_order_by_phone",
  "checkout_order_customer", "amar-admin-orders-live", "Master Control",
  "Free Mode", "maya-ai-assistant", "commissionReport", "adminTeamManager",
  "data-mobile-nav=\"home\"", "data-mobile-nav=\"products\"",
  "data-mobile-nav=\"track\"", "data-mobile-nav=\"cart\"",
  "data-mobile-nav=\"account\""
];
for (const value of requiredText) assert.ok(html.includes(value), "Missing protected contract: " + value);

assert.doesNotMatch(html, /sb_secret_[A-Za-z0-9_-]+|service_role_key\s*=/i,
  "A Supabase secret/service-role key must never be embedded in browser HTML");
assert.ok(read("robots.txt").includes("Sitemap:"), "robots.txt must reference the sitemap");
assert.ok(read("sitemap.xml").includes("<urlset"), "sitemap.xml must be valid XML sitemap content");

const cssAnchors = [
  "amar-side-campaign", "amar-campaign-controls", "amar-home-discovery",
  "hero-orbit", "hero-float-card", "amar-promo-banner"
];
for (const anchor of cssAnchors) assert.ok(html.includes(anchor), "Missing campaign/visual system anchor: " + anchor);

console.log("PASS: storefront contracts (customer, seller, admin, team, order, security, SEO, campaigns)");
