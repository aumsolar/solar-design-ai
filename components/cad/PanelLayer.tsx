"use client";

import { Layer, Rect } from "react-konva";
import { SolarPanel } from "./types";
import { snap } from "./utils/snap";

interface Props {
  panels: SolarPanel[];
  onPanelClick?: (id: string) => void;
  onPanelMove?: (
    id: string,
    x: number,
    y: number
  ) => void;
}

export default function PanelLayer({
  panels,
  onPanelClick,
  onPanelMove,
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
          draggable
          fill={
            panel.selected
              ? "rgba(34,197,94,0.35)"
              : "rgba(59,130,246,0.25)"
          }
          stroke={
            panel.selected
              ? "#16a34a"
              : "#2563eb"
          }
          strokeWidth={2}
          cornerRadius={2}
          onClick={() => onPanelClick?.(panel.id)}
          onDragStart={(e) => {
  e.cancelBubble = true;
}}

onDragMove={(e) => {
  e.cancelBubble = true;
}}

onDragEnd={(e) => {
  e.cancelBubble = true;

  const GRID = 10;

  const x = snap(e.target.x(), GRID);
  const y = snap(e.target.y(), GRID);

  e.target.position({
    x,
    y,
  });

  onPanelMove?.(
    panel.id,
    x,
    y
  );
}}
        />
      ))}
    </Layer>
  );
}