"use client";

import { useEffect, useState } from "react";

interface Props {
  drawMode: boolean;
  onToggleDraw: () => void;
  onClear: () => void;
  onReset: () => void;
  onFinish: () => void;
  onCalibrate: () => void;
  measuring: boolean;
  onToggleMeasure: () => void;
  onSaveImage: () => void;
  onCopyImage: () => void;
  onAutoLayout: (
    panelWidthMeter: number,
    panelHeightMeter: number
  ) => void;
  onUpdateLayout: (
    rows: number,
    cols: number,
    gapCm: number,
    rowChannelFreq: number,
    rowChannelGapCm: number,
    colChannelFreq: number,
    colChannelGapCm: number
  ) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSelectAll: () => void;
  calibrated: boolean;
  rows: number;
  cols: number;
  gapCm: number;
  rowChannelFreq: number;
  rowChannelGapCm: number;
  colChannelFreq: number;
  colChannelGapCm: number;
  panelCount: number;
}

type Orientation = "vertical" | "horizontal";

export default function ViewerToolbar({
  drawMode,
  onToggleDraw,
  onClear,
  onReset,
  onFinish,
  onCalibrate,
  measuring,
  onToggleMeasure,
  onSaveImage,
  onCopyImage,
  onAutoLayout,
  onUpdateLayout,
  onUndo,
  onRedo,
  onSelectAll,
  calibrated,
  rows,
  cols,
  gapCm,
  rowChannelFreq,
  rowChannelGapCm,
  colChannelFreq,
  colChannelGapCm,
  panelCount,
}: Props) {
  const [panelWidthM, setPanelWidthM] = useState(1.13);
  const [panelHeightM, setPanelHeightM] = useState(2.28);
  const [orientation, setOrientation] =
    useState<Orientation>("vertical");

  const [localRows, setLocalRows] = useState(rows);
  const [localCols, setLocalCols] = useState(cols);
  const [localGapCm, setLocalGapCm] = useState(gapCm);

  const [localRowFreq, setLocalRowFreq] = useState(rowChannelFreq);
  const [localRowChannelCm, setLocalRowChannelCm] =
    useState(rowChannelGapCm);
  const [localColFreq, setLocalColFreq] = useState(colChannelFreq);
  const [localColChannelCm, setLocalColChannelCm] =
    useState(colChannelGapCm);

  useEffect(() => {
    setLocalRows(rows);
    setLocalCols(cols);
    setLocalGapCm(gapCm);
    setLocalRowFreq(rowChannelFreq);
    setLocalRowChannelCm(rowChannelGapCm);
    setLocalColFreq(colChannelFreq);
    setLocalColChannelCm(colChannelGapCm);
  }, [
    rows,
    cols,
    gapCm,
    rowChannelFreq,
    rowChannelGapCm,
    colChannelFreq,
    colChannelGapCm,
  ]);

  const layoutReady = rows > 0 && cols > 0;

  const commitLayout = () => {
    onUpdateLayout(
      localRows,
      localCols,
      localGapCm,
      localRowFreq,
      localRowChannelCm,
      localColFreq,
      localColChannelCm
    );
  };

  const handleAutoLayoutClick = () => {
    const shortSide = Math.min(panelWidthM, panelHeightM);
    const longSide = Math.max(panelWidthM, panelHeightM);

    const finalWidth =
      orientation === "vertical" ? shortSide : longSide;

    const finalHeight =
      orientation === "vertical" ? longSide : shortSide;

    onAutoLayout(finalWidth, finalHeight);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b bg-white p-3">
      <button
        onClick={onToggleDraw}
        className={`rounded-lg px-4 py-2 text-white ${
          drawMode ? "bg-red-600" : "bg-blue-600"
        }`}
      >
        {drawMode ? "Drawing..." : "Draw"}
      </button>

      <button
        onClick={onFinish}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-white"
      >
        Finish
      </button>

      <button
        onClick={onCalibrate}
        className="rounded-lg bg-orange-500 px-4 py-2 text-white"
      >
        Calibrate
      </button>

      <button
        onClick={onToggleMeasure}
        className={`rounded-lg px-4 py-2 text-white ${
          measuring ? "bg-pink-600" : "bg-cyan-600"
        }`}
      >
        {measuring ? "กำลังวัด..." : "วัดระยะ"}
      </button>

      <button
        onClick={onSaveImage}
        className="rounded-lg bg-teal-700 px-4 py-2 text-white"
      >
        บันทึกรูป
      </button>

      <button
        onClick={onCopyImage}
        className="rounded-lg bg-teal-500 px-4 py-2 text-white"
      >
        คัดลอกรูป
      </button>

      <div className="flex items-center gap-1 text-sm">
        <label className="text-gray-600">กว้าง (ม.)</label>
        <input
          type="number"
          step="0.01"
          min="0.1"
          value={panelWidthM}
          onChange={(e) => setPanelWidthM(Number(e.target.value))}
          className="w-20 rounded border px-2 py-1"
        />

        <label className="text-gray-600">ยาว (ม.)</label>
        <input
          type="number"
          step="0.01"
          min="0.1"
          value={panelHeightM}
          onChange={(e) => setPanelHeightM(Number(e.target.value))}
          className="w-20 rounded border px-2 py-1"
        />
      </div>

      <div className="flex items-center overflow-hidden rounded-lg border">
        <button
          type="button"
          onClick={() => setOrientation("vertical")}
          className={`px-3 py-2 text-sm ${
            orientation === "vertical"
              ? "bg-violet-600 text-white"
              : "bg-white text-gray-700"
          }`}
        >
          แนวตั้ง
        </button>

        <button
          type="button"
          onClick={() => setOrientation("horizontal")}
          className={`px-3 py-2 text-sm ${
            orientation === "horizontal"
              ? "bg-violet-600 text-white"
              : "bg-white text-gray-700"
          }`}
        >
          แนวนอน
        </button>
      </div>

      <button
        onClick={handleAutoLayoutClick}
        disabled={!calibrated}
        title={!calibrated ? "กรุณา Calibrate พื้นที่ก่อน" : undefined}
        className={`rounded-lg px-4 py-2 text-white ${
          calibrated
            ? "bg-violet-600"
            : "cursor-not-allowed bg-gray-400"
        }`}
      >
        Auto Layout
      </button>

      <div className="flex items-center gap-1 text-sm">
        <label className="text-gray-600">แถว</label>
        <input
          type="number"
          min="1"
          step="1"
          value={localRows}
          disabled={!layoutReady}
          onChange={(e) => setLocalRows(Number(e.target.value))}
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-16 rounded border px-2 py-1 disabled:bg-gray-100"
        />

        <label className="text-gray-600">คอลัมน์</label>
        <input
          type="number"
          min="1"
          step="1"
          value={localCols}
          disabled={!layoutReady}
          onChange={(e) => setLocalCols(Number(e.target.value))}
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-16 rounded border px-2 py-1 disabled:bg-gray-100"
        />

        <label className="text-gray-600">gap (ซม.)</label>
        <input
          type="number"
          min="0"
          step="0.5"
          value={localGapCm}
          disabled={!layoutReady}
          onChange={(e) => setLocalGapCm(Number(e.target.value))}
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-16 rounded border px-2 py-1 disabled:bg-gray-100"
        />
      </div>

      <div className="flex items-center gap-1 text-sm">
        <span className="text-gray-600">O&amp;M ช่องแถว:</span>

        <label className="text-gray-500">ทุก</label>
        <input
          type="number"
          min="0"
          step="1"
          value={localRowFreq}
          disabled={!layoutReady}
          onChange={(e) => setLocalRowFreq(Number(e.target.value))}
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-14 rounded border px-2 py-1 disabled:bg-gray-100"
        />
        <label className="text-gray-500">แถว</label>

        <label className="text-gray-500">กว้าง</label>
        <input
          type="number"
          min="0"
          step="1"
          value={localRowChannelCm}
          disabled={!layoutReady}
          onChange={(e) =>
            setLocalRowChannelCm(Number(e.target.value))
          }
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-16 rounded border px-2 py-1 disabled:bg-gray-100"
        />
        <label className="text-gray-500">ซม.</label>
      </div>

      <div className="flex items-center gap-1 text-sm">
        <span className="text-gray-600">O&amp;M ช่องคอลัมน์:</span>

        <label className="text-gray-500">ทุก</label>
        <input
          type="number"
          min="0"
          step="1"
          value={localColFreq}
          disabled={!layoutReady}
          onChange={(e) => setLocalColFreq(Number(e.target.value))}
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-14 rounded border px-2 py-1 disabled:bg-gray-100"
        />
        <label className="text-gray-500">คอลัมน์</label>

        <label className="text-gray-500">กว้าง</label>
        <input
          type="number"
          min="0"
          step="1"
          value={localColChannelCm}
          disabled={!layoutReady}
          onChange={(e) =>
            setLocalColChannelCm(Number(e.target.value))
          }
          onBlur={commitLayout}
          onKeyDown={(e) => e.key === "Enter" && commitLayout()}
          className="w-16 rounded border px-2 py-1 disabled:bg-gray-100"
        />
        <label className="text-gray-500">ซม.</label>
      </div>

      <div className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-700">
        <span>จำนวนแผง:</span>
        <span className="font-semibold">{panelCount}</span>
      </div>

      <button
        onClick={onUndo}
        className="rounded-lg bg-slate-600 px-4 py-2 text-white"
      >
        Undo
      </button>

      <button
        onClick={onRedo}
        className="rounded-lg bg-slate-600 px-4 py-2 text-white"
      >
        Redo
      </button>

      <button
        onClick={onSelectAll}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
      >
        Select All
      </button>

      <button
        onClick={onClear}
        className="rounded-lg bg-gray-700 px-4 py-2 text-white"
      >
        Clear
      </button>

      <button
        onClick={onReset}
        className="rounded-lg bg-green-700 px-4 py-2 text-white"
      >
        Reset
      </button>
    </div>
  );
}