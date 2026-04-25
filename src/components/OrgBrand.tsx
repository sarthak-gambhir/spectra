import React from "react";
import orgBrandIcon from "../assets/saga.minimal.svg";
import "./OrgBrand.scss";

type Props = {
  onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
};

const OrgBrand = (props: Props) => {
  return (
    <a
      style={{
        display: "contents",
      }}
      href="https://sarthakgambhir.onrender.com/"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="org-brand-container" onPointerUp={props.onPointerUp}>
        <img src={orgBrandIcon} alt="Sarthak Gambhir" />
      </div>
    </a>
  );
};

export default OrgBrand;
