import { describe, expect, test } from "bun:test";

import { appSchema } from "../../src/lib/schema";

const valid = {
  name: "Example",
  order: 1,
  kind: { en: "web app", zh: "网页应用" },
  icon: "##.....##\n".repeat(9),
  tagline: { en: "A thing.", zh: "一个东西。" },
  description: { en: "It does a thing.", zh: "它做一件事。" },
  meta: { en: ["Web app", "Fast"], zh: ["网页应用", "很快"] },
  links: { live: "https://example.com" },
};

describe("appSchema", () => {
  test("accepts a fully bilingual entry", () => {
    expect(appSchema.safeParse(valid).success).toBe(true);
  });

  test("rejects a missing Chinese translation — no fallback, ever", () => {
    const missingZh = {
      ...valid,
      description: { en: "English only." },
    };
    const result = appSchema.safeParse(missingZh);
    expect(result.success).toBe(false);
  });

  test("rejects an empty translation string", () => {
    const emptyZh = { ...valid, tagline: { en: "A thing.", zh: "" } };
    expect(appSchema.safeParse(emptyZh).success).toBe(false);
  });

  test("rejects a missing kind translation", () => {
    const noZhKind = { ...valid, kind: { en: "web app" } };
    expect(appSchema.safeParse(noZhKind).success).toBe(false);
  });

  test("rejects an icon that isn't nine rows of nine pixels", () => {
    const row = "##.....##";
    for (const icon of [
      "",
      Array(8).fill(row).join("\n"),
      Array(10).fill(row).join("\n"),
      [...Array(8).fill(row), "#"].join("\n"),
      [...Array(8).fill(row), "xx.....xx"].join("\n"),
      // nothing drawn
      Array(9).fill(".........").join("\n"),
    ]) {
      expect(appSchema.safeParse({ ...valid, icon }).success).toBe(false);
    }
  });

  test("rejects mismatched meta fact counts between languages", () => {
    const lopsided = {
      ...valid,
      meta: { en: ["One", "Two", "Three"], zh: ["一", "二"] },
    };
    expect(appSchema.safeParse(lopsided).success).toBe(false);
  });

  test("a site has one address for both languages, or one each", () => {
    const live = (value: unknown) =>
      appSchema.safeParse({ ...valid, links: { live: value } }).data?.links
        .live;
    const en = "https://example.com/en";
    const zh = "https://example.com";
    expect(live(zh)).toBe(zh);
    expect(live({ en, zh })).toEqual({ en, zh });
    expect(live({ en })).toBeUndefined();
    expect(live({ en: "http://example.com/en", zh })).toBeUndefined();
  });

  test.each(["live", "download", "github"])("%s must be https", (link) => {
    const withLink = (url: string) =>
      appSchema.safeParse({ ...valid, links: { [link]: url } }).success;
    expect(withLink("https://example.com")).toBe(true);
    expect(withLink("http://example.com")).toBe(false);
  });
});
