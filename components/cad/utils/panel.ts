import { SolarPanel } from "../types";

export function rotatePanel(
  panel: SolarPanel
): SolarPanel {
  return {
    ...panel,
    width: panel.height,
    height: panel.width,
    rotation: panel.rotation === 0 ? 90 : 0,
  };
}