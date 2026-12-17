from pathlib import Path
import json
import cv2
import numpy as np
from skimage.metrics import structural_similarity

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_PATH = PROJECT_ROOT / "dataset"
MODEL_PATH = PROJECT_ROOT / "models" / "ssim"

MODEL_PATH.mkdir(parents=True, exist_ok=True)

IMAGE_SIZE = 224

PRODUCTS = ["bottle", "metal_nut", "tile"]


def load_image(path):

    image = cv2.imread(
        str(path), cv2.IMREAD_GRAYSCALE
    )

    if image is None:
        raise ValueError(f"Cannot read image: {path}")

    image = cv2.resize(
        image, (IMAGE_SIZE, IMAGE_SIZE)
    )

    return image


def create_reference(image_paths):

    images = [
        load_image(PROJECT_ROOT / path)
        for path in image_paths
    ]

    reference = np.mean(images, axis=0)

    return reference.astype(np.uint8)


def calculate_anomaly(reference, image):

    score, similarity_map = structural_similarity(
        reference,
        image,
        data_range=255,
        full=True
    )

    anomaly_score = 1 - score
    anomaly_map = 1 - similarity_map

    return anomaly_score, anomaly_map


def main():

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    for product in PRODUCTS:

        print(f"\nProcessing: {product.upper()}")

        train_paths = splits[product]["train"]

        reference = create_reference(train_paths)

        output_path = MODEL_PATH / f"{product}_reference.png"

        if not cv2.imwrite(str(output_path), reference):
            raise IOError(f"Could not save: {output_path}")

        print(f"Training images: {len(train_paths)}")
        print(f"Reference shape: {reference.shape}")
        print(f"Reference saved: {output_path}")

    print("\nReference generation completed!")


if __name__ == "__main__":
    main()