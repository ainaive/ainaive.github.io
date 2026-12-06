# DESIGN.md — the Fallen Pixel brand book

This document drives the CSS, not the other way around. If a visual decision isn't recorded here, it isn't a decision yet. Read this before touching `src/styles/global.css` or adding a component.

The source design is the canvas "ainaive.com homepage redesign" (EN, 中文 and phone artboards). Fallen Pixel replaced the earlier Paper & Seal look (ivory paper, Newsreader serif, a cinnabar seal, one accent per app) in December 2026.

## The brand in one paragraph

**AI Naive** is "AI Native" with the T — the Technology — fallen out. It is part self-deprecation, part stance: no grand AI narrative, no pitch deck; an ordinary developer using AI tools to quietly ship one real thing after another. The visual language is a dot-matrix display left on a white desk: monochrome, one orange signal, everything else set with restraint. The T isn't crossed out — it has come apart, and its pixels are still falling. The result must read as _calm and exact_, never gimmicky: the pixels are the one playful gesture, and they stay small.

## The device: the fallen T

- **Wordmark:** `AI NA IVE` in Doto (dot-matrix, weight 900), with **three accent pixels** of falling size scattered in the gap where the T was (`src/components/Wordmark.astro`). Screen readers hear "AI Naive" from a visually hidden span; the letters and the gap are `aria-hidden`.
- **Logo mark:** a 5×7 pixel T in the accent whose last stem pixel has already dropped (`src/components/LogoMark.astro`). It sits beside the words "AI Naive" in the header, and is the favicon and touch icon. It is decorative — it never stands alone as a link name.
- **Hero figure:** a 24×24 pixel T coming apart, drawn at build time from a fixed seed (`src/lib/pixel-t.ts` → `src/components/PixelT.astro`, one inline SVG). Its bar thins toward the ends, its stem loosens toward the foot, and the pixels below the stem fall on a loop. Same drawing every build. It carries no caption: the wordmark and the manifesto beside it already tell the joke, and a label would explain it a third time.

## Color tokens

Single source of truth: `src/lib/palette.ts`. `global.css` uses the same hex values via `light-dark()`; a unit test keeps the two in sync, and another holds every pairing below to its contrast floor.

| Token         | Light     | Dark      | Role                                                 |
| ------------- | --------- | --------- | ---------------------------------------------------- |
| `--bg`        | `#FFFFFF` | `#0A0A0A` | page background                                      |
| `--fg`        | `#0A0A0A` | `#F5F5F5` | text (19.8:1 / 18.2:1)                               |
| `--muted`     | `#666666` | `#A1A1A1` | secondary text, labels, mono meta (5.7:1 / 7.7:1)    |
| `--line`      | `#EAEAEA` | `#242424` | hairlines                                            |
| `--ghost`     | `#F4F4F4` | `#161616` | open-tile fill, ghost words, hover wash              |
| `--pill`      | `#E0E0E0` | `#333333` | pill borders, link underlines                        |
| `--footer-bg` | `#0A0A0A` | `#111111` | the footer block (dark in both themes)               |
| `--footer-fg` | `#FAFAFA` | same      | footer text; `--footer-muted` `#A1A1A1` for its meta |
| `--accent`    | `#F2542D` | same      | the one signal color — see the rule below            |

**The accent rule.** `#F2542D` is 3.45:1 on white (5.7:1 on near-black) — fine for marks, not for words. It colors _non-text things only_: the pixels (wordmark, logo, hero, favicon), the CTA arrow, the tile hover halftone and ghost word, focus rings, and `::selection` (with `#0A0A0A` text on it, 5.7:1). It never sets body text, link text or labels. The test holds it to 3:1 (WCAG non-text) on every background it sits on.

**Hover washes are capped.** Where the accent is laid _under_ text — the tile halftone and the hovered ghost word — it is mixed at `--hover-tint` (18%, `hoverTint` in `palette.ts`), the most that keeps muted text at 4.5:1 (4.6:1 on white). The contrast test composites the wash and fails the build if the tint goes up. The canvas used 38% dots and a 30% ghost; both dropped muted text to ~3.6–4:1.

There are no per-app colors: one accent keeps the sheet calm. Apps get their identity from their `kind` label and ghost word instead.

## Typography

- **Geist** (body, UI) and **Geist Mono** (numbers, kinds, meta facts, link and disclosure labels) — SIL OFL, self-hosted latin-subset variable woff2, wght 400–600 and 400–500.
- **Doto** (display: wordmark, Latin tagline, shelf heading, ghost words, 404) — SIL OFL, self-hosted latin subset, wght 600–900.
- All three together are ~57 KB. They are served from `/fonts` only — never Google Fonts (CSP, privacy, and it is unreachable from mainland China). `font-display: swap`; Geist and Doto are preloaded.
- **Chinese: system sans fonts only.** No CJK webfont, ever (they are megabytes). Stack: `"Geist", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`. Doto has no CJK glyphs, so every Doto element that can hold Chinese (tagline, shelf heading) switches to the sans stack under `:lang(zh-Hans)` at weight 600/700. Latin names and the wordmark stay in Latin fonts on both locales.
- Sizes are set in px against the canvas, with one breakpoint at 900 px: wordmark ~90 → 59 px (sized from its own column with container units, `min(5.75rem, 100cqi / 5.5)`, so its non-wrapping ~5.4 em fits at any width, zoom or default text size), tagline 44 → 32, shelf heading 64 → 44, about 28 → 22, footer motto 52 → 38. Body 16 px, manifesto 17 px, tiles 15 px, mono labels 12–13 px.
- Chinese text: looser `line-height` (1.75 vs 1.6 for Latin body); never letter-space CJK; punctuation stays full-width.

## Layout

- `max-inline-size: 65rem` (1040 px) shell with 24 px gutters.
- **Header:** sticky, the page color at 82% over a 10 px backdrop blur. Logo left; GitHub icon, theme toggle, the other locale ("中" / "EN") and a hutu.si pill right. The pill hides at ≤ 900 px.
- **Hero:** two columns (`1.1fr / 1fr`) — wordmark, tagline, manifesto and a "Browse the shelf ↓" link beside the pixel T. One column at ≤ 900 px.
- **The shelf is a sheet:** tiles in an `<ol>` grid sharing 1 px `--line` hairlines with **zero gaps**. 3 columns, 2 at ≤ 64rem, 1 at ≤ 40rem. A mono counter ("09 things · more in the works") sits in the shelf head.
- **Tile anatomy:** mono `01` · kind row → name → tagline (muted) → a native `<details name>` disclosure holding the description and the meta facts as one mono line (exclusive accordion — one open at a time) → links pinned at the tile's foot, with More +/Less − at the foot's right edge. A ghost word in Doto sits behind the bottom-right corner. Open tiles fill with `--ghost` (and take no halftone — dots on grey can't keep 4.5:1); hover lays a 7 px accent halftone and tints the ghost word, both at `--hover-tint`.
- **About ("Maker's mark"):** a mono label column beside one large sentence. **Footer:** a dark block with the motto in large type, the same motto in the other language under it, and a 2×2 link grid.
- `border-radius` only on round things (icon buttons, the pill). No shadows. Depth comes from `--ghost` fills and hairlines.

## Motion & interaction

- Permitted motion: the falling pixels in the hero figure, the tile disclosure height (`::details-content` + `interpolate-size`; browsers without support toggle instantly), link opacity fades, and smooth in-page scrolling — all inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion, the loose pixels hang in place.
- Focus: `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`. Never remove outlines.
- External links: trailing ↗ glyph, `rel="noopener"`, no `target="_blank"`.

## Theme

`color-scheme: light dark` + `light-dark()` on every token, so the page follows the system by default. The header toggle overrides it: one hashed inline script (ADR 0004) stores the choice and sets `data-theme` on `<html>`, which only flips `color-scheme`. Without JS the toggle is hidden and the system wins. Both modes are first-class: check every change in both before committing. The footer is dark in both.

## Voice

Honest, plain, a little wry. No hype words (revolutionary, powerful, seamless, 赋能, 极致). Chinese copy is written, not translated — it should read as if it were the original. Both languages state what a thing _is_ and what it _does_, then stop.

**Display lines take no closing period** — the tagline, the footer motto and headings, in both languages; prose keeps its full stops. A 。 at display size reads as a stray circle, Chinese headlines leave it out anyway, and the footer sets both mottos together, so English follows suit. Inner commas stay: they carry the rhythm ("Small software, honestly made", "无用之用，方为大用").
