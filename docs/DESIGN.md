# DESIGN.md — the Fallen Pixel brand book

This document drives the CSS, not the other way around. If a visual decision isn't recorded here, it isn't a decision yet. Read this before touching `src/styles/global.css` or adding a component.

The source design is the "Improved" page of the canvas "ainaive.com homepage redesign" (EN, 中文 and phone artboards at 1280 and 390 px). Fallen Pixel replaced the earlier Paper & Seal look in December 2026 and was tightened later that month: a smaller hero, pixel icons instead of numbers and ghost words, and a plain text header.

## The brand in one paragraph

**AI Naive** is "AI Native" with the T — the Technology — fallen out. It is part self-deprecation, part stance: no grand AI narrative, no pitch deck; an ordinary developer using AI tools to quietly ship one real thing after another. The visual language is a dot-matrix display left on a white desk: monochrome, one orange signal, everything else set with restraint. The T isn't crossed out — it has come apart, and its pixels are still falling. The result must read as _calm and exact_, never gimmicky: the pixels are the one playful gesture, and they stay small.

## The device: the fallen T

- **Wordmark:** `AI NA IVE` in Doto (dot-matrix, weight 900), with **three accent pixels** of falling size scattered in the gap where the T was (`src/components/Wordmark.astro`). Screen readers hear "AI Naive" from a visually hidden span; the letters and the gap are `aria-hidden`.
- **Logo mark:** a 5×7 pixel T in the accent whose last stem pixel has already dropped (`src/components/LogoMark.astro`). It sits beside the words "AI Naive" in the header, and is the favicon and touch icon. It is decorative — it never stands alone as a link name.
- **Hero figure:** a 24×24 pixel T coming apart, drawn at build time from a fixed seed (`src/lib/pixel-t.ts` → `src/components/PixelT.astro`, one inline SVG). Its bar thins toward the ends, its stem loosens toward the foot, and the pixels below the stem fall on a loop. Same drawing every build. Each breakpoint sets its own cell and pixel sizes in whole px, so it stays crisp: 13 px cells with 11/7/5 px pixels, then 10 with 8/6/4, then 8 with 6/4/2. Brush it and pixels are knocked loose, then grow back (ADR 0005). It carries no caption: the wordmark and the manifesto beside it already tell the joke, and a label would explain it a third time.
- **App icons:** 9×9 pixel drawings in the accent, 27 px on the tile, kept as text in each app's YAML (`src/lib/pixel-icon.ts`).

## Color tokens

Single source of truth: `src/lib/palette.ts`. `global.css` uses the same hex values via `light-dark()`; a unit test keeps the two in sync, and another holds every pairing below to its contrast floor.

| Token         | Light     | Dark      | Role                                                 |
| ------------- | --------- | --------- | ---------------------------------------------------- |
| `--bg`        | `#FFFFFF` | `#0A0A0A` | page background                                      |
| `--fg`        | `#0A0A0A` | `#F5F5F5` | text (19.8:1 / 18.2:1)                               |
| `--muted`     | `#666666` | `#A1A1A1` | secondary text, labels, mono meta (5.7:1 / 7.7:1)    |
| `--line`      | `#E8E8E8` | `#262626` | hairlines                                            |
| `--ghost`     | `#FAFAFA` | `#121212` | tile hover fill                                      |
| `--pill`      | `#E0E0E0` | `#333333` | quiet link underlines (404)                          |
| `--footer-bg` | `#0A0A0A` | `#111111` | the footer block (dark in both themes)               |
| `--footer-fg` | `#FAFAFA` | same      | footer text; `--footer-muted` `#A1A1A1` for its meta |
| `--accent`    | `#F2542D` | same      | the one signal color — see the rule below            |

**The accent rule.** `#F2542D` is 3.45:1 on white (5.7:1 on near-black) — fine for marks, not for words. It colors _non-text things only_: the pixels (wordmark, logo, hero, app icons, favicon), arrows (the CTA and each tile's main link), the underline of the About link, focus rings, and `::selection` (with `#0A0A0A` text on it, 5.7:1). It never sets body text, link text or labels. The test holds it to 3:1 (WCAG non-text) on every background it sits on.

There are no per-app colors: one accent keeps the sheet calm. Apps get their identity from their icon and `kind` label instead.

## Typography

- **Geist** (everything but the display pieces) and **Geist Mono** (the kind labels) — SIL OFL, self-hosted latin-subset variable woff2, wght 400–600 and 400–500.
- **Doto** (display: wordmark, Latin shelf heading, 404), always at weight 900 — SIL OFL, self-hosted latin subset, wght 600–900.
- All three together are ~57 KB. They are served from `/fonts` only — never Google Fonts (CSP, privacy, and it is unreachable from mainland China). `font-display: swap`; Geist and Doto are preloaded.
- **Chinese: system sans fonts only.** No CJK webfont, ever (they are megabytes). Stack: `"Geist", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`. Doto has no CJK glyphs, so every Doto element that can hold Chinese (the shelf heading) switches to the sans stack under `:lang(zh-Hans)` at weight 600. Latin names and the wordmark stay in Latin fonts on both locales.
- Sizes are set in px against the canvas, with breakpoints at 960 and 640 px: wordmark 93 → 72 → 60 px (never wider than its column: `min(93px, 100cqi / 5.5)`, so its non-wrapping ~5.4 em fits at any width or zoom), tagline 28 → 24 on phones, shelf heading 44 → 36 (Chinese 40 → 36), about 26 → 22, footer motto 44 → 36. Body 16 px, manifesto 17 → 16, app names 21, tiles 15, tile links and the count 14, facts 13, kind labels 12.
- **Sentence tails stay together.** The last two words (four characters in Chinese) never wrap apart, so no line ends in a lone word or a stranded 。 (`src/lib/tail.ts`; copy can mark its own tail with `|`).
- Chinese text: looser `line-height` (1.75 vs 1.6 for Latin body); never letter-space CJK; punctuation stays full-width.

## Layout

- `max-inline-size: 65rem` (1040 px) shell with 24 px gutters (in px, like the type, so a larger browser font size doesn't squeeze the content). Everything you can click is at least 44 px tall, except a link inside a sentence.
- **Header:** sticky, solid page color, one hairline under it. Logo left; GitHub, hutu.si, the other locale by its own name ("中文" / "English") and the theme toggle right, all in muted text that darkens on hover. Below 390 px the links close up; below 358 px hutu.si drops out (the footer has it).
- **Hero:** two columns — wordmark, tagline, muted manifesto and a "Browse the shelf ↓" link, beside the pixel T. On phones (≤ 640 px) the T shares the link's row, at the right edge, instead of taking one of its own; where both don't fit (large text), it drops below. The artboard overlaps the two and tucks the T 16 px higher, which only works for one engine's line breaks: WebKit's last line ran into it. So they are laid out together here, and the T's pixels never touch the text or the link. The figure's empty top rows do reach 8 px over the link when the T drops below, so the link stays on top to keep its whole tap area. Below 360 px the T shrinks to stay beside the link.
- **The shelf is a sheet:** tiles in an `<ol>` grid sharing 1 px `--line` hairlines with **zero gaps**. 3 columns, 2 at ≤ 960 px. On phones it becomes a plain ruled list: one column, no side borders, no line under the last tile (the one above About closes the list), flush with the text. A count ("9 things · more in the works") sits on the heading's baseline; phones keep only "9 things".
- **Tile anatomy:** icon left, kind right → name → tagline (muted, with room reserved for its longest case so rows line up) → an action row: at most two links, the main one first, and More +/Less − at the right edge → a native `<details>` disclosure that unfolds _below_ that row with the description, the facts as one muted line and, if there is one, the third link. Tiles open independently. The links are the site's address, "Download" and "Source", in that order; the main link is the first of these an app has, and the whole area above the action row leads to the same place. Hover fills the tile with `--ghost` (not on phones).
- **About ("Maker's mark"):** one large sentence under a hairline; the label is there for assistive tech only. **Footer:** a dark block with the motto in large type, the same motto in the other language under it, and a 2×2 link grid. It grows to fill whatever a tall screen leaves over.
- No `border-radius` (focus outlines are the exception) and no shadows. Depth comes from the `--ghost` fill and hairlines.

## Motion & interaction

- Permitted motion: the falling and knocked pixels in the hero figure, the CTA arrow's 3 px nudge, the tile's hover fill and disclosure height (`::details-content` + `interpolate-size`; browsers without support toggle instantly), and smooth in-page scrolling — all inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion, the loose pixels hang in place. Links change color on hover, or don't change at all; they never fade.
- Focus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`, with the offset tuned where a target sits against an edge. Never remove an outline without drawing it somewhere better: a tile's name link shows its ring around the whole area it covers.
- External links: `rel="noopener"`, no `target="_blank"`. The ↗ marks each tile's main link and nothing else.

## Theme

`color-scheme: light dark` + `light-dark()` on every token, so the page follows the system by default. The header toggle overrides it: one hashed inline script (ADR 0004) stores the choice and sets `data-theme` on `<html>`, which only flips `color-scheme`. The button shows what you'd switch to: a moon in light mode, a sun in dark. Without JS the toggle is hidden and the system wins. Both modes are first-class: check every change in both before committing. The footer is dark in both.

## Voice

Honest, plain, a little wry. No hype words (revolutionary, powerful, seamless, 赋能, 极致). Chinese copy is written, not translated — it should read as if it were the original. Both languages state what a thing _is_ and what it _does_, then stop.

**Display lines take no closing period** — the tagline, the footer motto and headings, in both languages; prose keeps its full stops. A 。 at display size reads as a stray circle, Chinese headlines leave it out anyway, and the footer sets both mottos together, so English follows suit. Inner commas stay: they carry the rhythm ("Small software, honestly made", "无用之用，方为大用").
