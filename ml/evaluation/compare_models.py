from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

PROJECT_ROOT = Path(__file__).resolve().parents[2]

BENCHMARK_PATH = (
    PROJECT_ROOT / "documentation" / "benchmarks"
)

OUTPUT_PATH = (
    PROJECT_ROOT / "documentation" / "graphs"
)

OUTPUT_PATH.mkdir(parents=True, exist_ok=True)

ssim = pd.read_csv(
    BENCHMARK_PATH / "ssim_metrics.csv"
)

patchcore = pd.read_csv(
    BENCHMARK_PATH / "patchcore_metrics.csv"
)

overall = patchcore[
    patchcore["product"] == "OVERALL"
].iloc[0]

products = patchcore[
    patchcore["product"] != "OVERALL"
]

sns.set_theme(style="whitegrid")


# 1. Calculate SSIM overall metrics

tp = ssim["TP"].sum()
tn = ssim["TN"].sum()
fp = ssim["FP"].sum()
fn = ssim["FN"].sum()

accuracy = (tp + tn) / (tp + tn + fp + fn)
precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)


# 2. Model performance comparison

metrics = [
    "Accuracy",
    "Precision",
    "Recall",
    "F1-score"
]

ssim_values = [
    accuracy,
    precision,
    recall,
    f1
]

patchcore_values = [
    overall["accuracy"],
    overall["precision"],
    overall["recall"],
    overall["f1_score"]
]

x = np.arange(len(metrics))
width = 0.35

fig, ax = plt.subplots(figsize=(10, 6))

bars1 = ax.bar(
    x - width / 2,
    np.array(ssim_values) * 100,
    width,
    label="SSIM"
)

bars2 = ax.bar(
    x + width / 2,
    np.array(patchcore_values) * 100,
    width,
    label="PatchCore"
)

ax.bar_label(bars1, fmt="%.1f%%", padding=3)
ax.bar_label(bars2, fmt="%.1f%%", padding=3)

ax.set_xticks(x)
ax.set_xticklabels(metrics)
ax.set_ylabel("Performance (%)")
ax.set_ylim(0, 110)
ax.set_title("Defectra - Model Performance Comparison")
ax.legend()

plt.tight_layout()

plt.savefig(
    OUTPUT_PATH / "model_comparison.png",
    dpi=300
)


# 3. Product-wise performance

fig, ax = plt.subplots(figsize=(10, 6))

product_metrics = products.set_index("product")[
    ["accuracy", "precision", "recall", "f1_score"]
] * 100

product_metrics.plot(
    kind="bar",
    ax=ax,
    rot=0
)

ax.set_title("PatchCore - Product-wise Performance")
ax.set_ylabel("Performance (%)")
ax.set_xlabel("Product")
ax.set_ylim(0, 110)

plt.tight_layout()

plt.savefig(
    OUTPUT_PATH / "product_performance.png",
    dpi=300
)


# 4. Confusion matrices

ssim_matrix = [
    [tn, fp],
    [fn, tp]
]

patchcore_matrix = [
    [overall["TN"], overall["FP"]],
    [overall["FN"], overall["TP"]]
]

fig, axes = plt.subplots(1, 2, figsize=(12, 5))

for ax, matrix, title in zip(
    axes,
    [ssim_matrix, patchcore_matrix],
    ["SSIM", "PatchCore"]
):

    sns.heatmap(
        np.array(matrix, dtype=int),
        annot=True,
        fmt="d",
        cmap="Blues",
        vmin=0,
        vmax=max(tp, tn, fp, fn,
                 overall["TP"], overall["TN"],
                 overall["FP"], overall["FN"]),
        xticklabels=["Normal", "Defective"],
        yticklabels=["Normal", "Defective"],
        ax=ax
    )

    ax.set_title(title)
    ax.set_xlabel("Predicted")
    ax.set_ylabel("Actual")

plt.tight_layout()

plt.savefig(
    OUTPUT_PATH / "confusion_matrices.png",
    dpi=300
)


# 5. Localization performance

fig, ax = plt.subplots(figsize=(8, 5))

bars = ax.bar(
    products["product"],
    products["pixel_auroc"] * 100
)

ax.bar_label(bars, fmt="%.2f%%", padding=3)

ax.set_title("PatchCore - Defect Localization AUROC")
ax.set_ylabel("Pixel AUROC (%)")
ax.set_ylim(0, 110)

plt.tight_layout()

plt.savefig(
    OUTPUT_PATH / "localization_performance.png",
    dpi=300
)


# 6. Inference time comparison

ssim_time = np.average(
    ssim["average_time_ms"],
    weights=ssim["test_images"]
)

fig, ax = plt.subplots(figsize=(8, 5))

bars = ax.bar(
    ["SSIM", "PatchCore"],
    [ssim_time, overall["average_time_ms"]]
)

ax.bar_label(bars, fmt="%.2f ms", padding=3)

ax.set_title("Average Model Inference Time")
ax.set_ylabel("Time (milliseconds)")
ax.set_ylim(
    0,
    max(ssim_time, overall["average_time_ms"]) * 1.2
)

plt.tight_layout()

plt.savefig(
    OUTPUT_PATH / "inference_time.png",
    dpi=300
)

print("\nAll performance graphs generated successfully!")
print("Saved to:", OUTPUT_PATH)

plt.show()