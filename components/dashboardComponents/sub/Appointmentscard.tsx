"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDirection } from "@/context/DirectionContext";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

/* ---------- Status Mapping (mirrors main appointments page) ---------- */
const STATUS_MAP: Record<number, string> = {
  1: "Scheduled",
  2: "Confirmed",
  3: "Checked In",
  4: "In Progress",
  5: "Completed",
  6: "Cancelled",
  7: "Rescheduled",
  8: "No Show",
};

function formatTime(timeStr: string, lang: string) {
  if (!timeStr) return "-";

  const date = new Date(timeStr);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/* ---------- Status badge (same colours as main page) ---------- */
const StatusBadge = ({ status }: { status: string }) => {
  const t: any = useT("dashboard");
  const cls =
    status === "Confirmed"
      ? "bg-green-100 text-green-700 border border-green-700"
      : status === "Scheduled"
      ? "bg-blue-100 text-blue-700 border border-blue-700"
      : status === "Checked In"
      ? "bg-teal-100 text-teal-700 border border-teal-700"
      : status === "In Progress"
      ? "bg-purple-100 text-purple-700 border border-purple-700"
      : status === "Completed"
      ? "bg-gray-100 text-gray-800 border border-gray-800"
      : status === "Rescheduled"
      ? "bg-orange-100 text-orange-700 border border-orange-700"
      : status === "Cancelled" || status === "No Show"
      ? "bg-red-100 text-red-700 border border-red-700"
      : "bg-yellow-100 text-yellow-700 border border-yellow-700";

  return (
    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${cls}`}>
      {t(`dashboardComponentsC.appointmentsCard.status.${keySlug(status)}`, {
        defaultValue: status,
      })}
    </span>
  );
};

/* ================================================================
   Main Component
   ================================================================ */

const AppointmentsCard = ({
  data,
  loading,
  getPaginationProps,
}: {
  data: any;
  loading: boolean;
  getPaginationProps: (data: any) => any;
}) => {
  const { direction } = useDirection();
  const t: any = useT("dashboard");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  const appointments = data?.data?.map((appt: any) => {
    return {
      __raw: appt,

      id: appt.id,
      appointmentNumber: appt.appointmentNumber,
      patientName: appt.patientName || "-",
      subServiceName: appt.subServiceName || "-",
      appointmentDate: UtcToLocal(appt.appointmentDate, {
        showTime: false,
      }),

      startTime: formatTime(appt.startTime, lang),
      endTime: formatTime(appt.endTime, lang),
      speciality: appt.specialityName || "-",
      doctor: appt.providerName || "-",
      status: STATUS_MAP[appt.status] || "Unknown",
      patientId: appt.patientId,
      providerId: appt.providerId,
      specialityId: appt.specialityId,
      serviceId: appt.serviceId,
      subServiceId: appt.subServiceId,
      locationId: appt.locationId,

      notes: appt.notes || "",
    };
  });

  const columns = useMemo(
    () => [
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.appointmentId"),
        accessor: "appointmentNumber",
        sortable: true,
      },
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.patientName"),
        accessor: "patientName",
        sortable: true,
        render: (row) => <div className="capitalize">{row.patientName}</div>,
      },
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.doctor"),
        accessor: "doctor",
        sortable: true,
        render: (row) => <div className="capitalize">{row.doctor}</div>,
      },
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.dateTime"),
        accessor: "appointmentDate",
        sortable: true,
        render: (row) => (
          <div className="flex flex-col">
            <span>{row.appointmentDate}</span>

            {row.endTime && (
              <span className="text-xs text-gray-500">
                {t("dashboardComponentsC.appointmentsCard.time")}:{" "}
                <bdi>
                  {row.startTime} - {row.endTime}
                </bdi>
              </span>
            )}
          </div>
        ),
      },
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.department"),
        accessor: "speciality",
        sortable: true,
      },
      {
        header: t("dashboardComponentsC.appointmentsCard.cols.service"),
        accessor: "subServiceName",
        sortable: true,
      },
      {
        header: t("dashboardComponentsC.shared.status"),
        accessor: "status",
        render: (row) => <StatusBadge status={row.status} />,
      },
    ],
    [t]
  );

  return (
    <div className="bg-white rounded-lg shadow p-6" dir={direction}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-700">
            {t("dashboardComponentsC.appointmentsCard.title")}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t("dashboardComponentsC.appointmentsCard.subtitle")}
          </p>
        </div>

        {/* <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
          {appointments?.length || 0} Appointments
        </span> */}
        <div className="">
          <Button
            variant="danger"
            onClick={() => router.push("/dashboard/appointmentCreation")}
          >
            {t("dashboardComponentsC.shared.viewAll")}
          </Button>
        </div>
      </div>

      <div className="">
        <DataTable
          data={appointments}
          columns={columns}
          loading={loading}
          showGlobalSearch={false}
          showSearchAndFilter={false}
          pagination={getPaginationProps(data)}
        />
      </div>
    </div>
  );
};

export default AppointmentsCard;
