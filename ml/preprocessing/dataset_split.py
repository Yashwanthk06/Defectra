from pathlib import Path
from sklearn.model_selection import train_test_split
import json

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = PROJECT_ROOT / "dataset"

PRODUCTS = ["bottle", "metal_nut", "tile"]

splits = {}

for product in PRODUCTS:

    product_path = DATASET_PATH / product

    normal_images = sorted(
        (product_path / "train" / "good").glob("*.png")
    )

    train_images, val_images = train_test_split(
        normal_images,
        test_size=0.2,
        random_state=42
    )

    test_images = sorted(
        (product_path / "test").rglob("*.png")
    )

    splits[product] = {
        "train": [
            p.relative_to(PROJECT_ROOT).as_posix()
            for p in train_images
        ],
        "validation": [
            p.relative_to(PROJECT_ROOT).as_posix()
            for p in val_images
        ],
        "test": [
            p.relative_to(PROJECT_ROOT).as_posix()
            for p in test_images
        ]
    }

    print(f"\nProduct: {product.upper()}")
    print(f"Training: {len(train_images)}")
    print(f"Validation: {len(val_images)}")
    print(f"Testing: {len(test_images)}")

output_path = DATASET_PATH / "dataset_splits.json"

with open(output_path, "w") as file:
    json.dump(splits, file, indent=4)

print("\nDataset splitting completed successfully.")
print(f"Saved to: {output_path}")
