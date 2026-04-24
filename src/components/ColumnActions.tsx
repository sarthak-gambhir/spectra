import {
  RiCloseLine,
  RiFileCopyLine,
  RiLockLine,
  RiLockUnlockLine,
} from "react-icons/ri";
import Tooltip from "./Tooltip";
import "./ColumnActions.scss";

type ColumnActionsProps = {
  isLocked: boolean;
  isCopied: boolean;
  canRemove: boolean;
  onToggleLock: () => void;
  onCopy: () => void;
  onRemove: () => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColumnActions({
  isLocked,
  isCopied,
  canRemove,
  onToggleLock,
  onCopy,
  onRemove,
  onPointerUp,
}: ColumnActionsProps) {
  return (
    <div className="column-actions">
      <Tooltip content={isLocked ? "Unlock" : "Lock"}>
        {(tooltipId) => (
          <button
            className={`col-btn col-btn-lock ${isLocked ? "col-btn-lock-locked" : ""}`}
            onClick={onToggleLock}
            onPointerUp={onPointerUp}
            aria-label={isLocked ? "Unlock color" : "Lock color"}
            aria-pressed={isLocked}
            aria-describedby={tooltipId}
          >
            {isLocked ? (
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
            onClick={onCopy}
            onPointerUp={onPointerUp}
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
            onClick={onRemove}
            onPointerUp={onPointerUp}
            disabled={!canRemove}
            aria-label="Remove color"
            aria-describedby={tooltipId}
          >
            <RiCloseLine aria-hidden />
          </button>
        )}
      </Tooltip>
    </div>
  );
}
