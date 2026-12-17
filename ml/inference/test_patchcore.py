import time

from patchcore_engine import PatchCoreEngine

engine = PatchCoreEngine()

tests = [
    (
        "Normal bottle",
        "dataset/bottle/train/good/000.png",
        "bottle"
    ),
    (
        "Normal metal nut",
        "dataset/metal_nut/train/good/000.png",
        "metal_nut"
    ),
    (
        "Normal tile",
        "dataset/tile/train/good/000.png",
        "tile"
    )
]

for name, path, product in tests:

    start = time.perf_counter()

    score, anomaly_map = engine.calculate_anomaly(
        path, product
    )

    elapsed = time.perf_counter() - start

    print(f"\n{name}")
    print(f"Anomaly score: {score:.4f}")
    print("Anomaly map shape:", anomaly_map.shape)
    print(f"Processing time: {elapsed * 1000:.2f} ms")