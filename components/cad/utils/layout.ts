import { SolarPanel } from "../types";

interface LayoutOptions {
  startX: number;
  startY: number;
  panelWidth: number;
  panelHeight: number;
  gap: number;
  rows: number;
  cols: number;
}

export function createPanelGrid(
  options: LayoutOptions
): SolarPanel[] {
  const {
    startX,
    startY,
    panelWidth,
    panelHeight,
    gap,
    rows,
    cols,
  } = options;

  const panels: SolarPanel[] = [];

  let id = 1;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      panels.push({
        id: String(id++),
        x: startX + col * (panelWidth + gap),
        y: startY + row * (panelHeight + gap),
        width: panelWidth,
        height: panelHeight,
        rotation: 0,
        selected: false,
      });
    }
  }

  return panels;
}