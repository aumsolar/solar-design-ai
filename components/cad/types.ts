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

export interface SolarPanel {
  id: string;

  x: number;
  y: number;

  width: number;
  height: number;

  rotation: number;

  selected: boolean;
  selecting?: boolean;

  locked?: boolean;
  hidden?: boolean;
}

export interface ClipboardData {
  panels: SolarPanel[];
}