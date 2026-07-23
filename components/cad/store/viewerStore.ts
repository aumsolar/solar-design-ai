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

history: SolarPanel[][];
historyIndex: number;

selectionBox: {
  x: number;
  y: number;
  width: number;
  height: number;
} | null;

  polygonClosed: boolean;

  setScale: (scale: number) => void;

  setPosition: (x: number, y: number) => void;

  setDrawMode: (value: boolean) => void;

  setMouse: (x: number, y: number) => void;

  addPoint: (point: Point) => void;

  updatePoint: (index: number, point: Point) => void;
  rotatePanel: (id: string) => void;
  togglePanelSelected: (id: string) => void;
  movePanel: (
  id: string,
  x: number,
  y: number
) => void;
  deleteSelectedPanels: () => void;

undo: () => void;
redo: () => void;

closePolygon: () => void;

  clearPoints: () => void;

setPanels: (panels: SolarPanel[]) => void;

setSelectionBox: (
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null
) => void;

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

history: [],
historyIndex: -1,

selectionBox: null,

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

setSelectionBox: (box) =>
  set({
    selectionBox: box,
  }),
  rotatePanel: (id) =>
  set((state) => ({
    panels: state.panels.map((panel) => {
      if (panel.id !== id) {
        return panel;
      }

      return {
  ...panel,
  width: panel.height,
  height: panel.width,
  rotation: 0,
};
    }),
  })),
  togglePanelSelected: (id) =>
  set((state) => ({
    panels: state.panels.map((panel) => {
      if (panel.id !== id) {
        return panel;
      }

      return {
        ...panel,
        selected: !panel.selected,
      };
    }),
  })),
  movePanel: (id, x, y) =>
  set((state) => ({
    panels: state.panels.map((panel) => {
      if (panel.id !== id) {
        return panel;
      }

      return {
        ...panel,
        x,
        y,
      };
    }),
  })),

deleteSelectedPanels: () =>
  set((state) => ({
    panels: state.panels.filter(
      (panel) => !panel.selected
    ),
  })),

undo: () => {},

redo: () => {},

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