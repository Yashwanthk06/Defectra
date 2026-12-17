import torch
import time

from feature_extractor import FeatureExtractor

model = FeatureExtractor()

# Synthetic input image
image = torch.rand(1, 3, 224, 224)

start = time.perf_counter()

features, spatial_shape = model(image)

elapsed = time.perf_counter() - start

print("Input shape:", image.shape)

print("Extracted features:", features.shape)

print("Spatial shape:", spatial_shape)

print("Number of patches:", features.shape[1])

print("Features per patch:", features.shape[2])

print("Feature extraction time:", elapsed * 1000, "ms")