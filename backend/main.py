import fitz
import os

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from services.pdf_service import convert_pdf_to_image
app = FastAPI()
app.mount("/images", StaticFiles(directory="images"), name="images")
# อนุญาตให้ Frontend เรียก API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "project": "SolarDesign AI",
        "version": "0.0.2",
        "status": "Backend Running"
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    # อ่านไฟล์ PDF จาก Upload
    pdf_bytes = await file.read()

    result = convert_pdf_to_image(pdf_bytes)

    return {
        "filename": file.filename,
        **result
    }