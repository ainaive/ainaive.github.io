import { z } from "astro/zod";

/** Every localized field carries both languages — there is no fallback. */
const l10n = z.object({
  en: z.string().min(1),
  zh: z.string().min(1),
});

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
  links: z
    .object({
      live: z.url({ protocol: /^https$/ }).optional(),
      github: z.url({ protocol: /^https$/ }).optional(),
    })
    .default({}),
});

export type App = z.infer<typeof appSchema>;
