import { useId, type ReactNode } from "react";
import "./Tooltip.scss";

type TooltipProps = {
  content: string;
  children: (tooltipId: string) => ReactNode;
};

export default function Tooltip({ content, children }: TooltipProps) {
  const tooltipId = useId();

  return (
    <span className="tooltip-wrap">
      {children(tooltipId)}
      <span id={tooltipId} className="tooltip-bubble" role="tooltip">
        {content}
      </span>
    </span>
  );
}
