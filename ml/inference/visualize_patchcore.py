from pathlib import Path
import sys
import cv2
import numpy as np
import matplotlib.pyplot as plt

from patchcore_predict import PatchCorePredictor


def visualize(image_path, product):

    image_path = Path(image_path)

    predictor = PatchCorePredictor()

    result, anomaly_map = predictor.predict(
        image_path, product
    )

    # Original image
    original = cv2.imread(str(image_path))

    if original is None:
        raise ValueError("Unable to read image")

    original = cv2.resize(original, (224, 224))
    original = cv2.cvtColor(original, cv2.COLOR_BGR2RGB)

    # Generate heatmap
    normalized = cv2.normalize(
        anomaly_map, None, 0, 255,
        cv2.NORM_MINMAX
    ).astype(np.uint8)

    heatmap = cv2.applyColorMap(
        normalized, cv2.COLORMAP_JET
    )

    heatmap = cv2.cvtColor(
        heatmap, cv2.COLOR_BGR2RGB
    )

    # Combine original image and heatmap
    overlay = cv2.addWeighted(
        original, 0.6, heatmap, 0.4, 0
    )

    # Load actual defect mask
    defect_type = image_path.parent.name

    mask_path = (
        image_path.parents[2]
        / "ground_truth"
        / defect_type
        / f"{image_path.stem}_mask.png"
    )

    mask = np.zeros((224, 224), dtype=np.uint8)
    mask_title = "Ground Truth (Unavailable)"

    if mask_path.exists():

        mask = cv2.imread(
            str(mask_path), cv2.IMREAD_GRAYSCALE
        )

        mask = cv2.resize(
            mask, (224, 224),
            interpolation=cv2.INTER_NEAREST
        )

        mask_title = "Ground Truth"

    elif defect_type == "good":

        mask_title = "Ground Truth (Normal)"

    # Display four images
    fig, axes = plt.subplots(1, 4, figsize=(16, 5))

    axes[0].imshow(original)
    axes[0].set_title("Original Image")

    axes[1].imshow(mask, cmap="gray", vmin=0, vmax=255)
    axes[1].set_title(mask_title)

    axes[2].imshow(heatmap)
    axes[2].set_title("AI Heatmap")

    axes[3].imshow(overlay)
    axes[3].set_title("AI Defect Overlay")

    for ax in axes:
        ax.axis("off")

    fig.suptitle(
        f"DEFECTRA | {product.upper()} | "
        f"{result['prediction']}\n"
        f"Anomaly Score: {result['anomaly_score']:.4f} | "
        f"Threshold: {result['threshold']:.4f}",
        fontsize=15,
        fontweight="bold"
    )

    plt.tight_layout(rect=[0, 0, 1, 0.88])
    plt.show()


if __name__ == "__main__":

    if len(sys.argv) != 3:
        print("Usage: python visualize_patchcore.py <product> <image>")
        sys.exit(1)

    visualize(sys.argv[2], sys.argv[1])