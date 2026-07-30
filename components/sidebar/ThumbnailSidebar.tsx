"use client";

interface Props {
  images: string[];
  selectedImage: string;
  onSelect: (img: string) => void;
}

export default function ThumbnailSidebar({
  images,
  selectedImage,
  onSelect,
}: Props) {
  return (
    <div className="flex h-full w-36 shrink-0 flex-col">

      <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
        Pages
      </h3>

      <div className="flex-1 space-y-2 overflow-y-auto pr-1">

        {images.map((img, index) => (

          <div
            key={index}
            onClick={() => onSelect(img)}
            className={`cursor-pointer rounded-md border p-1.5 transition hover:shadow-md ${
              selectedImage === img
                ? "border-clay-500 ring-2 ring-clay-500/30"
                : "border-cream-line"
            }`}
          >

            <img
              src={img}
              className="w-full rounded"
            />

            <p className="mt-1 text-center font-mono text-[10px] text-ink-muted">
              {index + 1}
            </p>

          </div>

        ))}

      </div>

    </div>
  );
}