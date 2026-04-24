import {
  Fragment,
  useId,
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  RiCloseLine,
  RiDragMove2Line,
  RiLockLine,
  RiLockUnlockLine,
  RiRefreshLine,
  RiAddLine,
  RiSubtractLine,
  RiFileCopyLine,
} from "react-icons/ri";
import {
  type PaletteColumn,
  DEFAULT_COLUMNS,
  MIN_COLUMNS,
  makeColumn,
  paletteFromParam,
  paletteToParam,
  locksToParam,
  regenerate,
  toggleLock,
  addColumn,
  removeColumn,
  removeColumnById,
  reorderColumns,
  insertColumnBetween,
} from "./palette";
import colorcardIcon from "./assets/colorcard.svg";
import { contrastColor } from "./utils/color";
import "./App.scss";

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

type TooltipProps = {
  content: string;
  children: (tooltipId: string) => ReactNode;
};

type ColorPizzaResponse = {
  paletteTitle?: string;
  colors?: Array<{
    name?: string;
    requestedHex?: string;
    bestContrast?: "black" | "white" | string;
  }>;
};

type ColorDetails = {
  paletteTitle: string;
  bestContrast: "black" | "white";
};

function Tooltip({ content, children }: TooltipProps) {
  const tooltipId = useId();

  return (
    <span className="tooltip-wrap">
      {children(tooltipId)}
      <span id={tooltipId} className="tooltip-bubble" role="tooltip">
        {content}
      </span>
    </span>
  );
}

export default function App() {
  const [columns, setColumns] = useState<PaletteColumn[]>(getInitialPalette);
  const [colorDetailsByHex, setColorDetailsByHex] = useState<
    Record<string, ColorDetails>
  >({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [a11yStatus, setA11yStatus] = useState("");
  const colorDetailsInFlight = useRef<Set<string>>(new Set());
  const { copiedId, triggerCopy } = useCopyFeedback();

  const blurAfterPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.blur();
  };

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
    const onKey = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        (e.target as HTMLElement).tagName !== "BUTTON"
      ) {
        e.preventDefault();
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
  const handleAdd = () => setColumns((prev) => addColumn(prev));
  const handleRemove = () => setColumns((prev) => removeColumn(prev));
  const handleRemoveOne = (id: string) =>
    setColumns((prev) => removeColumnById(prev, id));
  const handleToggleLock = (id: string) =>
    setColumns((prev) => toggleLock(prev, id));
  const handleAddBetween = (leftId: string) =>
    setColumns((prev) => insertColumnBetween(prev, leftId));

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
    event: ReactKeyboardEvent<HTMLDivElement>,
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
    event: ReactDragEvent<HTMLDivElement>,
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

  const onColumnDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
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

  const handleCopyOne = (col: PaletteColumn) =>
    triggerCopy(col.id, `#${col.color}`);

  const handleCopyAll = () => {
    const all = columns.map((c) => `#${c.color}`).join(", ");
    triggerCopy("all", all);
  };

  return (
    <div className="app">
      <div className="sr-only" aria-live="polite">
        {a11yStatus}
      </div>
      <header className="header">
        <a
          className="header-brand"
          href="#"
          onClick={(e) => e.preventDefault()}
          onPointerUp={blurAfterPointerUp}
        >
          <img
            className="header-brand-icon"
            src={colorcardIcon}
            alt=""
            aria-hidden
          />
          Spectra
        </a>
        <div className="header-actions">
          <Tooltip content="Regenerate (Space)">
            {(tooltipId) => (
              <button
                className="btn"
                onClick={handleRegenerate}
                onPointerUp={blurAfterPointerUp}
                aria-label="Regenerate colors"
                aria-describedby={tooltipId}
              >
                <RiRefreshLine aria-hidden />
                <span>Generate</span>
              </button>
            )}
          </Tooltip>
          <Tooltip content="Add column">
            {(tooltipId) => (
              <button
                className="btn"
                onClick={handleAdd}
                onPointerUp={blurAfterPointerUp}
                aria-label="Add column"
                aria-describedby={tooltipId}
              >
                <RiAddLine aria-hidden />
              </button>
            )}
          </Tooltip>
          <Tooltip content="Remove last column">
            {(tooltipId) => (
              <button
                className="btn"
                onClick={handleRemove}
                onPointerUp={blurAfterPointerUp}
                disabled={columns.length <= MIN_COLUMNS}
                aria-label="Remove last column"
                aria-describedby={tooltipId}
              >
                <RiSubtractLine aria-hidden />
              </button>
            )}
          </Tooltip>
          <Tooltip content="Copy all colors">
            {(tooltipId) => (
              <button
                className={`btn ${copiedId === "all" ? "btn-copied" : ""}`}
                onClick={handleCopyAll}
                onPointerUp={blurAfterPointerUp}
                aria-label="Copy all colors"
                aria-describedby={tooltipId}
              >
                <RiFileCopyLine aria-hidden />
                <span>{copiedId === "all" ? "Copied!" : "Copy all"}</span>
              </button>
            )}
          </Tooltip>
        </div>
      </header>

      <main className="palette">
        {columns.map((col, index) => {
          const details = colorDetailsByHex[col.color.toUpperCase()];
          const fg = details?.bestContrast ?? contrastColor(col.color);
          const isCopied = copiedId === col.id;
          return (
            <Fragment key={col.id}>
              <div
                className={`column ${draggedId === col.id ? "column-dragging" : ""} ${dragOverIndex === index ? "column-drag-over" : ""}`}
                style={{ backgroundColor: `#${col.color}`, color: fg }}
                onDragEnter={() => onColumnDragEnter(index)}
                onDragOver={onColumnDragOver}
                onDrop={() => onColumnDrop(index)}
                onDragEnd={onColumnDragEnd}
                tabIndex={0}
                onKeyDown={(event) => onColumnKeyDown(event, col.id, index)}
                aria-label={`Color column ${index + 1} of ${columns.length}. Use Alt + Left or Alt + Right to reorder.`}
              >
                <div
                  className="column-drag-handle"
                  draggable
                  onDragStart={(event) =>
                    onColumnDragStart(event, col.id, index)
                  }
                  aria-hidden
                >
                  <RiDragMove2Line />
                </div>
                <div className="column-title">
                  {details?.paletteTitle || "..."}
                </div>
                <div className="column-hex">
                  {isCopied ? "Copied!" : `#${col.color}`}
                </div>
                <div className="column-actions">
                  <Tooltip content={col.locked ? "Unlock" : "Lock"}>
                    {(tooltipId) => (
                      <button
                        className={`col-btn col-btn-lock ${col.locked ? "col-btn-lock-locked" : ""}`}
                        onClick={() => handleToggleLock(col.id)}
                        onPointerUp={blurAfterPointerUp}
                        aria-label={col.locked ? "Unlock color" : "Lock color"}
                        aria-pressed={col.locked}
                        aria-describedby={tooltipId}
                      >
                        {col.locked ? (
                          <RiLockLine aria-hidden />
                        ) : (
                          <RiLockUnlockLine aria-hidden />
                        )}
                      </button>
                    )}
                  </Tooltip>
                  <Tooltip content="Copy hex">
                    {(tooltipId) => (
                      <button
                        className={`col-btn col-btn-copy ${isCopied ? "col-btn-copy-active" : ""}`}
                        onClick={() => handleCopyOne(col)}
                        onPointerUp={blurAfterPointerUp}
                        aria-label="Copy hex value"
                        aria-describedby={tooltipId}
                      >
                        <RiFileCopyLine aria-hidden />
                      </button>
                    )}
                  </Tooltip>
                  <Tooltip content="Remove color">
                    {(tooltipId) => (
                      <button
                        className="col-btn col-btn-remove"
                        onClick={() => handleRemoveOne(col.id)}
                        onPointerUp={blurAfterPointerUp}
                        disabled={columns.length <= MIN_COLUMNS}
                        aria-label="Remove color"
                        aria-describedby={tooltipId}
                      >
                        <RiCloseLine aria-hidden />
                      </button>
                    )}
                  </Tooltip>
                </div>
              </div>
              {index < columns.length - 1 ? (
                <div className="column-edge">
                  <Tooltip content="Add between">
                    {(tooltipId) => (
                      <button
                        className="edge-add-btn"
                        onClick={() => handleAddBetween(col.id)}
                        onPointerUp={blurAfterPointerUp}
                        aria-label="Add color between columns"
                        aria-describedby={tooltipId}
                      >
                        <RiAddLine aria-hidden />
                      </button>
                    )}
                  </Tooltip>
                </div>
              ) : null}
            </Fragment>
          );
        })}
      </main>
    </div>
  );
}
