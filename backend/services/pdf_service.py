import fitz
import os


def convert_pdf_to_image(pdf_bytes):

    doc = fitz.open(stream=pdf_bytes, filetype="pdf")

    os.makedirs("images", exist_ok=True)

    image_list = []

    for i in range(len(doc)):

        page = doc.load_page(i)

        # เพิ่มความชัดจาก 60 เป็น 150 DPI
        pix = page.get_pixmap(dpi=150)

        image_path = f"images/page_{i+1}.png"

        pix.save(image_path)

        image_list.append(image_path)

    return {
        "pages": len(doc),
        "page_width": doc[0].rect.width,
        "page_height": doc[0].rect.height,
        "images": image_list
    }


def save_uploaded_image(image_bytes, extension):

    os.makedirs("images", exist_ok=True)

    image_path = f"images/page_1{extension}"

    with open(image_path, "wb") as f:
        f.write(image_bytes)

    return {
        "pages": 1,
        "images": [image_path]
    }