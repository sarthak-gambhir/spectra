import { randomHex, normalizeHex } from "./utils/color";

export interface PaletteColumn {
  id: string;
  color: string; // 6-digit uppercase hex, no #
  locked: boolean;
}

let _idCounter = 0;
function nextId(): string {
  return `col-${++_idCounter}`;
}

export const MIN_COLUMNS = 2;
export const DEFAULT_COLUMNS = 5;

/** Build a fresh column with a random color */
export function makeColumn(color?: string): PaletteColumn {
  return {
    id: nextId(),
    color: color ?? randomHex(),
    locked: false,
  };
}

/** Parse palette from query params: p="RRGGBB-RRGGBB-...", l="10100" (1=locked) */
export function paletteFromParam(
  p: string | null,
  l: string | null,
): PaletteColumn[] | null {
  if (!p) return null;
  const parts = p.split("-");
  if (parts.length < MIN_COLUMNS) return null;
  return parts.map((hex, i) => {
    const col = makeColumn(normalizeHex(hex));
    col.locked = l ? l[i] === "1" : false;
    return col;
  });
}

/** Serialize colors to p param: "RRGGBB-RRGGBB-..." */
export function paletteToParam(columns: PaletteColumn[]): string {
  return columns.map((c) => c.color).join("-");
}

/** Serialize lock states to l param: "10100" */
export function locksToParam(columns: PaletteColumn[]): string {
  return columns.map((c) => (c.locked ? "1" : "0")).join("");
}

/** Regenerate unlocked columns */
export function regenerate(columns: PaletteColumn[]): PaletteColumn[] {
  return columns.map((col) =>
    col.locked ? col : { ...col, color: randomHex() },
  );
}

/** Toggle locked state for a column by id */
export function toggleLock(
  columns: PaletteColumn[],
  id: string,
): PaletteColumn[] {
  return columns.map((col) =>
    col.id === id ? { ...col, locked: !col.locked } : col,
  );
}

/** Add a new column at the end */
export function addColumn(columns: PaletteColumn[]): PaletteColumn[] {
  return [...columns, makeColumn()];
}

/** Remove the last column, respecting minimum */
export function removeColumn(columns: PaletteColumn[]): PaletteColumn[] {
  if (columns.length <= MIN_COLUMNS) return columns;
  return columns.slice(0, -1);
}
