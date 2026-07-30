"use client";

import {
  Stage,
  Layer,
  Image as KonvaImage,
  Line,
  Circle,
  Text,
} from "react-konva";
import useImage from "use-image";
import Konva from "konva";

import ViewerToolbar from "./ViewerToolbar";
import GridLayer from "./GridLayer";
import PolygonLayer from "./PolygonLayer";
import PanelLayer from "./PanelLayer";
import CalibrationLayer from "./CalibrationLayer";
import MouseCoordinates from "./MouseCoordinates";

import { useViewerStore } from "./store/viewerStore";
import { useScaleStore } from "./store/scaleStore";
import type { SolarPanel, Point } from "./types";
import { useEffect, useRef, useState } from "react";
interface Props {
  image: string;
}

export default function ViewerCanvas({ image }: Props) {
  const [img] = useImage(image, "anonymous");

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
  const removeLastPoint = useViewerStore(
  (s) => s.removeLastPoint
);
  const clearPoints = useViewerStore((s) => s.clearPoints);
  const closePolygon = useViewerStore((s) => s.closePolygon);
  const polygonClosed = useViewerStore((s) => s.polygonClosed);
  const points = useViewerStore((s) => s.points);
  const panels = useViewerStore(
  (s) => s.panels
);

  const selectOnly = useViewerStore(
  (s) => s.selectOnly
);
  const toggleSelectAdd = useViewerStore(
  (s) => s.toggleSelectAdd
);
  const clearSelection = useViewerStore(
  (s) => s.clearSelection
);
  const selectAll = useViewerStore(
  (s) => s.selectAll
);
  const movePanel = useViewerStore(
  (s) => s.movePanel
);
  const updatePanelsTransform = useViewerStore(
  (s) => s.updatePanelsTransform
);
  const deleteSelectedPanels = useViewerStore(
  (s) => s.deleteSelectedPanels
);
  const copySelectedPanels = useViewerStore(
  (s) => s.copySelectedPanels
);
  const pasteClipboard = useViewerStore(
  (s) => s.pasteClipboard
);
  const autoLayout = useViewerStore(
  (s) => s.autoLayout
);
  const updateLayout = useViewerStore(
  (s) => s.updateLayout
);
  const layoutRows = useViewerStore(
  (s) => s.layoutRows
);
  const layoutCols = useViewerStore(
  (s) => s.layoutCols
);
  const layoutGapPx = useViewerStore(
  (s) => s.layoutGapPx
);
  const rowChannelFreq = useViewerStore(
  (s) => s.rowChannelFreq
);
  const rowChannelGapPx = useViewerStore(
  (s) => s.rowChannelGapPx
);
  const colChannelFreq = useViewerStore(
  (s) => s.colChannelFreq
);
  const colChannelGapPx = useViewerStore(
  (s) => s.colChannelGapPx
);
  const panelWidthPx = useViewerStore(
  (s) => s.panelWidthPx
);
  const panelHeightPx = useViewerStore(
  (s) => s.panelHeightPx
);
  const gridOriginX = useViewerStore(
  (s) => s.gridOriginX
);
  const gridOriginY = useViewerStore(
  (s) => s.gridOriginY
);
  const undo = useViewerStore(
  (s) => s.undo
);
  const redo = useViewerStore(
  (s) => s.redo
);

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

const cancelCalibration = useScaleStore(
  (s) => s.cancelCalibration
);

const pixelPerMeter = useScaleStore(
  (s) => s.pixelPerMeter
);

const pixelToMeter = useScaleStore(
  (s) => s.pixelToMeter
);

const gapCm =
  pixelPerMeter > 0
    ? (layoutGapPx / pixelPerMeter) * 100
    : 0;

const rowChannelGapCm =
  pixelPerMeter > 0
    ? (rowChannelGapPx / pixelPerMeter) * 100
    : 0;

const colChannelGapCm =
  pixelPerMeter > 0
    ? (colChannelGapPx / pixelPerMeter) * 100
    : 0;

const hasSelection = panels.some((panel) => panel.selected);

  const WIDTH = 1400;
  const HEIGHT = 850;

  const isPanningRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const stageRef = useRef<Konva.Stage>(null);

  const [measuring, setMeasuring] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<Point[]>([]);

  const measureDistancePx =
    measurePoints.length === 2
      ? Math.sqrt(
          (measurePoints[1].x - measurePoints[0].x) ** 2 +
            (measurePoints[1].y - measurePoints[0].y) ** 2
        )
      : 0;

  const measureDistanceDisplay = calibrated
    ? `${pixelToMeter(measureDistancePx).toFixed(2)} m`
    : `${measureDistancePx.toFixed(0)} px`;

  const measureMidpoint =
    measurePoints.length === 2
      ? {
          x: (measurePoints[0].x + measurePoints[1].x) / 2,
          y: (measurePoints[0].y + measurePoints[1].y) / 2,
        }
      : null;

  const handleSaveImage = () => {
    const stage = stageRef.current;

    if (!stage || !img) return;

    const prevScale = { x: stage.scaleX(), y: stage.scaleY() };
    const prevPos = { x: stage.x(), y: stage.y() };

    stage.scale({ x: 1, y: 1 });
    stage.position({ x: 0, y: 0 });
    stage.batchDraw();

    const uri = stage.toDataURL({
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
      pixelRatio: 1,
    });

    stage.scale(prevScale);
    stage.position(prevPos);
    stage.batchDraw();

    const link = document.createElement("a");
    link.download = `solar-design-${Date.now()}.png`;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyImage = () => {
    const stage = stageRef.current;

    if (!stage || !img) return;

    const prevScale = { x: stage.scaleX(), y: stage.scaleY() };
    const prevPos = { x: stage.x(), y: stage.y() };

    stage.scale({ x: 1, y: 1 });
    stage.position({ x: 0, y: 0 });
    stage.batchDraw();

    const canvas = stage.toCanvas({
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
      pixelRatio: 1,
    });

    stage.scale(prevScale);
    stage.position(prevPos);
    stage.batchDraw();

    canvas.toBlob(async (blob) => {
      if (!blob) {
        alert("ไม่สามารถสร้างรูปภาพได้");
        return;
      }

      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        alert("คัดลอกรูปแล้ว วางได้เลย (Ctrl+V)");
      } catch (error) {
        console.error("คัดลอกรูปไม่สำเร็จ:", error);
        alert(
          "คัดลอกรูปไม่สำเร็จ เบราว์เซอร์อาจไม่รองรับ ลองใช้ปุ่มบันทึกรูปแทน"
        );
      }
    });
  };

  const handleClick = (e: any) => {
  if (e.evt.button !== 0) return;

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
      setTimeout(() => {
        const input = prompt("ระยะจริง (เมตร)");

        if (!input) return;

        const meter = Number(input);

        if (isNaN(meter) || meter <= 0) {
          alert("กรุณาใส่ตัวเลข");
          return;
        }

        finishCalibration(meter);

        alert("Calibration สำเร็จ");
      }, 50);
    }

    return;
  }

  if (measuring) {
    setMeasurePoints((prev) =>
      prev.length >= 2 ? [point] : [...prev, point]
    );
    return;
  }

  if (drawMode) {
    if (polygonClosed) return;
    addPoint(point);
    return;
  }

  if (e.target === stage) {
    clearSelection();
  }
};

    useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const isTyping =
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA";

    if (isTyping) {
      return;
    }

    const isCtrlOrCmd = e.ctrlKey || e.metaKey;

    if (isCtrlOrCmd && e.code === "KeyZ" && drawMode) {
      e.preventDefault();
      removeLastPoint();
      return;
    }

    if (e.key === "Escape") {
      if (calibrating) {
        cancelCalibration();
        return;
      }

      if (measuring) {
        setMeasuring(false);
        setMeasurePoints([]);
        return;
      }

      clearSelection();
      return;
    }

    if (e.key === "Delete") {
      deleteSelectedPanels();
      return;
    }

    if (isCtrlOrCmd && e.code === "KeyA") {
      e.preventDefault();
      selectAll();
      return;
    }

    if (isCtrlOrCmd && e.code === "KeyC") {
      e.preventDefault();
      copySelectedPanels();
      return;
    }

    if (isCtrlOrCmd && e.code === "KeyV") {
      e.preventDefault();
      pasteClipboard();
      return;
    }

    if (isCtrlOrCmd && e.code === "KeyZ") {
      e.preventDefault();

      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }

      return;
    }

    if (isCtrlOrCmd && e.code === "KeyY") {
      e.preventDefault();
      redo();
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener(
      "keydown",
      handleKeyDown
    );
  };
}, [
  deleteSelectedPanels,
  undo,
  redo,
  selectAll,
  copySelectedPanels,
  pasteClipboard,
  clearSelection,
  removeLastPoint,
  drawMode,
  measuring,
  calibrating,
  cancelCalibration,
]);

  return (
    <div className="relative h-full w-full">
      <ViewerToolbar
        drawMode={drawMode}
        onToggleDraw={() => {
          setMeasuring(false);
          setMeasurePoints([]);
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
  setMeasuring(false);
  setMeasurePoints([]);
  startCalibration();
  alert("คลิก 2 จุดบนแบบ แล้วใส่ระยะจริง");
}}
        measuring={measuring}
        onToggleMeasure={() => {
  setDrawMode(false);
  setMeasuring((prev) => !prev);
  setMeasurePoints([]);
}}
        onSaveImage={handleSaveImage}
        onCopyImage={handleCopyImage}
        onAutoLayout={(panelWidthMeter, panelHeightMeter) => {
  if (points.length < 3) {
    alert("กรุณาวาดพื้นที่ (polygon) อย่างน้อย 3 จุดก่อน Auto Layout");
    return;
  }

  const GAP_METER = 0.02;

  autoLayout(
    panelWidthMeter * pixelPerMeter,
    panelHeightMeter * pixelPerMeter,
    GAP_METER * pixelPerMeter
  );
}}
        onUpdateLayout={(
  rows,
  cols,
  gapCmInput,
  rowFreqInput,
  rowChannelCmInput,
  colFreqInput,
  colChannelCmInput
) => {
  updateLayout(
    rows,
    cols,
    (gapCmInput / 100) * pixelPerMeter,
    rowFreqInput,
    (rowChannelCmInput / 100) * pixelPerMeter,
    colFreqInput,
    (colChannelCmInput / 100) * pixelPerMeter
  );
}}
        onUndo={undo}
        onRedo={redo}
        onSelectAll={selectAll}
        calibrated={calibrated}
        rows={layoutRows}
        cols={layoutCols}
        gapCm={gapCm}
        rowChannelFreq={rowChannelFreq}
        rowChannelGapCm={rowChannelGapCm}
        colChannelFreq={colChannelFreq}
        colChannelGapCm={colChannelGapCm}
        panelCount={panels.length}
      />

      <Stage
        ref={stageRef}
        width={WIDTH}
        height={HEIGHT}
        draggable={!drawMode && !hasSelection}
        x={x}
        y={y}
        scaleX={scale}
        scaleY={scale}
        onClick={handleClick}
        onMouseDown={(e) => {
          if (e.evt.button === 1) {
            e.evt.preventDefault();
            isPanningRef.current = true;
            lastPointerRef.current = {
              x: e.evt.clientX,
              y: e.evt.clientY,
            };
          }
        }}
        onMouseUp={(e) => {
          if (e.evt.button === 1) {
            isPanningRef.current = false;
          }
        }}
        onDragEnd={(e) => {
          const stage = e.target.getStage();

          if (!stage) return;

          if (e.target !== stage) return;

          setPosition(e.target.x(), e.target.y());
        }}
        onMouseMove={(e) => {
          const stage = e.target.getStage();

          if (!stage) return;

          if (isPanningRef.current) {
            const dx = e.evt.clientX - lastPointerRef.current.x;
            const dy = e.evt.clientY - lastPointerRef.current.y;

            lastPointerRef.current = {
              x: e.evt.clientX,
              y: e.evt.clientY,
            };

            setPosition(x + dx, y + dy);
          }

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
  gapPx={layoutGapPx}
  panelWidthPx={panelWidthPx}
  panelHeightPx={panelHeightPx}
  gridOriginX={gridOriginX}
  gridOriginY={gridOriginY}
  onPanelClick={(id, shiftKey) => {
    if (shiftKey) {
      toggleSelectAdd(id);
    } else {
      selectOnly(id);
    }
  }}
  onPanelMove={movePanel}
  onPanelsTransformEnd={updatePanelsTransform}
/>

        <CalibrationLayer
          points={calibrating ? calibrationPoints : []}
        />

        <Layer>
          {measurePoints.length >= 1 && (
            <Circle
              x={measurePoints[0].x}
              y={measurePoints[0].y}
              radius={2.5}
              fill="#db2777"
              stroke="white"
              strokeWidth={0.75}
              listening={false}
            />
          )}

          {measurePoints.length === 2 && (
            <>
              <Line
                points={[
                  measurePoints[0].x,
                  measurePoints[0].y,
                  measurePoints[1].x,
                  measurePoints[1].y,
                ]}
                stroke="#db2777"
                strokeWidth={1}
                dash={[5, 3]}
                listening={false}
              />

              <Circle
                x={measurePoints[1].x}
                y={measurePoints[1].y}
                radius={2.5}
                fill="#db2777"
                stroke="white"
                strokeWidth={0.75}
                draggable
                onClick={(e) => {
                  e.cancelBubble = true;
                }}
                onDragStart={(e) => {
                  e.cancelBubble = true;
                }}
                onDragMove={(e) => {
                  e.cancelBubble = true;

                  setMeasurePoints((prev) => [
                    prev[0],
                    { x: e.target.x(), y: e.target.y() },
                  ]);
                }}
                onDragEnd={(e) => {
                  e.cancelBubble = true;
                }}
              />
            </>
          )}

          {measureMidpoint && (
            <Text
              x={measureMidpoint.x - 30}
              y={measureMidpoint.y - 18}
              text={measureDistanceDisplay}
              fontSize={13}
              fontStyle="bold"
              fill="#db2777"
              listening={false}
            />
          )}
        </Layer>
      </Stage>

      <MouseCoordinates x={mouse.x} y={mouse.y} />
    </div>
  );
}