import { create } from "zustand";
import { Point, SolarPanel } from "../types";
import { useHistoryStore } from "./historyStore";
import { isPanelInsidePolygon } from "../utils/polygon";

interface ViewerStore {
  scale: number;
  x: number;
  y: number;

  drawMode: boolean;

  mouse: Point;

  points: Point[];
  panels: SolarPanel[];

  clipboardPanels: SolarPanel[];

  selectionBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null;

  polygonClosed: boolean;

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

  setScale: (scale: number) => void;

  setPosition: (x: number, y: number) => void;

  setDrawMode: (value: boolean) => void;

  setMouse: (x: number, y: number) => void;

  addPoint: (point: Point) => void;

  updatePoint: (index: number, point: Point) => void;

  removeLastPoint: () => void;

  selectOnly: (id: string) => void;
  toggleSelectAdd: (id: string) => void;
  clearSelection: () => void;
  selectAll: () => void;

  movePanel: (
    id: string,
    x: number,
    y: number
  ) => void;

  updatePanelsTransform: (
    updates: {
      id: string;
      x: number;
      y: number;
      rotation: number;
    }[]
  ) => void;

  deleteSelectedPanels: () => void;

  copySelectedPanels: () => void;
  pasteClipboard: () => void;

  autoLayout: (
    panelWidth: number,
    panelHeight: number,
    gap: number
  ) => void;

  updateLayout: (
    rows: number,
    cols: number,
    gap: number,
    rowChannelFreq: number,
    rowChannelGap: number,
    colChannelFreq: number,
    colChannelGap: number
  ) => void;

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

function generatePanelId() {
  return `${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function getPolygonBoundingBox(points: Point[]) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);

  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

interface AxisResult {
  positions: number[];
  totalSize: number;
}

function buildAxisPositions(
  count: number,
  panelSize: number,
  gap: number,
  channelFreq: number,
  channelGap: number
): AxisResult {
  const positions: number[] = [];

  let cursor = 0;

  for (let i = 0; i < count; i++) {
    positions.push(cursor);

    cursor += panelSize;

    const isLast = i === count - 1;

    if (isLast) {
      continue;
    }

    const isChannel =
      channelFreq > 0 && (i + 1) % channelFreq === 0;

    cursor += isChannel ? channelGap : gap;
  }

  return {
    positions,
    totalSize: cursor,
  };
}

function generatePanelsCustomGrid(
  startX: number,
  startY: number,
  panelWidth: number,
  panelHeight: number,
  gap: number,
  rows: number,
  cols: number,
  rowChannelFreq: number,
  rowChannelGap: number,
  colChannelFreq: number,
  colChannelGap: number
): SolarPanel[] {
  const xAxis = buildAxisPositions(
    cols,
    panelWidth,
    gap,
    colChannelFreq,
    colChannelGap
  );

  const yAxis = buildAxisPositions(
    rows,
    panelHeight,
    gap,
    rowChannelFreq,
    rowChannelGap
  );

  const panels: SolarPanel[] = [];

  let id = 1;

  for (const ry of yAxis.positions) {
    for (const cx of xAxis.positions) {
      panels.push({
        id: String(id++),
        x: startX + cx,
        y: startY + ry,
        width: panelWidth,
        height: panelHeight,
        rotation: 0,
        selected: false,
      });
    }
  }

  return panels;
}

function panelsInsidePolygon(
  startX: number,
  startY: number,
  panelWidth: number,
  panelHeight: number,
  gap: number,
  rows: number,
  cols: number,
  points: Point[],
  rowChannelFreq: number,
  rowChannelGap: number,
  colChannelFreq: number,
  colChannelGap: number
): SolarPanel[] {
  const generated = generatePanelsCustomGrid(
    startX,
    startY,
    panelWidth,
    panelHeight,
    gap,
    rows,
    cols,
    rowChannelFreq,
    rowChannelGap,
    colChannelFreq,
    colChannelGap
  );

  return generated.filter((panel) =>
    isPanelInsidePolygon(
      panel.x,
      panel.y,
      panel.width,
      panel.height,
      points
    )
  );
}

interface OffsetResult {
  panels: SolarPanel[];
  startX: number;
  startY: number;
  centerDistance: number;
}

function searchBestOffset(
  points: Point[],
  panelWidth: number,
  panelHeight: number,
  gap: number,
  rows: number,
  cols: number,
  rowChannelFreq: number,
  rowChannelGap: number,
  colChannelFreq: number,
  colChannelGap: number
): OffsetResult {
  const { minX, minY, maxX, maxY } = getPolygonBoundingBox(points);

  const xAxis = buildAxisPositions(
    cols,
    panelWidth,
    gap,
    colChannelFreq,
    colChannelGap
  );

  const yAxis = buildAxisPositions(
    rows,
    panelHeight,
    gap,
    rowChannelFreq,
    rowChannelGap
  );

  const usedWidth = xAxis.totalSize;
  const usedHeight = yAxis.totalSize;

  const maxShiftX = Math.max(0, maxX - minX - usedWidth);
  const maxShiftY = Math.max(0, maxY - minY - usedHeight);

  const OFFSET_STEPS = 10;

  let best: OffsetResult | null = null;

  for (let sx = 0; sx <= OFFSET_STEPS; sx++) {
    const shiftX = (maxShiftX * sx) / OFFSET_STEPS;
    const startX = minX + shiftX;

    const marginLeft = shiftX;
    const marginRight = maxShiftX - shiftX;

    for (let sy = 0; sy <= OFFSET_STEPS; sy++) {
      const shiftY = (maxShiftY * sy) / OFFSET_STEPS;
      const startY = minY + shiftY;

      const marginTop = shiftY;
      const marginBottom = maxShiftY - shiftY;

      const centerDistance =
        Math.abs(marginLeft - marginRight) +
        Math.abs(marginTop - marginBottom);

      const result = panelsInsidePolygon(
        startX,
        startY,
        panelWidth,
        panelHeight,
        gap,
        rows,
        cols,
        points,
        rowChannelFreq,
        rowChannelGap,
        colChannelFreq,
        colChannelGap
      );

      const isBetter =
        !best ||
        result.length > best.panels.length ||
        (result.length === best.panels.length &&
          centerDistance < best.centerDistance);

      if (isBetter) {
        best = {
          panels: result,
          startX,
          startY,
          centerDistance,
        };
      }
    }
  }

  return (
    best ?? {
      panels: [],
      startX: minX,
      startY: minY,
      centerDistance: 0,
    }
  );
}

function findBestLayout(
  points: Point[],
  panelWidth: number,
  panelHeight: number,
  gap: number
) {
  const { minX, minY, maxX, maxY } = getPolygonBoundingBox(points);

  const spacingX = panelWidth + gap;
  const spacingY = panelHeight + gap;

  const colsBase = Math.max(
    1,
    Math.floor((maxX - minX + gap) / spacingX)
  );

  const rowsBase = Math.max(
    1,
    Math.floor((maxY - minY + gap) / spacingY)
  );

  let best: {
    panels: SolarPanel[];
    startX: number;
    startY: number;
    rows: number;
    cols: number;
    centerDistance: number;
  } | null = null;

  for (const cols of [colsBase, colsBase + 1]) {
    for (const rows of [rowsBase, rowsBase + 1]) {
      const offsetResult = searchBestOffset(
        points,
        panelWidth,
        panelHeight,
        gap,
        rows,
        cols,
        0,
        0,
        0,
        0
      );

      const isBetter =
        !best ||
        offsetResult.panels.length > best.panels.length ||
        (offsetResult.panels.length === best.panels.length &&
          offsetResult.centerDistance < best.centerDistance);

      if (isBetter) {
        best = {
          panels: offsetResult.panels,
          startX: offsetResult.startX,
          startY: offsetResult.startY,
          rows,
          cols,
          centerDistance: offsetResult.centerDistance,
        };
      }
    }
  }

  return best;
}

export const useViewerStore = create<ViewerStore>((set, get) => ({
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

  clipboardPanels: [],

  selectionBox: null,

  polygonClosed: false,

  panelWidthPx: 0,
  panelHeightPx: 0,
  layoutRows: 0,
  layoutCols: 0,
  layoutGapPx: 0,
  rowChannelFreq: 0,
  rowChannelGapPx: 0,
  colChannelFreq: 0,
  colChannelGapPx: 0,
  gridOriginX: 0,
  gridOriginY: 0,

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

  removeLastPoint: () =>
    set((state) => ({
      points: state.points.slice(0, -1),
    })),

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

  selectOnly: (id) =>
    set((state) => ({
      panels: state.panels.map((panel) => ({
        ...panel,
        selected: panel.id === id,
      })),
    })),

  toggleSelectAdd: (id) =>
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

  clearSelection: () =>
    set((state) => ({
      panels: state.panels.map((panel) => ({
        ...panel,
        selected: false,
      })),
    })),

  selectAll: () =>
    set((state) => ({
      panels: state.panels.map((panel) => ({
        ...panel,
        selected: true,
      })),
    })),

  movePanel: (id, x, y) => {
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
    }));

    useHistoryStore.getState().push(get().panels);
  },

  updatePanelsTransform: (updates) => {
    set((state) => ({
      panels: state.panels.map((panel) => {
        const update = updates.find((u) => u.id === panel.id);

        if (!update) {
          return panel;
        }

        return {
          ...panel,
          x: update.x,
          y: update.y,
          rotation: update.rotation,
        };
      }),
    }));

    useHistoryStore.getState().push(get().panels);
  },

  deleteSelectedPanels: () => {
    set((state) => ({
      panels: state.panels.filter(
        (panel) => !panel.selected
      ),
    }));

    useHistoryStore.getState().push(get().panels);
  },

  copySelectedPanels: () => {
    const selected = get().panels.filter(
      (panel) => panel.selected
    );

    if (selected.length === 0) {
      return;
    }

    set({
      clipboardPanels: selected.map((panel) => ({
        ...panel,
      })),
    });
  },

  pasteClipboard: () => {
    const clipboard = get().clipboardPanels;

    if (clipboard.length === 0) {
      return;
    }

    const gapPx = get().layoutGapPx;
    const offset = gapPx > 0 ? gapPx : 20;

    const pasted = clipboard.map((panel) => ({
      ...panel,
      id: generatePanelId(),
      x: panel.x + offset,
      y: panel.y + offset,
      selected: true,
    }));

    set((state) => ({
      panels: [
        ...state.panels.map((panel) => ({
          ...panel,
          selected: false,
        })),
        ...pasted,
      ],
    }));

    useHistoryStore.getState().push(get().panels);
  },

  autoLayout: (panelWidth, panelHeight, gap) => {
    const points = get().points;

    if (points.length < 3) {
      return;
    }

    const best = findBestLayout(points, panelWidth, panelHeight, gap);

    if (!best) {
      return;
    }

    set({
      panels: best.panels,
      panelWidthPx: panelWidth,
      panelHeightPx: panelHeight,
      layoutRows: best.rows,
      layoutCols: best.cols,
      layoutGapPx: gap,
      rowChannelFreq: 0,
      rowChannelGapPx: 0,
      colChannelFreq: 0,
      colChannelGapPx: 0,
      gridOriginX: best.startX,
      gridOriginY: best.startY,
    });

    useHistoryStore.getState().push(best.panels);
  },

  updateLayout: (
    rows,
    cols,
    gap,
    rowChannelFreq,
    rowChannelGap,
    colChannelFreq,
    colChannelGap
  ) => {
    const points = get().points;

    if (points.length < 3) {
      return;
    }

    const panelWidth = get().panelWidthPx;
    const panelHeight = get().panelHeightPx;

    if (panelWidth <= 0 || panelHeight <= 0) {
      return;
    }

    const best = searchBestOffset(
      points,
      panelWidth,
      panelHeight,
      gap,
      rows,
      cols,
      rowChannelFreq,
      rowChannelGap,
      colChannelFreq,
      colChannelGap
    );

    set({
      panels: best.panels,
      layoutRows: rows,
      layoutCols: cols,
      layoutGapPx: gap,
      rowChannelFreq,
      rowChannelGapPx: rowChannelGap,
      colChannelFreq,
      colChannelGapPx: colChannelGap,
      gridOriginX: best.startX,
      gridOriginY: best.startY,
    });

    useHistoryStore.getState().push(best.panels);
  },

  undo: () => {
    const panels = useHistoryStore.getState().undo();

    if (panels) {
      set({ panels });
    }
  },

  redo: () => {
    const panels = useHistoryStore.getState().redo();

    if (panels) {
      set({ panels });
    }
  },

  clearPoints: () => {
    set({
      points: [],
      polygonClosed: false,
      panels: [],
      panelWidthPx: 0,
      panelHeightPx: 0,
      layoutRows: 0,
      layoutCols: 0,
      layoutGapPx: 0,
      rowChannelFreq: 0,
      rowChannelGapPx: 0,
      colChannelFreq: 0,
      colChannelGapPx: 0,
      gridOriginX: 0,
      gridOriginY: 0,
    });

    useHistoryStore.getState().push([]);
  },

  resetView: () =>
    set({
      scale: 1,
      x: 0,
      y: 0,
    }),
}));