import { beforeEach, describe, expect, it } from "vitest";

import { acquireScrollLock, getScrollLockCount } from "../../src/core/scroll-lock.js";

describe("scroll lock", () => {
  beforeEach(() => {
    document.body.removeAttribute("style");
  });

  it("uses reference counting and restores inline styles", () => {
    document.body.style.overflow = "auto";
    document.body.style.paddingRight = "7px";
    const releaseFirst = acquireScrollLock(document);
    const releaseSecond = acquireScrollLock(document);

    expect(getScrollLockCount(document)).toBe(2);
    expect(document.body.style.overflow).toBe("hidden");

    releaseFirst();
    releaseFirst();
    expect(getScrollLockCount(document)).toBe(1);
    expect(document.body.style.overflow).toBe("hidden");

    releaseSecond();
    expect(getScrollLockCount(document)).toBe(0);
    expect(document.body.style.overflow).toBe("auto");
    expect(document.body.style.paddingRight).toBe("7px");
  });
});
