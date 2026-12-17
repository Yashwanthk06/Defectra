import math


class AdaptiveDecisionEngine:

    def __init__(
        self,
        lower_boundary=0.8,
        upper_boundary=1.2
    ):

        if not 0 < lower_boundary < 1 < upper_boundary:
            raise ValueError("Invalid decision boundaries")

        self.lower_boundary = lower_boundary
        self.upper_boundary = upper_boundary

    def decide(self, anomaly_score, threshold):

        if not math.isfinite(threshold) or threshold <= 0:
            raise ValueError("Threshold must be positive and finite")

        if not math.isfinite(anomaly_score) or anomaly_score < 0:
            raise ValueError("Invalid anomaly score")

        ratio = anomaly_score / threshold

        if ratio < self.lower_boundary:

            decision = "AUTO_PASS"
            risk_level = "LOW"
            requires_human = False

            reason = (
                "Anomaly score is below the review boundary."
            )

        elif ratio <= self.upper_boundary:

            decision = "HUMAN_REVIEW"
            risk_level = "MEDIUM"
            requires_human = True

            reason = (
                "Anomaly score is within the review zone."
            )

        else:

            decision = "DEFECT_FLAGGED"
            risk_level = "HIGH"
            requires_human = False

            reason = (
                "Anomaly score exceeds the upper boundary."
            )

        return {
            "decision": decision,
            "risk_level": risk_level,
            "normalized_score": float(ratio),
            "requires_human_review": requires_human,
            "reason": reason,
            "lower_boundary": self.lower_boundary,
            "upper_boundary": self.upper_boundary
        }