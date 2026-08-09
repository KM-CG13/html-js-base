import { beforeEach, describe, expect, it, vi } from "vitest";

import { createVisibilityMotion, isMotionAdapter } from "../../src/core/motion.js";

function deferred() {
  let reject;
  let resolve;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    reject = rejectPromise;
    resolve = resolvePromise;
  });

  return { promise, reject, resolve };
}

describe("visibility motion", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("recognizes complete adapters", () => {
    expect(isMotionAdapter({ enter() {}, leave() {} })).toBe(true);
    expect(isMotionAdapter({ enter() {} })).toBe(false);
    expect(isMotionAdapter(null)).toBe(false);
  });

  it("keeps the default path synchronous", () => {
    const panel = document.createElement("div");
    const phases = [];
    const complete = vi.fn();
    const motion = createVisibilityMotion(panel, null, (phase) => phases.push(phase));

    motion.set(true);
    motion.hide({}, complete);

    expect(panel.hidden).toBe(true);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(phases).toEqual(["open", "closed"]);
    expect(complete).toHaveBeenCalledOnce();
  });

  it("keeps a leaving panel rendered but inert until completion", async () => {
    const panel = document.createElement("div");
    const leave = deferred();
    const phases = [];
    const complete = vi.fn();
    const motion = createVisibilityMotion(
      panel,
      { enter() {}, leave: () => leave.promise },
      (phase) => phases.push(phase),
    );

    motion.set(true);
    motion.hide({ reason: "test" }, complete);

    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(phases.at(-1)).toBe("closing");
    expect(complete).not.toHaveBeenCalled();

    leave.resolve();
    await leave.promise;
    await Promise.resolve();

    expect(panel.hidden).toBe(true);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(phases.at(-1)).toBe("closed");
    expect(complete).toHaveBeenCalledOnce();
  });

  it("aborts a superseded operation and keeps only the latest completion", async () => {
    const panel = document.createElement("div");
    const enter = deferred();
    const leave = deferred();
    let leaveSignal;
    const closeComplete = vi.fn();
    const openComplete = vi.fn();
    const motion = createVisibilityMotion(
      panel,
      {
        enter: () => enter.promise,
        leave: (_element, context) => {
          leaveSignal = context.signal;
          return leave.promise;
        },
      },
      vi.fn(),
    );

    motion.set(true);
    motion.hide({}, closeComplete);
    motion.show({}, openComplete);

    expect(leaveSignal.aborted).toBe(true);

    leave.resolve();
    await leave.promise;
    await Promise.resolve();
    expect(closeComplete).not.toHaveBeenCalled();

    enter.resolve();
    await enter.promise;
    await Promise.resolve();
    expect(panel.hidden).toBe(false);
    expect(openComplete).toHaveBeenCalledOnce();
  });

  it("cancels an Animation result after applying its final state", async () => {
    const panel = document.createElement("div");
    const finished = deferred();
    const cancel = vi.fn();
    const motion = createVisibilityMotion(
      panel,
      {
        enter() {},
        leave: () => ({ cancel, finished: finished.promise }),
      },
      vi.fn(),
    );

    motion.set(true);
    motion.hide({}, vi.fn());
    finished.resolve();
    await finished.promise;
    await Promise.resolve();

    expect(panel.hidden).toBe(true);
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("cancels pending work without completing it on destroy", async () => {
    const panel = document.createElement("div");
    const leave = deferred();
    let signal;
    const complete = vi.fn();
    const motion = createVisibilityMotion(
      panel,
      {
        enter() {},
        leave: (_element, context) => {
          signal = context.signal;
          return leave.promise;
        },
      },
      vi.fn(),
    );

    motion.set(true);
    motion.hide({}, complete);
    motion.destroy();
    leave.resolve();
    await leave.promise;
    await Promise.resolve();

    expect(signal.aborted).toBe(true);
    expect(complete).not.toHaveBeenCalled();
  });
});
