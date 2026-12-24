# AI Naive — ainaive.com

The storefront for **AI Naive**: "AI Native" with the T — the Technology — fallen out. An ordinary developer using AI tools to quietly ship one real thing after another. This repo is the static, bilingual (English / 简体中文) showcase that presents those apps.

Built with Astro + strict TypeScript and hand-written CSS. Two runtime dependencies. The published site ships **two tiny inline scripts** — one remembers the light/dark choice ([ADR 0004](docs/adr/0004-inline-theme-script.md)), one lets you knock pixels off the hero’s T ([ADR 0005](docs/adr/0005-inline-knock-script.md)) — and no other client-side JavaScript.

## Quickstart

```sh
bun install
bun run dev       # http://localhost:4321  (English) and /zh/ (中文)
bun run verify    # the full quality gate — must be green before anything lands on main
```

## Scripts

| Script            | What it does                                                                            |
| ----------------- | --------------------------------------------------------------------------------------- |
| `bun run dev`     | dev server with hot reload                                                              |
| `bun run build`   | static build to `dist/`                                                                 |
| `bun run preview` | serve the built `dist/` locally                                                         |
| `bun run verify`  | format check → lint → `astro check` → unit tests → build → dist tests → HTML validation |
| `bun run format`  | apply Prettier                                                                          |

## Where things live

- **App entries** — `src/content/apps/*.yaml`, one file per app. To add an app, read [docs/CONTENT.md](docs/CONTENT.md).
- **All UI copy** — `src/i18n/ui.ts`, typed so English and Chinese cannot drift.
- **The design system** — [docs/DESIGN.md](docs/DESIGN.md), the Fallen Pixel brand book. It drives the CSS.
- **Decisions** — [docs/adr/](docs/adr/).

## Deploy

### Primary: GitHub Pages

Every push to `main` deploys via `.github/workflows/pages.yml` (see [docs/adr/0003](docs/adr/0003-hosting-cloudflare-pages.md)). One-time setup:

1. Repo Settings → Pages → Source: **GitHub Actions** (or `gh api -X POST repos/ainaive/ainaive.github.io/pages -f build_type=workflow`).
2. Custom domain: set `ainaive.com` in the Pages settings (or `gh api -X PUT repos/ainaive/ainaive.github.io/pages -f cname=ainaive.com`).
3. DNS, at the zone for `ainaive.com` (if the zone is on Cloudflare, create these **DNS-only / grey-cloud** so GitHub can verify and issue TLS):
   - apex `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - apex `AAAA` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `www` `CNAME` → `ainaive.github.io` (GitHub redirects `www` ↔ apex automatically)
4. Once the certificate is issued: enable **Enforce HTTPS** (or `gh api -X PUT repos/ainaive/ainaive.github.io/pages -F https_enforced=true`).

Note: GitHub Pages serves `public/_headers` as an inert file — the CSP/cache headers there only take effect on Cloudflare.

### Upgrade path: Cloudflare Pages

Worth the move if mainland-China reachability, per-branch preview deploys, or real `_headers` support start to matter:

1. Cloudflare dashboard → Workers & Pages → connect `ainaive/ainaive.github.io`, production branch `main`, build `bun run build`, output `dist`.
2. Custom domains: `ainaive.com` + `www.ainaive.com` with a bulk redirect `www` → apex (301).
3. Flip DNS to Cloudflare Pages and demote `pages.yml` back to `workflow_dispatch`-only so the two hosts never race.

## Regenerating brand assets

- **OG images** (`public/og/og-{en,zh}.png`): open `tools/og-template.html?locale=en` (and `?locale=zh`) at exactly 1200×630 and screenshot. Headless Chrome does it in one line per locale: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --user-data-dir="$(mktemp -d)" --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=3000 --screenshot=public/og/og-en.png "file://$PWD/tools/og-template.html?locale=en"`, run from the repo root (swap `en` for `zh` in both places for the Chinese image). The template's pixel T is a snapshot of `src/lib/pixel-t.ts` — regenerate it if that changes.
- **apple-touch-icon.png**: the logo mark (see `public/favicon.svg`) in `#f2542d` on white at 180×180 — 18 px pixels, the 5×7 T centered with its top at y = 27.
- **Fonts** (`public/fonts/{geist,geist-mono,doto}-latin.woff2`): the latin-subset variable woff2 files as served by the Google Fonts css2 API for [Geist and Geist Mono](https://github.com/vercel/geist-font) (wght 400–600 / 400–500) and [Doto](https://github.com/oliverlalan/Doto) (wght 600–900); licenses in `public/fonts/OFL.txt`.
