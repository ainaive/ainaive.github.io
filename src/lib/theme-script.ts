/**
 * The site's only client JavaScript (ADR 0004): remember a light/dark choice.
 *
 * Inlined verbatim into every page's <head> so the stored theme applies
 * before first paint. public/_headers allows it by SHA-256 hash, so any
 * edit here must update that hash — tests/unit/theme-script.test.ts fails
 * with the new value until it does.
 *
 * Without JS (or storage) nothing breaks: the toggle stays hidden and the
 * page follows the system setting through light-dark().
 */
export const themeScript = `(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {}
  root.dataset.js = "";
  const isDark = () => (root.dataset.theme || (media.matches ? "dark" : "light")) === "dark";
  const sync = () => {
    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      button.setAttribute("aria-pressed", String(isDark()));
    }
  };
  document.addEventListener("DOMContentLoaded", sync);
  media.addEventListener("change", sync);
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    sync();
  });
})();`;
