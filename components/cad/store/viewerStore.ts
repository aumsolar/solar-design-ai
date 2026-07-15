import { create } from "zustand";
import { Point } from "../types";

interface ViewerStore {
  scale: number;
  x: number;
  y: number;

  drawMode: boolean;

  mouse: Point;

  points: Point[];

  setScale: (scale: number) => void;

  setPosition: (x: number, y: number) => void;

  setDrawMode: (value: boolean) => void;

  setMouse: (x: number, y: number) => void;

  addPoint: (point: Point) => void;

  clearPoints: () => void;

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

  clearPoints: () =>
    set({
      points: [],
    }),

  resetView: () =>
    set({
      scale: 1,
      x: 0,
      y: 0,
    }),
}));