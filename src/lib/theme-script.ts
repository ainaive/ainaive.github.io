/**
 * The site's only client JavaScript (ADR 0004): remember a light/dark choice.
 *
 * Inlined verbatim into every page's <head> so the stored theme applies
 * before first paint. public/_headers allows it by SHA-256 hash, so any
 * edit here must update that hash — tests/unit/theme-script.test.ts fails
 * with the new value until it does.
 *
 * The saved choice is re-read whenever a page may be holding a stale one:
 * a page restored from the back/forward cache (pageshow, persisted) never
 * re-runs this script, and another tab can change the choice (storage).
 *
 * Without JS (or storage) nothing breaks: the toggle stays hidden and the
 * page follows the system setting through light-dark().
 */
export const themeScript = `(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const saved = () => {
    try {
      const theme = localStorage.getItem("theme");
      return theme === "light" || theme === "dark" ? theme : "";
    } catch {
      return "";
    }
  };
  const isDark = () => (root.dataset.theme || (media.matches ? "dark" : "light")) === "dark";
  const sync = () => {
    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      button.setAttribute("aria-pressed", String(isDark()));
    }
  };
  const apply = () => {
    const theme = saved();
    if (theme) root.dataset.theme = theme;
    else delete root.dataset.theme;
    sync();
  };
  apply();
  root.dataset.js = "";
  document.addEventListener("DOMContentLoaded", sync);
  media.addEventListener("change", sync);
  addEventListener("pageshow", (event) => {
    if (event.persisted) apply();
  });
  addEventListener("storage", (event) => {
    if (event.key === "theme" || event.key === null) apply();
  });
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
