import {
  RiCloseLine,
  RiFileCopyLine,
  RiLockLine,
  RiLockUnlockLine,
  RiPaletteLine,
} from "react-icons/ri";
import { useRef, useState, useEffect } from "react";
import Tooltip from "./Tooltip";
import "./ColumnActions.scss";

import DebouncedColorPicker from "./DebouncedColorPicker";

type ColumnActionsProps = {
  color: string;
  isLocked: boolean;
  isCopied: boolean;
  canRemove: boolean;
  isColorPickerOpen: boolean;
  onToggleLock: () => void;
  onCopy: () => void;
  onSetColor: (value: string) => void;
  onRemove: () => void;
  onToggleColorPicker: () => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColumnActions({
  color,
  isLocked,
  isCopied,
  canRemove,
  isColorPickerOpen,
  onToggleLock,
  onCopy,
  onSetColor,
  onRemove,
  onToggleColorPicker,
  onPointerUp,
}: ColumnActionsProps) {
  const [pickerPosition, setPickerPosition] = useState<
    { x: number; y: number } | undefined
  >();
  const pickerButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isColorPickerOpen || !pickerButtonRef.current) {
      setPickerPosition(undefined);
      return;
    }

    const rect = pickerButtonRef.current.getBoundingClientRect();
    const bodyRect = document.body.getBoundingClientRect();

    setPickerPosition({
      x:
        bodyRect.width - (rect.left + 300) > 0
          ? rect.left
          : bodyRect.width - 300,
      y:
        bodyRect.height - (rect.bottom + 300) > 0
          ? rect.bottom
          : rect.top - 300,
    });
  }, [isColorPickerOpen]);

  const lockedColorDeleteTooltip = isLocked
    ? "Color is locked"
    : !canRemove
      ? "At least two colors are required."
      : "Remove color";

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
      {isColorPickerOpen && pickerPosition && !isLocked && (
        <DebouncedColorPicker
          color={color}
          onSetColor={onSetColor}
          position={pickerPosition}
          onToggleColorPicker={onToggleColorPicker}
        />
      )}
      <Tooltip content={isLocked ? "Color is locked" : "Pick color"}>
        {(tooltipId) => (
          <>
            <button
              className="col-btn col-btn-color"
              onClick={onToggleColorPicker}
              onPointerUp={onPointerUp}
              aria-label={isLocked ? "Color is locked" : "Pick color"}
              aria-describedby={tooltipId}
              ref={pickerButtonRef}
              aria-haspopup="true"
              aria-expanded={isColorPickerOpen && !isLocked}
              disabled={isLocked}
            >
              <RiPaletteLine aria-hidden />
            </button>
          </>
        )}
      </Tooltip>
      <Tooltip content={lockedColorDeleteTooltip}>
        {(tooltipId) => (
          <button
            className="col-btn col-btn-remove"
            onClick={onRemove}
            onPointerUp={onPointerUp}
            disabled={!canRemove}
            aria-label={isLocked ? "Color locked" : "Remove color"}
            aria-describedby={tooltipId}
          >
            <RiCloseLine aria-hidden />
          </button>
        )}
      </Tooltip>
    </div>
  );
}
