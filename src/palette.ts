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

/** Remove a specific column by id, respecting minimum */
export function removeColumnById(
  columns: PaletteColumn[],
  id: string,
): PaletteColumn[] {
  if (columns.length <= MIN_COLUMNS) return columns;
  return columns.filter((col) => col.id !== id);
}

/** Update one column color by id */
export function setColumnColor(
  columns: PaletteColumn[],
  id: string,
  color: string,
): PaletteColumn[] {
  return columns.map((col) => (col.id === id ? { ...col, color } : col));
}

/** Move a column to a target index */
export function reorderColumns(
  columns: PaletteColumn[],
  sourceId: string,
  targetIndex: number,
): PaletteColumn[] {
  const sourceIndex = columns.findIndex((col) => col.id === sourceId);
  if (sourceIndex === -1) return columns;

  const next = [...columns];
  const [moved] = next.splice(sourceIndex, 1);

  let clampedTarget = Math.max(0, Math.min(targetIndex, next.length));
  if (sourceIndex < clampedTarget) clampedTarget -= 1;

  next.splice(clampedTarget, 0, moved);
  return next;
}

function midpointHex(leftHex: string, rightHex: string): string {
  const leftR = parseInt(leftHex.slice(0, 2), 16);
  const leftG = parseInt(leftHex.slice(2, 4), 16);
  const leftB = parseInt(leftHex.slice(4, 6), 16);

  const rightR = parseInt(rightHex.slice(0, 2), 16);
  const rightG = parseInt(rightHex.slice(2, 4), 16);
  const rightB = parseInt(rightHex.slice(4, 6), 16);

  const midR = Math.round((leftR + rightR) / 2);
  const midG = Math.round((leftG + rightG) / 2);
  const midB = Math.round((leftB + rightB) / 2);

  return [midR, midG, midB]
    .map((value) => value.toString(16).padStart(2, "0").toUpperCase())
    .join("");
}

function rgbFromHex(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

/**
 * Insert between is allowed unless both colors are effectively identical
 * across channels (each RGB channel differs by at most 1).
 */
export function canInsertBetweenColors(
  leftHex: string,
  rightHex: string,
): boolean {
  const [leftR, leftG, leftB] = rgbFromHex(leftHex);
  const [rightR, rightG, rightB] = rgbFromHex(rightHex);

  const isTooClose =
    Math.abs(leftR - rightR) <= 1 &&
    Math.abs(leftG - rightG) <= 1 &&
    Math.abs(leftB - rightB) <= 1;

  return !isTooClose;
}

/** Insert a new column between the given column and its right neighbor */
export function insertColumnBetween(
  columns: PaletteColumn[],
  leftId: string,
): PaletteColumn[] {
  const leftIndex = columns.findIndex((col) => col.id === leftId);
  if (leftIndex === -1 || leftIndex >= columns.length - 1) return columns;

  const left = columns[leftIndex];
  const right = columns[leftIndex + 1];
  if (!canInsertBetweenColors(left.color, right.color)) return columns;

  const mid = midpointHex(left.color, right.color);

  const inserted = makeColumn(mid);
  const next = [...columns];
  next.splice(leftIndex + 1, 0, inserted);
  return next;
}
