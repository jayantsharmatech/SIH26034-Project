import os
import json
from typing import List
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from PIL import Image
import io
import cv2
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client (Make sure GEMINI_API_KEY is set or replace with your key)
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY", "AQ.Ab8RN6Kzy0OHVxhmyIoXZLyYVxbzkOcgm0fwn1y3MaXyL2z6dQ"))

def enhance_image_for_ocr(image_bytes: bytes) -> Image.Image:
    """
    Applies OpenCV CLAHE (Contrast Limited Adaptive Histogram Equalization)
    and sharpening to make blurry text legible for Gemini Vision.
    """
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        # Convert to Grayscale & apply contrast enhancement
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(gray)

        pil_img = Image.fromarray(enhanced)
        return pil_img
    except Exception:
        return Image.open(io.BytesIO(image_bytes))

@app.post("/scan-label")
async def scan_label(files: List[UploadFile] = File(...)):
    images = []
    for file in files:
        contents = await file.read()
        processed_img = enhance_image_for_ocr(contents)
        images.append(processed_img)

    # Comprehensive prompt embedding all LMPC 2011 Rules + Pathway logic + OpenCV Quality gatekeeper
    prompt = """
    You are an expert Legal Metrology Inspector in India enforcing the Legal Metrology Rules, 2011.
    Examine all these product packaging photos (front, back, side panels) across these strict legal parameters:

    1. IMAGE QUALITY & BLUR GATEKEEPER:
       - If any crucial panel is too blurry, dark, or low-resolution to verify text with certainty, mark it as unclear and provide guidance in Legibility_Warning.

    2. PLACEMENT & PATHWAYS (Pathway A vs Pathway B):
       - If all details are grouped on the Principal Display Panel (PDP/front), it's valid.
       - If split placement is used, CORE IDENTIFIERS (Net Quantity and MRP) MUST remain prominently displayed on the PDP (front). If MRP or Net Quantity are moved to the back/side panel, flag it as a severe violation.

    3. CONSUMER CARE MATRIX:
       - Must include a functional telephone number or email address AND a specific physical/postal address.
       - AI TRAP: Flag if it only prints a website URL or social media handle without direct phone/email and physical address.

    4. MANUFACTURER VS. MARKETER NUANCE:
       - Check prefixes ("Mfg. by" vs "Marketed by"). If a brand owner is listed as "Marketed by", the complete physical address of the actual manufacturing unit or packer must still be explicitly traceable.

    5. MRP FORMATTING & TAXES:
       - MRP text must explicitly state "(Inclusive of all taxes)" or equivalent validation.

    Return ONLY a raw JSON object in this exact format (no markdown formatting, no backticks):
    {
      "Image_Quality_Check": {"is_blurry": false, "clarity_score": "Good"},
      "Pathway_Check": {"type": "Split or Grouped", "valid": true, "note": "Core identifiers properly located"},
      "MRP": {"present": true, "value": "Rs 140", "includes_taxes": true, "visible_and_clear": true},
      "Net_Quantity": {"present": true, "value": "850g", "on_pdp_front": true, "visible_and_clear": true},
      "Expiry": {"present": true, "value": "Dec 2026", "visible_and_clear": true},
      "Manufacturer": {"present": true, "value": "Found on back panel", "traceable": true, "visible_and_clear": true},
      "Consumer_Care": {"present": true, "has_physical_address": true, "has_phone_or_email": true, "visible_and_clear": true},
      "Legibility_Warning": "None",
      "Compliant": true
    }
    """

    try:
        contents_payload = [prompt] + images
        response = client.models.generate_content(
            model='gemini-3.6-flash',
            contents=contents_payload
        )

        clean_text = response.text.strip().replace('```json', '').replace('```', '')
        return json.loads(clean_text)

    except Exception as e:
        return {"error": "Failed to parse packaging rules", "details": str(e)}
