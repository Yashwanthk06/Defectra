from pathlib import Path
import sys
import json
import cv2
import numpy as np
import pandas as pd

from tqdm import tqdm

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "inference")
)

from patchcore_predict import PatchCorePredictor

DATASET_PATH = PROJECT_ROOT / "dataset"

OUTPUT_PATH = PROJECT_ROOT / "documentation" / "benchmarks"

OUTPUT_PATH.mkdir(parents=True, exist_ok=True)

PRODUCTS = ["bottle", "metal_nut", "tile"]


def load_mask(image_path):

    defect_type = image_path.parent.name

    if defect_type == "good":
        return np.zeros((224, 224), dtype=np.uint8)

    mask_path = (
        image_path.parents[2]
        / "ground_truth"
        / defect_type
        / f"{image_path.stem}_mask.png"
    )

    mask = cv2.imread(
        str(mask_path),
        cv2.IMREAD_GRAYSCALE
    )

    if mask is None:
        raise FileNotFoundError(mask_path)

    mask = cv2.resize(
        mask,
        (224, 224),
        interpolation=cv2.INTER_NEAREST
    )

    return (mask > 0).astype(np.uint8)


def calculate_metrics(df):

    actual = df["actual"]
    predicted = df["predicted"]

    tn, fp, fn, tp = confusion_matrix(
        actual, predicted, labels=[0, 1]
    ).ravel()

    return {
        "test_images": len(df),
        "accuracy": accuracy_score(actual, predicted),
        "precision": precision_score(
            actual, predicted, zero_division=0
        ),
        "recall": recall_score(
            actual, predicted, zero_division=0
        ),
        "f1_score": f1_score(
            actual, predicted, zero_division=0
        ),
        "auroc": roc_auc_score(
            actual, df["normalized_score"]
        ),
        "TP": int(tp),
        "TN": int(tn),
        "FP": int(fp),
        "FN": int(fn),
        "average_time_ms": df["time_ms"].mean()
    }


def main():

    predictor = PatchCorePredictor()

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    all_predictions = []
    all_metrics = []

    for product in PRODUCTS:

        print(f"\nEVALUATING: {product.upper()}")

        predictions = []
        pixel_labels = []
        pixel_scores = []

        test_paths = splits[product]["test"]

        # Warm-up inference
        predictor.predict(
            PROJECT_ROOT / splits[product]["validation"][0],
            product
        )

        for relative_path in tqdm(test_paths):

            image_path = PROJECT_ROOT / relative_path

            actual = (
                0 if image_path.parent.name == "good"
                else 1
            )

            result, anomaly_map = predictor.predict(
                image_path, product
            )

            predicted = (
                1 if result["prediction"] == "Defective"
                else 0
            )

            mask = load_mask(image_path)

            pixel_labels.append(mask.ravel())
            pixel_scores.append(anomaly_map.ravel())

            row = {
                "product": product,
                "image": relative_path,
                "defect_type": image_path.parent.name,
                "actual": actual,
                "predicted": predicted,
                "anomaly_score": result["anomaly_score"],
                "threshold": result["threshold"],
                "normalized_score": (
                    result["anomaly_score"]
                    / result["threshold"]
                ),
                "time_ms": result["inspection_time_ms"]
            }

            predictions.append(row)
            all_predictions.append(row)

        df = pd.DataFrame(predictions)

        metrics = calculate_metrics(df)

        metrics["product"] = product

        metrics["pixel_auroc"] = roc_auc_score(
            np.concatenate(pixel_labels),
            np.concatenate(pixel_scores)
        )

        all_metrics.append(metrics)

        print("\nRESULTS")

        for key, value in metrics.items():

            if isinstance(value, float):
                print(f"{key}: {value:.4f}")
            else:
                print(f"{key}: {value}")

    predictions_df = pd.DataFrame(all_predictions)

    overall = calculate_metrics(predictions_df)

    overall["product"] = "OVERALL"

    # Overall pixel AUROC is not pooled across products
    overall["pixel_auroc"] = np.nan

    all_metrics.append(overall)

    metrics_df = pd.DataFrame(all_metrics)

    predictions_df.to_csv(
        OUTPUT_PATH / "patchcore_predictions.csv",
        index=False
    )

    metrics_df.to_csv(
        OUTPUT_PATH / "patchcore_metrics.csv",
        index=False
    )

    print("\n" + "=" * 60)
    print("OVERALL PATCHCORE PERFORMANCE")
    print("=" * 60)

    for key, value in overall.items():

        if key == "pixel_auroc":
            continue

        if isinstance(value, float):
            print(f"{key}: {value:.4f}")
        else:
            print(f"{key}: {value}")

    print("\nEvaluation completed successfully!")
    print("Results saved to:", OUTPUT_PATH)


if __name__ == "__main__":
    main()