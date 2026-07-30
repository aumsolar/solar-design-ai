import { create } from "zustand";
import type { SolarPanel } from "../types";

const MAX_HISTORY = 50;

interface HistoryStore {
  history: SolarPanel[][];
  historyIndex: number;

  push: (panels: SolarPanel[]) => void;

  undo: () => SolarPanel[] | null;

  redo: () => SolarPanel[] | null;

  clear: () => void;
}

const clonePanels = (
  panels: SolarPanel[]
): SolarPanel[] =>
  panels.map((panel) => ({
    ...panel,
  }));

export const useHistoryStore =
  create<HistoryStore>((set, get) => ({
    history: [],

    historyIndex: -1,

    push: (panels) => {
      let history = get().history.slice(
        0,
        get().historyIndex + 1
      );

      history.push(clonePanels(panels));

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

      return clonePanels(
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

      return clonePanels(
        get().history[index + 1]
      );
    },

    clear: () =>
      set({
        history: [],
        historyIndex: -1,
      }),
  }));