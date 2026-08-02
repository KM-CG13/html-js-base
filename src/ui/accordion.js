import {
  assertElement,
  ensureId,
  isOwnedByRoot,
  restoreAttributes,
  snapshotAttributes,
} from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { parseBoolean, resolveOptions } from "../core/options.js";
import { createStateReflector } from "../core/state.js";

const COMPONENT = "accordion";
const ROOT_SELECTOR = '[data-hjb="accordion"]';
const ITEM_SELECTOR = "[data-hjb-accordion-item]";
const TRIGGER_SELECTOR = "[data-hjb-accordion-trigger]";
const PANEL_SELECTOR = "[data-hjb-accordion-panel]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  collapsible: true,
  multiple: false,
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  collapsible: {
    dataKey: "hjbAccordionCollapsible",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  multiple: {
    dataKey: "hjbAccordionMultiple",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function belongsToRoot(element, root) {
  return isOwnedByRoot(element, root, ROOT_SELECTOR);
}

function findOwnedElement(item, selector) {
  return Array.from(item.querySelectorAll(selector)).find(
    (element) => element.closest(ITEM_SELECTOR) === item,
  );
}

function resolveIndex(items, target) {
  if (Number.isInteger(target)) {
    return target >= 0 && target < items.length ? target : -1;
  }

  if (target instanceof Element) {
    return items.findIndex(
      (item) => item.item === target || item.trigger === target || item.panel === target,
    );
  }

  return -1;
}

/**
 * Adds accordion behavior to an existing element.
 *
 * @param {Element} root
 * @param {{ collapsible?: boolean, multiple?: boolean }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly options: Readonly<{ collapsible: boolean, multiple: boolean }>, close: (target: number | Element) => boolean, destroy: () => void, isOpen: (target: number | Element) => boolean, open: (target: number | Element) => boolean, toggle: (target: number | Element) => boolean }}
 */
export function initAccordion(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);

  if (existing) {
    return existing;
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const lifecycle = createLifecycle();
  const attributeSnapshots = [];
  const itemElements = Array.from(root.querySelectorAll(ITEM_SELECTOR)).filter((item) =>
    belongsToRoot(item, root),
  );

  if (itemElements.length === 0) {
    throw new TypeError("Accordion requires at least one item.");
  }

  const structures = itemElements.map((item, index) => {
    const trigger = findOwnedElement(item, TRIGGER_SELECTOR);
    const panel = findOwnedElement(item, PANEL_SELECTOR);

    if (!(trigger instanceof HTMLButtonElement)) {
      throw new TypeError(`Accordion item ${index} requires a button trigger.`);
    }

    if (!(panel instanceof HTMLElement)) {
      throw new TypeError(`Accordion item ${index} requires a panel.`);
    }

    return { item, panel, trigger };
  });

  const items = structures.map(({ item, panel, trigger }) => {
    for (const [element, attributes] of [
      [trigger, ["id", "type", "aria-controls", "aria-expanded", "aria-disabled"]],
      [panel, ["id", "aria-labelledby", "hidden"]],
    ]) {
      attributeSnapshots.push(...snapshotAttributes(element, attributes));
    }

    const triggerId = ensureId(trigger, "hjb-accordion-trigger").id;
    const panelId = ensureId(panel, "hjb-accordion-panel").id;

    trigger.type = "button";
    trigger.setAttribute("aria-controls", panelId);
    panel.setAttribute("aria-labelledby", triggerId);

    const expanded = trigger.getAttribute("aria-expanded");

    return {
      initialOpen: expanded === null ? !panel.hidden : expanded === "true",
      item,
      panel,
      state: createStateReflector(item, COMPONENT),
      trigger,
    };
  });

  const openIndexes = new Set();

  function render(index, open) {
    const item = items[index];

    item.trigger.setAttribute("aria-expanded", String(open));
    item.panel.hidden = !open;
    item.state.set(open ? "open" : "closed");

    if (open) {
      openIndexes.add(index);
    } else {
      openIndexes.delete(index);
    }
  }

  function syncDisabledState() {
    items.forEach((item, index) => {
      const isRequiredOpenItem =
        !options.collapsible && openIndexes.size === 1 && openIndexes.has(index);

      if (isRequiredOpenItem) {
        item.trigger.setAttribute("aria-disabled", "true");
      } else {
        item.trigger.removeAttribute("aria-disabled");
      }
    });
  }

  items.forEach((item, index) => {
    const mayOpen = options.multiple || openIndexes.size === 0;
    render(index, item.initialOpen && mayOpen);
  });

  if (!options.collapsible && openIndexes.size === 0) {
    render(0, true);
  }

  syncDisabledState();

  let instance;

  function change(target, open) {
    if (lifecycle.destroyed) {
      return false;
    }

    const index = resolveIndex(items, target);

    if (index === -1 || openIndexes.has(index) === open) {
      return false;
    }

    if (!open && !options.collapsible && openIndexes.size === 1) {
      return false;
    }

    const action = open ? "open" : "close";
    const detail = { index, instance, item: items[index].item };

    if (
      !dispatchComponentEvent(root, COMPONENT, `before-${action}`, {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    const indexesToClose =
      open && !options.multiple ? [...openIndexes].filter((openIndex) => openIndex !== index) : [];

    for (const openIndex of indexesToClose) {
      const closeDetail = {
        index: openIndex,
        instance,
        item: items[openIndex].item,
      };

      if (
        !dispatchComponentEvent(root, COMPONENT, "before-close", {
          cancelable: true,
          detail: closeDetail,
        })
      ) {
        return false;
      }
    }

    for (const openIndex of indexesToClose) {
      render(openIndex, false);
      dispatchComponentEvent(root, COMPONENT, "close", {
        detail: { index: openIndex, instance, item: items[openIndex].item },
      });
    }

    render(index, open);
    syncDisabledState();
    dispatchComponentEvent(root, COMPONENT, action, { detail });

    return true;
  }

  instance = Object.freeze({
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    options,
    close(target) {
      return change(target, false);
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      lifecycle.destroy();
      restoreAttributes(attributeSnapshots);
      items.forEach((item) => item.state.restore());
      instanceStore.delete(root);
    },
    isOpen(target) {
      if (lifecycle.destroyed) {
        return false;
      }

      const index = resolveIndex(items, target);
      return index !== -1 && openIndexes.has(index);
    },
    open(target) {
      return change(target, true);
    },
    toggle(target) {
      const index = resolveIndex(items, target);

      if (index === -1) {
        return false;
      }

      return change(index, !openIndexes.has(index));
    },
  });

  root.addEventListener(
    "click",
    (event) => {
      const trigger = event.target.closest?.(TRIGGER_SELECTOR);

      if (!trigger || !belongsToRoot(trigger, root)) {
        return;
      }

      instance.toggle(trigger);
    },
    { signal: lifecycle.signal },
  );

  instanceStore.set(root, instance);

  return instance;
}
