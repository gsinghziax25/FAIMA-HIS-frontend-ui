"use client";

import { useMemo, useState } from "react";
import { useGetOpenReferralsQuery } from "@/features/api/opdWorkflowApi";
import { handleApiError } from "@/utils/apiErrorHandler";
import { openOpdPdf } from "@/utils/opdPdf";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Printer } from "lucide-react";
import BookReferralAppointmentDialog from "./components/BookReferralAppointmentDialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";
import { formatAppointmentDate } from "@/utils/helpers";

const statusBadge = (status) => {
  if (status === "Accepted") return "bg-blue-50 text-blue-700 border-blue-200";
  if (status === "Completed")
    return "bg-green-50 text-green-700 border-green-200";
  if (status === "Rejected" || status === "Cancelled")
    return "bg-red-50 text-red-700 border-red-200";
  if (status === "Expired")
    return "bg-slate-100 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

const priorityBadge = (priority) => {
  if (priority === "Emergency") return "bg-red-50 text-red-700 border-red-200";
  if (priority === "Urgent")
    return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
};

export default function ReferralDesk() {
  const t = useT("opd");
  const { lang, date: formatDate } = useLocaleFormat();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedReferral, setSelectedReferral] = useState(null);

  const { data: referralsResponse, refetch } = useGetOpenReferralsQuery(
    { search: search || undefined },
    { pollingInterval: 30000 }
  );

  const referrals = useMemo(() => {
    const data = referralsResponse?.data ?? referralsResponse;
    return Array.isArray(data) ? data : [];
  }, [referralsResponse]);

  const openBooking = (row) => {
    setSelectedReferral(row);
    setDialogOpen(true);
  };

  const handlePrintReferralLetter = async (referralId) => {
    try {
      await openOpdPdf(`/api/opd/referral/${referralId}/letter-pdf`);
    } catch (error) {
      handleApiError(
        error,
        t("referralDesk.letterError"),
        t("referralDesk.letterError")
      );
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("referralDesk.columns.letter"),
        accessor: "letter",
        render: (row) => (
          <button
            type="button"
            title={t("referralDesk.printLetter")}
            onClick={() => handlePrintReferralLetter(row.referralId)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-100 hover:text-[#446986]"
          >
            <Printer className="h-4 w-4" />
          </button>
        ),
      },
      {
        header: t("referralDesk.columns.patient"),
        accessor: "patientName",
        render: (row) => (
          <div>
            <div>{row?.patientName}</div>
            {row?.patientNameArabic && (
              <div dir="rtl" className="text-xs text-gray-500 text-start">
                {row.patientNameArabic}
              </div>
            )}
          </div>
        ),
      },
      { header: t("referralDesk.columns.referredBy"), accessor: "referringProviderName" },
      { header: t("referralDesk.columns.referTo"), accessor: "referredToProviderName" },
      { header: t("referralDesk.columns.specialty"), accessor: "specialty" },
      {
        header: t("referralDesk.columns.priority"),
        accessor: "priority",
        render: (row) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(row?.priority)}`}
          >
            {t(`referralDesk.priority.${keySlug(row?.priority || "Routine")}`, {
              defaultValue: row?.priority || "Routine",
            })}
          </span>
        ),
      },
      {
        header: t("referralDesk.columns.status"),
        accessor: "status",
        render: (row) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(row?.status)}`}
          >
            {t(`referralDesk.status.${keySlug(row?.status || "Pending")}`, {
              defaultValue: row?.status || "Pending",
            })}
          </span>
        ),
      },
      {
        header: t("referralDesk.columns.validTill"),
        accessor: "expiry",
        render: (row) =>
          row?.expiryDate ? (
            <span className="text-xs text-slate-600">
              <bdi>{formatDate(row.expiryDate)}</bdi>
            </span>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        header: t("referralDesk.columns.appointment"),
        accessor: "appointment",
        render: (row) =>
          row?.appointmentDate ? (
            <span className="text-xs font-medium text-green-700">
              {t("referralDesk.booked")}{" "}
              <bdi>{formatAppointmentDate(row.appointmentDate)}</bdi>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => openBooking(row)}
              className="rounded-md border border-[#446986] bg-[#edf3f7] px-2.5 py-1 text-xs font-semibold text-[#446986] transition hover:bg-[#dce8f0]"
            >
              {t("referralDesk.bookAppointment")}
            </button>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, lang]
  );

  const tableData = useMemo(
    () =>
      referrals.map((r) => ({
        referralId: r?.referralId,
        referredToProviderId: r?.referredToProviderId,
        patientName: r?.patientName || "-",
        patientNameArabic: r?.patientNameArabic,
        referringProviderName: r?.referringProviderName || "-",
        referredToProviderName: r?.referredToProviderName || "-",
        specialty: r?.specialty || "-",
        priority: r?.priority,
        status: r?.status,
        expiryDate: r?.expiryDate,
        appointmentId: r?.appointmentId,
        appointmentDate: r?.appointmentDate,
      })),
    [referrals]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold text-gray-700 uppercase">
          {t("referralDesk.title")}
        </h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("referralDesk.searchPlaceholder")}
          className="h-10 w-full md:w-80 rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-gray-400"
        />
      </div>
      <p className="mt-1 text-sm text-gray-500">
        {t("referralDesk.subtitle")}
      </p>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={tableData}
          height="auto"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>

      <BookReferralAppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        referral={selectedReferral}
        onBooked={refetch}
      />
    </div>
  );
}