export const conditionValues = ["first_grade", "excellent", "very_good", "good", "fair"] as const;

export type Condition = (typeof conditionValues)[number];

export const conditionLabels: Record<Condition, string> = {
  first_grade: "First grade",
  excellent: "Excellent",
  very_good: "Very good",
  good: "Good",
  fair: "Fair",
};

export const cancelReasonValues = [
  "out_of_stock",
  "customer_cancelled",
  "unable_to_deliver",
  "not_as_described",
  "duplicate",
  "other",
] as const;

export const cancelReasonLabels: Record<(typeof cancelReasonValues)[number], string> = {
  out_of_stock: "Out of stock",
  customer_cancelled: "Customer cancelled",
  unable_to_deliver: "Unable to deliver",
  not_as_described: "Not as described",
  duplicate: "Duplicate",
  other: "Other",
};
