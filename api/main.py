from typing import Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel


app = FastAPI(title="Mavuno API")

MAX_PHOTO_BYTES = 2 * 1024 * 1024

# Keep each detection ID and its crop until the server restarts.
demo_detections: dict[UUID, str] = {}


class ReportRequest(BaseModel):
    language: Literal["en", "sw"] = "en"


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/detections")
async def create_detection(
    photo: UploadFile = File(...),
    crop: Literal["maize"] = Form(...),
    farm_id: str = Form(..., min_length=1),
):
    contents = await photo.read(MAX_PHOTO_BYTES + 1)

    if len(contents) > MAX_PHOTO_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Choose a photo of 2 MB or less.",
        )

    if photo.content_type != "image/jpeg" or not contents.startswith(b"\xff\xd8\xff"):
        raise HTTPException(
            status_code=422,
            detail="Choose a JPEG photo (.jpg or .jpeg).",
        )

    # Create the ID here so the report endpoint can look it up later.
    detection_id = uuid4()
    demo_detections[detection_id] = crop

    return {
        "id": detection_id,
        "mode": "DEMO DATA",
        "message": "Photo received. ML analysis is not connected yet.",
        "crop": crop,
        "farm_id": farm_id,
        "bytes_received": len(contents),
    }


@app.post("/detections/{detection_id}/report")
def get_demo_report(detection_id: UUID, request: ReportRequest):
    crop = demo_detections.get(detection_id)

    if crop is None:
        raise HTTPException(
            status_code=404,
            detail="Detection not found. Upload your photo again to get a new ID.",
        )

    summaries = {
        "en": (
            "Mavuno received your maize photo. This demo confirms the upload. "
            "The photo is awaiting analysis."
        ),
        "sw": (
            "Mavuno imepokea picha yako ya mahindi. Huu ni mfano wa ripoti "
            "unaothibitisha kuwa picha imepokelewa. Picha inasubiri uchambuzi."
        ),
    }

    return {
        "detection_id": detection_id,
        "mode": "DEMO DATA",
        "crop": crop,
        "language": request.language,
        "summary": summaries[request.language],
    }