export interface DashboardSummary {
  totalInspections: number;
  aiDefective: number;
  aiNormal: number;
  autoPassed: number;
  defectFlagged: number;
  humanReviewRequired: number;
  pendingReviews: number;
  completedReviews: number;
  averageInferenceTime: number;
  defectRate: number;
  reviewRate: number;
  potentialWorkloadReduction: number;
}

export interface ProductStatistics {
  _id: string;
  total: number;
  defective: number;
  normal: number;
  averageInferenceTime: number;
}

export interface InspectionRecord {
  _id: string;
  product: string;
  prediction: "Normal" | "Defective";
  decision: "AUTO_PASS" | "HUMAN_REVIEW" | "DEFECT_FLAGGED";
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  anomaly_score: number;
  normalized_score: number;
  inspection_time_ms: number;
  createdAt: string;

  humanReview?: {
    status: "NOT_REQUIRED" | "PENDING" | "COMPLETED";
    finalDecision?: "Normal" | "Defective";
  };
}

export interface DashboardResponse {
  success: boolean;
  summary: DashboardSummary;
  productStatistics: ProductStatistics[];
  recentInspections: InspectionRecord[];
}