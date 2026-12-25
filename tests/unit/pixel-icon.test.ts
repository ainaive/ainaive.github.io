import { describe, expect, test } from "bun:test";

import { iconPath, PIXEL_ICON } from "../../src/lib/pixel-icon";

const draw = (...rows: string[]) =>
  [...rows, ...Array(9 - rows.length).fill(".........")].join("\n");

describe("iconPath", () => {
  test("draws one box per run of pixels", () => {
    expect(iconPath(draw("##.....##", "....#...."))).toBe(
      "M0 0h2v1h-2zM7 0h2v1h-2zM4 1h1v1h-1z",
    );
  });

  test("ignores the newline a YAML block ends with", () => {
    const icon = draw("#########");
    expect(iconPath(`${icon}\n`)).toBe(iconPath(icon));
  });
});

describe("PIXEL_ICON", () => {
  test("accepts nine rows of nine, with or without a final newline", () => {
    expect(PIXEL_ICON.test(draw("#........"))).toBe(true);
    expect(PIXEL_ICON.test(`${draw("#........")}\n`)).toBe(true);
  });

  test("rejects a blank drawing", () => {
    expect(PIXEL_ICON.test(draw())).toBe(false);
  });
});
