/**
 * Every string the site renders, in both languages. `en` defines the shape;
 * `zh` is typed against it, so a missing translation is a compile error.
 * Voice rules live in docs/CONTENT.md — honest, plain, a little wry.
 * A `|` in body copy marks a tail to keep on one line (src/lib/tail.ts).
 */

export const locales = ["en", "zh"] as const;
export type Locale = (typeof locales)[number];

const en = {
  meta: {
    title: "AI Naive — small software, honestly made",
    description:
      "The storefront of AI Naive: an ordinary developer, coding with AI, quietly making small things that are useless but fun.",
    ogLocale: "en_US",
  },
  skipLink: "Skip to content",
  header: {
    navLabel: "Site",
    github: "GitHub",
    themeToggle: "Dark mode",
    otherLocale: "中文",
  },
  hero: {
    wordmarkAria: "AI Naive",
    tagline: "Small software, honestly made",
    manifesto:
      "AI Naive is “AI Native” with the T — the Technology — fallen out. None of Big Tech’s Technology, no grand narrative, no pitch deck. Just an ordinary developer, coding with AI, quietly making small things that are |useless but fun.",
    cta: "Browse the shelf",
    figureAria: "A pixel letter T coming apart, its pixels falling away",
  },
  shelf: {
    heading: "The shelf",
    lede: "It might be useful, it might not — but it has to be fun, waiting for someone who shares your taste |to find it.",
    count: "things",
    more: "more in the works",
  },
  appTile: {
    more: "More",
    less: "Less",
    detailsAria: "details",
    download: "Download",
    source: "Source",
    factSeparator: ", ",
  },
  about: {
    label: "Maker’s mark",
    body: [
      "AI Naive is the maker’s mark of [hutusi](https://hutu.si) — fun things, |made with AI.",
    ],
  },
  footer: {
    motto: ["Useless,", "and therefore useful"],
    navLabel: "Footer",
    links: {
      shelf: "The shelf",
      github: "GitHub",
      home: "hutu.si",
    },
  },
  notFound: {
    title: "Page not found — AI Naive",
    heading: "404",
    message: "This page fell out, like the T.",
    backHome: "Back to the shelf",
  },
} as const satisfies UiShape;

const zh = {
  meta: {
    title: "AI Naive —— 小软件，认真做",
    description:
      "AI Naive 的作品陈列室：一个普通开发者，借助 AI 编程，安安静静地做出一些无用而有趣的东西。",
    ogLocale: "zh_CN",
  },
  skipLink: "跳到正文",
  header: {
    navLabel: "站点",
    github: "GitHub",
    themeToggle: "深色模式",
    otherLocale: "English",
  },
  hero: {
    wordmarkAria: "AI Naive",
    tagline: "小软件，认真做",
    manifesto:
      "AI Naive，请注意不是 AI Native，中间少了 T\u00a0——\u00a0技术(Technology)。这里没有大公司的技术，不讲宏大叙事，不做路演幻灯片，只是一个普通开发者，借助 AI 编程，安安静静地做出一些|无用而有趣的东西。",
    cta: "看看架上",
    figureAria: "一个像素字母 T 正在散开，像素纷纷掉落",
  },
  shelf: {
    heading: "架上",
    lede: "这些软件可能有用，也可能无用，但一定要有趣，等待品味相投的|你来发现。",
    count: "件",
    more: "更多在路上",
  },
  appTile: {
    more: "展开",
    less: "收起",
    detailsAria: "详情",
    download: "下载",
    source: "源码",
    factSeparator: "，",
  },
  about: {
    label: "工坊印记",
    body: [
      "AI Naive 是 [hutusi](https://hutu.si) 的工坊印记 —— 用 AI 做|有趣的东西。",
    ],
  },
  footer: {
    motto: ["无用之用，", "方为大用"],
    navLabel: "页脚",
    links: {
      shelf: "架上",
      github: "GitHub",
      home: "hutu.si",
    },
  },
  notFound: {
    title: "页面不存在 —— AI Naive",
    heading: "404",
    message: "这一页掉了，就像那个 T。",
    backHome: "回到架上",
  },
} as const satisfies UiShape;

/** The shape both languages must satisfy — structure fixed, wording free. */
type UiShape = {
  meta: { title: string; description: string; ogLocale: string };
  skipLink: string;
  header: {
    navLabel: string;
    github: string;
    themeToggle: string;
    /** the link to the other locale, in that locale's own language */
    otherLocale: string;
  };
  hero: {
    wordmarkAria: string;
    tagline: string;
    manifesto: string;
    cta: string;
    figureAria: string;
  };
  /** reads "9 things · more in the works"; phones show only the count */
  shelf: { heading: string; lede: string; count: string; more: string };
  appTile: {
    more: string;
    less: string;
    detailsAria: string;
    /** the latest release */
    download: string;
    /** the repository link */
    source: string;
    /** joins an app's facts into one line */
    factSeparator: string;
  };
  /** label names the section for assistive tech; it isn't shown */
  about: { label: string; body: readonly string[] };
  footer: {
    /** the motto, one entry per display line */
    motto: readonly string[];
    navLabel: string;
    links: { shelf: string; github: string; home: string };
  };
  notFound: {
    title: string;
    heading: string;
    message: string;
    backHome: string;
  };
};

export const ui: Record<Locale, UiShape> = { en, zh };

/** Site-wide constants that don't vary by locale. */
export const site = {
  url: "https://ainaive.com",
  name: "AI Naive",
  author: {
    github: "https://github.com/hutusi",
    home: "https://hutu.si",
  },
} as const;

/** Path prefix for a locale: '' for en, '/zh' for zh. */
export const localePath = (locale: Locale): string =>
  locale === "en" ? "" : "/zh";

/** The other locale — every page links across to it. */
export const otherLocale = (locale: Locale): Locale =>
  locale === "en" ? "zh" : "en";

/** The BCP 47 tag used in lang/hreflang attributes. */
export const langTag = (locale: Locale): string =>
  locale === "en" ? "en" : "zh-Hans";

/** A motto on one line: Latin lines rejoin with a space, CJK lines with none. */
export const mottoInline = (locale: Locale): string =>
  ui[locale].footer.motto.join(locale === "en" ? " " : "");
