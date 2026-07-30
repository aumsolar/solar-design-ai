"use client";

import { Layer, Circle, Line, Text } from "react-konva";
import { Point } from "./types";
import { midpoint } from "./utils/geometry";

interface Props {
  points: Point[];
  fontScale?: number;
}

export default function CalibrationLayer({
  points,
  fontScale = 1,
}: Props) {
  if (points.length === 0) return <Layer />;

  const labelFontSize = 13 * fontScale;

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
            stroke="#0bc6f5"
            strokeWidth={1}
            dash={[6, 4]}
          />

          <Text
            x={midpoint(points[0], points[1]).x - labelFontSize * 3}
            y={midpoint(points[0], points[1]).y - labelFontSize * 1.5}
            text="Calibration"
            fontSize={labelFontSize}
            fontFamily="IBM Plex Mono"
            fontStyle="bold"
            fill="#008cff"
          />
        </>
      )}

      {points.map((point, index) => (
        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={3}
          fill="#0b0bf5"
          stroke="white"
          strokeWidth={0.75}
        />
      ))}
    </Layer>
  );
}