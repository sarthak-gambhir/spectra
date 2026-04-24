import {
  RiAddLine,
  RiFileCopyLine,
  RiRefreshLine,
  RiSubtractLine,
} from "react-icons/ri";
import Tooltip from "./Tooltip";
import "./HeaderActions.scss";

type HeaderActionsProps = {
  onRegenerate: () => void;
  onAdd: () => void;
  onRemove: () => void;
  onCopyAll: () => void;
  canRemove: boolean;
  isAllCopied: boolean;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function HeaderActions({
  onRegenerate,
  onAdd,
  onRemove,
  onCopyAll,
  canRemove,
  isAllCopied,
  onPointerUp,
}: HeaderActionsProps) {
  return (
    <div className="header-actions">
      <Tooltip content="Regenerate (Space)">
        {(tooltipId) => (
          <button
            className="btn"
            onClick={onRegenerate}
            onPointerUp={onPointerUp}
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
            onClick={onAdd}
            onPointerUp={onPointerUp}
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
            onClick={onRemove}
            onPointerUp={onPointerUp}
            disabled={!canRemove}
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
            className={`btn ${isAllCopied ? "btn-copied" : ""}`}
            onClick={onCopyAll}
            onPointerUp={onPointerUp}
            aria-label="Copy all colors"
            aria-describedby={tooltipId}
          >
            <RiFileCopyLine aria-hidden />
            <span>{isAllCopied ? "Copied!" : "Copy all"}</span>
          </button>
        )}
      </Tooltip>
    </div>
  );
}
