"use client";

import { Layer, Line } from "react-konva";

interface Props {
  width: number;
  height: number;
  gridSize?: number;
}

export default function GridLayer({
  width,
  height,
  gridSize = 50,
}: Props) {
  const lines = [];

  // Vertical
  for (let x = 0; x <= width; x += gridSize) {
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, 0, x, height]}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  // Horizontal
  for (let y = 0; y <= height; y += gridSize) {
    lines.push(
      <Line
        key={`h-${y}`}
        points={[0, y, width, y]}
        stroke="#e5e7eb"
        strokeWidth={1}
      />
    );
  }

  return <Layer>{lines}</Layer>;
}