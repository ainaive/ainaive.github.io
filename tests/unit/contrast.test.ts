import { describe, expect, test } from "bun:test";

import {
  AA_NON_TEXT,
  AA_TEXT,
  contrastRatio,
  relativeLuminance,
} from "../../src/lib/contrast";
import { footerInk, palette } from "../../src/lib/palette";

describe("relativeLuminance", () => {
  test("black is 0 and white is 1", () => {
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 5);
    expect(relativeLuminance("#FFFFFF")).toBeCloseTo(1, 5);
  });

  test("rejects malformed hex instead of returning silent NaN", () => {
    expect(() => relativeLuminance("#abc")).toThrow("expected #rrggbb");
    expect(() => relativeLuminance("f7f3eb")).toThrow("expected #rrggbb");
  });

  test("matches the WCAG worked example for mid grey", () => {
    // #767676 is the canonical 4.54:1-on-white grey.
    expect(contrastRatio("#767676", "#FFFFFF")).toBeGreaterThan(4.5);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeLessThan(4.7);
  });
});

describe("contrastRatio", () => {
  test("black on white is 21:1, symmetric", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
  });

  test("a color against itself is 1:1", () => {
    expect(contrastRatio("#A93E26", "#A93E26")).toBeCloseTo(1, 5);
  });
});

describe("the Fallen Pixel palette meets AA", () => {
  const text: Array<[string, string, string]> = [
    ["fg on light bg", palette.fg.light, palette.bg.light],
    ["fg on dark bg", palette.fg.dark, palette.bg.dark],
    ["muted on light bg", palette.muted.light, palette.bg.light],
    ["muted on dark bg", palette.muted.dark, palette.bg.dark],
    [
      "muted on a hovered tile (light)",
      palette.muted.light,
      palette.ghost.light,
    ],
    ["muted on a hovered tile (dark)", palette.muted.dark, palette.ghost.dark],
    ["footer text, light theme", footerInk.fg, palette.footerBg.light],
    ["footer text, dark theme", footerInk.fg, palette.footerBg.dark],
    ["footer muted, light theme", footerInk.muted, palette.footerBg.light],
    ["footer muted, dark theme", footerInk.muted, palette.footerBg.dark],
  ];

  test.each(text)("%s is readable text (4.5:1)", (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_TEXT);
  });

  // The accent never sets text (docs/DESIGN.md) — it draws pixels, icons,
  // arrows, underlines and focus rings, which need 3:1.
  const marks: Array<[string, string, string]> = [
    ["accent on light bg", palette.accent.light, palette.bg.light],
    ["accent on dark bg", palette.accent.dark, palette.bg.dark],
    [
      "accent on a hovered tile (light)",
      palette.accent.light,
      palette.ghost.light,
    ],
    [
      "accent on a hovered tile (dark)",
      palette.accent.dark,
      palette.ghost.dark,
    ],
    ["accent on the footer", palette.accent.dark, palette.footerBg.dark],
  ];

  test.each(marks)("%s is a visible mark (3:1)", (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA_NON_TEXT);
  });
});
