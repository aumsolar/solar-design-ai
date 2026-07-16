import { create } from "zustand";

interface ScaleStore {
  pixelPerMeter: number;

  calibrated: boolean;

  setScale: (pixelDistance: number, realDistance: number) => void;

  pixelToMeter: (pixel: number) => number;

  pixelAreaToMeter: (pixelArea: number) => number;

  reset: () => void;
}

export const useScaleStore = create<ScaleStore>((set, get) => ({
  pixelPerMeter: 1,

  calibrated: false,

  setScale: (pixelDistance, realDistance) => {
    set({
      pixelPerMeter: pixelDistance / realDistance,
      calibrated: true,
    });
  },

  pixelToMeter: (pixel) => {
    return pixel / get().pixelPerMeter;
  },

  pixelAreaToMeter: (pixelArea) => {
    const ppm = get().pixelPerMeter;

    return pixelArea / (ppm * ppm);
  },

  reset: () =>
    set({
      pixelPerMeter: 1,
      calibrated: false,
    }),
}));