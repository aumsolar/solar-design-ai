import { create } from "zustand";
import { Point, SolarPanel } from "../types";

interface ViewerStore {
  scale: number;
  x: number;
  y: number;

  drawMode: boolean;

  mouse: Point;

  points: Point[];
  panels: SolarPanel[];

  polygonClosed: boolean;

  setScale: (scale: number) => void;

  setPosition: (x: number, y: number) => void;

  setDrawMode: (value: boolean) => void;

  setMouse: (x: number, y: number) => void;

  addPoint: (point: Point) => void;

  updatePoint: (index: number, point: Point) => void;

  closePolygon: () => void;

  clearPoints: () => void;
  setPanels: (panels: SolarPanel[]) => void;

  resetView: () => void;
}

export const useViewerStore = create<ViewerStore>((set) => ({
  scale: 1,

  x: 0,

  y: 0,

  drawMode: false,

  mouse: {
    x: 0,
    y: 0,
  },

  points: [],
  panels: [],

  polygonClosed: false,

  setScale: (scale) =>
    set({
      scale,
    }),

  setPosition: (x, y) =>
    set({
      x,
      y,
    }),

  setDrawMode: (drawMode) =>
    set({
      drawMode,
    }),

  setMouse: (x, y) =>
    set({
      mouse: {
        x,
        y,
      },
    }),

  addPoint: (point) =>
    set((state) => ({
      points: [...state.points, point],
    })),

  updatePoint: (index, point) =>
    set((state) => {
      const points = [...state.points];
      points[index] = point;

      return {
        points,
      };
    }),

  closePolygon: () =>
    set({
      polygonClosed: true,
    }),
  setPanels: (panels) =>
  set({
    panels,
  }),
  clearPoints: () =>
    set({
      points: [],
      polygonClosed: false,
    }),

  resetView: () =>
    set({
      scale: 1,
      x: 0,
      y: 0,
    }),
}));