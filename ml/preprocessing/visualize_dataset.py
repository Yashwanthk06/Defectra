from pathlib import Path
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = PROJECT_ROOT / "dataset"

PRODUCTS = ["bottle", "metal_nut", "tile"]

fig, axes = plt.subplots(3, 4, figsize=(16, 12))

for row, product in enumerate(PRODUCTS):

    product_path = DATASET_PATH / product

    # Select a normal image
    normal_path = sorted(
        (product_path / "train" / "good").glob("*.png")
    )[0]

    # Select a defect category
    defect_folder = sorted([
        folder for folder in (product_path / "test").iterdir()
        if folder.is_dir() and folder.name != "good"
    ])[0]

    # Select a defective image
    defect_path = sorted(defect_folder.glob("*.png"))[0]

    # Locate its corresponding ground truth mask
    mask_path = (
        product_path / "ground_truth" /
        defect_folder.name /
        f"{defect_path.stem}_mask.png"
    )

    # Load images
    normal = Image.open(normal_path).convert("RGB")
    defective = Image.open(defect_path).convert("RGB")
    mask = Image.open(mask_path).convert("L")

    # Create a red defect overlay
    overlay = np.array(defective).copy()
    mask_array = np.array(mask) > 0

    overlay[mask_array] = (
        0.5 * overlay[mask_array] +
        0.5 * np.array([255, 0, 0])
    ).astype(np.uint8)

    images = [normal, defective, mask, overlay]

    titles = [
        f"{product.upper()} - Normal",
        f"Defect: {defect_folder.name}",
        "Ground Truth",
        "Defect Overlay"
    ]

    for col in range(4):
        axes[row, col].imshow(images[col], cmap="gray")
        axes[row, col].set_title(titles[col])
        axes[row, col].axis("off")

plt.suptitle("Defectra - Dataset Visualization", fontsize=20)
plt.tight_layout(rect=[0, 0, 1, 0.94])
plt.show()