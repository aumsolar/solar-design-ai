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
    <div className="flex h-72 flex-col items-center justify-center rounded-xl border-4 border-dashed border-blue-300">

      <p className="text-6xl">📄</p>

      <p className="mt-4 text-xl font-semibold">
        Drag & Drop PDF Here
      </p>

      <p className="text-gray-500">
        or click below
      </p>

      <label className="mt-6 cursor-pointer rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700">

        Select PDF

        <input
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={onSelect}
        />

      </label>

      {fileName && (

        <div className="mt-6 rounded bg-green-100 px-4 py-2">

          ✅ {fileName}

        </div>

      )}

    </div>
  );
}