import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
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

export default function App() {
  const [columns, setColumns] = useState<PaletteColumn[]>(getInitialPalette);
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

  const handleRegenerate = () => setColumns((prev) => regenerate(prev));
  const handleAdd = () => setColumns((prev) => addColumn(prev));
  const handleRemove = () => setColumns((prev) => removeColumn(prev));
  const handleToggleLock = (id: string) =>
    setColumns((prev) => toggleLock(prev, id));

  const handleCopyOne = (col: PaletteColumn) =>
    triggerCopy(col.id, `#${col.color}`);

  const handleCopyAll = () => {
    const all = columns.map((c) => `#${c.color}`).join(", ");
    triggerCopy("all", all);
  };

  return (
    <div className="app">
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
          <button
            className="btn"
            onClick={handleRegenerate}
            onPointerUp={blurAfterPointerUp}
            title="Regenerate (Space)"
            aria-label="Regenerate colors"
          >
            <RiRefreshLine aria-hidden />
            <span>Generate</span>
          </button>
          <button
            className="btn"
            onClick={handleAdd}
            onPointerUp={blurAfterPointerUp}
            title="Add column"
            aria-label="Add column"
          >
            <RiAddLine aria-hidden />
          </button>
          <button
            className="btn"
            onClick={handleRemove}
            onPointerUp={blurAfterPointerUp}
            disabled={columns.length <= MIN_COLUMNS}
            title="Remove last column"
            aria-label="Remove last column"
          >
            <RiSubtractLine aria-hidden />
          </button>
          <button
            className={`btn ${copiedId === "all" ? "btn-copied" : ""}`}
            onClick={handleCopyAll}
            onPointerUp={blurAfterPointerUp}
            title="Copy all colors"
            aria-label="Copy all colors"
          >
            <RiFileCopyLine aria-hidden />
            <span>{copiedId === "all" ? "Copied!" : "Copy all"}</span>
          </button>
        </div>
      </header>

      <main className="palette">
        {columns.map((col) => {
          const fg = contrastColor(col.color);
          const isCopied = copiedId === col.id;
          return (
            <div
              key={col.id}
              className="column"
              style={{ backgroundColor: `#${col.color}`, color: fg }}
            >
              <div className="column-hex">
                {isCopied ? "Copied!" : `#${col.color}`}
              </div>
              <div className="column-actions">
                <button
                  className={`col-btn col-btn-lock ${col.locked ? "col-btn-lock-locked" : ""}`}
                  onClick={() => handleToggleLock(col.id)}
                  onPointerUp={blurAfterPointerUp}
                  title={col.locked ? "Unlock" : "Lock"}
                  aria-label={col.locked ? "Unlock color" : "Lock color"}
                  aria-pressed={col.locked}
                >
                  {col.locked ? (
                    <RiLockLine aria-hidden />
                  ) : (
                    <RiLockUnlockLine aria-hidden />
                  )}
                </button>
                <button
                  className={`col-btn col-btn-copy ${isCopied ? "col-btn-copy-active" : ""}`}
                  onClick={() => handleCopyOne(col)}
                  onPointerUp={blurAfterPointerUp}
                  title="Copy hex"
                  aria-label="Copy hex value"
                >
                  <RiFileCopyLine aria-hidden />
                </button>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
