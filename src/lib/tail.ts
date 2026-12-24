import type { Locale } from "../i18n/ui";

/**
 * Splits a sentence so its last few words can be kept together, and the last
 * line never holds a lone word or a stranded 。 `text-wrap: pretty` does this
 * where it exists, but not every browser has it.
 *
 * English keeps its last two words, Chinese its last four characters. Where
 * that would split a phrase, the copy can say where the tail starts with a
 * `|`: "small things that are |useless but fun."
 */
const TAIL: Record<Locale, RegExp> = {
  en: /\S+\s+\S+$/u,
  // never opens on a space, which would glue it to the word before
  zh: /\S.{2,3}$/u,
};

export const splitTail = (
  text: string,
  locale: Locale,
): [head: string, tail: string] => {
  const mark = text.indexOf("|");
  if (mark >= 0) return [text.slice(0, mark), text.slice(mark + 1)];
  const start = text.search(TAIL[locale]);
  return start > 0 ? [text.slice(0, start), text.slice(start)] : [text, ""];
};
