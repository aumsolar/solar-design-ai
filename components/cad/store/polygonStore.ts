import { create } from "zustand";
import { Point, Polygon } from "../types";

interface PolygonStore {
  currentPoints: Point[];

  polygons: Polygon[];

  addPoint: (point: Point) => void;

  clearCurrent: () => void;

  closePolygon: () => void;
}

export const usePolygonStore = create<PolygonStore>((set, get) => ({
  currentPoints: [],

  polygons: [],

  addPoint: (point) =>
    set((state) => ({
      currentPoints: [...state.currentPoints, point],
    })),

  clearCurrent: () =>
    set({
      currentPoints: [],
    }),

  closePolygon: () => {
    const { currentPoints, polygons } = get();

    if (currentPoints.length < 3) return;

    const polygon: Polygon = {
      id: crypto.randomUUID(),
      points: currentPoints,
      closed: true,
      color: "#22c55e",
    };

    set({
      polygons: [...polygons, polygon],
      currentPoints: [],
    });
  },
}));