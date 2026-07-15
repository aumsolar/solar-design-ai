"use client";

import { Layer, Line, Circle } from "react-konva";
import { Point } from "./types";

interface Props {
  points: Point[];
}

export default function PolygonLayer({
  points,
}: Props) {
  return (
    <Layer>

      {points.length > 1 && (
        <Line
          points={points.flatMap((p) => [p.x, p.y])}
          stroke="#ef4444"
          strokeWidth={3}
          lineCap="round"
          lineJoin="round"
        />
      )}

      {points.map((point, index) => (

        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={5}
          fill="#ef4444"
        />

      ))}

    </Layer>
  );
}