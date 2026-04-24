import "./A11yLiveRegion.scss";

type A11yLiveRegionProps = {
  message: string;
};

export default function A11yLiveRegion({ message }: A11yLiveRegionProps) {
  return (
    <div className="sr-only" aria-live="polite">
      {message}
    </div>
  );
}
