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
 * Without JS or readable storage nothing breaks: the script stops before
 * marking data-js, so the toggle stays hidden and the page follows the
 * system setting through light-dark(). A toggle that couldn't remember
 * would forget on every navigation, and on Back. For the same reason a
 * click only changes the theme once the choice is saved; if saving fails
 * (a full quota), the toggle hides instead.
 */
export const themeScript = `(() => {
  const root = document.documentElement;
  let store;
  try {
    store = localStorage;
    store.getItem("theme");
  } catch {
    return;
  }
  const media = matchMedia("(prefers-color-scheme: dark)");
  const saved = () => {
    const theme = store.getItem("theme");
    return theme === "light" || theme === "dark" ? theme : "";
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
    try {
      store.setItem("theme", next);
    } catch {
      delete root.dataset.js;
      return;
    }
    root.dataset.theme = next;
    sync();
  });
})();`;
