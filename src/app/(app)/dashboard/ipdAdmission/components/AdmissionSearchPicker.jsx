"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiSearch, FiCheckCircle } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import useDebounce from "@/hooks/useDebounce";
import { handleApiError } from "@/utils/alertServices";
import { useGetAdmissionByIdQuery, useGetAdmissionsQuery, useLazyGetAdmissionsQuery } from "@/features/api/ipdApi";
import { admissionStatusStyles } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { CalendarDays } from "lucide-react";
import TimeConvert from "@/components/helper/TimeConverter";

// ---------------------------------------------------------------------------
// Shared admission-search/select step (Epic/Cerner-style patient-encounter
// search before opening a chart). Per CLAUDE.md's "Screens reachable from a
// menu/sidebar must work standalone" requirement: ipdVitals/ipdMedications/
// ipdNursingNotes/ipdIntakeOutput are all now wired into the IPD Module
// sidebar as direct entry points, not just reachable from an admission row's
// action buttons, so each of them renders this instead of a dead-end
// "No admission selected" placeholder when opened without an admissionId.
//
// Search-scope note: IPD_Admission's generic SearchTerm filter (see
// GenericRepository.ApplySearch, HIS.Contract/Repository/GenericRepository.cs)
// only reflects over the *entity's own* string columns (AdmissionNumber,
// Remarks, ChiefComplaints, ...). PatientName/PatientMRN are joined display
// fields populated afterwards by IPD_AdmissionRepository.EnrichDisplayFieldsAsync,
// not entity columns — the backend has no way to filter on them. Sending
// searchTerm to getAdmissions would therefore silently drop valid
// name/MRN matches instead of finding them. So this fetches one bounded page
// of admissions (large enough to cover a realistic active census) and does
// the patient name / MRN / admission number matching entirely client-side,
// debounced so it doesn't re-filter on every keystroke.
const ADMISSION_FETCH_PAGE_SIZE = 200;

const searchInputClass =
  "w-full ps-10 pe-4 py-2.5 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

const StatusBadge = ({ status }) => {
  const t = useT("ipd");
  const { value, styles } = admissionStatusStyles(status);
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
    >
      {t(`admission.status.${keySlug(value)}`, { defaultValue: value })}
    </span>
  );
};

/**
 * @param {Object} props
 * @param {(admission: object) => void} props.onSelect - called with the
 *   selected admission row (same shape as IPD_AdmissionDTO — id,
 *   admissionNumber, patientName, patientMRN, wardName, roomName, bedCode,
 *   status, ...). The parent page is responsible for both loading against
 *   it and updating the URL (router.replace(`?admissionId=${admission.id}`)).
 * @param {string} [props.title] - main heading, customizable per page
 *   (e.g. "Select an admission to record vitals for").
 * @param {string} [props.description] - optional supporting text under the
 *   title.
 * @param {string|null} [props.statusFilter] - only admissions with this
 *   status are shown by default ("Admitted" — charting against a discharged
 *   admission doesn't make sense for Vitals/Medications/Notes/I&O). Pass
 *   null to show admissions of any status, for pages that later want
 *   historical access.
 * @param {string} [props.exitHref] - where the "Back to IPD Admission"
 *   button navigates.
 */
const AdmissionSearchPicker = ({
  onSelect,
  title,
  description,
  statusFilter = "Admitted",
  exitHref = "/dashboard/ipdAdmission",
}) => {
  const t = useT("ipd");
  const router = useRouter();
  const resolvedTitle = title ?? t("admShared.picker.defaultTitle");
  const resolvedDescription =
    description === undefined
      ? t("admShared.picker.defaultDescription")
      : description;
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);

  const { data: admissionsResp, isLoading:isFetching, isError } = useGetAdmissionsQuery({
      pageNumber: 1,
      pageSize: ADMISSION_FETCH_PAGE_SIZE,
    });


  useEffect(() => {
    if (isError) {
      handleApiError(t("admShared.picker.loadError"));
    }
  }, [isError, t]);

  const admissions = admissionsResp?.data ?? [];

  const filteredAdmissions = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return admissions.filter((row) => {
      if (statusFilter && row?.status !== statusFilter) return false;
      if (!query) return true;
      return (
        String(row?.patientName || "")
          .toLowerCase()
          .includes(query) ||
        String(row?.patientMRN || "")
          .toLowerCase()
          .includes(query) ||
        String(row?.admissionNumber || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [admissions, debouncedSearch, statusFilter]);

  const columns = [
    {
      header: t("admShared.picker.columns.admissionNumber"),
      accessor: "admissionNumber",
      render: (row) => (
        <div className="py-1">
          <div className="text-[16px] text-primary leading-5 font-medium">
            <bdi>{row?.admissionNumber || "-"}</bdi>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />

            <span>
              {row?.admissionDate
                ? TimeConvert({ utcDateTime: row.admissionDate })
                : "-"}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: t("admShared.picker.columns.patient"),
      accessor: "patientName",
      render: (row) => (
        <div className="text-sm leading-5">
          <div className="text-[16px] text-primary font-medium capitalize mb-0.5">{row?.patientName || "-"}</div>
          {row?.patientMRN && (
            <div className="text-xs text-gray-500">
              <bdi>{row.patientMRN}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("admShared.picker.columns.location"),
      accessor: "wardName",
      render: (row) => (
        <div className="text-sm leading-5">
          {[row?.wardName, row?.roomName, row?.bedCode]
            .filter(Boolean)
            .join(" / ") || "-"}
        </div>
      ),
    },
    {
      header: t("admShared.picker.columns.status"),
      accessor: "status",
      render: (row) => <StatusBadge status={row?.status} />,
    },
    {
      header: t("admShared.picker.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="danger" onClick={() => onSelect?.(row)}>
          <FiCheckCircle className="w-4 h-4" /> {t("common.select")}
        </Button>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiSearch className="w-5 h-5" /> {resolvedTitle}
          </h1>
          {resolvedDescription && (
            <p className="text-sm text-gray-500 mt-1">{resolvedDescription}</p>
          )}
        </div>
        <Button variant="outline" onClick={() => router.push(exitHref)}>
          <GiExitDoor className="w-5 h-5" /> {t("admShared.picker.backToAdmissions")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
        <div className="px-5 py-2 mt-2">
          <div className="relative max-w-md">
            <FiSearch className="w-4 h-4 text-gray-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("admShared.picker.searchPlaceholder")}
              className={searchInputClass}
              autoFocus
            />
          </div>
        </div>
        <DataTable
          columns={columns}
          data={filteredAdmissions}
          cardShow
          pageName={t("admShared.picker.tableName")}
          showSearchAndFilter={false}
          showGlobalSearch={false}
          loading={isFetching}
          notfound={
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <p className="text-sm font-semibold text-gray-700">
                {debouncedSearch
                  ? t("admShared.picker.emptyNoMatch")
                  : statusFilter
                  ? t("admShared.picker.emptyStatus", {
                      status: t(
                        `admission.status.${keySlug(statusFilter)}`,
                        { defaultValue: statusFilter }
                      ).toLowerCase(),
                    })
                  : t("admShared.picker.emptyAll")}
              </p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">
                {debouncedSearch
                  ? t("admShared.picker.emptyNoMatchHint")
                  : t("admShared.picker.emptyHint")}
              </p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default AdmissionSearchPicker;
