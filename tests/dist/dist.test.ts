import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { knockScript } from "../../src/lib/knock-script";
import { themeScript } from "../../src/lib/theme-script";

/**
 * Post-build assertions over dist/ — the contract the published site must
 * honor. Run via `bun run test:dist` after `bun run build`.
 */
const DIST = join(import.meta.dir, "../../dist");

const read = (path: string) => Bun.file(join(DIST, path)).text();

let enHtml: string;
let zhHtml: string;
let notFoundHtml: string;

beforeAll(async () => {
  if (!existsSync(DIST)) {
    throw new Error("dist/ not found — run `bun run build` first");
  }
  enHtml = await read("index.html");
  zhHtml = await read("zh/index.html");
  notFoundHtml = await read("404.html");
});

const APP_NAMES = ["Mercury", "Amytis", "Ovid", "Monecraft", "Janus"];

describe("pages and platform assets exist", () => {
  test.each([
    "index.html",
    "zh/index.html",
    "404.html",
    "favicon.svg",
    "apple-touch-icon.png",
    "fonts/geist-latin.woff2",
    "fonts/geist-mono-latin.woff2",
    "fonts/doto-latin.woff2",
    "sitemap-index.xml",
    "robots.txt",
    "_headers",
    "og/og-en.png",
    "og/og-zh.png",
  ])("dist/%s", (file) => {
    expect(existsSync(join(DIST, file))).toBe(true);
  });
});

describe("client JavaScript: two inline scripts and nothing else", () => {
  test("every page has the theme script; only homepages add the knock script", () => {
    for (const [html, expected] of [
      [enHtml, [themeScript, knockScript]],
      [zhHtml, [themeScript, knockScript]],
      [notFoundHtml, [themeScript]],
    ] as const) {
      const scripts = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi),
      ];
      // no src, no type="module" — just the bytes the CSP hashes allow
      expect(scripts.map(([, attributes]) => attributes!.trim())).toEqual(
        expected.map(() => ""),
      );
      expect(scripts.map(([, , body]) => body!)).toEqual([...expected]);
    }
  });

  test("the CSP allows those two scripts by hash, and no others", async () => {
    const sha = (script: string) =>
      `'sha256-${new Bun.CryptoHasher("sha256").update(script).digest("base64")}'`;
    expect(await read("_headers")).toContain(
      `script-src ${sha(themeScript)} ${sha(knockScript)};`,
    );
  });

  test("the theme toggle is a real button, hidden until the script runs", () => {
    for (const html of [enHtml, zhHtml]) {
      expect(html).toMatch(
        /<button[^>]*type="button"[^>]*data-theme-toggle[^>]*aria-pressed="false"/,
      );
    }
  });
});

describe("locales and language plumbing", () => {
  test("en page declares lang and canonical", () => {
    expect(enHtml).toContain('<html lang="en"');
    expect(enHtml).toContain('rel="canonical" href="https://ainaive.com/"');
  });

  test("zh page declares lang and canonical", () => {
    expect(zhHtml).toContain('<html lang="zh-Hans"');
    expect(zhHtml).toContain('rel="canonical" href="https://ainaive.com/zh/"');
  });

  test("hreflang triple on both pages", () => {
    for (const html of [enHtml, zhHtml]) {
      expect(html).toContain('hreflang="en" href="https://ainaive.com/"');
      expect(html).toContain('hreflang="zh-Hans" href="https://ainaive.com/zh/"');
      expect(html).toContain('hreflang="x-default" href="https://ainaive.com/"');
    }
  });

  test("zh page marks embedded Latin with lang=\"en\"", () => {
    expect(zhHtml).toContain('lang="en"');
  });

  test("OG locale and image per locale", () => {
    expect(enHtml).toContain('property="og:locale" content="en_US"');
    expect(enHtml).toContain("https://ainaive.com/og/og-en.png");
    expect(zhHtml).toContain('property="og:locale" content="zh_CN"');
    expect(zhHtml).toContain("https://ainaive.com/og/og-zh.png");
  });
});

/** what a reader sees: scripts and tags removed */
const visibleText = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]*>/g, "");

describe("copy", () => {
  test("no source markup leaks into the page", () => {
    for (const html of [enHtml, zhHtml]) {
      // the tail mark (src/lib/tail.ts) and inline links (inline-links.ts)
      expect(visibleText(html)).not.toMatch(/\||\]\(/);
    }
  });
});

describe("the shelf", () => {
  test.each(APP_NAMES)("%s appears on both locales", (name) => {
    expect(enHtml).toContain(name);
    expect(zhHtml).toContain(name);
  });

  test("tiles disclose details natively, each on its own, none pre-opened", () => {
    for (const html of [enHtml, zhHtml]) {
      expect(html).toContain("<details");
      expect(html).toContain("<summary");
      expect(html).not.toMatch(/<details[^>]*\bopen\b/);
      // a shared name= would make opening one tile close another
      expect(html).not.toMatch(/<details[^>]*\bname=/);
    }
  });

  test("counts its apps on both locales", () => {
    const count = (html: string) => html.match(/<li class="app-tile"/g)!.length;
    expect(visibleText(enHtml)).toContain(
      `${count(enHtml)} things · more in the works`,
    );
    expect(visibleText(zhHtml)).toContain(`${count(zhHtml)} 件 · 更多在路上`);
  });

  /** a tile's links as [text, href]: its name, its row, and its details */
  const tile = (html: string, app: string) => {
    const li = html
      .split('<li class="app-tile"')
      .find((part) => new RegExp(`class="name"[^>]*>\\s*${app}\\s*<`).test(part))!
      .split("</li>")[0]!;
    const links = (part: string) =>
      [...part.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(
        ([, href, body]) => [visibleText(body!).trim(), href!],
      );
    const [lead, rest] = li.split("<nav");
    const [row, details] = rest!.split("<details");
    return { name: links(lead!), row: links(row!), details: links(details!) };
  };
  const repo = (app: string) => `https://github.com/hutusi/${app}`;

  test("a tile leads to its site when it has one", () => {
    for (const html of [enHtml, zhHtml]) {
      const { name, row } = tile(html, "Amytis");
      expect(name).toEqual([["Amytis", "https://amytis.vercel.app"]]);
      expect(row[0]).toEqual(["amytis.vercel.app↗", name[0]![1]!]);
    }
  });

  test("the English page opens Mercury and Roma in English", () => {
    for (const [app, host] of [
      ["Mercury", "mercury.ainaive.com"],
      ["Roma", "babuban.com"],
    ] as const) {
      for (const [html, href] of [
        [enHtml, `https://${host}/en`],
        [zhHtml, `https://${host}`],
      ] as const) {
        const { name, row } = tile(html, app);
        expect(name).toEqual([[app, href]]);
        // the address stays short either way
        expect(row[0]).toEqual([`${host}↗`, href]);
      }
    }
  });

  test("without a site, it leads to the download, then the source", () => {
    for (const [html, download, source] of [
      [enHtml, "Download", "Source"],
      [zhHtml, "下载", "源码"],
    ] as const) {
      for (const app of ["Ovid", "Janus"]) {
        const release = `${repo(app.toLowerCase())}/releases/latest`;
        expect(tile(html, app)).toEqual({
          name: [[app, release]],
          row: [
            [`${download}↗`, release],
            [source, repo(app.toLowerCase())],
          ],
          details: [],
        });
      }
    }
  });

  test("a third link waits in the details, so the row stays on one line", () => {
    for (const [html, download, source] of [
      [enHtml, "Download", "Source"],
      [zhHtml, "下载", "源码"],
    ] as const) {
      const { row, details } = tile(html, "Tiro");
      expect(row).toEqual([
        ["tiro.ainaive.com↗", "https://tiro.ainaive.com"],
        [download, `${repo("tiro")}/releases/latest`],
      ]);
      expect(details).toEqual([[source, repo("tiro")]]);
    }
  });
});

describe("links", () => {
  const hrefs = (html: string) =>
    [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]!);

  test("internal links resolve to files in dist", () => {
    for (const html of [enHtml, zhHtml, notFoundHtml]) {
      for (const href of hrefs(html)) {
        if (!href.startsWith("/") || href.startsWith("//")) continue;
        const path = href.split(/[?#]/)[0]!;
        const candidates = [
          join(DIST, path),
          join(DIST, path, "index.html"),
          join(DIST, `${path}.html`),
        ];
        expect(
          candidates.some((c) => existsSync(c)),
          `unresolved internal link: ${href}`,
        ).toBe(true);
      }
    }
  });

  test("external links are https and carry noopener", () => {
    for (const html of [enHtml, zhHtml]) {
      for (const href of hrefs(html)) {
        if (!/^[a-z]+:\/\//.test(href)) continue;
        expect(href.startsWith("https://"), `non-https link: ${href}`).toBe(
          true,
        );
      }
      const externalAnchors = [
        ...html.matchAll(/<a\s[^>]*href="https:\/\/[^"]*"[^>]*>/g),
      ].map((m) => m[0]);
      for (const anchor of externalAnchors) {
        expect(anchor, `missing rel=noopener: ${anchor}`).toContain("noopener");
      }
    }
  });
});

describe("sitemap", () => {
  test("lists both locale URLs with alternates", async () => {
    const indexXml = await read("sitemap-index.xml");
    const [, sitemapFile] = /<loc>https:\/\/ainaive\.com\/(.*?)<\/loc>/.exec(
      indexXml,
    )!;
    const xml = await read(sitemapFile!);
    expect(xml).toContain("<loc>https://ainaive.com/</loc>");
    expect(xml).toContain("<loc>https://ainaive.com/zh/</loc>");
    expect(xml).toContain('hreflang="zh-Hans"');
  });
});

describe("weight budget", () => {
  test("HTML + CSS + fonts stay under 250 KB per locale", async () => {
    const htmlBytes = Math.max(
      Buffer.byteLength(enHtml),
      Buffer.byteLength(zhHtml),
    );
    let fontBytes = 0;
    for (const f of readdirSync(join(DIST, "fonts"))) {
      if (f.endsWith(".woff2")) fontBytes += Bun.file(join(DIST, "fonts", f)).size;
    }
    let cssBytes = 0;
    const astroDir = join(DIST, "_astro");
    if (existsSync(astroDir)) {
      for (const f of readdirSync(astroDir)) {
        if (f.endsWith(".css")) {
          cssBytes += Bun.file(join(astroDir, f)).size;
        }
      }
    }
    expect(htmlBytes + fontBytes + cssBytes).toBeLessThan(250 * 1024);
  });
});
