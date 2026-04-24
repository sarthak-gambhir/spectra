import React from "react";
import { HexColorPicker } from "react-colorful";
import "./DebouncedColorPicker.scss";

type Props = {
  color: string;
  onSetColor: (value: string) => void;
  position: { x: number; y: number };
};

const DebouncedColorPicker = (props: Props) => {
  const [innerColor, setInnerColor] = React.useState(props.color);

  const { onSetColor } = props;

  return (
    <div
      className="debounced-color-picker"
      style={{ left: props.position.x, top: props.position.y }}
      onPointerUp={(e) => {
        e.stopPropagation();
        onSetColor(innerColor);
      }}
    >
      <HexColorPicker
        color={innerColor}
        onChange={(value) => {
          setInnerColor(value);
        }}
      />
    </div>
  );
};

export default DebouncedColorPicker;
