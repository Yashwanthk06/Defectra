from pathlib import Path
import sys
import json
import time
import torch

from tqdm import tqdm
from feature_extractor import FeatureExtractor

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "preprocessing")
)

from transforms import preprocess_image

DATASET_PATH = PROJECT_ROOT / "dataset"
MODEL_PATH = PROJECT_ROOT / "models" / "patchcore"

MODEL_PATH.mkdir(parents=True, exist_ok=True)

PRODUCTS = ["bottle", "metal_nut", "tile"]

BATCH_SIZE = 8
MEMORY_BANK_SIZE = 5000
SEED = 42


def build_memory_bank(model, image_paths):

    all_features = []

    for start in tqdm(
        range(0, len(image_paths), BATCH_SIZE),
        desc="Extracting features"
    ):

        batch_paths = image_paths[
            start:start + BATCH_SIZE
        ]

        images = torch.stack([
            preprocess_image(PROJECT_ROOT / path)
            for path in batch_paths
        ])

        features, _ = model(images)

        features = features.reshape(
            -1, features.shape[-1]
        )

        all_features.append(features.cpu())

    all_features = torch.cat(all_features, dim=0)

    print("Original feature shape:", all_features.shape)

    generator = torch.Generator().manual_seed(SEED)

    indices = torch.randperm(
        len(all_features),
        generator=generator
    )[:MEMORY_BANK_SIZE]

    memory_bank = all_features[indices].contiguous()

    return memory_bank


def main():

    model = FeatureExtractor()

    with open(DATASET_PATH / "dataset_splits.json") as file:
        splits = json.load(file)

    for product in PRODUCTS:

        print(f"\nPROCESSING: {product.upper()}")

        start_time = time.perf_counter()

        train_paths = splits[product]["train"]

        memory_bank = build_memory_bank(
            model, train_paths
        )

        output_path = MODEL_PATH / f"{product}_memory.pt"

        torch.save(memory_bank, output_path)

        elapsed = time.perf_counter() - start_time

        print("Training images:", len(train_paths))
        print("Memory bank shape:", memory_bank.shape)
        print(f"Construction time: {elapsed:.2f} seconds")
        print("Saved to:", output_path)

    print("\nAll memory banks created successfully!")


if __name__ == "__main__":
    main()