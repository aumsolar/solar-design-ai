"use client";

interface Props {
  drawMode: boolean;
  onToggleDraw: () => void;
  onClear: () => void;
  onReset: () => void;
  onFinish: () => void;
  onCalibrate: () => void;
  onAutoLayout: () => void;
}

export default function ViewerToolbar({
  drawMode,
  onToggleDraw,
  onClear,
  onReset,
  onFinish,
  onCalibrate,
  onAutoLayout,
}: Props) {
  return (
    <div className="flex items-center gap-3 border-b bg-white p-3">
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
  onClick={onAutoLayout}
  className="rounded-lg bg-violet-600 px-4 py-2 text-white"
>
  Auto Layout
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