import { Fragment, useState } from "react";
import { canInsertBetweenColors, type PaletteColumn } from "../palette";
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
  onTouchReorderStart: (columnId: string, index: number) => void;
  onTouchReorderMove: (clientX: number, clientY: number) => void;
  onTouchReorderEnd: () => void;
  onToggleLock: (id: string) => void;
  onCopyOne: (column: PaletteColumn) => void;
  onSetColor: (id: string, value: string) => void;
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
  onTouchReorderStart,
  onTouchReorderMove,
  onTouchReorderEnd,
  onToggleLock,
  onCopyOne,
  onSetColor,
  onRemoveOne,
  onAddBetween,
  onPointerUp,
}: PaletteColumnsProps) {
  const [openColorPickerColumnId, setOpenColorPickerColumnId] = useState<
    string | null
  >(null);

  const handleToggleColorPicker = (columnId: string) => {
    setOpenColorPickerColumnId((currentId) =>
      currentId === columnId ? null : columnId,
    );
  };

  const handleRemoveOne = (id: string) => {
    if (openColorPickerColumnId === id) {
      setOpenColorPickerColumnId(null);
    }

    onRemoveOne(id);
  };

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
            isColorPickerOpen={openColorPickerColumnId === column.id}
            isDragging={draggedId === column.id}
            isDragOver={dragOverIndex === index}
            canRemove={columns.length > 2 && !column.locked}
            onColumnKeyDown={onColumnKeyDown}
            onColumnDragStart={onColumnDragStart}
            onColumnDragEnter={onColumnDragEnter}
            onColumnDragOver={onColumnDragOver}
            onColumnDrop={onColumnDrop}
            onColumnDragEnd={onColumnDragEnd}
            onTouchReorderStart={onTouchReorderStart}
            onTouchReorderMove={onTouchReorderMove}
            onTouchReorderEnd={onTouchReorderEnd}
            onToggleLock={onToggleLock}
            onCopyOne={onCopyOne}
            onSetColor={onSetColor}
            onRemoveOne={handleRemoveOne}
            onToggleColorPicker={handleToggleColorPicker}
            onPointerUp={onPointerUp}
          />
          {index < columns.length - 1 ? (
            <ColumnEdge
              onAddBetween={() => onAddBetween(column.id)}
              canAddBetween={canInsertBetweenColors(
                column.color,
                columns[index + 1].color,
              )}
              onPointerUp={onPointerUp}
            />
          ) : null}
        </Fragment>
      ))}
    </main>
  );
}
