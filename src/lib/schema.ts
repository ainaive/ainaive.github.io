import { z } from "astro/zod";

import { AA_TEXT, contrastRatio, HEX_COLOR } from "./contrast";
import { palette } from "./palette";

/** Every localized field carries both languages — there is no fallback. */
const l10n = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
});

const hexColor = z.string().regex(HEX_COLOR, "expected #rrggbb");

const accentOn = (paper: string, mode: "light" | "dark") =>
  hexColor.refine(
    // Malformed hex passes here so only the regex check reports it.
    (color) => !HEX_COLOR.test(color) || contrastRatio(color, paper) >= AA_TEXT,
    {
      message: `accent.${mode} must be at least ${AA_TEXT}:1 against ${mode} paper ${paper} — darken or brighten it (see docs/CONTENT.md)`,
    },
  );

/** A decorative Latin word drawn faintly behind a tile — short enough to fit. */
export const GHOST_WORD = /^[a-z.]{1,8}$/;

export const appSchema = z.object({
  name: z.string().min(1),
  order: z.number().int().positive(),
  /** A short category label shown above the name, e.g. "web app". */
  kind: l10n,
  ghost: z
    .string()
    .regex(GHOST_WORD, "ghost must be 1–8 lowercase Latin letters or dots"),
  tagline: l10n,
  description: l10n,
  meta: z
    .object({
      en: z.array(z.string().min(1)).min(2).max(4),
      zh: z.array(z.string().min(1)).min(2).max(4),
    })
    .refine((m) => m.en.length === m.zh.length, {
      message: "meta.en and meta.zh must list the same facts",
    }),
  accent: z.object({
    light: accentOn(palette.paper.light, "light"),
    dark: accentOn(palette.paper.dark, "dark"),
  }),
  links: z
    .object({
      live: z.url({ protocol: /^https$/ }).optional(),
      github: z.url({ protocol: /^https$/ }).optional(),
    })
    .default({}),
});

export type App = z.infer<typeof appSchema>;
