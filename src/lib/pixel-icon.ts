/**
 * App icons: 9×9 pixel drawings kept as text in src/content/apps/*.yaml, so
 * an icon can be read and edited where the app is described. Turned into one
 * SVG path at build time.
 */

export const ICON_GRID = 9;

/** Nine rows of nine: `#` is a pixel, `.` is empty. A final newline is fine. */
export const PIXEL_ICON = /^(?=[^#]*#)[#.]{9}(\n[#.]{9}){8}\n?$/;

/** An SVG path for a 9×9 viewBox, one box per horizontal run of pixels. */
export const iconPath = (icon: string): string =>
  icon
    .trimEnd()
    .split("\n")
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map(
        (run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`,
      ),
    )
    .join("");
