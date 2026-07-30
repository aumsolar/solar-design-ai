import { create } from "zustand";
import { Point } from "../types";

interface ScaleStore {
  calibrating: boolean;

  calibrationPoints: Point[];

  pixelPerMeter: number;

  calibrated: boolean;

  startCalibration: () => void;

  addCalibrationPoint: (point: Point) => void;

  finishCalibration: (realDistance: number) => void;

  cancelCalibration: () => void;

  pixelToMeter: (pixel: number) => number;

  pixelAreaToMeter: (pixelArea: number) => number;

  resetCalibration: () => void;
}

export const useScaleStore = create<ScaleStore>((set, get) => ({
  calibrating: false,

  calibrationPoints: [],

  pixelPerMeter: 1,

  calibrated: false,

  startCalibration: () =>
    set({
      calibrating: true,
      calibrationPoints: [],
    }),

  addCalibrationPoint: (point) =>
    set((state) => {
      if (state.calibrationPoints.length >= 2) return {};

      return {
        calibrationPoints: [...state.calibrationPoints, point],
      };
    }),

  finishCalibration: (realDistance) => {
    const pts = get().calibrationPoints;

    if (pts.length !== 2) return;

    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;

    const pixelDistance = Math.sqrt(dx * dx + dy * dy);

    set({
      pixelPerMeter: pixelDistance / realDistance,
      calibrated: true,
      calibrating: false,
    });
  },

  cancelCalibration: () =>
    set({
      calibrating: false,
      calibrationPoints: [],
    }),

  pixelToMeter: (pixel) => {
    return pixel / get().pixelPerMeter;
  },

  pixelAreaToMeter: (pixelArea) => {
    const ppm = get().pixelPerMeter;
    return pixelArea / (ppm * ppm);
  },

  resetCalibration: () =>
    set({
      calibrating: false,
      calibrationPoints: [],
      calibrated: false,
      pixelPerMeter: 1,
    }),
}));