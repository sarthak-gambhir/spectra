/** Generate a random 6-digit uppercase hex color, e.g. "A3F2C1" */
export function randomHex(): string {
  return Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")
    .toUpperCase();
}

/** Normalize any 6-digit hex string to uppercase, stripping leading # if present */
export function normalizeHex(hex: string): string {
  return hex.replace(/^#/, "").toUpperCase().slice(0, 6).padEnd(6, "0");
}

/**
 * Compute relative luminance (WCAG 2.1) for a 6-digit hex string.
 */
function relativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;

  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/**
 * Return "black" or "white" — whichever achieves higher WCAG contrast ratio
 * against the given background hex color.
 */
export function contrastColor(bgHex: string): "black" | "white" {
  const L = relativeLuminance(bgHex);
  const whiteContrast = 1.05 / (L + 0.05);
  const blackContrast = (L + 0.05) / 0.05;
  return whiteContrast >= blackContrast ? "white" : "black";
}
