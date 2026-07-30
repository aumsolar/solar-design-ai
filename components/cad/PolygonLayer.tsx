"use client";

import { Layer, Line, Circle, Text } from "react-konva";
import { Point } from "./types";
import {
  polygonArea,
  polygonCenter,
  polygonPerimeter,
  midpoint,
  pointDistance,
} from "./utils/geometry";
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
  const pixelToMeter = useScaleStore(
  (s) => s.pixelToMeter
);

const perimeter = polygonPerimeter(points);

const displayPerimeter = calibrated
  ? pixelToMeter(perimeter)
  : perimeter;

  const displayArea = calibrated
    ? pixelAreaToMeter(area)
    : area;
  const edges = points.map((point, index) => {
  const next = points[(index + 1) % points.length];

  return {
    center: midpoint(point, next),
    length: calibrated
      ? pixelToMeter(pointDistance(point, next))
      : pointDistance(point, next),
  };
});
  return (
    <Layer>
      {points.length > 1 && (
        <Line
          points={linePoints}
          stroke="#ef4444"
          strokeWidth={1.5}
          lineCap="round"
          lineJoin="round"
          closed={closed}
          fill={closed ? "rgba(239,68,68,0.05)" : undefined}
          listening={false}
        />
      )}

      {closed && (
  <>
    <Text
      x={center.x - 60}
      y={center.y - 25}
      text={
        calibrated
          ? `${displayArea.toFixed(2)} m²`
          : `${displayArea.toFixed(0)} px²`
      }
      fontSize={18}
      fontStyle="bold"
      fill="#2563eb"
    />

    <Text
      x={center.x - 60}
      y={center.y + 2}
      text={
        calibrated
          ? `${displayPerimeter.toFixed(2)} m`
          : `${displayPerimeter.toFixed(0)} px`
      }
      fontSize={15}
      fill="#16a34a"
    />
  </>
)}
{closed &&
  edges.map((edge, index) => (
    <Text
      key={`edge-${index}`}
      x={edge.center.x - 18}
      y={edge.center.y - 8}
      text={
        calibrated
          ? `${edge.length.toFixed(2)} m`
          : `${edge.length.toFixed(0)} px`
      }
      fontSize={13}
      fill="#f59e0b"
    />
  ))}
      {points.map((point, index) => (
        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={3}
          fill="#ef4444"
          stroke="white"
          strokeWidth={1}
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