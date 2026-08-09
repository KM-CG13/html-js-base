import {
  initAccordion,
  initConditionalDisplay,
  initDrawer,
  initDropdown,
  initTabs,
  initToastRegion,
} from "../src/index.js";

function requireElement(root, selector) {
  const element = root.querySelector(selector);

  if (!element) {
    throw new TypeError(`Integration fixture requires ${selector}.`);
  }

  return element;
}

export function mountIntegration(root = document) {
  const events = new AbortController();
  const status = requireElement(root, "#integration-status");
  const drawerTrigger = requireElement(root, "#site-menu-open");
  const form = requireElement(root, "#integration-form");
  const components = Object.freeze({
    accordion: initAccordion(requireElement(root, '[data-hjb="accordion"]')),
    conditionalDisplay: initConditionalDisplay(
      requireElement(root, '[data-hjb="conditional-display"]'),
    ),
    drawer: initDrawer(requireElement(root, 'dialog[data-hjb="drawer"]')),
    dropdown: initDropdown(requireElement(root, '[data-hjb="dropdown"]')),
    tabs: initTabs(requireElement(root, '[data-hjb="tabs"]')),
    toast: initToastRegion(requireElement(root, '[data-hjb="toast-region"]')),
  });
  let destroyed = false;

  drawerTrigger.addEventListener("click", () => components.drawer.open(), {
    signal: events.signal,
  });
  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      components.toast.show("通知設定を保存しました", { tone: "success" });
    },
    { signal: events.signal },
  );

  status.textContent = `${Object.keys(components).length}コンポーネントを初期化しました。`;

  return Object.freeze({
    components,
    destroy() {
      if (destroyed) {
        return;
      }

      destroyed = true;
      events.abort();

      for (const component of Object.values(components).reverse()) {
        component.destroy();
      }

      status.textContent = "統合UIを破棄しました。";
    },
    get isDestroyed() {
      return destroyed;
    },
  });
}

export const integration = mountIntegration();
