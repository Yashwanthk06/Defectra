export type ProductType =
  | "bottle"
  | "metal_nut"
  | "tile";

export type Prediction =
  | "Normal"
  | "Defective";

export type InspectionDecision =
  | "AUTO_PASS"
  | "HUMAN_REVIEW"
  | "DEFECT_FLAGGED";

export type RiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export interface InspectionVisualizations {
  original_image: string;
  heatmap: string;
  overlay: string;
}

export interface HumanReview {
  status: "NOT_REQUIRED" | "PENDING" | "COMPLETED";
  finalDecision?: Prediction;
  remarks?: string;
  reviewTimeMs?: number;
  reviewedAt?: string;
}

export interface InspectionResult {
  _id: string;
  product: ProductType;
  model: string;

  prediction: Prediction;

  anomaly_score: number;
  threshold: number;
  normalized_score: number;

  inspection_time_ms: number;

  decision: InspectionDecision;
  risk_level: RiskLevel;

  requires_human_review: boolean;

  reason: string;

  lower_boundary: number;
  upper_boundary: number;

  visualizations: InspectionVisualizations;

  humanReview: HumanReview;

  createdAt: string;
  updatedAt: string;
}

export interface InspectionResponse {
  success: boolean;
  message: string;
  inspection: InspectionResult;
}