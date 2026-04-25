import { RiDragMove2Line } from "react-icons/ri";
import type { PaletteColumn } from "../palette";
import type { ColorDetails } from "../views/PaletteView";
import { contrastColor } from "../utils/color";
import ColumnActions from "./ColumnActions";
import "./ColorColumn.scss";

type ColorColumnProps = {
  column: PaletteColumn;
  index: number;
  totalColumns: number;
  details?: ColorDetails;
  isCopied: boolean;
  isColorPickerOpen: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  canRemove: boolean;
  onColumnKeyDown: (
    event: React.KeyboardEvent<HTMLDivElement>,
    columnId: string,
    index: number,
  ) => void;
  onColumnDragStart: (
    event: React.DragEvent<HTMLDivElement>,
    columnId: string,
    index: number,
  ) => void;
  onColumnDragEnter: (index: number) => void;
  onColumnDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onColumnDrop: (index: number) => void;
  onColumnDragEnd: () => void;
  onTouchReorderStart: (columnId: string, index: number) => void;
  onTouchReorderMove: (clientX: number, clientY: number) => void;
  onTouchReorderEnd: () => void;
  onToggleLock: (id: string) => void;
  onCopyOne: (column: PaletteColumn) => void;
  onSetColor: (id: string, value: string) => void;
  onRemoveOne: (id: string) => void;
  onToggleColorPicker: (id: string) => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColorColumn({
  column,
  index,
  totalColumns,
  details,
  isCopied,
  isColorPickerOpen,
  isDragging,
  isDragOver,
  canRemove,
  onColumnKeyDown,
  onColumnDragStart,
  onColumnDragEnter,
  onColumnDragOver,
  onColumnDrop,
  onColumnDragEnd,
  onTouchReorderStart,
  onTouchReorderMove,
  onTouchReorderEnd,
  onToggleLock,
  onCopyOne,
  onSetColor,
  onRemoveOne,
  onToggleColorPicker,
  onPointerUp,
}: ColorColumnProps) {
  const fg = details?.bestContrast ?? contrastColor(column.color);

  const onHandlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const isTouchLike =
      event.pointerType === "touch" || event.pointerType === "pen";
    if (!isTouchLike) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onTouchReorderStart(column.id, index);
    onTouchReorderMove(event.clientX, event.clientY);
  };

  const onHandlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const isTouchLike =
      event.pointerType === "touch" || event.pointerType === "pen";
    if (!isTouchLike) return;

    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.preventDefault();
    onTouchReorderMove(event.clientX, event.clientY);
  };

  const onHandlePointerUpOrCancel = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const isTouchLike =
      event.pointerType === "touch" || event.pointerType === "pen";
    if (!isTouchLike) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onTouchReorderEnd();
  };

  return (
    <div
      className={`column ${isDragging ? "column-dragging" : ""} ${isDragOver ? "column-drag-over" : ""}`}
      data-column-id={column.id}
      style={{ backgroundColor: `#${column.color}`, color: fg }}
      onDragEnter={() => onColumnDragEnter(index)}
      onDragOver={onColumnDragOver}
      onDrop={() => onColumnDrop(index)}
      onDragEnd={onColumnDragEnd}
      tabIndex={0}
      onKeyDown={(event) => onColumnKeyDown(event, column.id, index)}
      aria-label={`Color column ${index + 1} of ${totalColumns}. Use Alt + Left or Alt + Right to reorder.`}
    >
      <div
        className="column-drag-handle"
        draggable
        onDragStart={(event) => onColumnDragStart(event, column.id, index)}
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={onHandlePointerUpOrCancel}
        onPointerCancel={onHandlePointerUpOrCancel}
        aria-hidden
      >
        <RiDragMove2Line />
      </div>
      <div className="column-meta-container">
        <div className="column-title">{details?.paletteTitle || "..."}</div>
        <div className="column-hex">
          {isCopied ? "Copied!" : `#${column.color}`}
        </div>
      </div>
      <ColumnActions
        color={column.color}
        isLocked={column.locked}
        isCopied={isCopied}
        canRemove={canRemove}
        isColorPickerOpen={isColorPickerOpen}
        onToggleLock={() => onToggleLock(column.id)}
        onCopy={() => onCopyOne(column)}
        onSetColor={(value) => onSetColor(column.id, value)}
        onRemove={() => onRemoveOne(column.id)}
        onToggleColorPicker={() => onToggleColorPicker(column.id)}
        onPointerUp={onPointerUp}
      />
    </div>
  );
}
