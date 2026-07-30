import { Point } from "../types";

export function isPointInPolygon(
  point: Point,
  polygon: Point[]
): boolean {
  let inside = false;

  for (
    let i = 0, j = polygon.length - 1;
    i < polygon.length;
    j = i++
  ) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;

    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const edgeX =
      ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

    const intersect =
      yi > point.y !== yj > point.y && edgeX > point.x;

    if (intersect) {
      inside = !inside;
    }
  }

  return inside;
}
export function isPanelInsidePolygon(
  x: number,
  y: number,
  width: number,
  height: number,
  polygon: Point[]
): boolean {
  return (
    isPointInPolygon({ x, y }, polygon) &&
    isPointInPolygon({ x: x + width, y }, polygon) &&
    isPointInPolygon({ x, y: y + height }, polygon) &&
    isPointInPolygon(
      {
        x: x + width,
        y: y + height,
      },
      polygon
    )
  );
}

function distancePointToSegment(
  p: Point,
  a: Point,
  b: Point
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    const ddx = p.x - a.x;
    const ddy = p.y - a.y;
    return Math.sqrt(ddx * ddx + ddy * ddy);
  }

  let t =
    ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));

  const closestX = a.x + t * dx;
  const closestY = a.y + t * dy;

  const distX = p.x - closestX;
  const distY = p.y - closestY;

  return Math.sqrt(distX * distX + distY * distY);
}

export function distanceToPolygonBoundary(
  point: Point,
  polygon: Point[]
): number {
  let minDistance = Infinity;

  for (
    let i = 0, j = polygon.length - 1;
    i < polygon.length;
    j = i++
  ) {
    const distance = distancePointToSegment(
      point,
      polygon[i],
      polygon[j]
    );

    minDistance = Math.min(minDistance, distance);
  }

  return minDistance;
}

export function isPanelInsidePolygonWithMargin(
  x: number,
  y: number,
  width: number,
  height: number,
  polygon: Point[],
  marginPx: number
): boolean {
  const corners: Point[] = [
    { x, y },
    { x: x + width, y },
    { x, y: y + height },
    { x: x + width, y: y + height },
  ];

  return corners.every((corner) => {
    const isInside = isPointInPolygon(corner, polygon);
    const distance = distanceToPolygonBoundary(corner, polygon);

    return isInside && distance >= marginPx;
  });
}