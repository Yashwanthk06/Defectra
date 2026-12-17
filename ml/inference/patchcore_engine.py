from pathlib import Path
import sys
import torch
import torch.nn.functional as F

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "training")
)

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "preprocessing")
)

from feature_extractor import FeatureExtractor
from transforms import preprocess_image

MODEL_PATH = PROJECT_ROOT / "models" / "patchcore"

PRODUCTS = ["bottle", "metal_nut", "tile"]


class PatchCoreEngine:

    def __init__(self):

        self.model = FeatureExtractor()
        self.memory_banks = {}

        for product in PRODUCTS:

            path = MODEL_PATH / f"{product}_memory.pt"

            self.memory_banks[product] = torch.load(
                path,
                map_location="cpu",
                weights_only=True
            )

    @torch.inference_mode()
    def calculate_anomaly(self, image_path, product):

        if product not in self.memory_banks:
            raise ValueError(
                f"Unsupported product: {product}"
            )

        image = preprocess_image(image_path)

        image = image.unsqueeze(0)

        features, spatial_shape = self.model(image)

        features = features.squeeze(0)

        memory_bank = self.memory_banks[product]

        # Calculate Euclidean distances
        distances = torch.cdist(
            features,
            memory_bank,
            p=2
        )

        # Find nearest normal feature
        patch_scores = distances.min(dim=1).values

        # Overall image anomaly score
        anomaly_score = patch_scores.max().item()

        # Reconstruct spatial anomaly map
        anomaly_map = patch_scores.reshape(
            1, 1, *spatial_shape
        )

        # Resize map to image dimensions
        anomaly_map = F.interpolate(
            anomaly_map,
            size=(224, 224),
            mode="bilinear",
            align_corners=False
        )

        return (
            anomaly_score,
            anomaly_map.squeeze().cpu().numpy()
        )