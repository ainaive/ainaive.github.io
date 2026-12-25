# CONTENT.md — adding and editing content

## Adding an app

One app = one YAML file in `src/content/apps/`. Copy an existing file and edit. The schema (enforced at build; see `src/content.config.ts`):

```yaml
name: Mercury # Latin product name; rendered with lang="en" on zh pages
order: 1 # position on the shelf (1 = top)
kind: # a short category label, shown beside the icon in mono
  en: "web app"
  zh: "网页应用"
icon: | # 9×9 pixels: "#" is filled, "." is empty
  .#######.
  #########
  ##.#.#.##
  #########
  #########
  .#######.
  ..##.....
  .##......
  .#.......
tagline:
  en: "Start with the exam. End with the career."
  zh: "考试为始，职场为终"
description:
  en: "One or two plain sentences: what it is, what it does."
  zh: "一两句平实的话：它是什么，它能做什么。"
meta: # exactly the small facts worth knowing, 2–4 items
  en: [Web app, six study modes, AI-graded writing & speaking]
  zh: [网页应用, 六种学习模式, AI 批改写作与口语]
links:
  live: https://mercury.ainaive.com # optional; its host is the link text
  download: https://github.com/hutusi/ovid/releases/latest # optional; for an app you install
  github: https://github.com/hutusi/mercury # optional; the source
```

When a site has a page per language, give `live` one address each; only the host is shown, so the text stays short:

```yaml
links:
  live:
    en: https://mercury.ainaive.com/en
    zh: https://mercury.ainaive.com
```

Links always show in that order: site, download, source. The first is the main link: it gets the ↗, and the tile's icon, name and tagline lead there too. The row holds two links, which is all that fits on one line; a third unfolds with the details. Point `download` at `releases/latest`, so a new release needs no edit here.

Rules the build enforces:

- Every localized field needs **both** `en` and `zh`, non-empty. There is no fallback; a missing translation fails the build.
- `icon` is exactly nine rows of nine, using only `#` and `.`, with at least one pixel. It is decorative and never read aloud.

Apps don't carry colors: the whole site uses one accent (see `docs/DESIGN.md`). An app's identity on the shelf comes from its icon and `kind` — draw the app's subject in one breath (a sprout, a quill, a film frame), not its initial.

## Editing UI copy

All non-app strings (headings, manifesto, about, footer, meta descriptions) live in `src/i18n/ui.ts`. The `en` object defines the shape; `zh` is typed against it, so a missing key is a compile error. Add strings in pairs, always.

## Writing in two languages

- Parity of **quality**, not word-for-word translation. Write the Chinese as if it were the original (it may be). Idiom over fidelity.
- Voice (both languages): honest, plain, a little wry. Say what the thing is and does; no hype vocabulary (revolutionary / seamless / 赋能 / 极致 / 重磅).
- Chinese punctuation: full-width （，。「」）; keep Latin product names in Latin with `lang="en"` handled by components.
- Descriptions: 1–2 sentences. Meta facts: 2–4 short noun phrases, shown as one comma-separated line — so in English only the first starts with a capital, unless it’s a name.
- Taglines: at most two lines on a tile in English (~70 characters) and one in Chinese (~18). That is the room every tile reserves, so the rows line up.
- YAML folds a line break into a space. In Chinese, never break a line right after a full-width mark (，。：) — the space shows.
- The last few words of body copy stay on one line automatically. In `ui.ts`, a `|` moves where that tail starts: `small things that are |useless but fun.`
- On the shelf, the tagline is always visible; description and meta facts sit behind the tile's "More" disclosure — so the tagline must stand on its own, and the description shouldn't repeat it.
