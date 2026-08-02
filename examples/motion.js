import { initAccordion, initDropdown } from "../src/index.js";

const accordionRoot = document.querySelector('[data-hjb="accordion"]');
const dropdownRoot = document.querySelector('[data-hjb="dropdown"]');
const accordionStatus = document.querySelector("#accordion-status");
const dropdownStatus = document.querySelector("#dropdown-status");
const log = document.querySelector("#motion-log");
const motionPreview = document.querySelector("#motion-preview");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function supportText(supported) {
  return supported ? "対応" : "未対応（即時切替）";
}

function renderEnvironment() {
  document.querySelector("#discrete-support").textContent = supportText(
    CSS.supports("transition-behavior", "allow-discrete"),
  );
  document.querySelector("#reduced-motion-status").textContent = reducedMotion.matches
    ? "reduce（アニメーション停止）"
    : "no-preference";
}

function applyMotionPreview() {
  if (motionPreview.value === "system") {
    document.documentElement.removeAttribute("data-motion-preview");
  } else {
    document.documentElement.dataset.motionPreview = motionPreview.value;
  }
}

function shouldAnimate() {
  if (motionPreview.value === "force") {
    return true;
  }

  return motionPreview.value !== "reduce" && !reducedMotion.matches;
}

function createAccordionMotion() {
  function animateBlockSize(element, context, opening) {
    if (!shouldAnimate() || typeof element.animate !== "function") {
      return undefined;
    }

    const targetBlockSize = opening ? element.getBoundingClientRect().height : 0;
    const fromBlockSize = Math.max(0, context.fromBlockSize);

    if (fromBlockSize === targetBlockSize) {
      return undefined;
    }

    const overflow = element.style.getPropertyValue("overflow");
    const overflowPriority = element.style.getPropertyPriority("overflow");
    let restored = false;

    function restoreOverflow() {
      if (restored) {
        return;
      }

      restored = true;

      if (overflow) {
        element.style.setProperty("overflow", overflow, overflowPriority);
      } else {
        element.style.removeProperty("overflow");
      }
    }

    element.style.setProperty("overflow", "hidden");
    appendLog(
      `accordion adapter: ${opening ? "enter" : "leave"} start (${Math.round(fromBlockSize)}px → ${Math.round(targetBlockSize)}px)`,
    );

    const animation = element.animate(
      [{ height: `${fromBlockSize}px` }, { height: `${targetBlockSize}px` }],
      {
        duration: 240,
        easing: "ease",
        fill: "both",
      },
    );

    context.signal.addEventListener(
      "abort",
      () => {
        restoreOverflow();
        appendLog("accordion adapter: aborted");
      },
      { once: true },
    );
    animation.finished.then(() => {
      restoreOverflow();
      appendLog(`accordion adapter: ${opening ? "enter" : "leave"} finish`);
    }, restoreOverflow);

    return animation;
  }

  return Object.freeze({
    enter(element, context) {
      return animateBlockSize(element, context, true);
    },
    leave(element, context) {
      return animateBlockSize(element, context, false);
    },
  });
}

function stateText(root, panel, attributeName) {
  return `${root.getAttribute(attributeName)} / hidden=${panel.hidden}`;
}

function renderStates() {
  const accordionItems = accordionRoot.querySelectorAll("[data-hjb-accordion-item]");
  accordionStatus.textContent = Array.from(accordionItems, (item, index) => {
    const panel = item.querySelector("[data-hjb-accordion-panel]");
    return `${index + 1}: ${stateText(item, panel, "data-hjb-accordion-state")}`;
  }).join(", ");

  dropdownStatus.textContent = stateText(
    dropdownRoot,
    dropdownRoot.querySelector("[data-hjb-dropdown-panel]"),
    "data-hjb-dropdown-state",
  );
}

function appendLog(message) {
  const item = document.createElement("li");
  item.textContent = message;
  log.prepend(item);

  while (log.children.length > 8) {
    log.lastElementChild.remove();
  }
}

for (const [root, component] of [
  [accordionRoot, "accordion"],
  [dropdownRoot, "dropdown"],
]) {
  for (const action of ["open", "close"]) {
    root.addEventListener(`hjb:${component}:${action}`, () => {
      renderStates();
      appendLog(`${component}: ${action}`);
    });
  }
}

for (const panel of document.querySelectorAll(
  "[data-hjb-accordion-panel], [data-hjb-dropdown-panel]",
)) {
  const name = panel.matches("[data-hjb-accordion-panel]") ? "accordion" : "dropdown";

  panel.addEventListener("transitionrun", (event) => {
    appendLog(`${name}: transitionrun (${event.propertyName})`);
  });
  panel.addEventListener("transitionend", (event) => {
    appendLog(`${name}: transitionend (${event.propertyName})`);
  });
}

initAccordion(accordionRoot, { motion: createAccordionMotion() });
initDropdown(dropdownRoot);
renderEnvironment();
renderStates();
reducedMotion.addEventListener("change", renderEnvironment);
motionPreview.addEventListener("change", applyMotionPreview);
applyMotionPreview();
document.querySelector("#module-status").textContent = "ES Moduleを読み込みました。";
