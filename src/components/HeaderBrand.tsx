import colorcardIcon from "../assets/colorcard.svg";
import "./HeaderBrand.scss";

type HeaderBrandProps = {
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

export default function HeaderBrand({ onPointerUp }: HeaderBrandProps) {
  return (
    <a
      className="header-brand"
      href="#"
      onClick={(event) => event.preventDefault()}
      onPointerUp={onPointerUp}
    >
      <img
        className="header-brand-icon"
        src={colorcardIcon}
        alt=""
        aria-hidden
      />
      Spectra
    </a>
  );
}
