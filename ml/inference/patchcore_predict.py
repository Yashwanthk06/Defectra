import json
import sys
import time

from patchcore_engine import (
    PatchCoreEngine,
    MODEL_PATH,
    PRODUCTS
)


class PatchCorePredictor:

    def __init__(self):

        self.engine = PatchCoreEngine()

        with open(MODEL_PATH / "thresholds.json") as file:
            self.thresholds = json.load(file)

    def predict(self, image_path, product):

        if product not in PRODUCTS:
            raise ValueError(
                f"Unsupported product: {product}"
            )

        start_time = time.perf_counter()

        score, anomaly_map = self.engine.calculate_anomaly(
            image_path,
            product
        )

        threshold = self.thresholds[product]

        prediction = (
            "Defective" if score > threshold
            else "Normal"
        )

        elapsed = time.perf_counter() - start_time

        result = {
            "model": "PatchCore-inspired",
            "product": product,
            "prediction": prediction,
            "anomaly_score": float(score),
            "threshold": threshold,
            "inspection_time_ms": elapsed * 1000
        }

        return result, anomaly_map


if __name__ == "__main__":

    if len(sys.argv) != 3:

        print(
            "Usage: python patchcore_predict.py "
            "<product> <image>"
        )

        sys.exit(1)

    product = sys.argv[1]
    image_path = sys.argv[2]

    predictor = PatchCorePredictor()

    result, anomaly_map = predictor.predict(
        image_path,
        product
    )

    print(json.dumps(result, indent=4))