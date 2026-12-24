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
  line: { light: "#E8E8E8", dark: "#262626" },
  ghost: { light: "#FAFAFA", dark: "#121212" },
  pill: { light: "#E0E0E0", dark: "#333333" },
  footerBg: { light: "#0A0A0A", dark: "#111111" },
  footerLine: { light: "#0A0A0A", dark: "#262626" },
  /** Non-text marks only (pixels, icons, arrows, underlines, focus) — never body text. */
  accent: { light: "#F2542D", dark: "#F2542D" },
} as const;

/** The footer is always a dark block, whatever the page theme. */
export const footerInk = { fg: "#FAFAFA", muted: "#A1A1A1" } as const;

export type ColorPair = { light: string; dark: string };
