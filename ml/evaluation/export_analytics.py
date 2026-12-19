import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]

BENCHMARKS = ROOT / "documentation" / "benchmarks"

OUTPUT = ROOT / "frontend" / "public" / "analytics"

OUTPUT.mkdir(parents=True, exist_ok=True)

patchcore = pd.read_csv(
    BENCHMARKS / "patchcore_metrics.csv"
)

ssim = pd.read_csv(
    BENCHMARKS / "ssim_metrics.csv"
)

adaptive = pd.read_csv(
    BENCHMARKS / "adaptive_metrics.csv"
)

tp = int(ssim["TP"].sum())
tn = int(ssim["TN"].sum())
fp = int(ssim["FP"].sum())
fn = int(ssim["FN"].sum())

total = tp + tn + fp + fn

precision = tp / (tp + fp) if tp + fp else 0
recall = tp / (tp + fn) if tp + fn else 0

f1 = (
    2 * precision * recall / (precision + recall)
    if precision + recall
    else 0
)

ssim_overall = {
    "product": "OVERALL",
    "test_images": total,
    "accuracy": (tp + tn) / total,
    "precision": precision,
    "recall": recall,
    "f1_score": f1,
    "TP": tp,
    "TN": tn,
    "FP": fp,
    "FN": fn,
    "average_time_ms": float(
        (
            ssim["average_time_ms"]
            * ssim["test_images"]
        ).sum() / total
    )
}

data = {
    "patchcore": json.loads(
        patchcore.to_json(orient="records")
    ),
    "ssim": json.loads(
        ssim.to_json(orient="records")
    ),
    "ssimOverall": ssim_overall,
    "adaptive": json.loads(
        adaptive.to_json(orient="records")
    )
}

output_file = OUTPUT / "metrics.json"

with open(output_file, "w", encoding="utf-8") as file:
    json.dump(data, file, indent=2, allow_nan=False)

print("Analytics exported successfully")
print(f"Output: {output_file}")
print(f"Test images: {total}")
print(f"SSIM accuracy: {ssim_overall['accuracy'] * 100:.2f}%")