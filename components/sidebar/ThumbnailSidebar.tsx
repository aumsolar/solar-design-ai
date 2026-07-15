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
    <div className="w-64 shrink-0">

      <h3 className="mb-4 text-xl font-bold">
        PDF Pages
      </h3>

      <div className="max-h-[750px] space-y-3 overflow-y-auto">

        {images.map((img, index) => (

          <div
            key={index}
            onClick={() => onSelect(img)}
            className={`cursor-pointer rounded-lg border p-2 transition hover:shadow-xl ${
              selectedImage === img
                ? "border-blue-600 ring-2 ring-blue-400"
                : ""
            }`}
          >

            <img
              src={img}
              className="w-full rounded"
            />

            <p className="mt-2 text-center text-sm">

              Page {index + 1}

            </p>

          </div>

        ))}

      </div>

    </div>
  );
}