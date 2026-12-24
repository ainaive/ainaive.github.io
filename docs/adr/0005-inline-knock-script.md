# ADR 0005 — A second inline script for the pixel T

Date: 2026-12-24 · Status: accepted · Amends: ADR 0004

## Context

In the improved homepage design, brushing a pointer across the hero's pixel T knocks its pixels loose: they fall, leave their cells empty for a second, and grow back. ADR 0004 allows one script, for the theme choice, and says any further client JavaScript needs its own ADR.

Options considered:

1. **Leave it out** — keeps one script; loses the one thing on the page you can play with.
2. **CSS only** (`:hover` plus transitions) — no script, but a pixel can only react to its own hover, so it knocks one at a time instead of a small cluster, and does next to nothing on touch.
3. **A small inline script** that marks the pixels near the pointer, with the motion in CSS.

## Decision

Option 3, under the same limits as the theme script:

- **One script, inline beside the figure**, from a single constant in `src/lib/knock-script.ts`. Only the two homepages have the figure, so only they carry it; the 404 page keeps the theme script alone.
- **One job.** On `pointermove` and `pointerdown` it adds a `knock` class to pixels within 1.3 cells of the pointer, and it removes the class when their animation ends or is cancelled. Under reduced motion it does nothing, so no classes pile up to play later. No network, no storage, no other DOM changes — a unit test bans the usual APIs and caps the script at 1.25 KB, and others run it against a fake figure.
- **The motion is CSS**, inside `prefers-reduced-motion: no-preference`, like the falling pixels. With reduced motion nothing moves.
- **Allowed by hash.** `script-src` in `public/_headers` now names two SHA-256 hashes — still no `'unsafe-inline'`. A unit test fails with the new hash whenever either script changes.
- **Purely decorative.** Without JavaScript the T is drawn the same and its loose pixels still fall.

## Consequences

- The site ships "two hashed inline scripts, nothing else". Docs and the post-build test say so, page by page.
- The bar for a third stays where ADR 0004 put it: its own ADR and a stated reason.
