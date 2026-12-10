/* Additive mobile quick navigation. Uses existing storefront controls and sections. */
(() => {
  const nav = document.getElementById("amarMobileNav");
  if (!nav) return;

  const destinations = {
    home: document.getElementById("homeHero"),
    products: document.getElementById("products"),
    track: document.getElementById("publicOrderTracking")
  };

  const activate = (button) => {
    nav.querySelectorAll("[data-mobile-nav]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      if (selected) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
  };

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("[data-mobile-nav]");
    if (!button) return;
    const action = button.dataset.mobileNav;
    activate(button);

    if (action === "cart") {
      document.getElementById("cartBtn")?.click();
      return;
    }
    if (action === "account") {
      document.getElementById("accountBtn")?.click();
      return;
    }

    const target = destinations[action];
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const menu = document.getElementById("menuTrigger");
  const shade = document.getElementById("sideShade");
  const drawer = document.getElementById("sideDrawer");
  const syncDrawerState = () => {
    const open = document.body.classList.contains("menu-open");
    nav.classList.toggle("is-obscured", open);
  };
  menu?.addEventListener("click", () => requestAnimationFrame(syncDrawerState));
  shade?.addEventListener("click", () => requestAnimationFrame(syncDrawerState));
  drawer?.querySelector("#drawerClose")?.addEventListener("click", () => requestAnimationFrame(syncDrawerState));
})();
