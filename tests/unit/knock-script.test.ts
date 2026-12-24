import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { knockScript } from "../../src/lib/knock-script";
import { GRID } from "../../src/lib/pixel-t";

/** A pixel as the script sees it: a cell in style, and a class list. */
const pixel = (x: number, y: number) => {
  const style: Record<string, string> = { "--x": `${x}`, "--y": `${y}` };
  const classes = new Set<string>();
  return {
    classes,
    style: { getPropertyValue: (name: string) => style[name] ?? "" },
    classList: {
      add: (name: string) => void classes.add(name),
      remove: (name: string) => void classes.delete(name),
    },
  };
};

/**
 * Runs the real script against a fake figure whose cells are 10px, placed
 * 100px in from the corner of the window. `calm` is the visitor's
 * reduced-motion setting.
 */
const boot = ({ calm = false } = {}) => {
  const cells = Array.from({ length: GRID * GRID }, (_, i) =>
    pixel(i % GRID, Math.floor(i / GRID)),
  );
  const listeners = new Map<string, (event: object) => void>();
  let asked = "";
  const figure = {
    querySelectorAll: (selector: string) => {
      asked = selector;
      return cells;
    },
    getBoundingClientRect: () => ({
      left: 100,
      top: 100,
      width: GRID * 10,
      height: GRID * 10,
    }),
    addEventListener: (type: string, listener: (event: object) => void) =>
      listeners.set(type, listener),
  };
  new Function("document", "matchMedia", knockScript)(
    { querySelector: () => figure },
    (query: string) => ({
      matches: calm && query === "(prefers-reduced-motion: reduce)",
    }),
  );
  return {
    asked,
    at: (x: number, y: number) => cells[y * GRID + x]!,
    /** point at the middle of a cell */
    point: (type: string, x: number, y: number) =>
      listeners.get(type)!({ clientX: 105 + x * 10, clientY: 105 + y * 10 }),
    /** the browser reports a pixel's animation as over, or cut short */
    settle: (type: string, target: object) => listeners.get(type)!({ target }),
    knocked: () => cells.filter((c) => c.classes.has("knock")).length,
  };
};

describe("the knock script (ADR 0005)", () => {
  test("public/_headers allows it by its exact hash", async () => {
    const hash = new Bun.CryptoHasher("sha256")
      .update(knockScript)
      .digest("base64");
    const headers = await Bun.file(
      join(import.meta.dir, "../../public/_headers"),
    ).text();
    expect(
      /script-src ([^;]*)/.exec(headers)?.[1],
      `update the knock script's hash in public/_headers to 'sha256-${hash}'`,
    ).toContain(`'sha256-${hash}'`);
  });

  test("stays within its remit: no network, no storage, no other code", () => {
    for (const banned of [
      "fetch",
      "XMLHttpRequest",
      "import(",
      "eval",
      "src",
      "innerHTML",
      "WebSocket",
      "sendBeacon",
      "localStorage",
      "cookie",
    ]) {
      expect(knockScript).not.toContain(banned);
    }
  });

  test.each(["pointermove", "pointerdown"])(
    "%s knocks the pixel under the pointer and its four neighbours",
    (type) => {
      const t = boot();
      t.point(type, 10, 5);
      expect(t.knocked()).toBe(5);
      for (const [x, y] of [
        [10, 5],
        [9, 5],
        [11, 5],
        [10, 4],
        [10, 6],
      ] as const) {
        expect(t.at(x, y).classes.has("knock")).toBe(true);
      }
    },
  );

  test("leaves the pixels already falling alone", () => {
    expect(boot().asked).toBe("rect:not(.fall)");
  });

  test.each(["animationend", "animationcancel"])(
    "a pixel can be knocked again after %s",
    (type) => {
      const t = boot();
      t.point("pointermove", 10, 5);
      t.settle(type, t.at(10, 5));
      expect(t.at(10, 5).classes.has("knock")).toBe(false);
      t.point("pointermove", 10, 5);
      expect(t.at(10, 5).classes.has("knock")).toBe(true);
    },
  );

  test("under reduced motion it leaves nothing behind to play later", () => {
    const t = boot({ calm: true });
    t.point("pointermove", 10, 5);
    t.point("pointerdown", 10, 5);
    expect(t.knocked()).toBe(0);
  });

  test("stays tiny", () => {
    expect(new TextEncoder().encode(knockScript).length).toBeLessThan(1280);
  });
});
