import DataTable from "@/components/reuseableComponents/DataTable";
import { useGetVitalSessionByOPVisitIdQuery } from "@/features/api/opdWorkflowApi";
import { Activity } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import React, { useMemo } from "react";
import { FiArrowDownCircle, FiArrowUpCircle } from "react-icons/fi";

const VitalTab = ({ opVisitId }) => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { data: vitalSession } = useGetVitalSessionByOPVisitIdQuery(opVisitId, {
    skip: !opVisitId,
  });

  const vitalSessionTableData = useMemo(() => {
    if (!vitalSession?.length) return [];

    return vitalSession.flatMap((session) =>
      session.vitalValues.map((vital) => {
        const value = Number(vital.value);
        const min = vital.vitalType?.referenceRangeMin;
        const max = vital.vitalType?.referenceRangeMax;

        let status = "NORMAL";

        if (min != null && max != null) {
          if (value < min) status = "LOW";
          else if (value > max) status = "HIGH";
        }

        return {
          id: vital.id,
          vitalTypeName: vital.vitalType?.name,
          value: `${vital.value} ${vital.unit}`,
          numericValue: value, // optional, useful later
          recordedAt: `${new Date(session.recordedOn).toLocaleDateString(
            dateLocale(lang),
            { day: "numeric", month: "long", year: "numeric" }
          )}, ${new Date(session.recordedOn).toLocaleTimeString(
            timeLocale(lang),
            { hour: "numeric", minute: "2-digit", hour12: true }
          )}`,
          normalRange:
            min != null && max != null
              ? `${min} – ${max} ${vital.vitalType.unit}`
              : "—",
          status,
          isNormal: status === "NORMAL",
        };
      })
    );
  }, [vitalSession, lang]);

  const vitalSessionColumns = [
    {
      header: t("nurseVisit.vitals.vitalType"),
      accessor: "vitalTypeName",
      render: (row) => (
        <div className="py-2">
          <span className="font-medium text-gray-800 text-md">
            {row.vitalTypeName}
          </span>
        </div>
      ),
    },
    {
      header: t("nurseVisit.vitals.value"),
      accessor: "value",
      render: (row) => {
        if (row.status === "NORMAL") {
          return (
            <span className="font-medium text-gray-800">
              <bdi>{row.value}</bdi>
            </span>
          );
        }

        return (
          <div
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold ${
              row.status === "HIGH" ? " text-red-600" : " text-orange-600"
            }`}
          >
            <span>
              <bdi>{row.value}</bdi>
            </span>
            {row.status === "HIGH" ? (
              <FiArrowUpCircle size={15} />
            ) : (
              <FiArrowDownCircle size={15} />
            )}
          </div>
        );
      },
    },
    {
      header: t("nurseVisit.vitals.normalRange"),
      accessor: "normalRange",
      render: (row) => (
        <span className="text-gray-600">
          <bdi>{row.normalRange}</bdi>
        </span>
      ),
    },
    {
      header: t("nurseVisit.vitals.recordedAt"),
      accessor: "recordedAt",
      render: (row) => <span className="text-gray-600">{row.recordedAt}</span>,
    },
  ];

  const totalVitalSessions = vitalSessionTableData?.length ?? 0;

  const EmptyVitalsState = () => {
    return (
      <div className="rounded-lg bg-white p-8">
        <div className="flex flex-col items-center justify-center py-10 text-center">
          {/* Icon */}
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <Activity className="h-8 w-8 text-red-500" strokeWidth={1.8} />
          </div>

          {/* Heading */}
          <h3 className="text-lg font-semibold text-primary">
            {t("nurseVisit.vitals.emptyTitle")}
          </h3>

          {/* Description */}
          <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
            {t("nurseVisit.vitals.emptyDescription")}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="">
      {vitalSessionTableData?.length > 0 ? (
        <div className="rounded-lg bg-white">
          {/* Section Header */}{" "}
          <div className="flex items-center justify-between border-gray-200 px-5 py-4">
            {" "}
            {/* Left: Icon + Heading */}{" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
                {" "}
                <Activity className="h-5 w-5 text-red-600" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h3 className="text-base font-semibold text-primary">
                  {" "}
                  {t("nurseVisit.vitals.title")}{" "}
                </h3>{" "}
                <p className="mt-0.5 text-sm text-gray-500">
                  {" "}
                  {t("nurseVisit.vitals.subtitle")}{" "}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            {/* Right: Session Count */}{" "}
            <div className="text-end">
              {" "}
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {" "}
                {t("nurseVisit.vitals.totalSessions")}{" "}
              </p>{" "}
              <p className="mt-0.5 text-sm font-semibold text-primary">
                {" "}
                {totalVitalSessions > 0
                  ? t("nurseVisit.vitals.sessionsCount", {
                      count: totalVitalSessions,
                    })
                  : t("nurseVisit.vitals.noSessions")}{" "}
              </p>{" "}
            </div>{" "}
          </div>
          <DataTable
            columns={vitalSessionColumns}
            data={vitalSessionTableData}
            height="auto"
            cardShow="true"
            showSearchAndFilter={false}
            showGlobalSearch={false}
          />
        </div>
      ) : (
        <EmptyVitalsState />
      )}
    </div>
  );
};

export default VitalTab;
