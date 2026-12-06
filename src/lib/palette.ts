/**
 * The Fallen Pixel palette — single source of truth.
 * The CSS custom properties in src/styles/global.css must use these exact
 * values (a unit test keeps them in sync), and a contrast test checks every
 * text pairing. Documented in docs/DESIGN.md.
 */
export const palette = {
  bg: { light: "#FFFFFF", dark: "#0A0A0A" },
  fg: { light: "#0A0A0A", dark: "#F5F5F5" },
  muted: { light: "#666666", dark: "#A1A1A1" },
  line: { light: "#EAEAEA", dark: "#242424" },
  ghost: { light: "#F4F4F4", dark: "#161616" },
  pill: { light: "#E0E0E0", dark: "#333333" },
  footerBg: { light: "#0A0A0A", dark: "#111111" },
  footerLine: { light: "#0A0A0A", dark: "#242424" },
  /** Non-text marks only (pixels, arrows, halftone, focus) — never body text. */
  accent: { light: "#F2542D", dark: "#F2542D" },
} as const;

/**
 * How much accent a hover wash carries (the tile halftone and ghost word),
 * in percent. Muted text sits on top of both, so this is capped by contrast:
 * 18% keeps it at 4.6:1 on white; the canvas's 38% fell to 3.6:1.
 */
export const hoverTint = 18;

/** The footer is always a dark block, whatever the page theme. */
export const footerInk = { fg: "#FAFAFA", muted: "#A1A1A1" } as const;

export type ColorPair = { light: string; dark: string };
