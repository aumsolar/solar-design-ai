import type { SolarPanel } from "../types";

export interface HistoryState {
  panels: SolarPanel[];
}

export function clonePanels(
  panels: SolarPanel[]
): SolarPanel[] {
  return panels.map((panel) => ({
    ...panel,
  }));
}