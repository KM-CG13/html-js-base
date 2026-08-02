import { describe, expect, it } from "vitest";

import { focusInitialElement, getFocusableElements, restoreFocus } from "../../src/core/focus.js";

describe("focus helpers", () => {
  it("finds available focusable descendants", () => {
    document.body.innerHTML = `
      <div id="root">
        <button id="first">First</button>
        <button hidden>Hidden</button>
        <div style="display: none"><button>CSS hidden</button></div>
        <div inert><a href="#">Inert</a></div>
        <input id="second">
      </div>
    `;
    const root = document.querySelector("#root");

    expect(getFocusableElements(root).map((element) => element.id)).toEqual(["first", "second"]);
  });

  it("focuses a preferred descendant and restores previous focus", () => {
    document.body.innerHTML = `
      <button id="trigger">Trigger</button>
      <div id="root"><button id="preferred">Preferred</button></div>
    `;
    const trigger = document.querySelector("#trigger");
    const root = document.querySelector("#root");

    trigger.focus();
    expect(focusInitialElement(root, "#preferred")?.id).toBe("preferred");
    expect(restoreFocus(trigger)).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });
});
