from pathlib import Path
import sys
import json
import numpy as np
import pandas as pd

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

from ssim_predict import predict

DATASET_PATH = PROJECT_ROOT / "dataset"

OUTPUT_PATH = PROJECT_ROOT / "documentation" / "benchmarks"

OUTPUT_PATH.mkdir(parents=True, exist_ok=True)


def evaluate():

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    all_results = []
    summary = []

    for product in ["bottle", "metal_nut", "tile"]:

        print(f"\nEvaluating {product.upper()}...")

        actual = []
        predicted = []
        scores = []
        times = []

        for path in splits[product]["test"]:

            image_path = PROJECT_ROOT / path

            label = 0 if image_path.parent.name == "good" else 1

            result, _ = predict(image_path, product)

            prediction = (
                1 if result["prediction"] == "Defective" else 0
            )

            actual.append(label)
            predicted.append(prediction)
            scores.append(result["anomaly_score"])
            times.append(result["inspection_time_ms"])

            all_results.append({
                "product": product,
                "image": path,
                "actual": label,
                "predicted": prediction,
                "anomaly_score": result["anomaly_score"],
                "threshold": result["threshold"],
                "time_ms": result["inspection_time_ms"]
            })

        tn, fp, fn, tp = confusion_matrix(
            actual, predicted, labels=[0, 1]
        ).ravel()

        metrics = {
            "product": product,
            "test_images": len(actual),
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
            "auroc": roc_auc_score(actual, scores),
            "TP": int(tp),
            "TN": int(tn),
            "FP": int(fp),
            "FN": int(fn),
            "average_time_ms": float(np.mean(times))
        }

        summary.append(metrics)

        print(json.dumps(metrics, indent=4))

    pd.DataFrame(all_results).to_csv(
        OUTPUT_PATH / "ssim_predictions.csv",
        index=False
    )

    pd.DataFrame(summary).to_csv(
        OUTPUT_PATH / "ssim_metrics.csv",
        index=False
    )

    print("\nEvaluation completed!")
    print(f"Results saved to: {OUTPUT_PATH}")


if __name__ == "__main__":
    evaluate()