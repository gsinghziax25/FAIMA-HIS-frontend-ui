import React from "react";
import { useSocialHistoryByIdQuery } from "@/features/api/socialHistoryApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  Cigarette,
  Wine,
  Dumbbell,
  Utensils,
  BriefcaseBusiness,
  Heart,
  Home,
  Package,
  ShieldAlert,
} from "lucide-react";

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
      <Icon className="h-6 w-6 text-red-500" strokeWidth={2} />
    </div>

    <div className="min-w-0">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-primary text-base font-medium capitalize">
        {value || "-"}
      </p>
    </div>
  </div>
);

const SkeletonItem = () => (
  <div className="flex items-start gap-3 animate-pulse">
    <div className="h-12 w-12 rounded-xl bg-red-100" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-20 rounded bg-gray-200" />
      <div className="h-4 w-28 rounded bg-gray-300" />
    </div>
  </div>
);

const format = (value) =>
  value?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const SocialHistory = ({ patientId }) => {
  const t = useT("opd");
  const { data, isLoading, isFetching } = useSocialHistoryByIdQuery(
    { id: patientId },
    { skip: !patientId }
  );

  const history = data?.[0];

  // Stored values are fixed option codes ("with-family", "non-vegetarian"); translate the
  // known ones for display and fall back to the prettified raw value for anything else.
  const formatValue = (field, value) =>
    value
      ? t(`nurseVisit.social.values.${field}.${keySlug(value)}`, {
          defaultValue: format(value),
        })
      : format(value);

  if (isLoading || isFetching) {
    return (
      <div className="rounded-xl bg-white p-5">
        <h2 className="text-primary mb-5 text-lg font-semibold">
          {t("nurseVisit.social.title")}
        </h2>

        <div className="grid grid-cols-1 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <SkeletonItem key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!history) {
    return (
      <div className="rounded-xl bg-white p-8">
        <div className="flex flex-col items-center justify-center py-10 text-center">
          {/* Icon */}
          <div className="mb-4 rounded-full bg-gray-100 p-4">
            <ShieldAlert
              className="h-10 w-10 text-gray-300"
              strokeWidth={1.5}
            />
          </div>

          {/* Title */}
          <h3 className="text-primary text-lg font-semibold">
            {t("nurseVisit.social.emptyTitle")}
          </h3>

          {/* Description */}
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            {t("nurseVisit.social.emptyDescription")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white p-5">
      <h2 className="text-primary mb-6 text-lg font-semibold">
        {t("nurseVisit.social.title")}
      </h2>

      <div className="grid grid-cols-1 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
        <InfoItem
          icon={Cigarette}
          label={t("nurseVisit.social.smoking")}
          value={
            history.smoking
              ? `${formatValue("smokingStatus", history?.smokingStatus)} • ${t(
                  "nurseVisit.social.packYearsValue",
                  { years: history.packYears }
                )}`
              : t("nurseVisit.social.neverSmoked")
          }
        />
        {history.smoking && (
          <InfoItem
            icon={Package}
            label={t("nurseVisit.social.packYears")}
            value={t("nurseVisit.social.packYearsValue", {
              years: history.packYears,
            })}
          />
        )}

        <InfoItem
          icon={Wine}
          label={t("nurseVisit.social.alcohol")}
          value={
            history.alcohol
              ? formatValue("alcoholFrequency", history.alcoholFrequency)
              : t("nurseVisit.social.doesNotDrink")
          }
        />

        <InfoItem
          icon={Dumbbell}
          label={t("nurseVisit.social.exercise")}
          value={formatValue("exercise", history.exercise)}
        />

        <InfoItem
          icon={Utensils}
          label={t("nurseVisit.social.diet")}
          value={formatValue("diet", history.diet)}
        />

        <InfoItem
          icon={BriefcaseBusiness}
          label={t("nurseVisit.social.occupation")}
          value={formatValue("occupation", history.occupation)}
        />

        <InfoItem
          icon={Heart}
          label={t("nurseVisit.social.maritalStatus")}
          value={formatValue("maritalStatus", history.maritalStatus)}
        />

        <InfoItem
          icon={Home}
          label={t("nurseVisit.social.livingSituation")}
          value={formatValue("livingSituation", history.livingSituation)}
        />
      </div>
    </div>
  );
};

export default SocialHistory;
