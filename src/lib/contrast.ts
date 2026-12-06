/** WCAG 2.x relative luminance and contrast ratio, for #rrggbb colors. */

const channel = (value: number): number => {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
};

export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export const relativeLuminance = (hex: string): number => {
  if (!HEX_COLOR.test(hex)) {
    throw new Error(`expected #rrggbb color, got "${hex}"`);
  }
  const n = Number.parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 0xff) +
    0.7152 * channel((n >> 8) & 0xff) +
    0.0722 * channel(n & 0xff)
  );
};

export const contrastRatio = (a: string, b: string): number => {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la];
  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * `top` painted at `alpha` (0–1) over an opaque `bottom` — what the browser
 * composites for color-mix(in srgb, top N%, transparent) on that background.
 */
export const blend = (top: string, bottom: string, alpha: number): string => {
  if (!HEX_COLOR.test(top) || !HEX_COLOR.test(bottom)) {
    throw new Error(`expected #rrggbb colors, got "${top}" and "${bottom}"`);
  }
  const channels = (hex: string) =>
    [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const [t, b] = [channels(top), channels(bottom)];
  return `#${t
    .map((value, i) => Math.round(value * alpha + b[i]! * (1 - alpha)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
};

/** WCAG AA for normal text. */
export const AA_TEXT = 4.5;

/** WCAG AA for non-text marks: focus indicators, icons, graphics. */
export const AA_NON_TEXT = 3;
