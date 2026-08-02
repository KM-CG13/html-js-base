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
import { parseNumber, resolveOptions } from "../core/options.js";

const COMPONENT = "character-counter";
const ROOT_SELECTOR = '[data-hjb="character-counter"]';
const INPUT_SELECTOR = "[data-hjb-character-counter-input]";
const OUTPUT_SELECTOR = "[data-hjb-character-counter-output]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  maximum: null,
  template: "{count} / {maximum}",
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  maximum: {
    dataKey: "hjbCharacterCounterMaximum",
    parse: parseNumber,
    validate: (value) => value === null || (Number.isInteger(value) && value >= 0),
  },
  template: {
    dataKey: "hjbCharacterCounterTemplate",
    parse: String,
    validate: (value) =>
      typeof value === "string" &&
      ["{count}", "{maximum}", "{remaining}"].some((token) => value.includes(token)),
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function renderTemplate(template, count, maximum) {
  return template
    .replaceAll("{count}", String(count))
    .replaceAll("{maximum}", String(maximum))
    .replaceAll("{remaining}", String(maximum - count));
}

/**
 * Adds a UTF-16 code-unit character counter to an input or textarea.
 *
 * @param {Element} root
 * @param {{ maximum?: number | null, template?: string }} [providedOptions]
 * @returns {{ readonly count: number, readonly element: Element, readonly isDestroyed: boolean, readonly maximum: number, readonly options: object, readonly remaining: number, destroy: () => void, update: () => boolean }}
 */
export function initCharacterCounter(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);
  if (existing) return existing;

  const input = Array.from(root.querySelectorAll(INPUT_SELECTOR)).find((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );
  const output = Array.from(root.querySelectorAll(OUTPUT_SELECTOR)).find((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );

  if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)) {
    throw new TypeError("Character Counter requires an input or textarea.");
  }
  if (!(output instanceof HTMLElement)) {
    throw new TypeError("Character Counter requires an output element.");
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const nativeMaximum = input.maxLength;
  const maximum = options.maximum ?? (nativeMaximum >= 0 ? nativeMaximum : null);

  if (maximum === null) {
    throw new TypeError("Character Counter requires a maximum option or maxlength attribute.");
  }

  const lifecycle = createLifecycle();
  const snapshots = [
    ...snapshotAttributes(input, ["aria-describedby", "maxlength"]),
    ...snapshotAttributes(output, ["aria-live", "id"]),
  ];
  const outputText = output.textContent;
  const outputId = ensureId(output, "hjb-character-counter").id;
  const describedBy = new Set(
    (input.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean),
  );
  let count = input.value.length;
  let instance;

  describedBy.add(outputId);
  input.setAttribute("aria-describedby", [...describedBy].join(" "));
  input.maxLength = maximum;
  output.setAttribute("aria-live", "polite");

  function update() {
    if (lifecycle.destroyed) return false;
    const previousCount = count;
    count = input.value.length;
    output.textContent = renderTemplate(options.template, count, maximum);
    root.dataset.hjbCharacterCounterState = count > maximum ? "exceeded" : "valid";

    if (count !== previousCount) {
      dispatchComponentEvent(root, COMPONENT, "update", {
        detail: { count, instance, maximum, remaining: maximum - count },
      });
    }
    return true;
  }

  const rootStateSnapshot = snapshotAttributes(root, ["data-hjb-character-counter-state"]);
  instance = Object.freeze({
    get count() {
      return count;
    },
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    maximum,
    options,
    get remaining() {
      return maximum - count;
    },
    destroy() {
      if (lifecycle.destroyed) return;
      lifecycle.destroy();
      restoreAttributes(snapshots);
      restoreAttributes(rootStateSnapshot);
      output.textContent = outputText;
      instanceStore.delete(root);
    },
    update,
  });

  update();
  input.addEventListener("input", update, { signal: lifecycle.signal });
  input.form?.addEventListener(
    "reset",
    () => {
      queueMicrotask(() => {
        if (!lifecycle.destroyed) update();
      });
    },
    { signal: lifecycle.signal },
  );
  instanceStore.set(root, instance);
  return instance;
}
