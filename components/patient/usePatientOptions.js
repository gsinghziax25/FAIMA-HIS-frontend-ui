"use client";

import { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  RELIGION_OPTIONS,
} from "@/utils/helpers";

// Option *values* stay exactly as the API/form expect them; only labels are translated.
// Keys come from patient.options.* so one dictionary feeds the form selects, the list
// filters and the read-only detail view.
export function usePatientOptions() {
  const t = useT("patient");

  return useMemo(() => {
    const byValue = (options, group) =>
      options.map((o) => ({ ...o, label: t(`options.${group}.${o.value}`) }));

    const genderOptions = byValue(GENDER_OPTIONS, "gender");
    const maritalOptions = byValue(MARITAL_STATUS_OPTIONS, "maritalStatus");
    const religionOptions = byValue(RELIGION_OPTIONS, "religion");

    // The list-page filters send the API's numeric enums.
    const genderFilterOptions = [
      { label: t("options.gender.male"), value: 0 },
      { label: t("options.gender.female"), value: 1 },
      { label: t("options.gender.other"), value: 2 },
    ];
    const maritalFilterOptions = [
      { label: t("options.maritalStatus.single"), value: 0 },
      { label: t("options.maritalStatus.married"), value: 1 },
      { label: t("options.maritalStatus.divorced"), value: 2 },
      { label: t("options.maritalStatus.widowed"), value: 3 },
    ];

    const salutationOptions = ["Mr", "Mrs", "Miss"].map((v) => ({
      label: t(`options.salutation.${v}`),
      value: v,
    }));

    // Numeric enum -> translated text (same mapping the old getGenderText used).
    const genderText = (gender) => {
      if (gender === 0 || gender === "male") return t("options.gender.male");
      if (gender === 1 || gender === "female") return t("options.gender.female");
      return t("options.gender.other");
    };
    const maritalStatusText = (status) => {
      if (status === 0 || status === "single") return t("options.maritalStatus.single");
      if (status === 1 || status === "married") return t("options.maritalStatus.married");
      if (status === 2 || status === "divorced") return t("options.maritalStatus.divorced");
      return t("options.maritalStatus.widowed");
    };
    // Free-text values stored by the form (e.g. "islam") -> translated label, else as-is.
    // Tries the value as stored, then lower-cased ("Islam" -> options.religion.islam).
    const optionText = (group, value) => {
      if (!value) return "";
      const raw = String(value);
      return t(`options.${group}.${raw}`, {
        defaultValue: t(`options.${group}.${raw.toLowerCase()}`, {
          defaultValue: raw,
        }),
      });
    };

    return {
      genderOptions,
      maritalOptions,
      religionOptions,
      bloodGroupOptions: BLOOD_GROUP_OPTIONS,
      genderFilterOptions,
      maritalFilterOptions,
      salutationOptions,
      genderText,
      maritalStatusText,
      optionText,
    };
  }, [t]);
}
