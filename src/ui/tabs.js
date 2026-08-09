import {
  assertElement,
  ensureId,
  isOwnedByRoot,
  restoreAttributes,
  snapshotAttributes,
} from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { getFocusableElements } from "../core/focus.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { resolveOptions } from "../core/options.js";

const COMPONENT = "tabs";
const ROOT_SELECTOR = '[data-hjb="tabs"]';
const LIST_SELECTOR = "[data-hjb-tabs-list]";
const TAB_SELECTOR = "[data-hjb-tabs-tab]";
const PANEL_SELECTOR = "[data-hjb-tabs-panel]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  activation: "automatic",
  orientation: "horizontal",
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  activation: {
    dataKey: "hjbTabsActivation",
    parse: String,
    validate: (value) => value === "automatic" || value === "manual",
  },
  orientation: {
    dataKey: "hjbTabsOrientation",
    parse: String,
    validate: (value) => value === "horizontal" || value === "vertical",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function ownedElements(root, selector) {
  return Array.from(root.querySelectorAll(selector)).filter((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );
}

function resolveIndex(tabs, panels, target) {
  if (Number.isInteger(target)) {
    return target >= 0 && target < tabs.length ? target : -1;
  }

  if (target instanceof Element) {
    const tabIndex = tabs.indexOf(target);
    return tabIndex === -1 ? panels.indexOf(target) : tabIndex;
  }

  return -1;
}

function nextEnabledIndex(tabs, currentIndex, direction) {
  for (let offset = 1; offset <= tabs.length; offset += 1) {
    const index = (currentIndex + direction * offset + tabs.length) % tabs.length;

    if (!tabs[index].disabled) {
      return index;
    }
  }

  return currentIndex;
}

/**
 * Adds tab behavior to an existing element.
 *
 * @param {Element} root
 * @param {{ activation?: "automatic" | "manual", orientation?: "horizontal" | "vertical" }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly options: Readonly<{ activation: string, orientation: string }>, readonly selectedIndex: number, destroy: () => void, select: (target: number | Element) => boolean }}
 */
export function initTabs(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);

  if (existing) {
    return existing;
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const lists = ownedElements(root, LIST_SELECTOR);
  const tabs = ownedElements(root, TAB_SELECTOR);
  const panels = ownedElements(root, PANEL_SELECTOR);

  if (lists.length !== 1) {
    throw new TypeError("Tabs requires exactly one tab list.");
  }

  if (tabs.length === 0 || tabs.length !== panels.length) {
    throw new TypeError("Tabs requires the same non-zero number of tabs and panels.");
  }

  tabs.forEach((tab, index) => {
    if (!(tab instanceof HTMLButtonElement)) {
      throw new TypeError(`Tab ${index} must be a button.`);
    }

    if (!(panels[index] instanceof HTMLElement)) {
      throw new TypeError(`Tab panel ${index} must be an HTMLElement.`);
    }
  });

  if (tabs.every((tab) => tab.disabled)) {
    throw new TypeError("Tabs requires at least one enabled tab.");
  }

  const list = lists[0];
  const lifecycle = createLifecycle();
  const attributeSnapshots = [...snapshotAttributes(list, ["role", "aria-orientation"])];

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    attributeSnapshots.push(
      ...snapshotAttributes(tab, [
        "id",
        "type",
        "role",
        "aria-controls",
        "aria-selected",
        "tabindex",
      ]),
      ...snapshotAttributes(panel, ["id", "role", "aria-labelledby", "hidden", "tabindex"]),
    );
  });

  list.setAttribute("role", "tablist");

  if (options.orientation === "vertical") {
    list.setAttribute("aria-orientation", "vertical");
  } else {
    list.removeAttribute("aria-orientation");
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    const tabId = ensureId(tab, "hjb-tab").id;
    const panelId = ensureId(panel, "hjb-tab-panel").id;

    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panelId);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabId);

    if (getFocusableElements(panel).length === 0) {
      panel.tabIndex = 0;
    }
  });

  let selectedIndex = tabs.findIndex(
    (tab) => tab.getAttribute("aria-selected") === "true" && !tab.disabled,
  );

  if (selectedIndex === -1) {
    selectedIndex = tabs.findIndex((tab) => !tab.disabled);
  }

  function renderSelection(index) {
    selectedIndex = index;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[tabIndex].hidden = !selected;
    });
  }

  function moveFocus(index) {
    tabs.forEach((tab, tabIndex) => {
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });
    tabs[index].focus({ preventScroll: true });
  }

  renderSelection(selectedIndex);

  let instance;

  function select(target) {
    if (lifecycle.destroyed) {
      return false;
    }

    const index = resolveIndex(tabs, panels, target);

    if (index === -1 || tabs[index].disabled || index === selectedIndex) {
      return false;
    }

    const detail = { fromIndex: selectedIndex, instance, toIndex: index };

    if (
      !dispatchComponentEvent(root, COMPONENT, "before-change", {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    renderSelection(index);
    dispatchComponentEvent(root, COMPONENT, "change", { detail });

    return true;
  }

  instance = Object.freeze({
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    options,
    get selectedIndex() {
      return selectedIndex;
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      lifecycle.destroy();
      restoreAttributes(attributeSnapshots);
      instanceStore.delete(root);
    },
    select,
  });

  list.addEventListener(
    "click",
    (event) => {
      const tab = event.target.closest?.(TAB_SELECTOR);

      if (!tab || !isOwnedByRoot(tab, root, ROOT_SELECTOR)) {
        return;
      }

      const index = tabs.indexOf(tab);

      if (index === -1) {
        return;
      }

      moveFocus(index);
      select(index);
    },
    { signal: lifecycle.signal },
  );

  list.addEventListener(
    "keydown",
    (event) => {
      const tab = event.target.closest?.(TAB_SELECTOR);

      if (!tab || !tabs.includes(tab)) {
        return;
      }

      const currentIndex = tabs.indexOf(tab);
      let nextIndex = -1;

      if (
        (options.orientation === "horizontal" && event.key === "ArrowRight") ||
        (options.orientation === "vertical" && event.key === "ArrowDown")
      ) {
        nextIndex = nextEnabledIndex(tabs, currentIndex, 1);
      } else if (
        (options.orientation === "horizontal" && event.key === "ArrowLeft") ||
        (options.orientation === "vertical" && event.key === "ArrowUp")
      ) {
        nextIndex = nextEnabledIndex(tabs, currentIndex, -1);
      } else if (event.key === "Home") {
        nextIndex = tabs.findIndex((candidate) => !candidate.disabled);
      } else if (event.key === "End") {
        nextIndex = tabs.findLastIndex((candidate) => !candidate.disabled);
      } else if (options.activation === "manual" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        select(currentIndex);
        return;
      }

      if (nextIndex === -1) {
        return;
      }

      event.preventDefault();
      moveFocus(nextIndex);

      if (options.activation === "automatic") {
        select(nextIndex);
      }
    },
    { signal: lifecycle.signal },
  );

  list.addEventListener(
    "focusout",
    (event) => {
      if (!(event.relatedTarget instanceof Node) || !list.contains(event.relatedTarget)) {
        tabs.forEach((tab, index) => {
          tab.tabIndex = index === selectedIndex ? 0 : -1;
        });
      }
    },
    { signal: lifecycle.signal },
  );

  instanceStore.set(root, instance);

  return instance;
}
