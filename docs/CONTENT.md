# CONTENT.md — adding and editing content

## Adding an app

One app = one YAML file in `src/content/apps/`. Copy an existing file and edit. The schema (enforced at build; see `src/content.config.ts`):

```yaml
name: Mercury # Latin product name; rendered with lang="en" on zh pages
order: 1 # position on the shelf (1 = top)
kind: # a short category label, shown above the name in mono
  en: "web app"
  zh: "网页应用"
ghost: english # one short lowercase Latin word, drawn faintly behind the tile
tagline:
  en: "Start with the exam. End with the career."
  zh: "考试为始，职场为终"
description:
  en: "One or two plain sentences: what it is, what it does."
  zh: "一两句平实的话：它是什么，它能做什么。"
meta: # exactly the small facts worth knowing, 2–4 items
  en: [Web app, Six study modes, AI-graded writing & speaking]
  zh: [网页应用, 六种学习模式, AI 批改写作与口语]
links:
  live: https://mercury.ainaive.com # optional
  github: https://github.com/hutusi/mercury # optional
```

Rules the build enforces:

- Every localized field needs **both** `en` and `zh`, non-empty. There is no fallback; a missing translation fails the build.
- `ghost` is 1–8 lowercase Latin letters (or dots). It is decorative and never read aloud, and it's set in Doto, which has no CJK glyphs — so it stays Latin on both locales.

Apps don't carry colors: the whole site uses one accent (see `docs/DESIGN.md`). An app's identity on the shelf comes from its `kind` and ghost word — pick a ghost word that's the app's subject in one breath (`garden`, `cinema`, `voxel`), not its name.

## Editing UI copy

All non-app strings (headings, manifesto, about, footer, meta descriptions) live in `src/i18n/ui.ts`. The `en` object defines the shape; `zh` is typed against it, so a missing key is a compile error. Add strings in pairs, always.

## Writing in two languages

- Parity of **quality**, not word-for-word translation. Write the Chinese as if it were the original (it may be). Idiom over fidelity.
- Voice (both languages): honest, plain, a little wry. Say what the thing is and does; no hype vocabulary (revolutionary / seamless / 赋能 / 极致 / 重磅).
- Chinese punctuation: full-width （，。「」）; keep Latin product names in Latin with `lang="en"` handled by components.
- Descriptions: 1–2 sentences. Taglines: one line. Meta facts: 2–4 short noun phrases.
- On the shelf, the tagline is always visible; description and meta facts sit behind the tile's "More" disclosure — so the tagline must stand on its own, and the description shouldn't repeat it.
