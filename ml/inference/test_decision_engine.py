import json

from decision_engine import AdaptiveDecisionEngine

engine = AdaptiveDecisionEngine()

test_cases = [
    ("Normal Bottle", 1.6289, 2.2784),
    ("Broken Bottle", 3.8942, 2.2784),
    ("Bent Metal Nut", 3.5060, 2.7089),
    ("Cracked Tile", 3.7167, 2.2972),
    ("Borderline Bottle", 2.1500, 2.2784)
]

for name, score, threshold in test_cases:

    result = engine.decide(score, threshold)

    print("\n" + "=" * 50)
    print(name)
    print("=" * 50)

    print(json.dumps(result, indent=4))