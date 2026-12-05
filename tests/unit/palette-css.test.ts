import { describe, expect, test } from "bun:test";
import { join } from "node:path";

import { footerInk, hoverTint, palette } from "../../src/lib/palette";

/**
 * docs/DESIGN.md declares src/lib/palette.ts the single source of truth and
 * promises the CSS uses the same values. This keeps that promise honest.
 */
describe("global.css matches palette.ts", () => {
  const cssPath = join(import.meta.dir, "../../src/styles/global.css");
  const css = async () => (await Bun.file(cssPath).text()).toLowerCase();
  /** footerBg → --footer-bg */
  const token = (name: string) =>
    `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

  test.each(Object.entries(palette))(
    "token %s is declared with its light and dark values",
    async (name, pair) => {
      const light = pair.light.toLowerCase();
      const dark = pair.dark.toLowerCase();
      // a token that doesn't change with the theme is written as a plain hex
      const value = light === dark ? light : `light-dark(${light}, ${dark})`;
      expect(await css()).toContain(`${token(name)}: ${value};`);
    },
  );

  test.each(Object.entries(footerInk))(
    "footer ink %s is declared as a fixed value",
    async (name, hex) => {
      expect(await css()).toContain(
        `${token(`footer-${name}`)}: ${hex.toLowerCase()};`,
      );
    },
  );

  test("the hover tint matches", async () => {
    expect(await css()).toContain(`--hover-tint: ${hoverTint}%;`);
  });
});
