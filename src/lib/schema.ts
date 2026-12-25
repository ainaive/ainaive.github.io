import { z } from "astro/zod";

import { PIXEL_ICON } from "./pixel-icon";

/** Every localized field carries both languages — there is no fallback. */
const l10n = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
});

export const appSchema = z.object({
  name: z.string().min(1),
  order: z.number().int().positive(),
  /** A short category label shown beside the icon, e.g. "web app". */
  kind: l10n,
  /** The app's mark, drawn as text: see src/lib/pixel-icon.ts. */
  icon: z
    .string()
    .regex(PIXEL_ICON, "icon must be 9 rows of 9, using only # and ."),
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
  links: z
    .object({
      live: z.url({ protocol: /^https$/ }).optional(),
      /** The latest release, for an app you install. */
      download: z.url({ protocol: /^https$/ }).optional(),
      github: z.url({ protocol: /^https$/ }).optional(),
    })
    .default({}),
});

export type App = z.infer<typeof appSchema>;
