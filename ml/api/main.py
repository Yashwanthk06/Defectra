from pathlib import Path
from contextlib import asynccontextmanager
import sys
import tempfile
import base64
import warnings

import cv2
import numpy as np

from PIL import Image
from io import BytesIO

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from starlette.concurrency import run_in_threadpool

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "inference")
)

from patchcore_predict import PatchCorePredictor
from decision_engine import AdaptiveDecisionEngine

PRODUCTS = ["bottle", "metal_nut", "tile"]

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_PIXELS = 20_000_000

predictor = None

decision_engine = AdaptiveDecisionEngine(
    lower_boundary=0.8,
    upper_boundary=1.2
)


# Load ML model when server starts
@asynccontextmanager
async def lifespan(app: FastAPI):

    global predictor

    predictor = PatchCorePredictor()

    print("Defectra ML model loaded successfully")

    yield

    predictor = None


app = FastAPI(
    title="Defectra ML API",
    description="Industrial defect detection and human-AI inspection",
    version="1.0.0",
    lifespan=lifespan
)


# Convert image to Base64
def encode_image(image):

    success, buffer = cv2.imencode(".png", image)

    if not success:
        raise RuntimeError("Image encoding failed")

    encoded = base64.b64encode(buffer).decode("utf-8")

    return f"data:image/png;base64,{encoded}"


# Generate heatmap and overlay
def generate_visualizations(image_path, anomaly_map):

    original = cv2.imread(str(image_path))

    if original is None:
        raise ValueError("Unable to read image")

    original = cv2.resize(original, (224, 224))

    normalized = cv2.normalize(
        anomaly_map,
        None,
        0,
        255,
        cv2.NORM_MINMAX
    ).astype(np.uint8)

    heatmap = cv2.applyColorMap(
        normalized,
        cv2.COLORMAP_JET
    )

    overlay = cv2.addWeighted(
        original, 0.6,
        heatmap, 0.4,
        0
    )

    return {
        "original_image": encode_image(original),
        "heatmap": encode_image(heatmap),
        "overlay": encode_image(overlay)
    }


# Root endpoint
@app.get("/")
def root():

    return {
        "application": "Defectra",
        "message": "ML API is running",
        "version": "1.0.0"
    }


# Health check
@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": predictor is not None,
        "model": "PatchCore-inspired",
        "device": "CPU"
    }


# Supported products
@app.get("/products")
def products():

    return {
        "products": PRODUCTS
    }


# Prediction endpoint
@app.post("/predict")
async def predict(
    product: str = Form(...),
    file: UploadFile = File(...)
):

    if product not in PRODUCTS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported product category"
        )

    if predictor is None:
        raise HTTPException(
            status_code=503,
            detail="ML model unavailable"
        )

    contents = await file.read(MAX_FILE_SIZE + 1)

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 10 MB"
        )

    try:
        with warnings.catch_warnings():

            warnings.simplefilter(
                "error",
                Image.DecompressionBombWarning
            )

            with Image.open(BytesIO(contents)) as image:

                if image.format not in {"JPEG", "PNG", "WEBP"}:
                    raise ValueError("Unsupported image format")

                if image.width * image.height > MAX_PIXELS:
                    raise ValueError("Image dimensions too large")

                image = image.convert("RGB")

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image"
        )

    try:

        with tempfile.TemporaryDirectory() as temp_dir:

            image_path = Path(temp_dir) / "inspection.png"

            image.save(image_path)

            result, anomaly_map = await run_in_threadpool(
                predictor.predict,
                image_path,
                product
            )

            decision = decision_engine.decide(
                result["anomaly_score"],
                result["threshold"]
            )

            visualizations = generate_visualizations(
                image_path,
                anomaly_map
            )

            return {
                "success": True,
                **result,
                **decision,
                "visualizations": visualizations
            }

    except Exception as error:

        print("Prediction error:", error)

        raise HTTPException(
            status_code=500,
            detail="Inspection failed"
        )