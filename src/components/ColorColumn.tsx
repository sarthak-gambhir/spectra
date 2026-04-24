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
  onToggleLock: (id: string) => void;
  onCopyOne: (column: PaletteColumn) => void;
  onRemoveOne: (id: string) => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColorColumn({
  column,
  index,
  totalColumns,
  details,
  isCopied,
  isDragging,
  isDragOver,
  canRemove,
  onColumnKeyDown,
  onColumnDragStart,
  onColumnDragEnter,
  onColumnDragOver,
  onColumnDrop,
  onColumnDragEnd,
  onToggleLock,
  onCopyOne,
  onRemoveOne,
  onPointerUp,
}: ColorColumnProps) {
  const fg = details?.bestContrast ?? contrastColor(column.color);

  return (
    <div
      className={`column ${isDragging ? "column-dragging" : ""} ${isDragOver ? "column-drag-over" : ""}`}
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
        aria-hidden
      >
        <RiDragMove2Line />
      </div>
      <div className="column-title">{details?.paletteTitle || "..."}</div>
      <div className="column-hex">
        {isCopied ? "Copied!" : `#${column.color}`}
      </div>
      <ColumnActions
        isLocked={column.locked}
        isCopied={isCopied}
        canRemove={canRemove}
        onToggleLock={() => onToggleLock(column.id)}
        onCopy={() => onCopyOne(column)}
        onRemove={() => onRemoveOne(column.id)}
        onPointerUp={onPointerUp}
      />
    </div>
  );
}
