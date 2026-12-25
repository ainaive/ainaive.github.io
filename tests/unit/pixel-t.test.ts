import { describe, expect, test } from "bun:test";

import { buildPixelT, GRID } from "../../src/lib/pixel-t";

describe("buildPixelT", () => {
  const cells = buildPixelT();
  const at = (x: number, y: number) =>
    cells.find((c) => c.x === x && c.y === y);

  test("is deterministic — every build draws the same T", () => {
    expect(buildPixelT()).toEqual(cells);
  });

  test("a different seed draws a different texture", () => {
    expect(buildPixelT(1)).not.toEqual(cells);
  });

  test("stays inside the 24×24 grid", () => {
    for (const c of cells) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x).toBeLessThan(GRID);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.y).toBeLessThan(GRID);
      expect(["dense", "medium", "sparse"]).toContain(c.size);
    }
  });

  test("the bar's middle and the stem's top are solid", () => {
    for (let x = 6; x <= 16; x++) expect(at(x, 4)).toBeDefined();
    for (let y = 7; y <= 11; y++) expect(at(11, y)).toBeDefined();
  });

  test("only pixels below the stem fall, out of step", () => {
    const falling = cells.filter((c) => c.falling);
    expect(falling.length).toBeGreaterThan(3);
    for (const c of falling) {
      expect(c.y).toBeGreaterThanOrEqual(18);
      expect(c.delay).toBeLessThanOrEqual(0);
    }
    expect(new Set(falling.map((c) => c.delay)).size).toBeGreaterThan(1);
    for (const c of cells.filter((c) => !c.falling)) {
      expect(c.delay).toBe(0);
    }
  });
});
