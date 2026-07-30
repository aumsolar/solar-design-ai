"use client";

import { useState } from "react";

import DrawingViewer from "./cad/DrawingViewer";
import UploadPanel from "./upload/UploadPanel";
import ThumbnailSidebar from "./sidebar/ThumbnailSidebar";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function UploadBox() {
  const [fileName, setFileName] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      console.log("เริ่มอัปโหลดไฟล์:", file.name);

      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      console.log("ได้รับ response กลับมา, status:", response.status);

      if (!response.ok) {
        const text = await response.text();
        console.error("Backend ตอบ error:", response.status, text);
        setErrorMessage(
          `Backend ตอบ error (status ${response.status}): ${text}`
        );
        return;
      }

      const result = await response.json();

      console.log("ผลลัพธ์จาก backend:", result);

      const imageList = result.images.map(
        (img: string) => `${API_URL}/` + img
      );

      setImages(imageList);

      if (imageList.length > 0) {
        setSelectedImage(imageList[0]);
      }
    } catch (error) {
      console.error("เกิด error ตอนอัปโหลด:", error);
      setErrorMessage(
        `เกิดข้อผิดพลาด: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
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

        {errorMessage && (
          <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        )}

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