from pathlib import Path

# Locate the project root and dataset folder
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = PROJECT_ROOT / "dataset"

PRODUCTS = ["bottle", "metal_nut", "tile"]


def count_images(folder):
    return sum(
        1 for file in folder.rglob("*")
        if file.is_file()
        and file.suffix.lower() in [".png", ".jpg", ".jpeg"]
    )


for product in PRODUCTS:

    product_path = DATASET_PATH / product
    train_path = product_path / "train" / "good"
    test_path = product_path / "test"
    ground_truth_path = product_path / "ground_truth"

    if not train_path.is_dir() or not test_path.is_dir():
        print(f"Missing dataset folders: {product}")
        continue

    train_count = count_images(train_path)
    normal_count = count_images(test_path / "good")

    print("=" * 50)
    print(f"PRODUCT: {product.upper()}")
    print("=" * 50)

    print(f"Training images: {train_count}")
    print(f"Normal test images: {normal_count}")

    defective_count = 0

    print("\nDefect categories:")

    for folder in sorted(test_path.iterdir()):

        if folder.is_dir() and folder.name != "good":

            count = count_images(folder)
            defective_count += count

            print(f"  {folder.name}: {count}")

    print(f"\nTotal defective images: {defective_count}")
    print(f"Total test images: {normal_count + defective_count}")
    print(f"Ground truth masks: {count_images(ground_truth_path)}")
    print(f"Total product images: "
          f"{train_count + normal_count + defective_count}")
    print()