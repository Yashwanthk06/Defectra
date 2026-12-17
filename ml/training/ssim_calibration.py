import json
import cv2
import numpy as np

from ssim_baseline import (
    PROJECT_ROOT,
    DATASET_PATH,
    MODEL_PATH,
    PRODUCTS,
    load_image,
    calculate_anomaly
)

PERCENTILE = 95


def main():

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    thresholds = {}

    for product in PRODUCTS:

        reference = cv2.imread(
            str(MODEL_PATH / f"{product}_reference.png"),
            cv2.IMREAD_GRAYSCALE
        )

        if reference is None:
            raise ValueError(f"Missing reference: {product}")

        scores = []

        for path in splits[product]["validation"]:

            image = load_image(PROJECT_ROOT / path)

            score, _ = calculate_anomaly(
                reference, image
            )

            scores.append(score)

        threshold = float(
            np.percentile(scores, PERCENTILE)
        )

        thresholds[product] = threshold

        print(f"\nPRODUCT: {product.upper()}")
        print(f"Validation images: {len(scores)}")
        print(f"Minimum score: {min(scores):.4f}")
        print(f"Maximum score: {max(scores):.4f}")
        print(f"Average score: {np.mean(scores):.4f}")
        print(f"Threshold: {threshold:.4f}")

    output_path = MODEL_PATH / "thresholds.json"

    with open(output_path, "w") as file:
        json.dump(thresholds, file, indent=4)

    print("\nThreshold calibration completed!")
    print(f"Saved to: {output_path}")


if __name__ == "__main__":
    main()