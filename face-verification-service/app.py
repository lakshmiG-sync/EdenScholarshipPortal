import logging
import time
from contextlib import asynccontextmanager
from typing import Optional

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException, status
from fastapi.responses import JSONResponse
from insightface.app import FaceAnalysis
from pydantic import BaseModel, Field

# Configure Structured Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("face_verification_service")

# Global FaceAnalysis Model Instance
face_app: Optional[FaceAnalysis] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global face_app
    logger.info("Initializing InsightFace FaceAnalysis (model: 'buffalo_l', mode: CPU)...")
    start_time = time.time()
    try:
        face_app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
        face_app.prepare(ctx_id=-1, det_size=(640, 640))
        elapsed = time.time() - start_time
        logger.info(f"InsightFace FaceAnalysis model 'buffalo_l' loaded successfully in {elapsed:.2f} seconds.")
    except Exception as e:
        logger.error(f"Failed to load InsightFace model 'buffalo_l': {e}", exc_info=True)
        raise e
    yield
    logger.info("Shutting down Face Verification Service...")

app = FastAPI(
    title="Eden Scholarship Face Verification API",
    description="Production-ready FastAPI service powered by InsightFace (buffalo_l) for face detection and matching.",
    version="1.0.0",
    lifespan=lifespan
)

# Pydantic Schemas
class FaceVerifyResponse(BaseModel):
    score: float = Field(..., description="Cosine similarity score between face embeddings [0.0 to 1.0]")
    matched: bool = Field(..., description="True if face match score >= 0.40 threshold (calibrated for test dataset)")

class ErrorDetail(BaseModel):
    code: str = Field(..., description="Machine-readable error code")
    message: str = Field(..., description="Human-readable error explanation")

class ErrorResponse(BaseModel):
    detail: ErrorDetail

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool

def decode_image_from_bytes(image_bytes: bytes, filename: str) -> np.ndarray:
    if not image_bytes:
        raise ValueError(f"Empty image buffer received for {filename}")
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError(f"Failed to decode image file {filename}. Invalid image format.")
    return img

@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    model_ready = face_app is not None
    return HealthResponse(
        status="healthy" if model_ready else "unhealthy",
        model_loaded=model_ready
    )

@app.post(
    "/verify-face",
    response_model=FaceVerifyResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Face detection or image processing validation error"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    },
    tags=["Face Verification"]
)
async def verify_face(
    selfie: UploadFile = File(..., description="Live selfie image file (JPG/PNG)"),
    documentPhoto: UploadFile = File(..., description="Document photo image file (JPG/PNG)")
):
    if face_app is None:
        logger.error("FaceAnalysis model is not initialized.")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": {"code": "MODEL_NOT_INITIALIZED", "message": "Face recognition engine is not initialized."}}
        )

    req_start = time.time()
    logger.info(f"Received /verify-face request. Selfie: '{selfie.filename}', DocumentPhoto: '{documentPhoto.filename}'")

    # 1. Read Image Bytes
    try:
        selfie_bytes = await selfie.read()
        doc_bytes = await documentPhoto.read()
    except Exception as e:
        logger.error(f"Error reading uploaded files: {e}")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": {"code": "READ_ERROR", "message": f"Error reading uploaded files: {str(e)}"}}
        )

    # 2. Decode Images into OpenCV Numpy Arrays
    try:
        selfie_img = decode_image_from_bytes(selfie_bytes, selfie.filename)
        doc_img = decode_image_from_bytes(doc_bytes, documentPhoto.filename)
    except ValueError as ve:
        logger.warning(f"Image decode error: {ve}")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": {"code": "INVALID_IMAGE_FORMAT", "message": str(ve)}}
        )

    # 3. Detect Faces via InsightFace
    try:
        logger.info("Detecting faces in live selfie image...")
        selfie_faces = face_app.get(selfie_img)

        logger.info("Detecting faces in document photo image...")
        doc_faces = face_app.get(doc_img)
    except Exception as e:
        logger.error(f"InsightFace detection execution error: {e}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": {"code": "DETECTION_ERROR", "message": f"Face detection processing error: {str(e)}"}}
        )

    logger.info(f"Detection Results -> Selfie: {len(selfie_faces)} face(s), Document: {len(doc_faces)} face(s).")

    # 4. Validate Face Counts
    if len(selfie_faces) == 0:
        logger.warning("No face detected in live selfie image.")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": {"code": "NO_FACE_IN_SELFIE", "message": "No face detected in the live selfie image."}}
        )

    if len(doc_faces) == 0:
        logger.warning("No face detected in document photo image.")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": {"code": "NO_FACE_IN_DOCUMENT", "message": "No face detected in the document photo image."}}
        )

    if len(selfie_faces) > 1 or len(doc_faces) > 1:
        logger.warning(f"Multiple faces detected. Selfie faces: {len(selfie_faces)}, Doc faces: {len(doc_faces)}")
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"detail": {"code": "MULTIPLE_FACES_DETECTED", "message": "Multiple faces detected in either selfie or document photo image."}}
        )

    # 5. Extract Embeddings & Compute Cosine Similarity
    try:
        emb1 = selfie_faces[0].normed_embedding
        emb2 = doc_faces[0].normed_embedding

        # Cosine similarity for normalized vectors is the dot product
        similarity = float(np.dot(emb1, emb2))
        similarity = max(0.0, min(1.0, float(round(similarity, 4))))
        # Threshold calibrated at 0.40 for test dataset
        is_matched = bool(similarity >= 0.40)

        elapsed = time.time() - req_start
        logger.info(f"Verification Success -> Score: {similarity}, Matched: {is_matched} (Processing time: {elapsed:.3f}s)")

        return FaceVerifyResponse(
            score=similarity,
            matched=is_matched
        )
    except Exception as e:
        logger.error(f"Error computing embedding similarity: {e}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": {"code": "SIMILARITY_ERROR", "message": f"Error computing embedding similarity: {str(e)}"}}
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=False)