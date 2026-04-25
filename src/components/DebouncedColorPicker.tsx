import React from "react";
import { HexColorPicker } from "react-colorful";
import "./DebouncedColorPicker.scss";
import { RiCloseLargeLine } from "react-icons/ri";

type Props = {
  color: string;
  onSetColor: (value: string) => void;
  position: { x: number; y: number };
  onToggleColorPicker: () => void;
};

const DebouncedColorPicker = (props: Props) => {
  const originalColorState = React.useState(props.color);
  const [innerColor, setInnerColor] = React.useState(`#${props.color}`);

  const { onSetColor } = props;

  return (
    <div
      className="debounced-color-picker"
      style={{ left: props.position.x, top: props.position.y }}
      onPointerUp={(e) => {
        e.stopPropagation();
        onSetColor(innerColor);
      }}
      onBlur={(e) => e.stopPropagation()}
    >
      <div
        className="color-picker-backdrop"
        onClick={() => props.onToggleColorPicker()}
      />
      <div className="color-picker-popover" tabIndex={1}>
        <div className="color-picker-popover-header">
          <button
            className="color-picker-preview original-color-btn"
            style={{ backgroundColor: `#${originalColorState[0]}` }}
            onClick={() => {
              setInnerColor(`#${originalColorState[0]}`);
            }}
          />
          <div
            className="color-picker-preview"
            style={{ backgroundColor: innerColor }}
          />
          <button
            className="btn color-picker-close-btn"
            onClick={() => props.onToggleColorPicker()}
          >
            <RiCloseLargeLine />
          </button>
        </div>
        <HexColorPicker
          color={innerColor}
          onChange={(value) => {
            setInnerColor(value);
          }}
        />
      </div>
    </div>
  );
};

export default DebouncedColorPicker;
