import { RiAddLine } from "react-icons/ri";
import Tooltip from "./Tooltip";
import "./ColumnEdge.scss";

type ColumnEdgeProps = {
  onAddBetween: () => void;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function ColumnEdge({
  onAddBetween,
  onPointerUp,
}: ColumnEdgeProps) {
  return (
    <div className="column-edge">
      <Tooltip content="Add between">
        {(tooltipId) => (
          <button
            className="edge-add-btn"
            onClick={onAddBetween}
            onPointerUp={onPointerUp}
            aria-label="Add color between columns"
            aria-describedby={tooltipId}
          >
            <RiAddLine aria-hidden />
          </button>
        )}
      </Tooltip>
    </div>
  );
}
