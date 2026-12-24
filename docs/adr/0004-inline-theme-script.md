# ADR 0004 — One inline script for the theme choice

Date: 2026-12-05 · Status: accepted · Amends: ADR 0001 · Amended by: ADR 0005 (a second script, for the pixel T)

## Context

ADR 0001 shipped zero client JavaScript, and that held through the stamp-sheet redesign — every interaction so far (language switch, tile disclosure, dark mode following the system) had a native or CSS answer.

The Fallen Pixel redesign puts a dark-mode toggle in the header. A visitor who wants dark mode on a light system (or the reverse) has no way to say so without one. Options considered:

1. **Follow the system only, no toggle** — keeps zero JS; loses the control the design asks for.
2. **CSS-only toggle** (hidden checkbox + `:has()`) — no JS, but the choice can't outlive the page: it resets on every load and on every EN ↔ 中文 switch, which reads as broken.
3. **A small inline script that remembers the choice** in `localStorage`.

## Decision

Option 3, under tight limits:

- **One script, inline in `<head>`**, from a single constant in `src/lib/theme-script.ts`. It runs before first paint so a saved theme never flashes.
- **Theme only.** It reads and writes one `localStorage` key, sets `data-theme` on `<html>` (CSS flips `color-scheme`; `light-dark()` does the rest), marks `data-js`, and keeps the button's `aria-pressed` in step. It re-reads the saved choice when a page comes back from the back/forward cache (`pageshow`) or another tab changes it (`storage`), so no open page holds a stale theme. No network, no other DOM changes — a unit test bans `fetch`, `src`, `innerHTML` and friends and caps it at 1.5 KB, and others run it against a fake browser.
- **Allowed by hash.** The CSP in `public/_headers` names its SHA-256 in `script-src` — no `'unsafe-inline'`. A unit test fails with the new hash whenever the script changes.
- **Progressive enhancement.** The toggle is hidden until the script runs (`:root:not([data-js])`). Without JS the site follows the system setting exactly as before. Where storage can't be read (a visitor blocking site data), the script stops before marking `data-js`: a toggle that can't remember would forget on every navigation and on Back, so it isn't offered. Likewise a click changes the theme only once the choice is saved; if the write fails (a full quota), nothing changes and the toggle hides. Browsers without `light-dark()` (where the palette is pinned to light) get no toggle either, so it never claims a dark mode it can't show.
- **A dist test asserts every page carries exactly this script and no other.**

## Consequences

- The site is no longer "zero JS" — it is "one hashed theme script, nothing else". Docs and the post-build test say so.
- Any further client JavaScript needs its own ADR; this one is not a precedent for islands.
- The `theme-color` metas still follow the system, not a manual choice — accepted; it only tints browser chrome.
