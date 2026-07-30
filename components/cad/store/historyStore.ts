import { create } from "zustand";
import type { Point, SolarPanel } from "../types";

export interface Area {
  id: string;
  points: Point[];
  polygonClosed: boolean;
  panels: SolarPanel[];
  panelWidthPx: number;
  panelHeightPx: number;
  layoutRows: number;
  layoutCols: number;
  layoutGapPx: number;
  rowChannelFreq: number;
  rowChannelGapPx: number;
  colChannelFreq: number;
  colChannelGapPx: number;
  gridOriginX: number;
  gridOriginY: number;
  hasTilt: boolean;
  tiltReferenceEdgeIndex: number | null;
  tiltAngleDeg: number;
}

const MAX_HISTORY = 50;

interface HistoryStore {
  history: Area[][];
  historyIndex: number;

  push: (areas: Area[]) => void;

  undo: () => Area[] | null;

  redo: () => Area[] | null;

  clear: () => void;
}

const cloneAreas = (areas: Area[]): Area[] =>
  areas.map((area) => ({
    ...area,
    points: area.points.map((point) => ({ ...point })),
    panels: area.panels.map((panel) => ({ ...panel })),
  }));

export const useHistoryStore = create<HistoryStore>((set, get) => ({
  history: [],

  historyIndex: -1,

  push: (areas) => {
    let history = get().history.slice(
      0,
      get().historyIndex + 1
    );

    history.push(cloneAreas(areas));

    let historyIndex = history.length - 1;

    if (history.length > MAX_HISTORY) {
      const overflow = history.length - MAX_HISTORY;

      history = history.slice(overflow);
      historyIndex = historyIndex - overflow;
    }

    set({
      history,
      historyIndex,
    });
  },

  undo: () => {
    const index = get().historyIndex;

    if (index <= 0) {
      return null;
    }

    set({
      historyIndex: index - 1,
    });

    return cloneAreas(
      get().history[index - 1]
    );
  },

  redo: () => {
    const index = get().historyIndex;

    if (
      index >=
      get().history.length - 1
    ) {
      return null;
    }

    set({
      historyIndex: index + 1,
    });

    return cloneAreas(
      get().history[index + 1]
    );
  },

  clear: () =>
    set({
      history: [],
      historyIndex: -1,
    }),
}));