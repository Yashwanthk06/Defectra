from pathlib import Path
from transforms import preprocess_image

PROJECT_ROOT = Path(__file__).resolve().parents[2]

image_path = sorted(
    (PROJECT_ROOT / "dataset" / "bottle" /
     "train" / "good").glob("*.png")
)[0]

tensor = preprocess_image(image_path)

print("Image:", image_path.name)
print("Tensor shape:", tensor.shape)
print("Data type:", tensor.dtype)
print("Minimum value:", tensor.min().item())
print("Maximum value:", tensor.max().item())
print("Preprocessing successful!")