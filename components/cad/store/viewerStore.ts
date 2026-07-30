import { create } from "zustand";
import { Point, SolarPanel } from "../types";
import { useHistoryStore, Area } from "./historyStore";
import { useScaleStore } from "./scaleStore";
import {
  isPanelInsidePolygon,
  isRotatedPanelInsidePolygon,
} from "../utils/polygon";

function generateAreaId() {
  return `area-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function generatePanelId() {
  return `panel-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function createEmptyArea(): Area {
  return {
    id: generateAreaId(),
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
    hasTilt: false,
    tiltReferenceEdgeIndex: null,
    tiltAngleDeg: 0,
  };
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

// ---------- ระบบเดิม (พื้นที่ราบ ไม่มีมุมเอียง) ----------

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

  for (const ry of yAxis.positions) {
    for (const cx of xAxis.positions) {
      panels.push({
        id: generatePanelId(),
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

  const usedWidth = buildAxisPositions(
    cols,
    panelWidth,
    gap,
    colChannelFreq,
    colChannelGap
  ).totalSize;

  const usedHeight = buildAxisPositions(
    rows,
    panelHeight,
    gap,
    rowChannelFreq,
    rowChannelGap
  ).totalSize;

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

// ---------- ระบบใหม่ (พื้นที่ที่ตั้งมุมเอียง — รองรับทุกรูปทรง) ----------

interface LocalBasis {
  originX: number;
  originY: number;
  uHatX: number;
  uHatY: number;
  vHatX: number;
  vHatY: number;
  rotationDeg: number;
}

function getPolygonCentroid(points: Point[]): Point {
  const sum = points.reduce(
    (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
    { x: 0, y: 0 }
  );

  return {
    x: sum.x / points.length,
    y: sum.y / points.length,
  };
}

function getLocalBasis(
  points: Point[],
  refEdgeIndex: number
): LocalBasis {
  const p1 = points[refEdgeIndex];
  const p2 = points[(refEdgeIndex + 1) % points.length];

  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;

  const uHatX = dx / len;
  const uHatY = dy / len;

  // ตั้งฉากกับ u (สองทิศเป็นไปได้ เลือกทิศที่ชี้เข้าหาจุดศูนย์กลางรูปทรง)
  let vHatX = -uHatY;
  let vHatY = uHatX;

  const centroid = getPolygonCentroid(points);
  const refMidX = (p1.x + p2.x) / 2;
  const refMidY = (p1.y + p2.y) / 2;

  const toCentroidX = centroid.x - refMidX;
  const toCentroidY = centroid.y - refMidY;

  const dot = vHatX * toCentroidX + vHatY * toCentroidY;

  if (dot < 0) {
    vHatX = -vHatX;
    vHatY = -vHatY;
  }

  const rotationDeg = (Math.atan2(uHatY, uHatX) * 180) / Math.PI;

  return {
    originX: p1.x,
    originY: p1.y,
    uHatX,
    uHatY,
    vHatX,
    vHatY,
    rotationDeg,
  };
}

function toLocal(point: Point, basis: LocalBasis) {
  const dx = point.x - basis.originX;
  const dy = point.y - basis.originY;

  return {
    u: dx * basis.uHatX + dy * basis.uHatY,
    v: dx * basis.vHatX + dy * basis.vHatY,
  };
}

function toGlobal(u: number, v: number, basis: LocalBasis): Point {
  return {
    x: basis.originX + u * basis.uHatX + v * basis.vHatX,
    y: basis.originY + u * basis.uHatY + v * basis.vHatY,
  };
}

function generateTiltedPanels(
  basis: LocalBasis,
  startU: number,
  startV: number,
  panelWidthPxU: number,
  panelHeightPxV: number,
  gapPxU: number,
  gapPxV: number,
  rows: number,
  cols: number,
  rowChannelFreq: number,
  rowChannelGapPxV: number,
  colChannelFreq: number,
  colChannelGapPxU: number
): SolarPanel[] {
  const uAxis = buildAxisPositions(
    cols,
    panelWidthPxU,
    gapPxU,
    colChannelFreq,
    colChannelGapPxU
  );

  const vAxis = buildAxisPositions(
    rows,
    panelHeightPxV,
    gapPxV,
    rowChannelFreq,
    rowChannelGapPxV
  );

  const panels: SolarPanel[] = [];

  for (const v of vAxis.positions) {
    for (const u of uAxis.positions) {
      const centerLocal = {
        u: startU + u + panelWidthPxU / 2,
        v: startV + v + panelHeightPxV / 2,
      };

      const centerGlobal = toGlobal(
        centerLocal.u,
        centerLocal.v,
        basis
      );

      panels.push({
        id: generatePanelId(),
        x: centerGlobal.x - panelWidthPxU / 2,
        y: centerGlobal.y - panelHeightPxV / 2,
        width: panelWidthPxU,
        height: panelHeightPxV,
        rotation: basis.rotationDeg,
        selected: false,
      });
    }
  }

  return panels;
}

function tiltedPanelsInsidePolygon(
  basis: LocalBasis,
  startU: number,
  startV: number,
  panelWidthPxU: number,
  panelHeightPxV: number,
  gapPxU: number,
  gapPxV: number,
  rows: number,
  cols: number,
  points: Point[],
  rowChannelFreq: number,
  rowChannelGapPxV: number,
  colChannelFreq: number,
  colChannelGapPxU: number
): SolarPanel[] {
  const generated = generateTiltedPanels(
    basis,
    startU,
    startV,
    panelWidthPxU,
    panelHeightPxV,
    gapPxU,
    gapPxV,
    rows,
    cols,
    rowChannelFreq,
    rowChannelGapPxV,
    colChannelFreq,
    colChannelGapPxU
  );

  return generated.filter((panel) =>
    isRotatedPanelInsidePolygon(
      panel.x,
      panel.y,
      panel.width,
      panel.height,
      panel.rotation,
      points
    )
  );
}

function searchBestTiltedOffset(
  points: Point[],
  basis: LocalBasis,
  panelWidthPxU: number,
  panelHeightPxV: number,
  gapPxU: number,
  gapPxV: number,
  rows: number,
  cols: number,
  rowChannelFreq: number,
  rowChannelGapPxV: number,
  colChannelFreq: number,
  colChannelGapPxU: number
): OffsetResult {
  const localPoints = points.map((p) => toLocal(p, basis));

  const us = localPoints.map((p) => p.u);
  const vs = localPoints.map((p) => p.v);

  const minU = Math.min(...us);
  const maxU = Math.max(...us);
  const minV = Math.min(...vs);
  const maxV = Math.max(...vs);

  const usedWidth = buildAxisPositions(
    cols,
    panelWidthPxU,
    gapPxU,
    colChannelFreq,
    colChannelGapPxU
  ).totalSize;

  const usedHeight = buildAxisPositions(
    rows,
    panelHeightPxV,
    gapPxV,
    rowChannelFreq,
    rowChannelGapPxV
  ).totalSize;

  const maxShiftU = Math.max(0, maxU - minU - usedWidth);
  const maxShiftV = Math.max(0, maxV - minV - usedHeight);

  const OFFSET_STEPS = 10;

  let best: OffsetResult | null = null;

  for (let sx = 0; sx <= OFFSET_STEPS; sx++) {
    const shiftU = (maxShiftU * sx) / OFFSET_STEPS;
    const startU = minU + shiftU;

    const marginLeft = shiftU;
    const marginRight = maxShiftU - shiftU;

    for (let sy = 0; sy <= OFFSET_STEPS; sy++) {
      const shiftV = (maxShiftV * sy) / OFFSET_STEPS;
      const startV = minV + shiftV;

      const marginTop = shiftV;
      const marginBottom = maxShiftV - shiftV;

      const centerDistance =
        Math.abs(marginLeft - marginRight) +
        Math.abs(marginTop - marginBottom);

      const result = tiltedPanelsInsidePolygon(
        basis,
        startU,
        startV,
        panelWidthPxU,
        panelHeightPxV,
        gapPxU,
        gapPxV,
        rows,
        cols,
        points,
        rowChannelFreq,
        rowChannelGapPxV,
        colChannelFreq,
        colChannelGapPxU
      );

      const isBetter =
        !best ||
        result.length > best.panels.length ||
        (result.length === best.panels.length &&
          centerDistance < best.centerDistance);

      if (isBetter) {
        const startPoint = toGlobal(startU, startV, basis);

        best = {
          panels: result,
          startX: startPoint.x,
          startY: startPoint.y,
          centerDistance,
        };
      }
    }
  }

  return (
    best ?? {
      panels: [],
      startX: basis.originX,
      startY: basis.originY,
      centerDistance: 0,
    }
  );
}

function findBestTiltedLayout(
  points: Point[],
  basis: LocalBasis,
  panelWidthPxU: number,
  panelHeightPxV: number,
  gapPxU: number,
  gapPxV: number
) {
  const localPoints = points.map((p) => toLocal(p, basis));

  const us = localPoints.map((p) => p.u);
  const vs = localPoints.map((p) => p.v);

  const minU = Math.min(...us);
  const maxU = Math.max(...us);
  const minV = Math.min(...vs);
  const maxV = Math.max(...vs);

  const spacingU = panelWidthPxU + gapPxU;
  const spacingV = panelHeightPxV + gapPxV;

  const colsBase = Math.max(
    1,
    Math.floor((maxU - minU + gapPxU) / spacingU)
  );

  const rowsBase = Math.max(
    1,
    Math.floor((maxV - minV + gapPxV) / spacingV)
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
      const offsetResult = searchBestTiltedOffset(
        points,
        basis,
        panelWidthPxU,
        panelHeightPxV,
        gapPxU,
        gapPxV,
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

function getActiveArea(
  areas: Area[],
  activeAreaId: string | null
): Area | null {
  if (!activeAreaId) return null;
  return areas.find((a) => a.id === activeAreaId) ?? null;
}

function updateArea(
  areas: Area[],
  areaId: string,
  updater: (area: Area) => Area
): Area[] {
  return areas.map((area) =>
    area.id === areaId ? updater(area) : area
  );
}

interface ViewerStore {
  scale: number;
  x: number;
  y: number;

  drawMode: boolean;
  mouse: Point;

  areas: Area[];
  activeAreaId: string | null;

  clipboardPanels: SolarPanel[];

  selectionBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  } | null;

  tiltMode: boolean;

  setScale: (scale: number) => void;

  setPosition: (x: number, y: number) => void;

  setDrawMode: (value: boolean) => void;

  setMouse: (x: number, y: number) => void;

  startNewArea: () => void;
  setActiveArea: (id: string) => void;

  addPoint: (point: Point) => void;

  updatePoint: (index: number, point: Point) => void;

  removeLastPoint: () => void;

  closePolygon: () => void;

  clearActiveArea: () => void;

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
    panelWidthMeter: number,
    panelHeightMeter: number,
    gapMeter: number
  ) => void;

  updateLayout: (
    rows: number,
    cols: number,
    gapCm: number,
    rowChannelFreq: number,
    rowChannelGapCm: number,
    colChannelFreq: number,
    colChannelGapCm: number
  ) => void;

  toggleTiltMode: () => void;
  cancelTiltMode: () => void;
  selectTiltEdge: (areaId: string, edgeIndex: number) => void;

  undo: () => void;
  redo: () => void;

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

export const useViewerStore = create<ViewerStore>((set, get) => ({
  scale: 1,

  x: 0,

  y: 0,

  drawMode: false,

  mouse: {
    x: 0,
    y: 0,
  },

  areas: [],
  activeAreaId: null,

  clipboardPanels: [],

  selectionBox: null,

  tiltMode: false,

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

  setSelectionBox: (box) =>
    set({
      selectionBox: box,
    }),

  startNewArea: () => {
    const newArea = createEmptyArea();

    set((state) => ({
      areas: [...state.areas, newArea],
      activeAreaId: newArea.id,
      drawMode: true,
    }));
  },

  setActiveArea: (id) =>
    set({
      activeAreaId: id,
    }),

  addPoint: (point) => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    set({
      areas: updateArea(areas, activeAreaId, (area) => ({
        ...area,
        points: [...area.points, point],
      })),
    });
  },

  updatePoint: (index, point) => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    set({
      areas: updateArea(areas, activeAreaId, (area) => {
        const points = [...area.points];
        points[index] = point;

        return {
          ...area,
          points,
        };
      }),
    });
  },

  removeLastPoint: () => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    set({
      areas: updateArea(areas, activeAreaId, (area) => ({
        ...area,
        points: area.points.slice(0, -1),
      })),
    });
  },

  closePolygon: () => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    set({
      areas: updateArea(areas, activeAreaId, (area) => ({
        ...area,
        polygonClosed: true,
      })),
    });
  },

  clearActiveArea: () => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    const remaining = areas.filter(
      (area) => area.id !== activeAreaId
    );

    set({
      areas: remaining,
      activeAreaId: null,
    });

    useHistoryStore.getState().push(remaining);
  },

  selectOnly: (id) => {
    const { areas } = get();

    const owningArea = areas.find((area) =>
      area.panels.some((p) => p.id === id)
    );

    set({
      areas: areas.map((area) => ({
        ...area,
        panels: area.panels.map((panel) => ({
          ...panel,
          selected:
            area.id === owningArea?.id && panel.id === id,
        })),
      })),
      activeAreaId: owningArea
        ? owningArea.id
        : get().activeAreaId,
    });
  },

  toggleSelectAdd: (id) => {
    const { areas } = get();

    const owningArea = areas.find((area) =>
      area.panels.some((p) => p.id === id)
    );

    if (!owningArea) return;

    set({
      areas: areas.map((area) => {
        if (area.id !== owningArea.id) return area;

        return {
          ...area,
          panels: area.panels.map((panel) =>
            panel.id === id
              ? { ...panel, selected: !panel.selected }
              : panel
          ),
        };
      }),
      activeAreaId: owningArea.id,
    });
  },

  clearSelection: () => {
    const { areas } = get();

    set({
      areas: areas.map((area) => ({
        ...area,
        panels: area.panels.map((panel) => ({
          ...panel,
          selected: false,
        })),
      })),
    });
  },

  selectAll: () => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    set({
      areas: areas.map((area) => {
        if (area.id !== activeAreaId) return area;

        return {
          ...area,
          panels: area.panels.map((panel) => ({
            ...panel,
            selected: true,
          })),
        };
      }),
    });
  },

  movePanel: (id, x, y) => {
    const { areas } = get();

    const owningArea = areas.find((area) =>
      area.panels.some((p) => p.id === id)
    );

    if (!owningArea) return;

    const nextAreas = areas.map((area) => {
      if (area.id !== owningArea.id) return area;

      return {
        ...area,
        panels: area.panels.map((panel) =>
          panel.id === id ? { ...panel, x, y } : panel
        ),
      };
    });

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  updatePanelsTransform: (updates) => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    const nextAreas = updateArea(areas, activeAreaId, (area) => ({
      ...area,
      panels: area.panels.map((panel) => {
        const update = updates.find((u) => u.id === panel.id);

        if (!update) return panel;

        return {
          ...panel,
          x: update.x,
          y: update.y,
          rotation: update.rotation,
        };
      }),
    }));

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  deleteSelectedPanels: () => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    const nextAreas = updateArea(areas, activeAreaId, (area) => ({
      ...area,
      panels: area.panels.filter((panel) => !panel.selected),
    }));

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  copySelectedPanels: () => {
    const { areas, activeAreaId } = get();

    const area = getActiveArea(areas, activeAreaId);

    if (!area) return;

    const selected = area.panels.filter((p) => p.selected);

    if (selected.length === 0) return;

    set({
      clipboardPanels: selected.map((p) => ({ ...p })),
    });
  },

  pasteClipboard: () => {
    const { areas, activeAreaId, clipboardPanels } = get();

    if (!activeAreaId || clipboardPanels.length === 0) return;

    const area = getActiveArea(areas, activeAreaId);

    if (!area) return;

    const offset = area.layoutGapPx > 0 ? area.layoutGapPx : 20;

    const pasted = clipboardPanels.map((panel) => ({
      ...panel,
      id: generatePanelId(),
      x: panel.x + offset,
      y: panel.y + offset,
      selected: true,
    }));

    const nextAreas = updateArea(areas, activeAreaId, (a) => ({
      ...a,
      panels: [
        ...a.panels.map((panel) => ({
          ...panel,
          selected: false,
        })),
        ...pasted,
      ],
    }));

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  autoLayout: (panelWidthMeter, panelHeightMeter, gapMeter) => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    const area = getActiveArea(areas, activeAreaId);

    if (!area || area.points.length < 3) return;

    const pixelPerMeter = useScaleStore.getState().pixelPerMeter;

    if (area.hasTilt && area.tiltReferenceEdgeIndex !== null) {
      const basis = getLocalBasis(
        area.points,
        area.tiltReferenceEdgeIndex
      );

      const cosAngle = Math.cos(
        (area.tiltAngleDeg * Math.PI) / 180
      );

      const panelWidthPxU = panelWidthMeter * pixelPerMeter;
      const panelHeightPxV =
        panelHeightMeter * pixelPerMeter * cosAngle;
      const gapPxU = gapMeter * pixelPerMeter;
      const gapPxV = gapMeter * pixelPerMeter * cosAngle;

      const best = findBestTiltedLayout(
        area.points,
        basis,
        panelWidthPxU,
        panelHeightPxV,
        gapPxU,
        gapPxV
      );

      if (!best) return;

      const nextAreas = updateArea(areas, activeAreaId, (a) => ({
        ...a,
        panels: best.panels,
        panelWidthPx: panelWidthPxU,
        panelHeightPx: panelHeightPxV,
        layoutRows: best.rows,
        layoutCols: best.cols,
        layoutGapPx: gapPxU,
        rowChannelFreq: 0,
        rowChannelGapPx: 0,
        colChannelFreq: 0,
        colChannelGapPx: 0,
        gridOriginX: best.startX,
        gridOriginY: best.startY,
      }));

      set({ areas: nextAreas });

      useHistoryStore.getState().push(nextAreas);

      return;
    }

    const panelWidth = panelWidthMeter * pixelPerMeter;
    const panelHeight = panelHeightMeter * pixelPerMeter;
    const gap = gapMeter * pixelPerMeter;

    const best = findBestLayout(
      area.points,
      panelWidth,
      panelHeight,
      gap
    );

    if (!best) return;

    const nextAreas = updateArea(areas, activeAreaId, (a) => ({
      ...a,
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
    }));

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  updateLayout: (
    rows,
    cols,
    gapCm,
    rowChannelFreq,
    rowChannelGapCm,
    colChannelFreq,
    colChannelGapCm
  ) => {
    const { areas, activeAreaId } = get();

    if (!activeAreaId) return;

    const area = getActiveArea(areas, activeAreaId);

    if (!area || area.points.length < 3) return;
    if (area.panelWidthPx <= 0 || area.panelHeightPx <= 0) return;

    const pixelPerMeter = useScaleStore.getState().pixelPerMeter;
    const gap = (gapCm / 100) * pixelPerMeter;

    if (area.hasTilt && area.tiltReferenceEdgeIndex !== null) {
      const basis = getLocalBasis(
        area.points,
        area.tiltReferenceEdgeIndex
      );

      const cosAngle = Math.cos(
        (area.tiltAngleDeg * Math.PI) / 180
      );

      const gapPxU = gap;
      const gapPxV = gap * cosAngle;
      const rowChannelGapPxV =
        ((rowChannelGapCm / 100) * pixelPerMeter) * cosAngle;
      const colChannelGapPxU =
        (colChannelGapCm / 100) * pixelPerMeter;

      const best = searchBestTiltedOffset(
        area.points,
        basis,
        area.panelWidthPx,
        area.panelHeightPx,
        gapPxU,
        gapPxV,
        rows,
        cols,
        rowChannelFreq,
        rowChannelGapPxV,
        colChannelFreq,
        colChannelGapPxU
      );

      const nextAreas = updateArea(areas, activeAreaId, (a) => ({
        ...a,
        panels: best.panels,
        layoutRows: rows,
        layoutCols: cols,
        layoutGapPx: gapPxU,
        rowChannelFreq,
        rowChannelGapPx: rowChannelGapPxV,
        colChannelFreq,
        colChannelGapPx: colChannelGapPxU,
        gridOriginX: best.startX,
        gridOriginY: best.startY,
      }));

      set({ areas: nextAreas });

      useHistoryStore.getState().push(nextAreas);

      return;
    }

    const rowChannelGap = (rowChannelGapCm / 100) * pixelPerMeter;
    const colChannelGap = (colChannelGapCm / 100) * pixelPerMeter;

    const best = searchBestOffset(
      area.points,
      area.panelWidthPx,
      area.panelHeightPx,
      gap,
      rows,
      cols,
      rowChannelFreq,
      rowChannelGap,
      colChannelFreq,
      colChannelGap
    );

    const nextAreas = updateArea(areas, activeAreaId, (a) => ({
      ...a,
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
    }));

    set({ areas: nextAreas });

    useHistoryStore.getState().push(nextAreas);
  },

  toggleTiltMode: () =>
    set((state) => ({
      tiltMode: !state.tiltMode,
    })),

  cancelTiltMode: () =>
    set({
      tiltMode: false,
    }),

  selectTiltEdge: (areaId, edgeIndex) => {
    const { areas } = get();

    const area = areas.find((a) => a.id === areaId);

    if (!area || !area.polygonClosed || area.points.length < 3) {
      return;
    }

    set({ activeAreaId: areaId });

    setTimeout(() => {
      const input = prompt("มุมเอียง (องศา)");

      if (!input) return;

      const angle = Number(input);

      if (isNaN(angle) || angle <= 0 || angle >= 90) {
        alert("กรุณาใส่ตัวเลขระหว่าง 0-90");
        return;
      }

      const { areas: currentAreas } = get();

      const nextAreas = updateArea(currentAreas, areaId, (a) => ({
        ...a,
        hasTilt: true,
        tiltReferenceEdgeIndex: edgeIndex,
        tiltAngleDeg: angle,
      }));

      set({ areas: nextAreas });

      useHistoryStore.getState().push(nextAreas);

      alert(`ตั้งมุมเอียง ${angle}° สำเร็จ`);
    }, 50);
  },

  undo: () => {
    const areas = useHistoryStore.getState().undo();

    if (areas) {
      set({ areas });
    }
  },

  redo: () => {
    const areas = useHistoryStore.getState().redo();

    if (areas) {
      set({ areas });
    }
  },

  resetView: () =>
    set({
      scale: 1,
      x: 0,
      y: 0,
    }),
}));