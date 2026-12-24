import { GRID } from "./pixel-t";

/**
 * The pixel T's one interaction (ADR 0005): brush a pointer across it and the
 * pixels underneath are knocked loose, fall, and grow back.
 *
 * Inlined beside the figure, so only the homepages carry it. The script does
 * nothing but add a class to the pixels near the pointer and take it off when
 * their animation ends; the motion itself is CSS in PixelT.astro, which leaves
 * it out for anyone who prefers reduced motion. Pixels already falling under
 * the stem are left alone.
 *
 * public/_headers allows it by SHA-256 hash, so any edit here must update
 * that hash — tests/unit/knock-script.test.ts fails with the new value until
 * it does.
 */
export const knockScript = `(() => {
  const figure = document.querySelector("[data-pixel-t]");
  const pixels = [...figure.querySelectorAll("rect:not(.fall)")].map((el) => [
    el,
    Number(el.style.getPropertyValue("--x")),
    Number(el.style.getPropertyValue("--y")),
  ]);
  const knock = (event) => {
    const box = figure.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * ${GRID} - 0.5;
    const py = ((event.clientY - box.top) / box.height) * ${GRID} - 0.5;
    for (const [el, x, y] of pixels) {
      if (Math.hypot(x - px, y - py) < 1.3) el.classList.add("knock");
    }
  };
  figure.addEventListener("pointermove", knock);
  figure.addEventListener("pointerdown", knock);
  figure.addEventListener("animationend", (event) => {
    event.target.classList.remove("knock");
  });
})();`;
