from pathlib import Path
import sys
import json
import numpy as np

from tqdm import tqdm

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "inference")
)

from patchcore_engine import (
    PatchCoreEngine,
    MODEL_PATH,
    PRODUCTS
)

DATASET_PATH = PROJECT_ROOT / "dataset"

PERCENTILE = 95


def main():

    engine = PatchCoreEngine()

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    thresholds = {}

    for product in PRODUCTS:

        print(f"\nCALIBRATING: {product.upper()}")

        scores = []

        validation_paths = splits[product]["validation"]

        for path in tqdm(validation_paths):

            score, _ = engine.calculate_anomaly(
                PROJECT_ROOT / path,
                product
            )

            scores.append(score)

        threshold = float(
            np.percentile(scores, PERCENTILE)
        )

        thresholds[product] = threshold

        print("Validation images:", len(scores))
        print(f"Minimum score: {min(scores):.4f}")
        print(f"Maximum score: {max(scores):.4f}")
        print(f"Average score: {np.mean(scores):.4f}")
        print(f"Standard deviation: {np.std(scores):.4f}")
        print(f"Threshold: {threshold:.4f}")

    output_path = MODEL_PATH / "thresholds.json"

    with open(output_path, "w") as file:
        json.dump(thresholds, file, indent=4)

    print("\nPatchCore calibration completed!")
    print("Saved to:", output_path)


if __name__ == "__main__":
    main()