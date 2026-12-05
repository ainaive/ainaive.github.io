/**
 * The hero figure: a 24×24 pixel letter T coming apart, its lowest pixels
 * falling away. Generated at build time from a fixed seed, so every build
 * draws the same T — the randomness is texture, not variation.
 *
 * Ported from the design canvas's buildCells(); keep the PRNG call order
 * identical or the drawing changes.
 */

export const GRID = 24;

/** Pixel sizes as a fraction of their cell — dense, medium, sparse. */
const SIZES = { dense: 0.86, medium: 0.6, sparse: 0.33 } as const;

/** One full fall cycle, in seconds (matches the CSS animation). */
export const FALL_SECONDS = 2.8;

export type PixelCell = {
  /** column, 0–23 */
  x: number;
  /** row, 0–23 */
  y: number;
  /** pixel edge as a fraction of its cell */
  size: number;
  /** below the stem, animated */
  falling: boolean;
  /** negative animation offset in seconds, so pixels fall out of step */
  delay: number;
};

/** mulberry32 — tiny, deterministic, good enough for texture. */
const mulberry32 = (seed: number) => {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Every visible pixel of the T, top-left to bottom-right. */
export const buildPixelT = (seed = 20261205): PixelCell[] => {
  const rnd = mulberry32(seed);
  const cells: PixelCell[] = [];

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      let density = 0;
      let falling = false;
      const inBar = y >= 2 && y <= 6 && x >= 2 && x <= 21;
      const inStem = y >= 7 && y <= 17 && x >= 9 && x <= 14;

      if (inBar) {
        // the bar thins toward both ends
        density = 1 - Math.max(0, x - 16) * 0.09 - Math.max(0, 5 - x) * 0.06;
      } else if (inStem) {
        // solid at the top, coming loose toward the foot
        density = y <= 11 ? 1 : 1 - (y - 11) * 0.11;
      } else if (y >= 18 && x >= 7 && x <= 16) {
        density = 0.42 - (y - 18) * 0.06;
        falling = true;
      }

      const v = density - rnd() * 0.34;
      let size =
        v > 0.72
          ? SIZES.dense
          : v > 0.46
            ? SIZES.medium
            : v > 0.2
              ? SIZES.sparse
              : 0;
      if (falling && rnd() > 0.55) size = 0;
      if (!size) continue;

      const delay = falling ? -Number((rnd() * FALL_SECONDS).toFixed(2)) : 0;
      cells.push({ x, y, size, falling, delay });
    }
  }

  return cells;
};
