"use client";

import { useEffect, useState } from "react";

interface Props {
  drawMode: boolean;
  onToggleDraw: () => void;
  onStartNewArea: () => void;
  onClear: () => void;
  onReset: () => void;
  onFinish: () => void;
  onCalibrate: () => void;
  measuring: boolean;
  onToggleMeasure: () => void;
  tiltMode: boolean;
  onToggleTilt: () => void;
  areaHasTilt: boolean;
  areaTiltAngle: number;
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
  hasActiveArea: boolean;
  areaIndex: number;
  areaTotal: number;
  activeAreaPanelCount: number;
}

type Orientation = "vertical" | "horizontal";

const inputClass =
  "w-16 rounded-md border border-cream-line bg-surface px-2 py-1.5 text-sm text-ink disabled:bg-cream disabled:text-ink-muted";
const labelClass = "text-xs text-ink-muted";
const groupWrapClass =
  "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-cream-line bg-cream/50 px-3 py-2";
const groupTitleClass =
  "font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted";

export default function ViewerToolbar({
  drawMode,
  onToggleDraw,
  onStartNewArea,
  onClear,
  onReset,
  onFinish,
  onCalibrate,
  measuring,
  onToggleMeasure,
  tiltMode,
  onToggleTilt,
  areaHasTilt,
  areaTiltAngle,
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
  hasActiveArea,
  areaIndex,
  areaTotal,
  activeAreaPanelCount,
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
    <div className="flex flex-col gap-2.5 border-b border-cream-line bg-surface p-3">

      {/* แถวที่ 1: พื้นที่ + วาด/เตรียมพื้นที่ + ส่งออก */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onStartNewArea}
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-ink/80"
        >
          + พื้นที่ใหม่
        </button>

        {hasActiveArea && (
          <span className="rounded-full bg-clay-100 px-3 py-1 font-mono text-xs text-clay-600">
            พื้นที่ {areaIndex} / {areaTotal}
          </span>
        )}

        {hasActiveArea && (
          <span className="rounded-full bg-sage-500/15 px-3 py-1 font-mono text-xs text-sage-600">
            {activeAreaPanelCount} แผง (พื้นที่นี้)
          </span>
        )}

        {areaHasTilt && (
          <span className="rounded-full bg-sage-500/15 px-3 py-1 font-mono text-xs text-sage-600">
            มุมเอียง {areaTiltAngle}°
          </span>
        )}

        <div className="mx-1 h-6 w-px bg-cream-line" />

        <button
          onClick={onToggleDraw}
          disabled={!hasActiveArea}
          className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            drawMode
              ? "bg-danger hover:bg-danger/90"
              : "bg-clay-500 hover:bg-clay-600"
          }`}
        >
          {drawMode ? "กำลังวาด..." : "Draw"}
        </button>

        <button
          onClick={onFinish}
          disabled={!hasActiveArea}
          className="rounded-md bg-sage-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Finish
        </button>

        <button
          onClick={onCalibrate}
          className="rounded-md border border-clay-500 px-4 py-2 text-sm font-medium text-clay-600 transition-colors hover:bg-clay-100"
        >
          Calibrate
        </button>

        <button
          onClick={onToggleMeasure}
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            measuring
              ? "bg-danger text-white hover:bg-danger/90"
              : "border border-cream-line text-ink hover:bg-cream"
          }`}
        >
          {measuring ? "กำลังวัด..." : "วัดระยะ"}
        </button>

        <button
          onClick={onToggleTilt}
          disabled={!hasActiveArea}
          title="เลือกเส้นอ้างอิง 0° แล้วคลิกเส้นตรงข้ามเพื่อใส่มุมเอียง"
          className={`rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            tiltMode
              ? "bg-danger text-white hover:bg-danger/90"
              : "border border-sage-500 text-sage-600 hover:bg-sage-500/10"
          }`}
        >
          {tiltMode ? "กำลังกำหนดมุม..." : "กำหนดมุม"}
        </button>

        <div className="mx-1 h-6 w-px bg-cream-line" />

        <button
          onClick={onSaveImage}
          className="rounded-md border border-cream-line px-3 py-2 text-sm text-ink transition-colors hover:bg-cream"
        >
          บันทึกรูป
        </button>

        <button
          onClick={onCopyImage}
          className="rounded-md border border-cream-line px-3 py-2 text-sm text-ink transition-colors hover:bg-cream"
        >
          คัดลอกรูป
        </button>
      </div>

      {/* แถวที่ 2: จัดวางแผง */}
      <div className={groupWrapClass}>
        <span className={groupTitleClass}>Panel Layout</span>

        <div className="flex items-center gap-1.5 text-sm">
          <label className={labelClass}>กว้าง (ม.)</label>
          <input
            type="number"
            step="0.01"
            min="0.1"
            value={panelWidthM}
            onChange={(e) => setPanelWidthM(Number(e.target.value))}
            className={inputClass}
          />

          <label className={labelClass}>ยาว (ม.)</label>
          <input
            type="number"
            step="0.01"
            min="0.1"
            value={panelHeightM}
            onChange={(e) => setPanelHeightM(Number(e.target.value))}
            className={inputClass}
          />
        </div>

        <div className="flex items-center overflow-hidden rounded-md border border-cream-line">
          <button
            type="button"
            onClick={() => setOrientation("vertical")}
            className={`px-3 py-1.5 text-sm transition-colors ${
              orientation === "vertical"
                ? "bg-sage-600 text-white"
                : "bg-surface text-ink-muted hover:bg-cream"
            }`}
          >
            แนวตั้ง
          </button>

          <button
            type="button"
            onClick={() => setOrientation("horizontal")}
            className={`px-3 py-1.5 text-sm transition-colors ${
              orientation === "horizontal"
                ? "bg-sage-600 text-white"
                : "bg-surface text-ink-muted hover:bg-cream"
            }`}
          >
            แนวนอน
          </button>
        </div>

        <button
          onClick={handleAutoLayoutClick}
          disabled={!calibrated || !hasActiveArea}
          title={
            !hasActiveArea
              ? 'กรุณากด "พื้นที่ใหม่" แล้ววาดพื้นที่ก่อน'
              : !calibrated
                ? "กรุณา Calibrate พื้นที่ก่อน"
                : undefined
          }
          className={`rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${
            calibrated && hasActiveArea
              ? "bg-sage-600 hover:bg-sage-500"
              : "cursor-not-allowed bg-ink-muted/40"
          }`}
        >
          Auto Layout
        </button>

        <div className="ml-auto flex items-center gap-1.5 rounded-full bg-clay-100 px-3 py-1">
          <span className="font-mono text-xs text-clay-600">
            {panelCount} แผง (ทุกพื้นที่)
          </span>
        </div>
      </div>

      {/* แถวที่ 3: ปรับละเอียด grid + O&M (เฉพาะพื้นที่ที่กำลังทำงานอยู่) */}
      <div className={groupWrapClass}>
        <span className={groupTitleClass}>Grid</span>

        <div className="flex items-center gap-1.5 text-sm">
          <label className={labelClass}>แถว</label>
          <input
            type="number"
            min="1"
            step="1"
            value={localRows}
            disabled={!layoutReady}
            onChange={(e) => setLocalRows(Number(e.target.value))}
            onBlur={commitLayout}
            onKeyDown={(e) => e.key === "Enter" && commitLayout()}
            className={inputClass}
          />

          <label className={labelClass}>คอลัมน์</label>
          <input
            type="number"
            min="1"
            step="1"
            value={localCols}
            disabled={!layoutReady}
            onChange={(e) => setLocalCols(Number(e.target.value))}
            onBlur={commitLayout}
            onKeyDown={(e) => e.key === "Enter" && commitLayout()}
            className={inputClass}
          />

          <label className={labelClass}>gap (ซม.)</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={localGapCm}
            disabled={!layoutReady}
            onChange={(e) => setLocalGapCm(Number(e.target.value))}
            onBlur={commitLayout}
            onKeyDown={(e) => e.key === "Enter" && commitLayout()}
            className={inputClass}
          />
        </div>

        <div className="mx-1 h-6 w-px bg-cream-line" />

        <span className={groupTitleClass}>O&amp;M แถว</span>

        <div className="flex items-center gap-1.5 text-sm">
          <label className={labelClass}>ทุก</label>
          <input
            type="number"
            min="0"
            step="1"
            value={localRowFreq}
            disabled={!layoutReady}
            onChange={(e) => setLocalRowFreq(Number(e.target.value))}
            onBlur={commitLayout}
            onKeyDown={(e) => e.key === "Enter" && commitLayout()}
            className={`${inputClass} w-14`}
          />
          <label className={labelClass}>แถว กว้าง</label>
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
            className={inputClass}
          />
          <label className={labelClass}>ซม.</label>
        </div>

        <div className="mx-1 h-6 w-px bg-cream-line" />

        <span className={groupTitleClass}>O&amp;M คอลัมน์</span>

        <div className="flex items-center gap-1.5 text-sm">
          <label className={labelClass}>ทุก</label>
          <input
            type="number"
            min="0"
            step="1"
            value={localColFreq}
            disabled={!layoutReady}
            onChange={(e) => setLocalColFreq(Number(e.target.value))}
            onBlur={commitLayout}
            onKeyDown={(e) => e.key === "Enter" && commitLayout()}
            className={`${inputClass} w-14`}
          />
          <label className={labelClass}>คอลัมน์ กว้าง</label>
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
            className={inputClass}
          />
          <label className={labelClass}>ซม.</label>
        </div>
      </div>

      {/* แถวที่ 4: จัดการ */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onUndo}
          className="rounded-md border border-cream-line px-3 py-2 text-sm text-ink transition-colors hover:bg-cream"
        >
          Undo
        </button>

        <button
          onClick={onRedo}
          className="rounded-md border border-cream-line px-3 py-2 text-sm text-ink transition-colors hover:bg-cream"
        >
          Redo
        </button>

        <button
          onClick={onSelectAll}
          disabled={!hasActiveArea}
          className="rounded-md border border-cream-line px-3 py-2 text-sm text-ink transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
        >
          Select All
        </button>

        <div className="mx-1 h-6 w-px bg-cream-line" />

        <button
          onClick={onClear}
          disabled={!hasActiveArea}
          title={
            !hasActiveArea
              ? "ยังไม่มีพื้นที่ที่กำลังทำงานอยู่"
              : "ลบพื้นที่ที่กำลังทำงานอยู่"
          }
          className="rounded-md border border-danger/40 px-3 py-2 text-sm text-danger transition-colors hover:bg-danger-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear พื้นที่นี้
        </button>

        <button
          onClick={onReset}
          className="rounded-md border border-danger/40 px-3 py-2 text-sm text-danger transition-colors hover:bg-danger-100"
        >
          Reset
        </button>
      </div>
    </div>
  );
}