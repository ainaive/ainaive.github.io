import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { themeScript } from "../../src/lib/theme-script";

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
      `update script-src in public/_headers to 'sha256-${hash}'`,
    ).toBe(`'sha256-${hash}'`);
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

  test("stays tiny", () => {
    expect(new TextEncoder().encode(themeScript).length).toBeLessThan(1536);
  });
});
