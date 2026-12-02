// Shared option vocabularies for patient-education records (values are what the API stores).
export const TOPICS = [
  "Diagnosis",
  "Medication",
  "Diet / Lifestyle",
  "Follow-up Care",
  "Procedure",
  "Other",
];

export const METHODS = ["Verbal", "Written Material", "Demonstration", "Teach-Back"];

// value is what the API stores; key is the dictionary key for its displayed label.
export const UNDERSTANDING_LEVELS = [
  { value: "VerbalizesUnderstanding", key: "verbalizes_understanding" },
  { value: "ReturnDemonstration", key: "return_demonstration" },
  { value: "NeedsReinforcement", key: "needs_reinforcement" },
  { value: "UnableToAssess", key: "unable_to_assess" },
];

export const understandingBadge = (value?: string) => {
  if (value === "VerbalizesUnderstanding" || value === "ReturnDemonstration")
    return "bg-green-50 text-green-700 border-green-200";
  if (value === "NeedsReinforcement")
    return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-gray-50 text-gray-600 border-gray-200"; // Unable to Assess
};

export const understandingLabel = (t: any, value?: string) => {
  const level = UNDERSTANDING_LEVELS.find((u) => u.value === value);
  return level ? t(`education.understanding.${level.key}`) : value || "-";
};
