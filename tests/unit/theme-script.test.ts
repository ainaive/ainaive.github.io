import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { themeScript } from "../../src/lib/theme-script";

/**
 * Runs the real script against a just-big-enough fake browser.
 * `storage: "blocked"` makes reading `localStorage` throw, as Chrome and
 * Firefox do when a visitor blocks site data; `"full"` makes writes throw,
 * as a full quota does.
 */
const boot = ({
  storage,
  systemDark = false,
}: {
  storage: Map<string, string> | "blocked" | "full";
  systemDark?: boolean;
}) => {
  const dataset: Record<string, string | undefined> = {};
  const pressed: { value?: string } = {};
  const listeners = new Map<string, ((event: object) => void)[]>();
  const on = (type: string, listener: (event: object) => void) =>
    listeners.set(type, [...(listeners.get(type) ?? []), listener]);
  class Element {
    closest = () => this;
  }
  const env = {
    document: {
      documentElement: { dataset },
      addEventListener: on,
      querySelectorAll: () => [
        { setAttribute: (_: string, value: string) => (pressed.value = value) },
      ],
    },
    matchMedia: () => ({ matches: systemDark, addEventListener() {} }),
    addEventListener: on,
    Element,
    get localStorage() {
      if (storage === "blocked") throw new Error("SecurityError");
      const saved = storage === "full" ? new Map<string, string>() : storage;
      return {
        getItem: (key: string) => saved.get(key) ?? null,
        setItem: (key: string, value: string) => {
          if (storage === "full") throw new Error("QuotaExceededError");
          saved.set(key, value);
        },
      };
    },
  };
  new Function("env", `with (env) { ${themeScript} }`)(env);
  const fire = (type: string, event: object = {}) => {
    for (const listener of listeners.get(type) ?? []) listener(event);
  };
  return {
    dataset,
    pressed,
    listeners,
    fire,
    click: () => fire("click", { target: new Element() }),
  };
};

const hash = new Bun.CryptoHasher("sha256")
  .update(themeScript)
  .digest("base64");

describe("the theme script (ADR 0004)", () => {
  test("public/_headers allows it by its exact hash", async () => {
    const headers = await Bun.file(
      join(import.meta.dir, "../../public/_headers"),
    ).text();
    const csp = /Content-Security-Policy: (.*)/.exec(headers)?.[1] ?? "";
    const scriptSrc = /script-src ([^;]*)/.exec(csp)?.[1] ?? "";
    expect(
      scriptSrc,
      `update the theme script's hash in public/_headers to 'sha256-${hash}'`,
    ).toContain(`'sha256-${hash}'`);
  });

  test("stays within its remit: no network, no other code", () => {
    for (const banned of [
      "fetch",
      "XMLHttpRequest",
      "import(",
      "eval",
      "src",
      "innerHTML",
      "WebSocket",
      "sendBeacon",
    ]) {
      expect(themeScript).not.toContain(banned);
    }
  });

  test("applies a saved choice and marks the page as scripted", () => {
    const page = boot({ storage: new Map([["theme", "dark"]]) });
    expect(page.dataset.theme).toBe("dark");
    expect(page.dataset.js).toBe("");
  });

  test("remembers a click", () => {
    const storage = new Map<string, string>();
    const page = boot({ storage });
    page.click();
    expect(page.dataset.theme).toBe("dark");
    expect(storage.get("theme")).toBe("dark");
    expect(page.pressed.value).toBe("true");
  });

  test("re-reads the choice after Back and when another tab changes it", () => {
    const storage = new Map([["theme", "dark"]]);
    const page = boot({ storage });
    storage.set("theme", "light");
    page.fire("pageshow", { persisted: true });
    expect(page.dataset.theme).toBe("light");
    storage.delete("theme");
    page.fire("storage", { key: null });
    expect(page.dataset.theme).toBeUndefined();
  });

  test("without readable storage, offers no toggle and changes nothing", () => {
    const page = boot({ storage: "blocked", systemDark: true });
    expect(page.dataset.js).toBeUndefined();
    expect(page.dataset.theme).toBeUndefined();
    expect(page.listeners.size).toBe(0);
  });

  test("a choice that can't be saved changes nothing and hides the toggle", () => {
    const page = boot({ storage: "full" });
    page.click();
    expect(page.dataset.theme).toBeUndefined();
    expect(page.pressed.value).toBe("false");
    expect(page.dataset.js).toBeUndefined();
  });

  test("stays tiny", () => {
    expect(new TextEncoder().encode(themeScript).length).toBeLessThan(1536);
  });
});
