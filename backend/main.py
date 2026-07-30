import fitz
import os

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from services.pdf_service import convert_pdf_to_image, save_uploaded_image
app = FastAPI()
app.mount("/images", StaticFiles(directory="images"), name="images")

# อ่านรายชื่อ origin ที่อนุญาตจาก environment variable
# ใส่หลาย origin คั่นด้วย comma ได้ เช่น "http://localhost:3000,https://myapp.vercel.app"
allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
allowed_origins = [origin.strip() for origin in allowed_origins_env.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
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


ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    filename = file.filename or ""
    _, extension = os.path.splitext(filename.lower())

    file_bytes = await file.read()

    if extension == ".pdf":
        result = convert_pdf_to_image(file_bytes)
    elif extension in ALLOWED_IMAGE_EXTENSIONS:
        result = save_uploaded_image(file_bytes, extension)
    else:
        raise HTTPException(
            status_code=400,
            detail="รองรับเฉพาะไฟล์ .pdf, .jpg, .jpeg, .png เท่านั้น"
        )

    return {
        "filename": file.filename,
        **result
    }