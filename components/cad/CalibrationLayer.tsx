"use client";

import { Layer, Circle, Line, Text } from "react-konva";
import { Point } from "./types";
import { midpoint } from "./utils/geometry";

interface Props {
  points: Point[];
}

export default function CalibrationLayer({
  points,
}: Props) {
  if (points.length === 0) return <Layer />;

  return (
    <Layer>
      {points.length === 2 && (
        <>
          <Line
            points={[
              points[0].x,
              points[0].y,
              points[1].x,
              points[1].y,
            ]}
            stroke="#f59e0b"
            strokeWidth={3}
            dash={[10, 8]}
          />

          <Text
            x={midpoint(points[0], points[1]).x - 40}
            y={midpoint(points[0], points[1]).y - 25}
            text="Calibration"
            fontSize={18}
            fontStyle="bold"
            fill="#f59e0b"
          />
        </>
      )}

      {points.map((point, index) => (
        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={7}
          fill="#f59e0b"
          stroke="white"
          strokeWidth={2}
        />
      ))}
    </Layer>
  );
}