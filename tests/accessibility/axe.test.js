import axe from "axe-core";
import { beforeEach, describe, expect, it } from "vitest";

import { initAll } from "../../src/auto-init.js";

function createAccessibleFixture() {
  document.body.innerHTML = `
    <main>
      <h1>Component accessibility fixture</h1>

      <div data-hjb="accordion">
        <section data-hjb-accordion-item>
          <h2><button data-hjb-accordion-trigger>Question</button></h2>
          <div data-hjb-accordion-panel>Answer</div>
        </section>
      </div>

      <div data-hjb="tabs">
        <div data-hjb-tabs-list aria-label="Example tabs">
          <button data-hjb-tabs-tab aria-selected="true">First</button>
          <button data-hjb-tabs-tab>Second</button>
        </div>
        <div data-hjb-tabs-panel>First panel</div>
        <div data-hjb-tabs-panel>Second panel</div>
      </div>

      <button type="button">Modal launcher</button>
      <dialog data-hjb="modal">
        <h2 data-hjb-modal-title>Example modal</h2>
        <button data-hjb-modal-close>Close</button>
      </dialog>

      <div data-hjb="dropdown">
        <button data-hjb-dropdown-trigger>Actions</button>
        <div data-hjb-dropdown-panel><button data-hjb-dropdown-close>Done</button></div>
      </div>

      <dialog data-hjb="drawer">
        <h2 data-hjb-drawer-title>Example drawer</h2>
        <button data-hjb-drawer-close>Close</button>
      </dialog>

      <div data-hjb="toast-region"></div>

      <form data-hjb="form-validation">
        <p data-hjb-form-status></p>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" required>
        <p data-hjb-form-error-for="email" hidden></p>

        <div data-hjb="password-toggle">
          <label for="password">Password</label>
          <input id="password" type="password" data-hjb-password-input>
          <button data-hjb-password-toggle-control>Show password</button>
        </div>

        <div data-hjb="character-counter">
          <label for="message">Message</label>
          <textarea id="message" maxlength="100" data-hjb-character-counter-input></textarea>
          <span data-hjb-character-counter-output></span>
        </div>

        <div data-hjb="conditional-display">
          <label><input type="checkbox" data-hjb-conditional-display-control checked> Company</label>
          <div data-hjb-conditional-display-panel>
            <label for="company">Company name</label>
            <input id="company" name="company">
          </div>
        </div>

        <button type="submit">Submit</button>
      </form>
    </main>
  `;

  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.showModal = () => dialog.setAttribute("open", "");
    dialog.close = () => dialog.removeAttribute("open");
  }
}

describe("accessibility regression", () => {
  beforeEach(() => {
    document.documentElement.lang = "en";
    document.title = "Accessibility fixture";
    createAccessibleFixture();
  });

  it("has no detectable serious component violations after initialization", async () => {
    const instances = initAll(document);
    const results = await axe.run(document, {
      rules: {
        "color-contrast": { enabled: false },
      },
    });
    const seriousViolations = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    for (const instance of [...instances].reverse()) instance.destroy();

    expect(seriousViolations).toEqual([]);
  });
});
