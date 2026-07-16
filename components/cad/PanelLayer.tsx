"use client";

import { Layer, Rect } from "react-konva";
import { SolarPanel } from "./types";

interface Props {
  panels: SolarPanel[];
}

export default function PanelLayer({
  panels,
}: Props) {
  return (
    <Layer>
      {panels.map((panel) => (
        <Rect
          key={panel.id}
          x={panel.x}
          y={panel.y}
          width={panel.width}
          height={panel.height}
          rotation={panel.rotation}
          fill="rgba(59,130,246,0.25)"
          stroke="#2563eb"
          strokeWidth={2}
          cornerRadius={2}
        />
      ))}
    </Layer>
  );
}