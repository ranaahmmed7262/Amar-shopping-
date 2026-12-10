/* Additive mobile quick navigation. Existing storefront actions remain authoritative. */
(() => {
  "use strict";
  const nav = document.getElementById("amarMobileNav");
  if (!nav) return;

  const destinations = {
    home: document.getElementById("homeHero"),
    products: document.getElementById("products"),
    track: document.getElementById("publicOrderTracking")
  };
  const buttons = [...nav.querySelectorAll("[data-mobile-nav]")];

  const activate = (action) => {
    buttons.forEach((button) => {
      const selected = button.dataset.mobileNav === action;
      button.classList.toggle("is-active", selected);
      if (selected) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  };

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-mobile-nav]");
    if (!button || !nav.contains(button)) return;
    const action = button.dataset.mobileNav;

    if (action === "cart") {
      document.getElementById("cartBtn")?.click();
      return;
    }
    if (action === "account") {
      document.getElementById("accountBtn")?.click();
      return;
    }

    const target = destinations[action];
    if (!target) return;
    activate(action);
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  });

  // Keep the selected destination in sync when customers scroll normally.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id === "homeHero") activate("home");
      if (visible?.target?.id === "products") activate("products");
      if (visible?.target?.id === "publicOrderTracking") activate("track");
    }, { rootMargin: "-18% 0px -58% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    Object.values(destinations).forEach((section) => section && observer.observe(section));
  }

  // Hide the bottom bar while the existing hamburger drawer is open.
  const syncDrawerState = () => {
    nav.classList.toggle("is-obscured", document.body.classList.contains("menu-open"));
  };
  syncDrawerState();
  if ("MutationObserver" in window) {
    new MutationObserver(syncDrawerState).observe(document.body, {
      attributes: true,
      attributeFilter: ["class"]
    });
  }
})();
