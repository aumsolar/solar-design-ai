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
            strokeWidth={1}
            dash={[6, 4]}
          />

          <Text
            x={midpoint(points[0], points[1]).x - 40}
            y={midpoint(points[0], points[1]).y - 20}
            text="Calibration"
            fontSize={13}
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
          radius={3}
          fill="#f59e0b"
          stroke="white"
          strokeWidth={0.75}
        />
      ))}
    </Layer>
  );
}