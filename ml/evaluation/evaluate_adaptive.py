from pathlib import Path
import sys
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

sys.path.insert(
    0, str(PROJECT_ROOT / "ml" / "inference")
)

from decision_engine import AdaptiveDecisionEngine

BENCHMARK_PATH = (
    PROJECT_ROOT / "documentation" / "benchmarks"
)

engine = AdaptiveDecisionEngine(
    lower_boundary=0.8,
    upper_boundary=1.2
)


def calculate_metrics(df):

    total = len(df)

    auto_pass = df[df["decision"] == "AUTO_PASS"]

    review = df[df["decision"] == "HUMAN_REVIEW"]

    flagged = df[df["decision"] == "DEFECT_FLAGGED"]

    escaped_defects = len(
        auto_pass[auto_pass["actual"] == 1]
    )

    incorrect_flags = len(
        flagged[flagged["actual"] == 0]
    )

    baseline_missed = df[
        (df["actual"] == 1) &
        (df["predicted"] == 0)
    ]

    recovered = len(
        baseline_missed[
            baseline_missed["decision"] != "AUTO_PASS"
        ]
    )

    total_defects = int((df["actual"] == 1).sum())

    return {
        "total_inspections": total,
        "auto_pass": len(auto_pass),
        "human_review": len(review),
        "defect_flagged": len(flagged),

        "review_rate_percent":
            len(review) / total * 100,

        "potential_workload_reduction_percent":
            (total - len(review)) / total * 100,

        "baseline_missed_defects":
            len(baseline_missed),

        "recovered_missed_defects":
            recovered,

        "escaped_defects":
            escaped_defects,

        "incorrect_flags":
            incorrect_flags,

        "defect_capture_percent":
            (total_defects - escaped_defects)
            / total_defects * 100
            if total_defects else 0
    }


def main():

    df = pd.read_csv(
        BENCHMARK_PATH / "patchcore_predictions.csv"
    )

    decisions = []

    for _, row in df.iterrows():

        result = engine.decide(
            row["anomaly_score"],
            row["threshold"]
        )

        decisions.append(result)

    decision_df = pd.DataFrame(decisions)

    for column in decision_df.columns:
        df[column] = decision_df[column]

    summaries = []

    for product in df["product"].unique():

        product_df = df[df["product"] == product]

        metrics = calculate_metrics(product_df)

        metrics["product"] = product

        summaries.append(metrics)

        print(f"\n{'=' * 50}")
        print(product.upper())
        print("=" * 50)

        for key, value in metrics.items():

            if isinstance(value, float):
                print(f"{key}: {value:.2f}")
            else:
                print(f"{key}: {value}")

    overall = calculate_metrics(df)

    overall["product"] = "OVERALL"

    summaries.append(overall)

    print(f"\n{'=' * 50}")
    print("OVERALL ADAPTIVE INSPECTION PERFORMANCE")
    print("=" * 50)

    for key, value in overall.items():

        if isinstance(value, float):
            print(f"{key}: {value:.2f}")
        else:
            print(f"{key}: {value}")

    df.to_csv(
        BENCHMARK_PATH / "adaptive_predictions.csv",
        index=False
    )

    pd.DataFrame(summaries).to_csv(
        BENCHMARK_PATH / "adaptive_metrics.csv",
        index=False
    )

    print("\nAdaptive evaluation completed!")
    print("Results saved to:", BENCHMARK_PATH)


if __name__ == "__main__":
    main()