"use client";

import { useState } from "react";
import DrawingViewer from "./DrawingViewer";
export default function UploadBox() {
  const [fileName, setFileName] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState("");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("http://127.0.0.1:8000/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    console.log(result);

    const imageList = result.images.map(
      (img: string) => "http://127.0.0.1:8000/" + img
    );

    setImages(imageList);

    if (imageList.length > 0) {
      setSelectedImage(imageList[0]);
    }
  };

  return (
    <section className="mx-auto max-w-7xl p-8">
      <div className="rounded-xl bg-white p-8 shadow-lg">
        <h2 className="mb-6 text-3xl font-bold">
          Upload Floor Plan
        </h2>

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
              onChange={handleFileChange}
            />
          </label>

          {fileName && (
            <div className="mt-6 rounded bg-green-100 px-4 py-2">
              ✅ {fileName}
            </div>
          )}
        </div>

        {images.length > 0 && (
          <div className="mt-10 flex gap-6">

            {/* Left Panel */}

            <div className="w-72 shrink-0">

              <h3 className="mb-4 text-xl font-bold">
                PDF Pages
              </h3>

              <div className="max-h-[700px] space-y-3 overflow-y-auto">

                {images.map((img, index) => (

                  <div
                    key={index}
                    onClick={() => setSelectedImage(img)}
                    className={`cursor-pointer rounded-lg border p-2 transition hover:shadow-xl ${
                      selectedImage === img
                        ? "border-blue-600 ring-2 ring-blue-400"
                        : ""
                    }`}
                  >

                    <img
                      src={img}
                      alt={`Page ${index + 1}`}
                      className="w-full rounded"
                    />

                    <p className="mt-2 text-center text-sm">
                      Page {index + 1}
                    </p>

                  </div>

                ))}

              </div>

            </div>

            {/* Right Panel */}

            <div className="flex-1">

              <h3 className="mb-4 text-xl font-bold">
                Drawing Viewer
              </h3>

              <div className="rounded-xl border bg-gray-100 p-4">

                {selectedImage && (
                    <DrawingViewer image={selectedImage} />
                )}

              </div>

            </div>

          </div>
        )}
      </div>
    </section>
  );
}