import { RiAddLine } from "react-icons/ri";
import Tooltip from "./Tooltip";
import "./ColumnEdge.scss";

type ColumnEdgeProps = {
  onAddBetween: () => void;
  canAddBetween: boolean;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColumnEdge({
  onAddBetween,
  canAddBetween,
  onPointerUp,
}: ColumnEdgeProps) {
  return (
    <div className="column-edge">
      <Tooltip
        content={
          canAddBetween
            ? "Add color between columns"
            : "Not allowed - Adjacent colors are too similar"
        }
      >
        {(tooltipId) => (
          <button
            className="edge-add-btn"
            onClick={onAddBetween}
            onPointerUp={onPointerUp}
            disabled={!canAddBetween}
            aria-label={
              canAddBetween
                ? "Add color between columns"
                : "Not allowed - Adjacent colors are too similar"
            }
            aria-describedby={tooltipId}
          >
            <RiAddLine aria-hidden />
          </button>
        )}
      </Tooltip>
    </div>
  );
}
