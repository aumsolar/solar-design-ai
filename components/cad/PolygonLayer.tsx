"use client";

import { Layer, Circle, Line, Text } from "react-konva";
import { Point } from "./types";
import {
  polygonArea,
  polygonCenter,
  midpoint,
} from "./utils/geometry";
import { useScaleStore } from "./store/scaleStore";

interface Props {
  points: Point[];
  closed: boolean;
  active: boolean;
  onPointChange: (index: number, point: Point) => void;
  onActivate?: () => void;
  tiltMode?: boolean;
  hasTilt?: boolean;
  tiltReferenceEdgeIndex?: number | null;
  tiltAngleDeg?: number;
  onEdgeClick?: (edgeIndex: number) => void;
  fontScale?: number;
}

const REF_COLOR = "#D97757";
const LABEL_FONT = "IBM Plex Mono";

function getPolygonCentroid(points: Point[]): Point {
  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 }
  );

  return {
    x: sum.x / points.length,
    y: sum.y / points.length,
  };
}

function getLocalBasis(points: Point[], refEdgeIndex: number) {
  const p1 = points[refEdgeIndex];
  const p2 = points[(refEdgeIndex + 1) % points.length];

  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;

  const uHatX = dx / len;
  const uHatY = dy / len;

  let vHatX = -uHatY;
  let vHatY = uHatX;

  const centroid = getPolygonCentroid(points);
  const refMidX = (p1.x + p2.x) / 2;
  const refMidY = (p1.y + p2.y) / 2;

  const toCentroidX = centroid.x - refMidX;
  const toCentroidY = centroid.y - refMidY;

  const dot = vHatX * toCentroidX + vHatY * toCentroidY;

  if (dot < 0) {
    vHatX = -vHatX;
    vHatY = -vHatY;
  }

  return { uHatX, uHatY, vHatX, vHatY };
}

function tiltedEdgeLength(
  p1: Point,
  p2: Point,
  basis: { uHatX: number; uHatY: number; vHatX: number; vHatY: number },
  pixelPerMeter: number,
  cosAngle: number
) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;

  const localU = dx * basis.uHatX + dy * basis.uHatY;
  const localV = dx * basis.vHatX + dy * basis.vHatY;

  const realU = localU / pixelPerMeter;
  const realV = localV / (pixelPerMeter * cosAngle);

  return Math.sqrt(realU * realU + realV * realV);
}

export default function PolygonLayer({
  points,
  closed,
  active,
  onPointChange,
  onActivate,
  tiltMode = false,
  hasTilt = false,
  tiltReferenceEdgeIndex = null,
  tiltAngleDeg = 0,
  onEdgeClick,
  fontScale = 1,
}: Props) {
  const linePoints = points.flatMap((p) => [p.x, p.y]);

  const area = polygonArea(points);
  const center = polygonCenter(points);

  const calibrated = useScaleStore((s) => s.calibrated);
  const pixelAreaToMeter = useScaleStore((s) => s.pixelAreaToMeter);
  const pixelToMeter = useScaleStore((s) => s.pixelToMeter);
  const pixelPerMeter = useScaleStore((s) => s.pixelPerMeter);

  const isTilted =
    hasTilt && tiltReferenceEdgeIndex !== null;

  const cosAngle = isTilted
    ? Math.cos((tiltAngleDeg * Math.PI) / 180)
    : 1;

  const basis = isTilted
    ? getLocalBasis(points, tiltReferenceEdgeIndex as number)
    : null;

  const flatArea = calibrated ? pixelAreaToMeter(area) : area;
  const displayArea =
    isTilted && calibrated ? flatArea / cosAngle : flatArea;

  const edges = points.map((point, index) => {
    const next = points[(index + 1) % points.length];

    let length: number;

    if (isTilted && basis && calibrated) {
      length = tiltedEdgeLength(
        point,
        next,
        basis,
        pixelPerMeter,
        cosAngle
      );
    } else if (calibrated) {
      const dx = next.x - point.x;
      const dy = next.y - point.y;
      length = pixelToMeter(Math.sqrt(dx * dx + dy * dy));
    } else {
      const dx = next.x - point.x;
      const dy = next.y - point.y;
      length = Math.sqrt(dx * dx + dy * dy);
    }

    return {
      p1: point,
      p2: next,
      center: midpoint(point, next),
      length,
    };
  });

  const displayPerimeter = edges.reduce(
    (sum, edge) => sum + edge.length,
    0
  );

  const strokeColor = active ? "#ef4444" : "#9ca3af";
  const fillColor = active
    ? "rgba(239,68,68,0.05)"
    : "rgba(156,163,175,0.06)";
  const pointColor = active ? "#e60c0c" : "#9ca3af";
  const labelColorArea = active ? "#1a61a4" : "#9ca3af";
  const labelColorPerimeter = active ? "#ce5959" : "#9ca3af";
  const labelColorEdge = active ? "#8f0707" : "#9ca3af";

  const canPickEdges = tiltMode && closed && points.length >= 3;

  const areaFontSize = 16 * fontScale;
  const perimeterFontSize = 14 * fontScale;
  const edgeFontSize = 13 * fontScale;
  const tiltLabelFontSize = 13 * fontScale;

  return (
    <Layer>
      {!canPickEdges && points.length > 1 && (
        <Line
          points={linePoints}
          stroke={strokeColor}
          strokeWidth={1.5}
          lineCap="round"
          lineJoin="round"
          closed={closed}
          fill={closed ? fillColor : undefined}
          listening={closed}
          onClick={(e) => {
            if (!closed) return;
            e.cancelBubble = true;
            onActivate?.();
          }}
        />
      )}

      {canPickEdges &&
        edges.map((edge, index) => {
          const isReference =
            hasTilt && tiltReferenceEdgeIndex === index;

          const edgeColor = isReference ? REF_COLOR : strokeColor;

          return (
            <Line
              key={`edge-${index}`}
              points={[
                edge.p1.x,
                edge.p1.y,
                edge.p2.x,
                edge.p2.y,
              ]}
              stroke={edgeColor}
              strokeWidth={isReference ? 3 : 1.5}
              hitStrokeWidth={16}
              lineCap="round"
              onClick={(e) => {
                e.cancelBubble = true;
                onEdgeClick?.(index);
              }}
            />
          );
        })}

      {closed && (
        <>
          <Text
            x={center.x - areaFontSize * 3.3}
            y={center.y - areaFontSize * 1.4}
            text={
              calibrated
                ? `${displayArea.toFixed(2)} m²`
                : `${displayArea.toFixed(0)} px²`
            }
            fontSize={areaFontSize}
            fontFamily={LABEL_FONT}
            fontStyle="bold"
            fill={labelColorArea}
            listening={false}
          />

          <Text
            x={center.x - perimeterFontSize * 4}
            y={center.y + perimeterFontSize * 0.15}
            text={
              calibrated
                ? `${displayPerimeter.toFixed(2)} m`
                : `${displayPerimeter.toFixed(0)} px`
            }
            fontSize={perimeterFontSize}
            fontFamily={LABEL_FONT}
            fill={labelColorPerimeter}
            listening={false}
          />
        </>
      )}

      {closed &&
        !canPickEdges &&
        edges.map((edge, index) => (
          <Text
            key={`edge-label-${index}`}
            x={edge.center.x - edgeFontSize * 1.4}
            y={edge.center.y - edgeFontSize * 0.6}
            text={
              calibrated
                ? `${edge.length.toFixed(2)} m`
                : `${edge.length.toFixed(0)} px`
            }
            fontSize={edgeFontSize}
            fontFamily={LABEL_FONT}
            fill={labelColorEdge}
            listening={false}
          />
        ))}

      {hasTilt && tiltReferenceEdgeIndex !== null && (
        <Text
          x={edges[tiltReferenceEdgeIndex].center.x - tiltLabelFontSize}
          y={edges[tiltReferenceEdgeIndex].center.y - tiltLabelFontSize * 0.6}
          text="0°"
          fontSize={tiltLabelFontSize}
          fontFamily={LABEL_FONT}
          fontStyle="bold"
          fill={REF_COLOR}
          listening={false}
        />
      )}

      {points.map((point, index) => (
        <Circle
          key={index}
          x={point.x}
          y={point.y}
          radius={3}
          fill={pointColor}
          stroke="white"
          strokeWidth={0.75}
          draggable={closed && active && !tiltMode}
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

            if (!active && !tiltMode) {
              onActivate?.();
            }
          }}
        />
      ))}
    </Layer>
  );
}