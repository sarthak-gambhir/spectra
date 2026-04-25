import HeaderActions from "./HeaderActions";
import HeaderBrand from "./HeaderBrand";
import OrgBrand from "./OrgBrand";
import "./PaletteHeader.scss";

type PaletteHeaderProps = {
  onRegenerate: () => void;
  onAdd: () => void;
  onRemove: () => void;
  onCopyAll: () => void;
  canRemove: boolean;
  isAllCopied: boolean;
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function PaletteHeader(props: PaletteHeaderProps) {
  return (
    <header className="header">
      <div className="header-brand-container">
        <OrgBrand onPointerUp={props.onPointerUp} />
        <HeaderBrand onPointerUp={props.onPointerUp} />
      </div>
      <HeaderActions
        onRegenerate={props.onRegenerate}
        onAdd={props.onAdd}
        onRemove={props.onRemove}
        onCopyAll={props.onCopyAll}
        canRemove={props.canRemove}
        isAllCopied={props.isAllCopied}
        onPointerUp={props.onPointerUp}
      />
    </header>
  );
}
