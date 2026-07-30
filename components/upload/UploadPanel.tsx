"use client";

interface Props {
  fileName: string;
  onSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function UploadPanel({
  fileName,
  onSelect,
}: Props) {
  return (
    <div className="group flex h-72 flex-col items-center justify-center rounded-lg border-2 border-dashed border-cream-line bg-cream/60 transition-colors hover:border-clay-500">

      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-ink-muted transition-colors group-hover:text-clay-500"
      >
        <path d="M10 4h14l6 6v26a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
        <path d="M24 4v6h6" />
        <path d="M13 20h14M13 25h14M13 30h9" />
      </svg>

      <p className="mt-4 text-lg font-semibold text-ink">
        วางไฟล์แบบแปลนที่นี่
      </p>

      <p className="mt-1 font-mono text-sm text-ink-muted">
        .pdf · .jpg · .png
      </p>

      <label className="mt-6 cursor-pointer rounded-md bg-clay-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-clay-600">
        เลือกไฟล์

        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={onSelect}
        />
      </label>

      {fileName && (
        <div className="mt-6 flex items-center gap-2 rounded-full border border-sage-500/40 bg-sage-500/10 px-4 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-sage-600" />
          <span className="font-mono text-sm text-sage-600">
            {fileName}
          </span>
        </div>
      )}
    </div>
  );
}