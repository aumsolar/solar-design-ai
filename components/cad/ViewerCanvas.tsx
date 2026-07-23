"use client";

import { Stage, Layer, Image as KonvaImage } from "react-konva";
import useImage from "use-image";

import ViewerToolbar from "./ViewerToolbar";
import GridLayer from "./GridLayer";
import PolygonLayer from "./PolygonLayer";
import PanelLayer from "./PanelLayer";
import MouseCoordinates from "./MouseCoordinates";

import { useViewerStore } from "./store/viewerStore";
import { useScaleStore } from "./store/scaleStore";
import { isPanelInsidePolygon,} from "./utils/polygon";
import type { SolarPanel } from "./types";
import { createPanelGrid } from "./utils/layout";
import { useEffect } from "react";
interface Props {
  image: string;
}

export default function ViewerCanvas({ image }: Props) {
  const [img] = useImage(image);

  const scale = useViewerStore((s) => s.scale);
  const setScale = useViewerStore((s) => s.setScale);

  const x = useViewerStore((s) => s.x);
  const y = useViewerStore((s) => s.y);
  const setPosition = useViewerStore((s) => s.setPosition);

  const drawMode = useViewerStore((s) => s.drawMode);
  const setDrawMode = useViewerStore((s) => s.setDrawMode);

  const mouse = useViewerStore((s) => s.mouse);
  const setMouse = useViewerStore((s) => s.setMouse);

  const addPoint = useViewerStore((s) => s.addPoint);
  const updatePoint = useViewerStore((s) => s.updatePoint);
  const clearPoints = useViewerStore((s) => s.clearPoints);
  const closePolygon = useViewerStore((s) => s.closePolygon);
  const polygonClosed = useViewerStore((s) => s.polygonClosed);
  const points = useViewerStore((s) => s.points);
  const panels = useViewerStore(
  (s) => s.panels
);

  const setPanels = useViewerStore(
  (s) => s.setPanels
);
  const rotatePanel = useViewerStore(
  (s) => s.rotatePanel
);
  const movePanel = useViewerStore(
  (s) => s.movePanel
);
  const deleteSelectedPanels = useViewerStore(
  (s) => s.deleteSelectedPanels
);
  const togglePanelSelected = useViewerStore(
  (s) => s.togglePanelSelected
);
  const createDemoPanels = () => {
  const panels = createPanelGrid({
    startX: 250,
    startY: 150,
    panelWidth: 113,
    panelHeight: 227,
    gap: 10,
    rows: 4,
    cols: 6,
  });

  if (points.length < 3) {
    setPanels(panels);
    return;
  }

  const filtered = panels.filter((panel) =>
    isPanelInsidePolygon(
      panel.x,
      panel.y,
      panel.width,
      panel.height,
      points
    )
  );

  setPanels(filtered);
};

  const resetView = useViewerStore((s) => s.resetView);
  const calibrated = useScaleStore(
  (s) => s.calibrated
  );
  const calibrating = useScaleStore(
  (s) => s.calibrating
);

const calibrationPoints = useScaleStore(
  (s) => s.calibrationPoints
);

const addCalibrationPoint = useScaleStore(
  (s) => s.addCalibrationPoint
);

const finishCalibration = useScaleStore(
  (s) => s.finishCalibration
);

const startCalibration = useScaleStore(
  (s) => s.startCalibration
);
  const WIDTH = 1400;
  const HEIGHT = 850;

  const handleClick = (e: any) => {
  const stage = e.target.getStage();

  if (!stage) return;

  const pos = stage.getPointerPosition();

  if (!pos) return;

  const point = {
    x: (pos.x - x) / scale,
    y: (pos.y - y) / scale,
  };

  if (calibrating) {
    addCalibrationPoint(point);

    if (calibrationPoints.length === 1) {
      const input = prompt("ระยะจริง (เมตร)");

      if (!input) return;

      const meter = Number(input);

      if (isNaN(meter) || meter <= 0) {
        alert("กรุณาใส่ตัวเลข");
        return;
      }

      finishCalibration(meter);

      alert("Calibration สำเร็จ");
    }

    return;
  }

  if (!drawMode) return;
  if (polygonClosed) return;

  addPoint(point);
};

    useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Delete") {
      deleteSelectedPanels();
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener(
      "keydown",
      handleKeyDown
    );
  };
}, [deleteSelectedPanels]);

  return (
    <div className="relative h-full w-full">
      <ViewerToolbar
        drawMode={drawMode}
        onToggleDraw={() => {
          clearPoints();
          setDrawMode(!drawMode);
        }}
        onClear={clearPoints}
        onReset={resetView}
        onFinish={() => {
          if (points.length < 3) {
            alert("Polygon ต้องมีอย่างน้อย 3 จุด");
            return;
          }

          closePolygon();
          setDrawMode(false);
        }}
        onCalibrate={() => {
  startCalibration();
  alert("คลิก 2 จุดบนแบบ แล้วใส่ระยะจริง");
}}
        onAutoLayout={() => {
  createDemoPanels();
}}
      />

      <Stage
        width={WIDTH}
        height={HEIGHT}
        draggable={!drawMode}
        x={x}
        y={y}
        scaleX={scale}
        scaleY={scale}
        onClick={handleClick}
        onDragEnd={(e) => {
          setPosition(e.target.x(), e.target.y());
        }}
        onMouseMove={(e) => {
          const stage = e.target.getStage();

          if (!stage) return;

          const pos = stage.getPointerPosition();

          if (!pos) return;

          setMouse(pos.x, pos.y);
        }}
        onWheel={(e) => {
          e.evt.preventDefault();

          const oldScale = scale;

          const pointer = e.target.getStage()?.getPointerPosition();

          if (!pointer) return;

          const mousePointTo = {
            x: (pointer.x - x) / oldScale,
            y: (pointer.y - y) / oldScale,
          };

          const direction = e.evt.deltaY > 0 ? -1 : 1;

          const newScale =
            direction > 0 ? oldScale * 1.1 : oldScale / 1.1;

          const clamped = Math.max(0.2, Math.min(newScale, 10));

          setScale(clamped);

          setPosition(
            pointer.x - mousePointTo.x * clamped,
            pointer.y - mousePointTo.y * clamped
          );
        }}
        style={{
          background: "#f8fafc",
          border: "1px solid #ddd",
        }}
      >
        <GridLayer width={4000} height={4000} />

        <Layer>
          {img && <KonvaImage image={img} />}
        </Layer>

        <PolygonLayer
          points={points}
          closed={polygonClosed}
          onPointChange={updatePoint}
        />
        <PanelLayer
  panels={panels}
  onPanelClick={(id) => {
    togglePanelSelected(id);
    rotatePanel(id);
  }}
  onPanelMove={movePanel}
/>
      </Stage>

      <MouseCoordinates x={mouse.x} y={mouse.y} />
    </div>
  );
}