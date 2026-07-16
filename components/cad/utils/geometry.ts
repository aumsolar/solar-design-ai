import { Point } from "../types";

export function polygonArea(points: Point[]): number {
  if (points.length < 3) return 0;

  let area = 0;

  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;

    area +=
      points[i].x * points[j].y -
      points[j].x * points[i].y;
  }

  return Math.abs(area / 2);
}

export function polygonCenter(points: Point[]): Point {
  if (points.length === 0) {
    return {
      x: 0,
      y: 0,
    };
  }

  const sum = points.reduce(
    (acc, point) => ({
      x: acc.x + point.x,
      y: acc.y + point.y,
    }),
    { x: 0, y: 0 }
  );

  return {
    x: sum.x / points.length,
    y: sum.y / points.length,
  };
}

export function pointDistance(a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  return Math.sqrt(dx * dx + dy * dy);
}

export function midpoint(a: Point, b: Point): Point {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}
export function polygonPerimeter(points: Point[]): number {
  if (points.length < 2) return 0;

  let length = 0;

  for (let i = 0; i < points.length; i++) {
    const next = (i + 1) % points.length;

    length += pointDistance(
      points[i],
      points[next]
    );
  }

  return length;
}