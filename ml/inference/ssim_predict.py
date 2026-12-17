from pathlib import Path
import sys
import json
import cv2
import time

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "training")
)

from ssim_baseline import (
    MODEL_PATH,
    PRODUCTS,
    load_image,
    calculate_anomaly
)


def predict(image_path, product):

    start_time = time.perf_counter()

    if product not in PRODUCTS:
        raise ValueError(f"Unsupported product: {product}")

    with open(MODEL_PATH / "thresholds.json") as file:
        thresholds = json.load(file)

    threshold = thresholds[product]

    reference = cv2.imread(
        str(MODEL_PATH / f"{product}_reference.png"),
        cv2.IMREAD_GRAYSCALE
    )

    if reference is None:
        raise ValueError("Reference image not found")

    image = load_image(image_path)

    score, anomaly_map = calculate_anomaly(
        reference, image
    )

    prediction = (
        "Defective" if score > threshold else "Normal"
    )

    elapsed_time = time.perf_counter() - start_time

    return {
        "product": product,
        "prediction": prediction,
        "anomaly_score": float(score),
        "threshold": threshold,
        "inspection_time_ms": elapsed_time * 1000
    }, anomaly_map


if __name__ == "__main__":

    if len(sys.argv) != 3:
        print("Usage: python ssim_predict.py <product> <image>")
        sys.exit(1)

    product = sys.argv[1]
    image_path = Path(sys.argv[2])

    result, anomaly_map = predict(image_path, product)

    print(json.dumps(result, indent=4))