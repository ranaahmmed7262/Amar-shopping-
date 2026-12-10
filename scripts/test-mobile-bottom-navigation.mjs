import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const classList = (initial = []) => {
  const values = new Set(initial);
  return {
    add: (value) => values.add(value),
    remove: (value) => values.delete(value),
    contains: (value) => values.has(value),
    toggle: (value, force) => {
      const next = force === undefined ? !values.has(value) : Boolean(force);
      if (next) values.add(value); else values.delete(value);
      return next;
    }
  };
};

const actions = ["home", "products", "track", "cart", "account"];
const buttons = actions.map((action) => ({
  dataset: { mobileNav: action },
  classList: classList(action === "home" ? ["is-active"] : []),
  attributes: action === "home" ? { "aria-current": "page" } : {},
  setAttribute(name, value) { this.attributes[name] = value; },
  removeAttribute(name) { delete this.attributes[name]; }
}));
const targets = Object.fromEntries(["homeHero", "products", "publicOrderTracking"].map((id) => [
  id, { id, scrollCalls: [], scrollIntoView(options) { this.scrollCalls.push(options); } }
]));
const navListeners = {};
const nav = {
  classList: classList(),
  querySelectorAll: () => buttons,
  addEventListener: (name, callback) => { navListeners[name] = callback; },
  contains: () => true
};
const body = { classList: classList() };
const clicked = [];
const observerInstances = [];
const mutationObservers = [];
const document = {
  body,
  getElementById(id) {
    if (id === "amarMobileNav") return nav;
    if (id === "cartBtn" || id === "accountBtn") return { click: () => clicked.push(id) };
    return targets[id] ?? null;
  }
};
class IntersectionObserverMock {
  constructor(callback, options) { this.callback = callback; this.options = options; this.observed = []; observerInstances.push(this); }
  observe(target) { this.observed.push(target); }
}
class MutationObserverMock {
  constructor(callback) { this.callback = callback; mutationObservers.push(this); }
  observe() {}
}
const window = { matchMedia: () => ({ matches: false }), IntersectionObserver: IntersectionObserverMock, MutationObserver: MutationObserverMock };
const source = fs.readFileSync(new URL("../mobile-bottom-navigation.js", import.meta.url), "utf8");
vm.runInNewContext(source, {
  document, window,
  IntersectionObserver: IntersectionObserverMock,
  MutationObserver: MutationObserverMock
});

assert.equal(typeof navListeners.click, "function", "navigation click handler is installed");
assert.equal(buttons[0].attributes["aria-current"], "page", "Home is initially selected");

for (const [action, id] of [["home", "homeHero"], ["products", "products"], ["track", "publicOrderTracking"]]) {
  navListeners.click({ target: { closest: () => buttons.find((button) => button.dataset.mobileNav === action) } });
  assert.equal(targets[id].scrollCalls.length, 1, action + " scrolls to its section");
  assert.equal(buttons.find((button) => button.dataset.mobileNav === action).attributes["aria-current"], "page", action + " is selected");
}
navListeners.click({ target: { closest: () => buttons.find((button) => button.dataset.mobileNav === "cart") } });
navListeners.click({ target: { closest: () => buttons.find((button) => button.dataset.mobileNav === "account") } });
assert.deepEqual(clicked, ["cartBtn", "accountBtn"], "Cart and Account reuse existing storefront actions");

const observer = observerInstances[0];
assert.ok(observer, "scroll observer is installed");
observer.callback([{ isIntersecting: true, intersectionRatio: 0.8, target: targets.products }]);
assert.equal(buttons.find((button) => button.dataset.mobileNav === "products").attributes["aria-current"], "page", "scroll observation updates active item");

body.classList.add("menu-open");
mutationObservers[0].callback();
assert.equal(nav.classList.contains("is-obscured"), true, "navigation hides while hamburger drawer is open");
body.classList.remove("menu-open");
mutationObservers[0].callback();
assert.equal(nav.classList.contains("is-obscured"), false, "navigation returns when drawer closes");

console.log("PASS: mobile navigation behavior tests (5 actions, scroll selection, drawer visibility)");
