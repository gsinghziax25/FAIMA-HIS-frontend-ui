import React from "react";
import { useGetActivePrescriptionsQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import {
  ClipboardList,
  Pill,
  Calendar,
  UserRound,
  Clock3,
  FileText,
  ShieldAlert,
} from "lucide-react";

const Prescriptions = ({ patientId }) => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { data: prescriptionsResponse, isLoading, isFetching } =
    useGetActivePrescriptionsQuery(patientId, {
      skip: !patientId,
    });

  const prescriptions = prescriptionsResponse?.data?.activePrescriptions || [];

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(dateLocale(lang), {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  if (isLoading || isFetching) {
    return <PrescriptionSkeleton />;
  }

  if (!prescriptions.length) {
    return <EmptyPrescriptionState />;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between rounded-lg bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
            <ClipboardList className="h-6 w-6 text-red-500" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-primary">
              {t("nurseVisit.prescriptions.title")}
            </h2>
            <p className="text-sm text-gray-500">
              {t("nurseVisit.prescriptions.subtitle")}
            </p>
          </div>
        </div>

        <div className="text-end">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            {t("nurseVisit.prescriptions.total")}
          </p>
          <p className="text-lg font-semibold text-primary">
            {prescriptions.length}
          </p>
        </div>
      </div>

      {/* Prescription Cards */}
      {prescriptions.map((prescription) => (
        <div
          key={prescription.prescriptionId}
          className="rounded-xl bg-white"
        >
          {/* Card Header */}
          <div className="flex flex-col gap-3 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <UserRound className="h-4 w-4 text-red-500" />
                {prescription.providerName}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-red-500" />
                  {t("nurseVisit.prescriptions.prescribed")}{" "}
                  <bdi>{formatDate(prescription.prescribedOn)}</bdi>
                </span>

                <span className="flex items-center gap-1">
                  <Clock3 className="h-4 w-4 text-red-500" />
                  {t("nurseVisit.prescriptions.validTill")}{" "}
                  <bdi>{formatDate(prescription.validUntil)}</bdi>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">

              <div className="text-end">
                <p className="text-xs text-gray-500">
                  {t("nurseVisit.prescriptions.remaining")}
                </p>
                <p className="font-semibold text-primary">
                  {t("nurseVisit.prescriptions.daysCount", {
                    count: prescription.daysRemaining,
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Medicines */}
          <div className="space-y-4 p-5">
            {prescription.medicines.map((med) => (
              <div
                key={med.medicineId}
                className="rounded-lg border border-gray-100 bg-gray-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 rounded-lg bg-red-50 p-2">
                    <Pill className="h-5 w-5 text-red-500" />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-primary">
                      {med.medicineName}
                    </h3>

                    <div className="mt-2 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                      <div>
                        <p className="text-gray-500">
                          {t("nurseVisit.prescriptions.dosage")}
                        </p>
                        <p className="font-medium">
                          <bdi>{med.dosage}</bdi>
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500">
                          {t("nurseVisit.prescriptions.frequency")}
                        </p>
                        <p className="font-medium">
                          <bdi>{med.frequency}</bdi>
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500">
                          {t("nurseVisit.prescriptions.duration")}
                        </p>
                        <p className="font-medium">
                          <bdi>{med.duration}</bdi>
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500">
                          {t("nurseVisit.prescriptions.route")}
                        </p>
                        <p className="font-medium">{med.route || "—"}</p>
                      </div>
                    </div>

                    {med.instructions && (
                      <div className="mt-3 flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-3">
                        <FileText className="mt-0.5 h-4 w-4 text-amber-600" />
                        <div>
                          <p className="text-xs font-semibold uppercase text-amber-700">
                            {t("nurseVisit.prescriptions.instructions")}
                          </p>
                          <p className="text-sm text-amber-800">
                            {med.instructions}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Prescriptions;

const PrescriptionSkeleton = () => (
  <div className="space-y-5 animate-pulse">
    {/* Header */}
    <div className="rounded-lg bg-white p-5">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-red-100" />
        <div className="space-y-2">
          <div className="h-4 w-40 rounded bg-gray-200" />
          <div className="h-3 w-60 rounded bg-gray-100" />
        </div>
      </div>
    </div>

    {[1, 2].map((item) => (
      <div
        key={item}
        className="rounded-xl border border-gray-200 bg-white p-5"
      >
        <div className="mb-4 flex justify-between">
          <div className="space-y-2">
            <div className="h-4 w-36 rounded bg-gray-200" />
            <div className="h-3 w-52 rounded bg-gray-100" />
          </div>

          <div className="h-7 w-20 rounded-full bg-gray-200" />
        </div>

        <div className="rounded-lg bg-gray-50 p-4">
          <div className="flex gap-3">
            <div className="h-9 w-9 rounded-lg bg-red-100" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-40 rounded bg-gray-200" />
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 rounded bg-gray-100" />
                    <div className="h-4 rounded bg-gray-200" />
                  </div>
                ))}
              </div>
              <div className="h-12 rounded bg-amber-100" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);


const EmptyPrescriptionState = () => {
  const t = useT("opd");
  return (
  <div className="rounded-lg bg-white p-8">
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
        <ShieldAlert className="h-8 w-8 text-red-300" strokeWidth={1.7} />
      </div>

      <h3 className="text-lg font-semibold text-primary">
        {t("nurseVisit.prescriptions.emptyTitle")}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {t("nurseVisit.prescriptions.emptyDescription")}
      </p>
    </div>
  </div>
  );
};