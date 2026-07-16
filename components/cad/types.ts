export interface Point {
  x: number;
  y: number;
}

export interface ViewerState {
  scale: number;
  x: number;
  y: number;
}

export interface Polygon {
  id: string;
  points: Point[];
  closed: boolean;
  color: string;
}