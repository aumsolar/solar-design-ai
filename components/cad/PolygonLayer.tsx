"use client";

import { Layer, Line, Circle, Text } from "react-konva";
import { Point } from "./types";
import { polygonArea, polygonCenter } from "./utils/geometry";
import { useScaleStore } from "./store/scaleStore";

interface Props {
  points: Point[];
  closed: boolean;
  onPointChange: (index: number, point: Point) => void;
}

export default function PolygonLayer({
  points,
  closed,
  onPointChange,
}: Props) {
  const linePoints = points.flatMap((p) => [p.x, p.y]);

  const area = polygonArea(points);
  const center = polygonCenter(points);

  const calibrated = useScaleStore(
    (s) => s.calibrated
  );

  const pixelAreaToMeter = useScaleStore(
    (s) => s.pixelAreaToMeter
  );

  const displayArea = calibrated
    ? pixelAreaToMeter(area)
    : area;

  return (
    <Layer>
      {points.length > 1 && (
        <Line
          points={linePoints}
          stroke="#ef4444"
          strokeWidth={3}
          lineCap="round"
          lineJoin="round"
          closed={closed}
          fill={closed ? "rgba(239,68,68,0.15)" : undefined}
          listening={false}
        />
      )}

      {closed && (
        <Text
          x={center.x - 40}
          y={center.y - 10}
          text={
            calibrated
              ? `${displayArea.toFixed(2)} m²`
              : `${displayArea.toFixed(0)} px²`
          }
          fontSize={18}
          fontStyle="bold"
          fill="#2563eb"
        />
      )}

      {points.map((point, index) => (
        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={6}
          fill="#ef4444"
          stroke="white"
          strokeWidth={2}
          draggable={closed}
          onDragStart={(e) => {
            e.cancelBubble = true;
          }}
          onDragMove={(e) => {
            e.cancelBubble = true;

            onPointChange(index, {
              x: e.target.x(),
              y: e.target.y(),
            });
          }}
          onDragEnd={(e) => {
            e.cancelBubble = true;
          }}
          onMouseDown={(e) => {
            e.cancelBubble = true;
          }}
        />
      ))}
    </Layer>
  );
}