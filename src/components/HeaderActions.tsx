import { RiFileCopyLine, RiRefreshLine } from "react-icons/ri";
import Tooltip from "./Tooltip";
import "./HeaderActions.scss";

type HeaderActionsProps = {
  onRegenerate: () => void;
  onCopyAll: () => void;
  isAllCopied: boolean;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function HeaderActions({
  onRegenerate,
  onCopyAll,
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
