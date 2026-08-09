import { beforeEach, describe, expect, it, vi } from "vitest";

import { initFormValidation } from "../../src/ui/form-validation.js";

function createForm({ serverError = false } = {}) {
  document.body.innerHTML = `
    <form data-hjb="form-validation" data-hjb-form-validation-invalid-message="{count}件の入力を確認してください">
      <div data-hjb-form-summary hidden>
        <ul data-hjb-form-summary-list><li data-initial-summary>初期項目</li></ul>
      </div>
      <p data-hjb-form-status></p>
      <label for="email">メールアドレス</label>
      <input id="email" name="email" type="email" required ${serverError ? 'aria-invalid="true"' : ""}>
      <p data-hjb-form-error-for="email" ${serverError ? "" : "hidden"}>${serverError ? "既に登録されています" : ""}</p>
      <button type="submit" name="action" value="save">保存</button>
    </form>
  `;

  return document.querySelector("form");
}

function submit(form) {
  const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  return event;
}

describe("initFormValidation", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("uses native constraints and exposes an accessible error", () => {
    const form = createForm();
    const field = form.elements.email;
    const error = form.querySelector("[data-hjb-form-error-for]");
    const instance = initFormValidation(form);

    expect(instance.validateField(field)).toBe(false);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toContain(error.id);
    expect(error.hidden).toBe(false);
    expect(error.textContent).not.toBe("");
  });

  it("prevents an invalid submission, announces the count, and focuses the field", () => {
    const form = createForm();
    const field = form.elements.email;
    const invalidListener = vi.fn();
    form.addEventListener("hjb:form-validation:invalid", invalidListener);
    initFormValidation(form);

    const event = submit(form);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(field);
    expect(form.querySelector("[data-hjb-form-status]").textContent).toBe(
      "1件の入力を確認してください",
    );
    expect(form.querySelector("[data-hjb-form-summary]").hidden).toBe(false);
    expect(invalidListener).toHaveBeenCalledOnce();
  });

  it("marks a valid submission pending and blocks a second submission", () => {
    const form = createForm();
    const field = form.elements.email;
    const button = form.querySelector('[type="submit"]');
    const blocked = vi.fn();
    field.value = "person@example.com";
    form.addEventListener("hjb:form-validation:submit-blocked", blocked);
    const instance = initFormValidation(form);

    const first = submit(form);
    const second = submit(form);

    expect(first.defaultPrevented).toBe(false);
    expect(second.defaultPrevented).toBe(true);
    expect(instance.isSubmitting).toBe(true);
    expect(form.getAttribute("aria-busy")).toBe("true");
    expect(button.disabled).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(blocked).toHaveBeenCalledOnce();
    expect(instance.resetSubmitting()).toBe(true);
    expect(button.hasAttribute("aria-disabled")).toBe(false);
  });

  it("keeps a server-side error until the user edits the field", () => {
    const form = createForm({ serverError: true });
    const field = form.elements.email;
    field.value = "person@example.com";
    const instance = initFormValidation(form);
    const error = form.querySelector("[data-hjb-form-error-for]");

    expect(instance.validate()).toBe(false);
    expect(error.textContent).toBe("既に登録されています");

    field.dispatchEvent(new InputEvent("input", { bubbles: true }));

    expect(instance.validate()).toBe(true);
    expect(error.hidden).toBe(true);
  });

  it("supports programmatic server errors", () => {
    const form = createForm();
    const field = form.elements.email;
    const instance = initFormValidation(form);

    expect(instance.setError(field, "確認が必要です")).toBe(true);
    expect(instance.validate()).toBe(false);
    expect(instance.clearError(field)).toBe(true);
    expect(field.hasAttribute("aria-invalid")).toBe(false);
  });

  it("allows before-submit to cancel submission without entering pending state", () => {
    const form = createForm();
    form.elements.email.value = "person@example.com";
    form.addEventListener("hjb:form-validation:before-submit", (event) => event.preventDefault());
    const instance = initFormValidation(form);

    expect(submit(form).defaultPrevented).toBe(true);
    expect(instance.isSubmitting).toBe(false);
  });

  it("restores markup and supports reinitialization", () => {
    const form = createForm();
    const field = form.elements.email;
    const error = form.querySelector("[data-hjb-form-error-for]");
    const instance = initFormValidation(form);
    instance.validate();

    instance.destroy();

    expect(form.noValidate).toBe(false);
    expect(field.hasAttribute("aria-describedby")).toBe(false);
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    expect(error.id).toBe("");
    expect(error.hidden).toBe(true);
    expect(form.querySelector("[data-initial-summary]").textContent).toBe("初期項目");
    expect(instance.isDestroyed).toBe(true);
    expect(initFormValidation(form)).not.toBe(instance);
  });

  it("generates and removes missing error and status elements", () => {
    document.body.innerHTML = '<form><label>名前<input name="name" required></label></form>';
    const form = document.querySelector("form");
    const instance = initFormValidation(form);

    expect(form.querySelector("[data-hjb-form-status]")).not.toBeNull();
    expect(form.querySelector("[data-hjb-form-error-for]")).not.toBeNull();

    instance.destroy();

    expect(form.querySelector("[data-hjb-form-status]")).toBeNull();
    expect(form.querySelector("[data-hjb-form-error-for]")).toBeNull();
  });

  it("validates a required field after conditional code enables it", () => {
    document.body.innerHTML = `
      <form>
        <input name="details" required disabled>
      </form>
    `;
    const form = document.querySelector("form");
    const field = form.elements.details;
    const instance = initFormValidation(form);

    expect(instance.validate()).toBe(true);
    field.disabled = false;
    expect(instance.validate()).toBe(false);
  });
});
