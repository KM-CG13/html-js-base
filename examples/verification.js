import { initAll } from "../src/index.js";

const fixture = document.querySelector("#component-fixture");
const resultBody = document.querySelector("#verification-results");
const resultSummary = document.querySelector("#verification-summary");
const report = document.querySelector("#verification-report");
const notes = document.querySelector("#verification-notes");
const manualChecks = document.querySelector("#manual-checks");
const environmentDetails = document.querySelector("#environment-details");
const automatedResults = [];
let instances = [];
let initializationError = null;

const environment = {
  devicePixelRatio: window.devicePixelRatio,
  dynamicViewportUnits: CSS.supports("height", "100dvh"),
  language: navigator.language,
  maxTouchPoints: navigator.maxTouchPoints,
  platform: navigator.platform,
  screen: `${screen.width}x${screen.height}`,
  showModal:
    typeof HTMLDialogElement !== "undefined" &&
    typeof HTMLDialogElement.prototype.showModal === "function",
  userAgent: navigator.userAgent,
  viewport: `${window.innerWidth}x${window.innerHeight}`,
};

function getInstance(element) {
  return instances.find((instance) => instance.element === element) ?? null;
}

function wireFixtureControls() {
  const modalDialog = fixture.querySelector('dialog[data-hjb="modal"]');
  const drawerDialog = fixture.querySelector('dialog[data-hjb="drawer"]');
  const toastRegion = fixture.querySelector('[data-hjb="toast-region"]');

  fixture.querySelector("#verification-modal-open").addEventListener("click", () => {
    getInstance(modalDialog).open();
  });
  fixture.querySelector("#verification-drawer-open").addEventListener("click", () => {
    getInstance(drawerDialog).open();
  });
  fixture.querySelector("#verification-toast-show").addEventListener("click", () => {
    getInstance(toastRegion).show("検証通知", { duration: 0 });
  });
}

function renderEnvironment() {
  for (const [name, value] of Object.entries(environment)) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = name;
    description.textContent = String(value);
    environmentDetails.append(term, description);
  }
}

function manualResults() {
  return Array.from(manualChecks.querySelectorAll("label")).map((label) => ({
    checked: label.querySelector("input").checked,
    item: label.textContent.replace(/\s+/g, " ").trim(),
  }));
}

function updateReport() {
  report.value = JSON.stringify(
    {
      automated: automatedResults,
      environment,
      manual: manualResults(),
      notes: notes.value,
      page: window.location.href,
      timestamp: new Date().toISOString(),
    },
    null,
    2,
  );
}

function renderResult(name, passed, detail) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("th");
  const resultCell = document.createElement("td");
  const detailCell = document.createElement("td");
  nameCell.scope = "row";
  nameCell.textContent = name;
  resultCell.textContent = passed ? "PASS" : "FAIL";
  resultCell.dataset.result = passed ? "pass" : "fail";
  detailCell.textContent = detail;
  row.append(nameCell, resultCell, detailCell);
  resultBody.append(row);
  automatedResults.push({ detail, name, passed });
}

async function runCase(name, callback) {
  try {
    const result = await callback();
    const passed = typeof result === "boolean" ? result : result.passed;
    const detail =
      typeof result === "boolean" ? (passed ? "正常" : "期待値と不一致") : result.detail;
    renderResult(name, passed, detail);
  } catch (error) {
    renderResult(name, false, error instanceof Error ? error.message : String(error));
  }
}

function dispatchKey(element, key) {
  element.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
}

async function runVerification() {
  automatedResults.length = 0;
  resultBody.replaceChildren();

  await runCase("初期化", () => ({
    detail: initializationError?.message ?? `${instances.length}インスタンス`,
    passed: initializationError === null && instances.length === 10,
  }));

  if (initializationError) {
    resultSummary.textContent = "初期化に失敗したため、以降の自動検証を中止しました。";
    updateReport();
    return;
  }

  await runCase("Accordion", () => {
    const root = fixture.querySelector('[data-hjb="accordion"]');
    const component = getInstance(root);
    component.close(1);
    root.querySelectorAll("[data-hjb-accordion-trigger]")[1].click();
    return (
      component.isOpen(1) &&
      root.querySelectorAll("[data-hjb-accordion-item]")[1].dataset.hjbAccordionState === "open"
    );
  });

  await runCase("Tabsキーボード", () => {
    const root = fixture.querySelector('[data-hjb="tabs"]');
    const component = getInstance(root);
    const firstTab = root.querySelector("[data-hjb-tabs-tab]");
    firstTab.focus();
    dispatchKey(firstTab, "ArrowRight");
    return {
      detail: `selectedIndex=${component.selectedIndex}`,
      passed: component.selectedIndex === 1 && document.activeElement !== firstTab,
    };
  });

  await runCase("Modalとフォーカス復帰", () => {
    const dialog = fixture.querySelector('dialog[data-hjb="modal"]');
    const launcher = fixture.querySelector("#verification-modal-open");
    const component = getInstance(dialog);

    if (component.isOpen) {
      component.close();
    }

    launcher.focus();
    launcher.click();
    const focusedInside = dialog.contains(document.activeElement);
    component.close();
    return focusedInside && document.activeElement === launcher && !dialog.open;
  });

  await runCase("DropdownとEsc", () => {
    const root = fixture.querySelector('[data-hjb="dropdown"]');
    const component = getInstance(root);
    const trigger = root.querySelector("[data-hjb-dropdown-trigger]");
    trigger.focus();
    component.open();
    dispatchKey(document, "Escape");
    return (
      !component.isOpen &&
      document.activeElement === trigger &&
      root.dataset.hjbDropdownState === "closed"
    );
  });

  await runCase("DrawerとScroll Lock", () => {
    const dialog = fixture.querySelector('dialog[data-hjb="drawer"]');
    const launcher = fixture.querySelector("#verification-drawer-open");
    const component = getInstance(dialog);

    if (component.isOpen) {
      component.close();
    }

    launcher.focus();
    launcher.click();
    const locked = document.body.style.overflow === "hidden";
    component.close();
    return locked && document.body.style.overflow === "" && document.activeElement === launcher;
  });

  await runCase("Toast", () => {
    const region = fixture.querySelector('[data-hjb="toast-region"]');
    const component = getInstance(region);
    component.dismissAll();
    fixture.querySelector("#verification-toast-show").click();
    const visible = region.textContent.includes("検証通知");
    component.dismissAll();
    return visible && component.size === 0;
  });

  await runCase("Form Validation", () => {
    const form = fixture.querySelector('form[data-hjb="form-validation"]');
    const component = getInstance(form);
    const valid = component.validate();
    form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true }));
    return !valid && document.activeElement.id === "verification-email";
  });

  await runCase("Password Toggle", () => {
    const root = fixture.querySelector('[data-hjb="password-toggle"]');
    const component = getInstance(root);
    const shown =
      component.show() &&
      root.querySelector("input").type === "text" &&
      root.dataset.hjbPasswordToggleState === "visible";
    component.hide();
    return shown && root.dataset.hjbPasswordToggleState === "hidden";
  });

  await runCase("Character Counter", () => {
    const root = fixture.querySelector('[data-hjb="character-counter"]');
    const component = getInstance(root);
    const input = root.querySelector("textarea");
    input.value = "12345";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
    const passed =
      component.count === 5 &&
      component.remaining === 15 &&
      root.dataset.hjbCharacterCounterState === "valid";
    input.value = "";
    component.update();
    return passed;
  });

  await runCase("Conditional Display", () => {
    const root = fixture.querySelector('[data-hjb="conditional-display"]');
    const component = getInstance(root);
    const control = root.querySelector("[data-hjb-conditional-display-control]");
    control.checked = true;
    control.dispatchEvent(new Event("change", { bubbles: true }));
    const shown = component.isShown && root.dataset.hjbConditionalDisplayState === "shown";
    control.checked = false;
    component.refresh();
    return shown && !component.isShown && root.dataset.hjbConditionalDisplayState === "hidden";
  });

  const passed = automatedResults.filter((result) => result.passed).length;
  resultSummary.textContent = `${passed}/${automatedResults.length}件成功`;
  updateReport();
}

renderEnvironment();

try {
  instances = initAll(fixture);
  wireFixtureControls();
} catch (error) {
  initializationError = error instanceof Error ? error : new Error(String(error));
}

document.querySelector("#run-verification").addEventListener("click", runVerification);
document.querySelector("#copy-report").addEventListener("click", async () => {
  updateReport();
  try {
    await navigator.clipboard.writeText(report.value);
  } catch {
    report.select();
  }
});
manualChecks.addEventListener("change", updateReport);
notes.addEventListener("input", updateReport);

updateReport();
