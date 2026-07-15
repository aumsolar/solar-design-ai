"use client";

import { useState } from "react";

import DrawingViewer from "./cad/DrawingViewer";
import UploadPanel from "./upload/UploadPanel";
import ThumbnailSidebar from "./sidebar/ThumbnailSidebar";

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
    <section className="w-full p-4">

      {/* Upload */}
      <div className="rounded-xl bg-white p-6 shadow-lg">

        <h2 className="mb-6 text-3xl font-bold">
          Upload Floor Plan
        </h2>

        <UploadPanel
          fileName={fileName}
          onSelect={handleFileChange}
        />

      </div>

      {/* Viewer */}
      {images.length > 0 && (

        <div className="mt-6 flex h-[85vh] gap-4">

          {/* Sidebar */}

          <ThumbnailSidebar
            images={images}
            selectedImage={selectedImage}
            onSelect={setSelectedImage}
          />

          {/* Viewer */}

          <div className="flex flex-1 flex-col rounded-xl border bg-white shadow">

            <div className="border-b bg-gray-50 px-5 py-3">

              <h3 className="text-xl font-bold">
                Drawing Viewer
              </h3>

            </div>

            <div className="flex-1 overflow-hidden bg-gray-200">

              {selectedImage && (
                <DrawingViewer image={selectedImage} />
              )}

            </div>

          </div>

        </div>

      )}

    </section>
  );
}