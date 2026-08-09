import { assertElement, ensureId, restoreAttributes, snapshotAttributes } from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { parseBoolean, resolveOptions } from "../core/options.js";

const COMPONENT = "form-validation";
const ERROR_SELECTOR = "[data-hjb-form-error-for]";
const STATUS_SELECTOR = "[data-hjb-form-status]";
const SUMMARY_SELECTOR = "[data-hjb-form-summary]";
const SUMMARY_LIST_SELECTOR = "[data-hjb-form-summary-list]";
const SUBMIT_SELECTOR =
  'button:not([type]), button[type="submit"], input[type="submit"], input[type="image"]';

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  focusInvalid: true,
  invalidMessage: "Please correct {count} invalid field(s).",
  preventDoubleSubmit: true,
  validateOnBlur: true,
  validateOnInput: true,
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  focusInvalid: {
    dataKey: "hjbFormValidationFocusInvalid",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  invalidMessage: {
    dataKey: "hjbFormValidationInvalidMessage",
    parse: String,
    validate: (value) => typeof value === "string" && value.length > 0,
  },
  preventDoubleSubmit: {
    dataKey: "hjbFormValidationPreventDoubleSubmit",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  validateOnBlur: {
    dataKey: "hjbFormValidationValidateOnBlur",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  validateOnInput: {
    dataKey: "hjbFormValidationValidateOnInput",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function isFormControl(element) {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function isValidationCandidate(element) {
  if (element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
    return true;
  }

  return (
    element instanceof HTMLInputElement &&
    !["button", "hidden", "image", "reset", "submit"].includes(element.type)
  );
}

function getLabel(record) {
  const label = record.fields.flatMap((field) => Array.from(field.labels ?? []))[0];

  return label?.textContent.trim() || record.field.name || record.field.id;
}

function appendDescribedBy(element, id) {
  const tokens = new Set(
    (element.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean),
  );
  tokens.add(id);
  element.setAttribute("aria-describedby", [...tokens].join(" "));
}

function formatCountMessage(template, count) {
  return template.replaceAll("{count}", String(count));
}

/**
 * Adds native constraint validation feedback and submission state management to a form.
 *
 * @param {Element} form
 * @param {{ focusInvalid?: boolean, invalidMessage?: string, preventDoubleSubmit?: boolean, validateOnBlur?: boolean, validateOnInput?: boolean }} [providedOptions]
 * @returns {{ readonly element: HTMLFormElement, readonly isDestroyed: boolean, readonly isSubmitting: boolean, readonly options: object, clearError: (field: Element) => boolean, destroy: () => void, resetSubmitting: () => boolean, setError: (field: Element, message: string) => boolean, validate: () => boolean, validateField: (field: Element) => boolean }}
 */
export function initFormValidation(form, providedOptions = {}) {
  assertElement(form, "form");

  if (!(form instanceof HTMLFormElement)) {
    throw new TypeError("form must be an HTMLFormElement.");
  }

  const existing = instanceStore.get(form);

  if (existing) {
    return existing;
  }

  const options = Object.freeze(
    resolveOptions(form, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const lifecycle = createLifecycle();
  const formSnapshots = snapshotAttributes(form, ["aria-busy", "novalidate"]);
  const submitControls = Array.from(form.querySelectorAll(SUBMIT_SELECTOR));
  const submitSnapshots = submitControls.flatMap((control) =>
    snapshotAttributes(control, ["aria-disabled"]),
  );
  const allControls = Array.from(form.elements).filter(isFormControl);
  const validationControls = allControls.filter(isValidationCandidate);
  const existingErrors = Array.from(form.querySelectorAll(ERROR_SELECTOR));
  const fieldSnapshots = validationControls.flatMap((field) =>
    snapshotAttributes(field, ["aria-describedby", "aria-invalid", "id"]),
  );
  const records = [];
  const recordsByField = new Map();
  const handledRadioNames = new Set();
  const generatedElements = [];

  for (const field of validationControls) {
    if (field instanceof HTMLInputElement && field.type === "radio" && field.name) {
      if (handledRadioNames.has(field.name)) {
        continue;
      }

      handledRadioNames.add(field.name);
    }

    const fields =
      field instanceof HTMLInputElement && field.type === "radio" && field.name
        ? validationControls.filter(
            (candidate) =>
              candidate instanceof HTMLInputElement &&
              candidate.type === "radio" &&
              candidate.name === field.name,
          )
        : [field];
    const originalKey = field.id || field.name;
    const fieldId = ensureId(field, "hjb-form-field").id;
    let error = existingErrors.find((candidate) => {
      const target = candidate.dataset.hjbFormErrorFor;
      return target === originalKey || target === fieldId;
    });

    if (!error) {
      error = form.ownerDocument.createElement("p");
      error.dataset.hjbFormErrorFor = fieldId;
      error.hidden = true;
      field.insertAdjacentElement("afterend", error);
      generatedElements.push(error);
    }

    const errorSnapshot = {
      attributes: snapshotAttributes(error, ["hidden", "id"]),
      text: error.textContent,
    };
    const errorId = ensureId(error, "hjb-form-error").id;

    for (const groupField of fields) {
      appendDescribedBy(groupField, errorId);
    }

    const hasServerError =
      error.textContent.trim().length > 0 &&
      (!error.hidden ||
        fields.some((groupField) => groupField.getAttribute("aria-invalid") === "true"));
    const record = {
      error,
      errorSnapshot,
      externalMessage: hasServerError ? error.textContent.trim() : null,
      field,
      fields,
      message: hasServerError ? error.textContent.trim() : null,
    };

    if (hasServerError) {
      error.hidden = false;
      for (const groupField of fields) {
        groupField.setAttribute("aria-invalid", "true");
      }
    } else {
      error.hidden = true;
    }

    records.push(record);
    for (const groupField of fields) {
      recordsByField.set(groupField, record);
    }
  }

  let status = form.querySelector(STATUS_SELECTOR);

  if (!status) {
    status = form.ownerDocument.createElement("p");
    status.dataset.hjbFormStatus = "";
    form.prepend(status);
    generatedElements.push(status);
  }

  const statusSnapshot = {
    attributes: snapshotAttributes(status, ["aria-atomic", "aria-live"]),
    text: status.textContent,
  };
  const summary = form.querySelector(SUMMARY_SELECTOR);
  const summaryList = summary?.querySelector(SUMMARY_LIST_SELECTOR) ?? null;
  const summarySnapshot = summary
    ? {
        attributes: snapshotAttributes(summary, ["hidden", "tabindex"]),
        listChildren: summaryList
          ? Array.from(summaryList.childNodes, (node) => node.cloneNode(true))
          : null,
      }
    : null;
  let isSubmitting = false;
  let instance;

  form.noValidate = true;
  status.setAttribute("aria-atomic", "true");
  status.setAttribute("aria-live", "assertive");

  function setSubmitting(submitting) {
    if (lifecycle.destroyed || isSubmitting === submitting) {
      return false;
    }

    isSubmitting = submitting;

    if (submitting) {
      form.setAttribute("aria-busy", "true");
    } else {
      form.removeAttribute("aria-busy");
    }

    if (options.preventDoubleSubmit) {
      for (const control of submitControls) {
        if (submitting) {
          control.setAttribute("aria-disabled", "true");
        } else {
          control.removeAttribute("aria-disabled");
        }
      }
    }

    dispatchComponentEvent(form, COMPONENT, "submitting-change", {
      detail: { instance, isSubmitting },
    });

    return true;
  }

  function clearRecord(record, clearExternal = true) {
    if (clearExternal) {
      record.externalMessage = null;
    }

    record.message = null;
    record.error.textContent = "";
    record.error.hidden = true;

    for (const field of record.fields) {
      field.removeAttribute("aria-invalid");
    }
  }

  function renderRecord(record, message, external = false) {
    record.message = message;
    record.externalMessage = external ? message : null;
    record.error.textContent = message;
    record.error.hidden = false;

    for (const field of record.fields) {
      field.setAttribute("aria-invalid", "true");
    }
  }

  function validateRecord(record, clearExternal = false) {
    if (clearExternal) {
      record.externalMessage = null;
    }

    const activeFields = record.fields.filter((field) => field.willValidate);

    if (activeFields.length === 0) {
      record.message = null;
      record.error.hidden = true;
      for (const field of record.fields) field.removeAttribute("aria-invalid");
      return true;
    }

    if (record.externalMessage) {
      renderRecord(record, record.externalMessage, true);
      return false;
    }

    const invalidField = activeFields.find((field) => !field.validity.valid);

    if (!invalidField) {
      clearRecord(record);
      return true;
    }

    const message =
      invalidField.dataset.hjbValidationMessage ||
      invalidField.validationMessage ||
      "Invalid value.";
    renderRecord(record, message);
    return false;
  }

  function updateSummary(invalidRecords) {
    if (!summary) {
      return;
    }

    summary.hidden = invalidRecords.length === 0;

    if (!summaryList) {
      return;
    }

    summaryList.replaceChildren();

    for (const record of invalidRecords) {
      const item = form.ownerDocument.createElement("li");
      const link = form.ownerDocument.createElement("a");
      link.href = `#${record.field.id}`;
      link.textContent = `${getLabel(record)}: ${record.message}`;
      item.append(link);
      summaryList.append(item);
    }
  }

  function validate() {
    if (lifecycle.destroyed) {
      return false;
    }

    const invalidRecords = records.filter((record) => !validateRecord(record));
    updateSummary(invalidRecords);

    return invalidRecords.length === 0;
  }

  function announceErrors() {
    const invalidRecords = records.filter((record) => record.message);
    status.textContent = formatCountMessage(options.invalidMessage, invalidRecords.length);
    updateSummary(invalidRecords);

    if (options.focusInvalid) {
      invalidRecords[0]?.field.focus();
    }

    return invalidRecords;
  }

  instance = Object.freeze({
    element: form,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    get isSubmitting() {
      return isSubmitting;
    },
    options,
    clearError(field) {
      const record = recordsByField.get(field);

      if (!record || lifecycle.destroyed) {
        return false;
      }

      clearRecord(record);
      updateSummary(records.filter((candidate) => candidate.message));
      return true;
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      lifecycle.destroy();
      restoreAttributes(formSnapshots);
      restoreAttributes(submitSnapshots);
      restoreAttributes(fieldSnapshots);
      restoreAttributes(statusSnapshot.attributes);
      status.textContent = statusSnapshot.text;

      for (const record of records) {
        if (!generatedElements.includes(record.error)) {
          restoreAttributes(record.errorSnapshot.attributes);
          record.error.textContent = record.errorSnapshot.text;
        }
      }

      if (summary && summarySnapshot) {
        restoreAttributes(summarySnapshot.attributes);
        if (summaryList && summarySnapshot.listChildren !== null) {
          summaryList.replaceChildren(
            ...summarySnapshot.listChildren.map((node) => node.cloneNode(true)),
          );
        }
      }

      for (const element of generatedElements) {
        element.remove();
      }

      instanceStore.delete(form);
    },
    resetSubmitting() {
      return setSubmitting(false);
    },
    setError(field, message) {
      const record = recordsByField.get(field);

      if (!record || lifecycle.destroyed) {
        return false;
      }

      if (typeof message !== "string" || message.length === 0) {
        throw new TypeError("message must be a non-empty string.");
      }

      renderRecord(record, message, true);
      updateSummary(records.filter((candidate) => candidate.message));
      return true;
    },
    validate,
    validateField(field) {
      const record = recordsByField.get(field);

      if (!record || lifecycle.destroyed) {
        return false;
      }

      const valid = validateRecord(record);
      updateSummary(records.filter((candidate) => candidate.message));
      return valid;
    },
  });

  form.addEventListener(
    "input",
    (event) => {
      const record = recordsByField.get(event.target);

      if (!record) {
        return;
      }

      record.externalMessage = null;

      if (options.validateOnInput || record.message) {
        validateRecord(record, true);
        updateSummary(records.filter((candidate) => candidate.message));
      }
    },
    { signal: lifecycle.signal },
  );

  form.addEventListener(
    "focusout",
    (event) => {
      const record = recordsByField.get(event.target);

      if (record && options.validateOnBlur) {
        validateRecord(record);
        updateSummary(records.filter((candidate) => candidate.message));
      }
    },
    { signal: lifecycle.signal },
  );

  form.addEventListener(
    "click",
    (event) => {
      if (isSubmitting && event.target.closest?.(SUBMIT_SELECTOR)) {
        event.preventDefault();
      }
    },
    { capture: true, signal: lifecycle.signal },
  );

  form.addEventListener(
    "submit",
    (event) => {
      if (isSubmitting && options.preventDoubleSubmit) {
        event.preventDefault();
        dispatchComponentEvent(form, COMPONENT, "submit-blocked", {
          detail: { instance },
        });
        return;
      }

      if (!validate()) {
        event.preventDefault();
        const invalidRecords = announceErrors();
        dispatchComponentEvent(form, COMPONENT, "invalid", {
          detail: { instance, invalidFields: invalidRecords.map((record) => record.field) },
        });
        return;
      }

      status.textContent = "";

      if (
        !dispatchComponentEvent(form, COMPONENT, "before-submit", {
          cancelable: true,
          detail: { instance, submitter: event.submitter ?? null },
        })
      ) {
        event.preventDefault();
        return;
      }

      if (options.preventDoubleSubmit) {
        setSubmitting(true);
      }

      dispatchComponentEvent(form, COMPONENT, "submit", {
        detail: { instance, submitter: event.submitter ?? null },
      });
    },
    { signal: lifecycle.signal },
  );

  form.addEventListener(
    "reset",
    () => {
      queueMicrotask(() => {
        if (lifecycle.destroyed) {
          return;
        }

        for (const record of records) {
          clearRecord(record);
        }
        status.textContent = "";
        updateSummary([]);
        setSubmitting(false);
      });
    },
    { signal: lifecycle.signal },
  );

  updateSummary(records.filter((record) => record.message));
  instanceStore.set(form, instance);

  return instance;
}
