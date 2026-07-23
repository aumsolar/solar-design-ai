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

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x <
        ((xj - xi) * (point.y - yi)) /
          (yj - yi) +
          xi;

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