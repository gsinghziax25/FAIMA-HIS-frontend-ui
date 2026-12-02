"use client";

import React from "react";
import { FiAlertCircle } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const ALLERGY_BANNER_SEVERITY_STYLES = {
  Severe: "bg-red-50 border-red-300 text-red-800",
  Moderate: "bg-orange-50 border-orange-300 text-orange-800",
  Mild: "bg-amber-50 border-amber-300 text-amber-800",
};

const AllergyBanner = ({ allergies = [], loading = false }) => {
  const t = useT("chart");

  const severityLabel = (value) =>
    t(`chartAllergy.severity.${keySlug(value)}`, { defaultValue: value });

  const hasSevere = allergies.some(
    (allergy) => allergy?.severity === "Severe"
  );

  const bannerStyle = hasSevere
    ? ALLERGY_BANNER_SEVERITY_STYLES.Severe
    : allergies.length > 0
      ? ALLERGY_BANNER_SEVERITY_STYLES.Moderate
      : "bg-gray-50 border-gray-200 text-gray-600";

  return (
    <div
      className={`border rounded-md px-4 py-3 mb-6 flex items-start gap-3 flex-wrap ${bannerStyle}`}
    >
      <FiAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />

      <div className="flex-1 min-w-0">
        <span className="font-semibold text-sm">{t("chartAllergy.label")} </span>

        {loading ? (
          <span className="text-sm">{t("common.loading")}</span>
        ) : allergies.length === 0 ? (
          <span className="text-sm">
            {t("chartAllergy.none")}
          </span>
        ) : (
          <span className="inline-flex flex-wrap gap-2 align-middle">
            {allergies.map((allergy, index) => (
              <span
                key={allergy?.id || index}
                className="inline-flex items-center gap-1 bg-white/70 border border-current/30 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                title={
                  allergy?.reaction
                    ? t("chartAllergy.reaction", {
                        reaction: allergy.reaction,
                      })
                    : undefined
                }
              >
                {allergy?.allergen || "-"}
                {allergy?.severity
                  ? ` — ${severityLabel(allergy.severity)}`
                  : ""}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
};

export default AllergyBanner;
