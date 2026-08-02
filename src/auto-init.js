import { initAccordion } from "./ui/accordion.js";
import { initCharacterCounter } from "./ui/character-counter.js";
import { initConditionalDisplay } from "./ui/conditional-display.js";
import { initDrawer } from "./ui/drawer.js";
import { initDropdown } from "./ui/dropdown.js";
import { initFormValidation } from "./ui/form-validation.js";
import { initModal } from "./ui/modal.js";
import { initPasswordToggle } from "./ui/password-toggle.js";
import { initTabs } from "./ui/tabs.js";
import { initToastRegion } from "./ui/toast.js";

const INITIALIZERS = /* @__PURE__ */ Object.freeze({
  accordion: initAccordion,
  "character-counter": initCharacterCounter,
  "conditional-display": initConditionalDisplay,
  drawer: initDrawer,
  dropdown: initDropdown,
  "form-validation": initFormValidation,
  modal: initModal,
  "password-toggle": initPasswordToggle,
  tabs: initTabs,
  "toast-region": initToastRegion,
});

/** Names recognized by initAll(). */
export const AUTO_INIT_COMPONENTS = /* @__PURE__ */ Object.freeze(Object.keys(INITIALIZERS));

function assertRoot(root) {
  if (!(root instanceof Document || root instanceof DocumentFragment || root instanceof Element)) {
    throw new TypeError("root must be a Document, DocumentFragment, or Element.");
  }
}

function resolveComponentOptions(provided) {
  if (provided === null || typeof provided !== "object" || Array.isArray(provided)) {
    throw new TypeError("componentOptions must be an object.");
  }

  for (const [name, value] of Object.entries(provided)) {
    if (!Object.hasOwn(INITIALIZERS, name)) {
      throw new TypeError(`Unknown auto-init component "${name}".`);
    }

    if (value !== false && (value === null || typeof value !== "object" || Array.isArray(value))) {
      throw new TypeError(`Options for auto-init component "${name}" must be an object or false.`);
    }
  }

  return provided;
}

function getElements(root) {
  const elements = [];

  if (root instanceof Element && root.hasAttribute("data-hjb")) {
    elements.push(root);
  }

  elements.push(...root.querySelectorAll("[data-hjb]"));
  return elements;
}

/**
 * Initializes every explicitly marked component within a root.
 *
 * A root may contain one component name or whitespace-separated component names in data-hjb.
 * Passing false as a component option skips that component during this scan.
 *
 * @param {Document | DocumentFragment | Element} [root]
 * @param {Record<string, object | false>} [componentOptions]
 * @returns {ReadonlyArray<object>}
 */
export function initAll(root = globalThis.document, componentOptions = {}) {
  assertRoot(root);
  const options = resolveComponentOptions(componentOptions);
  const instances = [];

  for (const element of getElements(root)) {
    const names = element.getAttribute("data-hjb").split(/\s+/).filter(Boolean);

    for (const name of names) {
      const initializer = INITIALIZERS[name];

      if (!initializer) {
        throw new TypeError(`Unknown data-hjb component "${name}".`);
      }

      if (options[name] === false) {
        continue;
      }

      instances.push(initializer(element, options[name] ?? {}));
    }
  }

  return Object.freeze(instances);
}
