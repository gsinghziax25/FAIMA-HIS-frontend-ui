"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import { useGetPatientAllergiesQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";

const severityStyles = {
  Mild: "bg-amber-50 text-amber-700 border-amber-200",
  Moderate: "bg-orange-50 text-orange-700 border-orange-200",
  Severe: "bg-red-100 text-red-700 border-red-300",
};

export default function AllergyAlertBanner({ patientId }) {
  const t = useT("opd");
  const { data: allergiesResponse } = useGetPatientAllergiesQuery(patientId, {
    skip: !patientId,
  });

  const allergies = allergiesResponse?.data?.allergies || [];

  if (!patientId || allergies.length === 0) return null;

  const hasSevere = allergies.some((a) => a.severity === "Severe");

  return (
    <div
      className={`mb-4 flex items-start gap-3 rounded-lg border p-3 ${
        hasSevere
          ? "border-red-300 bg-red-50"
          : "border-amber-200 bg-amber-50"
      }`}
    >
      <ShieldAlert
        className={`mt-0.5 h-5 w-5 shrink-0 ${
          hasSevere ? "text-red-600" : "text-amber-600"
        }`}
      />

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`text-sm font-semibold ${
            hasSevere ? "text-red-700" : "text-amber-700"
          }`}
        >
          {t("triage.allergy.banner.title")}
        </span>

        {allergies.map((allergy) => (
          <span
            key={allergy.id}
            className={`rounded-md border px-2 py-1 text-xs font-medium ${
              severityStyles[allergy.severity] ||
              "bg-gray-50 text-gray-700 border-gray-200"
            }`}
            title={allergy.reaction || undefined}
          >
            {allergy.allergen} ({allergy.severity})
          </span>
        ))}
      </div>
    </div>
  );
}
