import { useCallback, useEffect, useRef, useState } from "react";
import {
  type PaletteColumn,
  DEFAULT_COLUMNS,
  makeColumn,
  paletteFromParam,
  paletteToParam,
  locksToParam,
  regenerate,
  toggleLock,
  removeColumnById,
  insertColumnBetween,
  reorderColumns,
  setColumnColor,
} from "../palette";
import { contrastColor } from "../utils/color";
import { normalizeHex } from "../utils/color";
import { A11yLiveRegion, PaletteColumns, PaletteHeader } from "../components";
import "./PaletteView.scss";

type ColorPizzaResponse = {
  paletteTitle?: string;
  colors?: Array<{
    name?: string;
    requestedHex?: string;
    bestContrast?: "black" | "white" | string;
  }>;
};

export type ColorDetails = {
  paletteTitle: string;
  bestContrast: "black" | "white";
};

function getInitialPalette(): PaletteColumn[] {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = paletteFromParam(params.get("p"), params.get("l"));
  if (fromUrl) return fromUrl;
  return Array.from({ length: DEFAULT_COLUMNS }, () => makeColumn());
}

function useCopyFeedback() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerCopy = useCallback((id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setCopiedId(id);
      timerRef.current = setTimeout(() => setCopiedId(null), 1200);
    });
  }, []);

  return { copiedId, triggerCopy };
}

export default function PaletteView() {
  const [columns, setColumns] = useState<PaletteColumn[]>(getInitialPalette);
  const [colorDetailsByHex, setColorDetailsByHex] = useState<
    Record<string, ColorDetails>
  >({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [a11yStatus, setA11yStatus] = useState("");
  const colorDetailsInFlight = useRef<Set<string>>(new Set());
  const { copiedId, triggerCopy } = useCopyFeedback();

  // Sync palette to URL query params and push history entry
  useEffect(() => {
    const pParam = paletteToParam(columns);
    const lParam = locksToParam(columns);
    const url = new URL(window.location.href);
    if (
      url.searchParams.get("p") !== pParam ||
      url.searchParams.get("l") !== lParam
    ) {
      url.searchParams.set("p", pParam);
      url.searchParams.set("l", lParam);
      window.history.pushState(null, "", url.toString());
    }
  }, [columns]);

  // Restore palette when navigating via browser back/forward
  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      const restored = paletteFromParam(params.get("p"), params.get("l"));
      if (restored) setColumns(restored);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Spacebar shortcut to regenerate
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.code === "Space" &&
        (event.target as HTMLElement).tagName !== "BUTTON"
      ) {
        event.preventDefault();
        setColumns((prev) => regenerate(prev));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Fetch friendly color names and best contrast, cached by hex.
  useEffect(() => {
    const uniqueHexes = Array.from(
      new Set(columns.map((column) => column.color.toUpperCase())),
    );

    const missingHexes = uniqueHexes.filter(
      (hex) =>
        !colorDetailsByHex[hex] && !colorDetailsInFlight.current.has(hex),
    );

    if (missingHexes.length === 0) return;

    let cancelled = false;
    for (const hex of missingHexes) {
      colorDetailsInFlight.current.add(hex);
    }

    const fetchColorDetails = async (hex: string) => {
      try {
        const response = await fetch(
          `https://api.color.pizza/v1/?values=${encodeURIComponent(hex)}&lists=&goodnamesonly=true`,
        );
        if (!response.ok) return null;

        const data = (await response.json()) as ColorPizzaResponse;
        const color = data.colors?.[0];
        const requestedHex = color?.requestedHex
          ?.replace(/^#/, "")
          .toUpperCase();
        const cacheKey = requestedHex || hex;
        const apiBestContrast = color?.bestContrast?.toLowerCase();

        const bestContrast: "black" | "white" =
          apiBestContrast === "black" || apiBestContrast === "white"
            ? apiBestContrast
            : contrastColor(cacheKey);

        const paletteTitle = data.paletteTitle || color?.name || `#${cacheKey}`;

        return {
          key: cacheKey,
          value: { paletteTitle, bestContrast } satisfies ColorDetails,
        };
      } catch {
        return null;
      } finally {
        colorDetailsInFlight.current.delete(hex);
      }
    };

    Promise.all(missingHexes.map((hex) => fetchColorDetails(hex))).then(
      (results) => {
        if (cancelled) return;

        const updates: Record<string, ColorDetails> = {};
        for (const result of results) {
          if (result) updates[result.key] = result.value;
        }

        if (Object.keys(updates).length === 0) return;
        setColorDetailsByHex((prev) => ({ ...prev, ...updates }));
      },
    );

    return () => {
      cancelled = true;
    };
  }, [columns, colorDetailsByHex]);

  const handleRegenerate = () => setColumns((prev) => regenerate(prev));
  const handleToggleLock = (id: string) =>
    setColumns((prev) => toggleLock(prev, id));
  const handleRemoveOne = (id: string) =>
    setColumns((prev) => removeColumnById(prev, id));
  const handleAddBetween = (leftId: string) =>
    setColumns((prev) => insertColumnBetween(prev, leftId));
  const handleSetColor = (id: string, value: string) => {
    const nextColor = normalizeHex(value);
    setColumns((prev) => setColumnColor(prev, id, nextColor));
  };

  const moveWithKeyboard = useCallback(
    (sourceId: string, index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= columns.length) return;

      setColumns((prev) => reorderColumns(prev, sourceId, target));
      setA11yStatus(
        `Moved column to position ${target + 1} of ${columns.length}.`,
      );
    },
    [columns.length],
  );

  const onColumnKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    columnId: string,
    index: number,
  ) => {
    if (!event.altKey) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveWithKeyboard(columnId, index, -1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveWithKeyboard(columnId, index, 1);
    }
  };

  const onColumnDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    columnId: string,
    index: number,
  ) => {
    if ((event.target as HTMLElement).closest("button")) {
      event.preventDefault();
      return;
    }

    setDraggedId(columnId);
    setDragOverIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", columnId);
  };

  const onColumnDragEnter = (index: number) => {
    if (!draggedId) return;
    setDragOverIndex(index);
  };

  const onColumnDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const onColumnDrop = (index: number) => {
    if (!draggedId) return;
    setColumns((prev) => reorderColumns(prev, draggedId, index));
    setDraggedId(null);
    setDragOverIndex(null);
  };

  const onColumnDragEnd = () => {
    setDraggedId(null);
    setDragOverIndex(null);
  };

  const onTouchReorderStart = (columnId: string, index: number) => {
    setDraggedId(columnId);
    setDragOverIndex(index);
  };

  const onTouchReorderMove = (clientX: number, clientY: number) => {
    if (!draggedId) return;

    const target = document
      .elementFromPoint(clientX, clientY)
      ?.closest<HTMLElement>("[data-column-id]");
    if (!target) return;

    const targetId = target.dataset.columnId;
    if (!targetId) return;

    const targetIndex = columns.findIndex((column) => column.id === targetId);
    if (targetIndex === -1 || targetIndex === dragOverIndex) return;

    setDragOverIndex(targetIndex);
  };

  const onTouchReorderEnd = () => {
    if (!draggedId || dragOverIndex == null) {
      setDraggedId(null);
      setDragOverIndex(null);
      return;
    }

    setColumns((prev) => reorderColumns(prev, draggedId, dragOverIndex));
    setDraggedId(null);
    setDragOverIndex(null);
  };

  const blurAfterPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.blur();
  };

  const handleCopyOne = (col: PaletteColumn) =>
    triggerCopy(col.id, `#${col.color}`);

  const handleCopyAll = () => {
    const all = columns.map((column) => `#${column.color}`).join(", ");
    triggerCopy("all", all);
  };

  return (
    <div className="app">
      <A11yLiveRegion message={a11yStatus} />
      <PaletteHeader
        onRegenerate={handleRegenerate}
        onCopyAll={handleCopyAll}
        isAllCopied={copiedId === "all"}
        onPointerUp={blurAfterPointerUp}
      />
      <PaletteColumns
        columns={columns}
        colorDetailsByHex={colorDetailsByHex}
        copiedId={copiedId}
        draggedId={draggedId}
        dragOverIndex={dragOverIndex}
        onColumnKeyDown={onColumnKeyDown}
        onColumnDragStart={onColumnDragStart}
        onColumnDragEnter={onColumnDragEnter}
        onColumnDragOver={onColumnDragOver}
        onColumnDrop={onColumnDrop}
        onColumnDragEnd={onColumnDragEnd}
        onTouchReorderStart={onTouchReorderStart}
        onTouchReorderMove={onTouchReorderMove}
        onTouchReorderEnd={onTouchReorderEnd}
        onToggleLock={handleToggleLock}
        onCopyOne={handleCopyOne}
        onSetColor={handleSetColor}
        onRemoveOne={handleRemoveOne}
        onAddBetween={handleAddBetween}
        onPointerUp={blurAfterPointerUp}
      />
    </div>
  );
}
