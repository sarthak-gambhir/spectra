import {
  useId,
  useRef,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import "./Tooltip.scss";

type TooltipProps = {
  content: string;
  children: (tooltipId: string) => ReactNode;
};

type Position = "top" | "bottom" | "left" | "right";

export default function Tooltip({ content, children }: TooltipProps) {
  const tooltipId = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<Position>("bottom");
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (!wrapRef.current || !tooltipRef.current) return;

    const triggerRect = wrapRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const gap = 8;

    // Calculate potential positions
    const positions = {
      bottom: {
        top: triggerRect.bottom + gap,
        left: triggerRect.left + triggerRect.width / 2,
      },
      top: {
        top: triggerRect.top - tooltipRect.height - gap,
        left: triggerRect.left + triggerRect.width / 2,
      },
      right: {
        top: triggerRect.top + triggerRect.height / 2,
        left: triggerRect.right + gap,
      },
      left: {
        top: triggerRect.top + triggerRect.height / 2,
        left: triggerRect.left - tooltipRect.width - gap,
      },
    };

    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      scrollY: window.scrollY,
      scrollX: window.scrollX,
    };

    // Check which position fits best
    let bestPosition: Position = "bottom";
    const padding = 8;

    if (
      positions.bottom.top + tooltipRect.height + padding <
      viewport.height + viewport.scrollY
    ) {
      bestPosition = "bottom";
    } else if (positions.top.top - viewport.scrollY > padding) {
      bestPosition = "top";
    } else if (
      positions.right.left + tooltipRect.width + padding <
      viewport.width + viewport.scrollX
    ) {
      bestPosition = "right";
    } else if (positions.left.left - viewport.scrollX > padding) {
      bestPosition = "left";
    }

    setPosition(bestPosition);
    setCoords(positions[bestPosition]);
  }, []);

  useEffect(() => {
    const resizeObserver = new ResizeObserver(updatePosition);
    if (wrapRef.current) resizeObserver.observe(wrapRef.current);
    if (tooltipRef.current) resizeObserver.observe(tooltipRef.current);

    const domObserver = new MutationObserver(updatePosition);
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    updatePosition();

    return () => {
      resizeObserver.disconnect();
      domObserver.disconnect();
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [updatePosition]);

  return (
    <span className="tooltip-wrap" ref={wrapRef}>
      {children(tooltipId)}
      <span
        id={tooltipId}
        ref={tooltipRef}
        className={`tooltip-bubble tooltip-${position}`}
        role="tooltip"
        style={{
          position: "fixed",
          top: `${coords.top}px`,
          left: `${coords.left}px`,
        }}
      >
        {content}
      </span>
    </span>
  );
}
