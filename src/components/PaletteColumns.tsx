import { Fragment } from "react";
import type { PaletteColumn } from "../palette";
import type { ColorDetails } from "../views/PaletteView";
import ColorColumn from "./ColorColumn";
import ColumnEdge from "./ColumnEdge";
import "./PaletteColumns.scss";

type PaletteColumnsProps = {
  columns: PaletteColumn[];
  colorDetailsByHex: Record<string, ColorDetails>;
  copiedId: string | null;
  draggedId: string | null;
  dragOverIndex: number | null;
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
  onAddBetween: (leftId: string) => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function PaletteColumns({
  columns,
  colorDetailsByHex,
  copiedId,
  draggedId,
  dragOverIndex,
  onColumnKeyDown,
  onColumnDragStart,
  onColumnDragEnter,
  onColumnDragOver,
  onColumnDrop,
  onColumnDragEnd,
  onToggleLock,
  onCopyOne,
  onRemoveOne,
  onAddBetween,
  onPointerUp,
}: PaletteColumnsProps) {
  return (
    <main className="palette">
      {columns.map((column, index) => (
        <Fragment key={column.id}>
          <ColorColumn
            column={column}
            index={index}
            totalColumns={columns.length}
            details={colorDetailsByHex[column.color.toUpperCase()]}
            isCopied={copiedId === column.id}
            isDragging={draggedId === column.id}
            isDragOver={dragOverIndex === index}
            canRemove={columns.length > 2}
            onColumnKeyDown={onColumnKeyDown}
            onColumnDragStart={onColumnDragStart}
            onColumnDragEnter={onColumnDragEnter}
            onColumnDragOver={onColumnDragOver}
            onColumnDrop={onColumnDrop}
            onColumnDragEnd={onColumnDragEnd}
            onToggleLock={onToggleLock}
            onCopyOne={onCopyOne}
            onRemoveOne={onRemoveOne}
            onPointerUp={onPointerUp}
          />
          {index < columns.length - 1 ? (
            <ColumnEdge
              onAddBetween={() => onAddBetween(column.id)}
              onPointerUp={onPointerUp}
            />
          ) : null}
        </Fragment>
      ))}
    </main>
  );
}
