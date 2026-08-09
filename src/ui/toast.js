import { assertElement, restoreAttributes, snapshotAttributes } from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { parseBoolean, parseNumber, resolveOptions } from "../core/options.js";

const COMPONENT = "toast";
const TONES = /* @__PURE__ */ new Set(["error", "info", "success", "warning"]);

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  dismissLabel: "Dismiss notification",
  duration: 5000,
  maxVisible: 3,
  pauseOnInteraction: true,
  politeness: "polite",
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  dismissLabel: {
    dataKey: "hjbToastDismissLabel",
    parse: String,
    validate: (value) => typeof value === "string" && value.length > 0,
  },
  duration: {
    dataKey: "hjbToastDuration",
    parse: parseNumber,
    validate: (value) => Number.isFinite(value) && value >= 0,
  },
  maxVisible: {
    dataKey: "hjbToastMaxVisible",
    parse: parseNumber,
    validate: (value) => Number.isInteger(value) && value > 0,
  },
  pauseOnInteraction: {
    dataKey: "hjbToastPauseOnInteraction",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  politeness: {
    dataKey: "hjbToastPoliteness",
    parse: String,
    validate: (value) => value === "off" || value === "polite" || value === "assertive",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function resolveToastOptions(regionOptions, provided) {
  if (provided === null || typeof provided !== "object" || Array.isArray(provided)) {
    throw new TypeError("toast options must be an object.");
  }

  const allowed = new Set(["dismissible", "duration", "tone"]);

  for (const name of Object.keys(provided)) {
    if (!allowed.has(name)) {
      throw new TypeError(`Unknown toast option "${name}".`);
    }
  }

  const resolved = {
    dismissible: provided.dismissible ?? true,
    duration: provided.duration ?? regionOptions.duration,
    tone: provided.tone ?? "info",
  };

  if (typeof resolved.dismissible !== "boolean") {
    throw new TypeError('Invalid value for toast option "dismissible".');
  }

  if (!Number.isFinite(resolved.duration) || resolved.duration < 0) {
    throw new TypeError('Invalid value for toast option "duration".');
  }

  if (!TONES.has(resolved.tone)) {
    throw new TypeError('Invalid value for toast option "tone".');
  }

  return Object.freeze(resolved);
}

/**
 * Initializes a live region that can create and manage toast notifications.
 *
 * @param {Element} region
 * @param {{ dismissLabel?: string, duration?: number, maxVisible?: number, pauseOnInteraction?: boolean, politeness?: "off" | "polite" | "assertive" }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly options: object, readonly size: number, destroy: () => void, dismissAll: () => void, show: (message: string, options?: { dismissible?: boolean, duration?: number, tone?: "error" | "info" | "success" | "warning" }) => object | null }}
 */
export function initToastRegion(region, providedOptions = {}) {
  assertElement(region, "region");

  const existing = instanceStore.get(region);

  if (existing) {
    return existing;
  }

  const options = Object.freeze(
    resolveOptions(region, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const attributeSnapshots = snapshotAttributes(region, [
    "aria-atomic",
    "aria-live",
    "aria-relevant",
  ]);
  const lifecycle = createLifecycle();
  const records = [];
  let instance;

  region.setAttribute("aria-atomic", "false");
  region.setAttribute("aria-live", options.politeness);
  region.setAttribute("aria-relevant", "additions text");

  function removeRecord(record, reason, cancelable = true, shouldDispatch = true) {
    if (record.dismissed) {
      return false;
    }

    const detail = { instance, reason, toast: record.publicToast };

    if (
      cancelable &&
      !dispatchComponentEvent(region, COMPONENT, "before-dismiss", {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    record.dismissed = true;
    record.lifecycle.destroy();
    record.element.remove();
    const index = records.indexOf(record);

    if (index !== -1) {
      records.splice(index, 1);
    }

    if (shouldDispatch) {
      dispatchComponentEvent(region, COMPONENT, "dismiss", { detail });
    }

    return true;
  }

  function show(message, providedToastOptions = {}) {
    if (lifecycle.destroyed) {
      return null;
    }

    if (typeof message !== "string" || message.length === 0) {
      throw new TypeError("Toast message must be a non-empty string.");
    }

    const toastOptions = resolveToastOptions(options, providedToastOptions);
    const element = region.ownerDocument.createElement("div");
    const messageElement = region.ownerDocument.createElement("span");
    const toastLifecycle = createLifecycle();
    const pauseReasons = new Set();
    let remaining = toastOptions.duration;
    let timer = null;
    let timerStartedAt = 0;

    element.dataset.hjbToast = "";
    element.dataset.hjbToastTone = toastOptions.tone;
    messageElement.dataset.hjbToastMessage = "";
    messageElement.textContent = message;
    element.append(messageElement);

    if (toastOptions.dismissible) {
      const dismissButton = region.ownerDocument.createElement("button");
      dismissButton.type = "button";
      dismissButton.dataset.hjbToastDismiss = "";
      dismissButton.setAttribute("aria-label", options.dismissLabel);
      dismissButton.textContent = "×";
      element.append(dismissButton);
    }

    const record = {
      dismissed: false,
      element,
      lifecycle: toastLifecycle,
      publicToast: null,
    };

    function stopTimer() {
      if (timer === null) {
        return;
      }

      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, remaining - (Date.now() - timerStartedAt));
    }

    function startTimer() {
      if (remaining === 0 || pauseReasons.size > 0 || record.dismissed) {
        return;
      }

      timerStartedAt = Date.now();
      timer = setTimeout(() => removeRecord(record, "timeout"), remaining);
    }

    function pause(reason) {
      pauseReasons.add(reason);
      stopTimer();
    }

    function resume(reason) {
      pauseReasons.delete(reason);

      if (pauseReasons.size === 0) {
        startTimer();
      }
    }

    record.publicToast = Object.freeze({
      element,
      get isDismissed() {
        return record.dismissed;
      },
      options: toastOptions,
      dismiss() {
        return removeRecord(record, "api");
      },
    });

    const detail = { instance, message, options: toastOptions, toast: record.publicToast };

    if (
      !dispatchComponentEvent(region, COMPONENT, "before-show", {
        cancelable: true,
        detail,
      })
    ) {
      toastLifecycle.destroy();
      return null;
    }

    if (records.length >= options.maxVisible) {
      removeRecord(records[0], "overflow");
    }

    records.push(record);
    region.append(element);

    element.addEventListener(
      "click",
      (event) => {
        if (event.target.closest?.("[data-hjb-toast-dismiss]")) {
          removeRecord(record, "control");
        }
      },
      { signal: toastLifecycle.signal },
    );

    if (options.pauseOnInteraction) {
      element.addEventListener("pointerenter", () => pause("pointer"), {
        signal: toastLifecycle.signal,
      });
      element.addEventListener("pointerleave", () => resume("pointer"), {
        signal: toastLifecycle.signal,
      });
      element.addEventListener("focusin", () => pause("focus"), {
        signal: toastLifecycle.signal,
      });
      element.addEventListener(
        "focusout",
        (event) => {
          if (!(event.relatedTarget instanceof Node) || !element.contains(event.relatedTarget)) {
            resume("focus");
          }
        },
        { signal: toastLifecycle.signal },
      );
    }

    toastLifecycle.addCleanup(stopTimer);
    startTimer();
    dispatchComponentEvent(region, COMPONENT, "show", { detail });

    return record.publicToast;
  }

  instance = Object.freeze({
    element: region,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    options,
    get size() {
      return records.length;
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      for (const record of [...records]) {
        removeRecord(record, "destroy", false, false);
      }

      lifecycle.destroy();
      restoreAttributes(attributeSnapshots);
      instanceStore.delete(region);
    },
    dismissAll() {
      for (const record of [...records]) {
        removeRecord(record, "all");
      }
    },
    show,
  });

  instanceStore.set(region, instance);

  return instance;
}
