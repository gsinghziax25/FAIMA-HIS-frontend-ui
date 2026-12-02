"use client";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import { IoAddCircleOutline } from "react-icons/io5";
import { BsXCircle } from "react-icons/bs";
import { LayoutList, CalendarDays } from "lucide-react";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/Dialog";
import {
  ButtonTabs,
  ButtonTabsList,
  ButtonTabsTrigger,
  ButtonTabsContent,
} from "@/components/ui/button-tabs";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useDirection } from "@/context/DirectionContext";
import { showAlert } from "@/utils/sweetalert";
import { prepareAppointmentInvoice } from "@/utils/appointmentInvoice";
import { getAuthContext } from "@/hooks/useAuth";
import useDebounce from "@/hooks/useDebounce";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

import {
  useGetAllAppointmentsWithDetailsQuery,
  useBulkCancelAppointmentsMutation,
} from "@/features/api/appointmentApi";
import {
  useServiceMasterQuery,
  useSpecialityMasterQuery,
  useSubServiceMasterQuery,
} from "@/features/api/serviceMaster";
import { useLocationsQuery } from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import {
  useGetAppointmentTypeMasterQuery,
  useGetOPDAppointmentListQuery,
} from "@/features/api/opdMasterApi";
import { useWalkInCheckInMutation } from "@/features/api/opdWorkflowApi";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import { setMasterData } from "@/features/slices/masterSlice";

import RescheduleApp from "./components/RescheduleApp";
import AppointmentCalendarView from "./components/AppointmentCalendarView";
import ActionModal from "./components/ActionModal";
import AppointmentStats from "./components/AppointmentStats";
import AppointmentToolbar from "./components/AppointmentToolbar";
import { getAppointmentColumns } from "./components/appointmentColumns";
import { getWalkInColumns, mapWalkInRow } from "./components/WalkInColumns";
import WalkInAppointmentDialog from "../opdNurse/components/WalkInAppointmentDialog";
import {
  STATUS_MAP,
  EMPTY_FILTERS,
  STATUS_FILTER_TABS,
  isSelectable,
} from "./constants/appointmentFilters";

/* ================================================================
   Helpers
   ================================================================ */

/* Wall-clock "HH:mm[:ss]" -> localized 12h time (AM/PM follows UI language) */
const formatWallTime = (timeStr, lang) => {
  if (!timeStr) return "-";
  const [hours, minutes] = timeStr.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const parseDateLocal = (dateStr) => {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const capitalizeTitle = (name) =>
  name
    .trim()
    .replace(
      /^(mr|mrs|miss|dr)\b/i,
      (m) => m.charAt(0).toUpperCase() + m.slice(1).toLowerCase()
    );

/* ================================================================
   Tabs
   ================================================================ */
// Labels live in the dictionary under list.tabs.<id>
const TABS = ["all", "today", "upcoming", "completed", "cancelled", "walkin"];
const APPOINTMENT_TABS = TABS.filter((id) => id !== "walkin");

const buildTabParams = (tabId) => {
  switch (tabId) {
    case "today":
      return { TodayOnly: true, UpcomingOnly: false };
    case "upcoming":
      return { TodayOnly: false, UpcomingOnly: true };
    case "completed":
      return { TodayOnly: false, UpcomingOnly: false, StatusCode: 5 };
    case "cancelled":
      return { TodayOnly: false, UpcomingOnly: false, StatusCode: 6 };
    default:
      return { TodayOnly: false, UpcomingOnly: false };
  }
};

/* ================================================================
   Page
   ================================================================ */
const AppointmentCreationPage = () => {
  const t = useT("appointment");
  const tOpd = useT("opd");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { direction } = useDirection();
  const dispatch = useDispatch();
  const { userId, tenantId, entityId } = getAuthContext();
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const completedWalkIn = searchParams.get("walkIn");
  const completingWalkInRef = useRef(false);

  // Hand-off from the post-registration "Create walk-in visit" button: open the walk-in dialog with that patient preselected.
  const walkInPatientId = searchParams.get("walkInPatientId");
  const { data: walkInPatientRes } = usePatientByIdQuery(walkInPatientId, {
    skip: !walkInPatientId,
  });
  const [walkInInitialPatient, setWalkInInitialPatient] = useState(null);
  const walkInHandoffDoneRef = useRef(false);

  /* ---------- UI state ---------- */
  const [activeTab, setActiveTab] = useState(
    TABS.includes(tabFromUrl) ? tabFromUrl : "all"
  );
  const [viewMode, setViewMode] = useState("list"); // "list" | "calendar"
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState("month");
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [showWalkIn, setShowWalkIn] = useState(false);

  useEffect(() => {
    const patient = walkInPatientRes?.data ?? walkInPatientRes;
    if (!walkInPatientId || !patient?.id || walkInHandoffDoneRef.current)
      return;
    walkInHandoffDoneRef.current = true;
    setWalkInInitialPatient(patient);
    setShowWalkIn(true);
    router.replace("/dashboard/appointmentCreation?tab=walkin"); // drop the param so a refresh does not reopen the dialog
  }, [walkInPatientId, walkInPatientRes, router]);
  const [rescheduleModal, setRescheduleModal] = useState({
    open: false,
    row: null,
  });
  const [actionModal, setActionModal] = useState({
    open: false,
    type: null,
    row: null,
  });

  /* ---------- Search, filters, pagination ---------- */
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [pagination, setPagination] = useState({ PageNumber: 1, PageSize: 10 });

  const isWalkInTab = activeTab === "walkin";
  const showWalkInList = isWalkInTab && viewMode === "list";
  const showStatusFilter = STATUS_FILTER_TABS.has(activeTab);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, PageNumber: 1 }));
  }, [activeTab, debouncedSearch, filters]);

  const commonFilterParams = useMemo(
    () => ({
      LocationId: filters.location ?? undefined,
      ProviderId: filters.provider ?? undefined,
    }),
    [filters.location, filters.provider]
  );

  const apiParams = useMemo(
    () => ({
      PageNumber: pagination.PageNumber,
      PageSize: pagination.PageSize,
      SearchTerm: debouncedSearch || undefined,
      ...buildTabParams(activeTab),
      ...commonFilterParams,
      // only on tabs that don't already force a status
      ...(showStatusFilter &&
        filters.status != null && { StatusCode: filters.status }),
    }),
    [
      activeTab,
      pagination,
      debouncedSearch,
      commonFilterParams,
      showStatusFilter,
      filters.status,
    ]
  );

  const walkInParams = useMemo(
    () => ({
      PageNumber: pagination.PageNumber,
      PageSize: pagination.PageSize,
      SearchText: debouncedSearch || undefined,
      IsWalkIn: true,
      ...commonFilterParams,
    }),
    [pagination, debouncedSearch, commonFilterParams]
  );

  /* ---------- API ---------- */
  const {
    data: appointmentsData,
    isFetching: appointmentsLoading,
    error: appointmentsError,
    refetch: refetchAppointments,
  } = useGetAllAppointmentsWithDetailsQuery(apiParams, {
    refetchOnMountOrArgChange: true,
    skip: showWalkInList,
  });

  const {
    data: walkInData,
    isFetching: walkInLoading,
    refetch: refetchWalkIns,
  } = useGetOPDAppointmentListQuery(walkInParams, {
    skip: !showWalkInList,
    refetchOnMountOrArgChange: true,
  });

  // Refetch whichever list is mounted (refetching a skipped query throws)
  const refetchActiveList = showWalkInList
    ? refetchWalkIns
    : refetchAppointments;

  const [bulkCancelAppointments] = useBulkCancelAppointmentsMutation();
  const [walkInCheckIn, { isLoading: walkingIn }] = useWalkInCheckInMutation();
  const { data: appointmentTypes } = useGetAppointmentTypeMasterQuery();

  /* ---------- Master data → store (read by modals/child pages) ---------- */
  const { data: specialities } = useSpecialityMasterQuery();
  const { data: services } = useServiceMasterQuery();
  const { data: subServices } = useSubServiceMasterQuery();
  const { data: locations } = useLocationsQuery();
  const { data: clinicTypes } = useClinicTypesQuery();

  useEffect(() => {
    const masters = {
      specialities,
      services,
      subServices,
      locations,
      clinicTypes,
    };
    Object.entries(masters).forEach(([key, res]) => {
      if (res?.data) dispatch(setMasterData({ key, data: res.data }));
    });
  }, [specialities, services, subServices, locations, clinicTypes, dispatch]);

  const appointmentTypeOptions = useMemo(
    () =>
      (appointmentTypes?.data ?? [])
        .filter((item) => item.isActive)
        .map((type) => ({ label: type.name, value: type.id })),
    [appointmentTypes]
  );

  /* ---------- Rows ---------- */
  const enrichedData = useMemo(() => {
    const raw = appointmentsData?.data ?? appointmentsData ?? [];
    return raw.map((appt) => ({
      __raw: appt,
      __appointmentDay: parseDateLocal(appt.appointmentDate?.slice(0, 10)),
      id: appt.id,
      appointmentNumber: appt.appointmentNumber,
      name: capitalizeTitle(appt.patient?.patientName || ""),
      nameArabic: appt.patient?.patientNameArabic || null,
      phone: appt.patient?.contactNumber || "",
      appointmentDate: UtcToLocal(appt.appointmentDate, { showTime: false }),
      startTime: formatWallTime(appt.startTime, lang),
      endTime: formatWallTime(appt.endTime, lang),
      department: appt.speciality?.specialityName || "",
      doctor: appt.provider?.providerName || "",
      status: STATUS_MAP[appt.status] || "Unknown",
      patientId: appt.patientId,
      providerId: appt.providerId,
      specialityId: appt.specialityId,
      serviceId: appt.serviceId,
      subServiceId: appt.subServiceId,
      locationId: appt.locationId,
      notes: appt.notes,
      opdAppointment: appt.opdAppointment,
      subServiceName: appt.subService?.subServiceName || "",
      leadId: appt.leadId,
    }));
  }, [appointmentsData, lang]);

  const walkInRows = useMemo(() => {
    const list = Array.isArray(walkInData)
      ? walkInData
      : walkInData?.data ?? [];
    return list.map((appt) => mapWalkInRow(appt, tOpd, lang));
  }, [walkInData, tOpd, lang]);

  /* ---------- Pagination configs ---------- */
  const paginationConfig = {
    pageNumber: pagination.PageNumber,
    pageSize: pagination.PageSize,
    totalRecords: appointmentsData?.totalRecords,
    totalPages: appointmentsData?.totalPages,
    hasPreviousPage: appointmentsData?.hasPreviousPage,
    hasNextPage: appointmentsData?.hasNextPage,
    onPageChange: (page) =>
      setPagination((prev) => ({ ...prev, PageNumber: page })),
    onPageSizeChange: (size) =>
      setPagination({ PageNumber: 1, PageSize: size }),
  };

  const walkInTotalRecords = walkInData?.totalRecords || walkInData?.total || 0;
  const walkInTotalPages =
    walkInData?.totalPages ||
    Math.ceil(walkInTotalRecords / pagination.PageSize);
  const walkInPaginationConfig = {
    ...paginationConfig,
    totalRecords: walkInTotalRecords,
    totalPages: walkInTotalPages,
    hasPreviousPage: pagination.PageNumber > 1,
    hasNextPage: pagination.PageNumber < walkInTotalPages,
  };

  /* ---------- Handlers ---------- */
  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    setSelectedPatients([]);
  }, []);

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value === "" ? null : value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setSearchText("");
  }, []);

  const openActionModal = useCallback((type, row) => {
    setActionModal({ open: true, type, row });
  }, []);

  const closeActionModal = useCallback(() => {
    setActionModal({ open: false, type: null, row: null });
  }, []);

  const handleSelectAll = useCallback(
    (e) => {
      const pageIds = enrichedData.map((p) => p.id);
      if (e.target.checked) {
        // const selectable = enrichedData
        //   .filter((p) => p.status !== "Cancelled")
        //   .map((p) => p.id);
        const selectable = enrichedData.filter(isSelectable).map((p) => p.id);
        setSelectedPatients((prev) => [...new Set([...prev, ...selectable])]);
      } else {
        const toRemove = new Set(pageIds);
        setSelectedPatients((prev) => prev.filter((id) => !toRemove.has(id)));
      }
    },
    [enrichedData]
  );

  const handleSelectRow = useCallback((rowId, checked) => {
    setSelectedPatients((prev) =>
      checked
        ? prev.includes(rowId)
          ? prev
          : [...prev, rowId]
        : prev.filter((id) => id !== rowId)
    );
  }, []);

  const handleWalkInSubmit = (payload) => {
    const flowId = crypto.randomUUID();
    sessionStorage.setItem(
      "pendingWalkIn",
      JSON.stringify({ flowId, payload })
    );
    sessionStorage.setItem("appointmentResponse", JSON.stringify(payload));
    sessionStorage.setItem("isAppointmentBooked", "true");
    setShowWalkIn(false);
    router.push(`/dashboard/invoiceCreation/create?walkIn=${flowId}`);
  };

  useEffect(() => {
    if (!completedWalkIn || completingWalkInRef.current) return;
    const stored = sessionStorage.getItem("pendingWalkIn");
    if (!stored) return;
    let pending;
    try {
      pending = JSON.parse(stored);
    } catch {
      return;
    }
    if (pending.flowId !== completedWalkIn || !pending.invoiceSaved) return;
    completingWalkInRef.current = true;

    const completeWalkIn = async () => {
      try {
        const result = await walkInCheckIn({
          ...pending.payload,
          tenantId,
          entityId,
          checkedInBy: userId,
          checkInTime: new Date().toISOString(),
        }).unwrap();

        if (result?.success === false) {
          throw { data: { message: result.message } };
        }
        sessionStorage.removeItem("pendingWalkIn");
        router.replace("/dashboard/appointmentCreation?tab=walkin");

        const token =
          result?.data?.tokenNumber ?? result?.tokenNumber ?? t("columns.na");
        setShowWalkIn(false);
        await Swal.fire({
          icon: "success",
          title: t("list.walkInResult.success", { token }),
          confirmButtonColor: "#446986",
        });
        refetchActiveList();
      } catch (error) {
        setShowWalkIn(false);
        Swal.fire({
          icon: "error",
          title: t("list.walkInResult.failedTitle"),
          text: error?.data?.message || t("list.walkInResult.failedFallback"),
          confirmButtonColor: "#446986",
        });
      }
    };
    void completeWalkIn();
  }, [
    completedWalkIn,
    walkInCheckIn,
    tenantId,
    entityId,
    userId,
    t,
    router,
    refetchActiveList,
  ]);

  const handleBulkCancel = useCallback(async () => {
    if (selectedPatients.length === 0) {
      return showAlert("error", t("list.toast.selectAtLeastOne"));
    }

    const result = await Swal.fire({
      title: t("list.bulkCancel.title"),
      html: `
      <div class="text-start">
        <p class="mb-4">${t("list.bulkCancel.body", {
          count: selectedPatients.length,
        })}</p>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          ${t(
            "list.bulkCancel.reasonLabel"
          )} <span class="text-red-500">*</span>
        </label>
        <textarea
          id="bulk-cancel-reason"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-[#446986]"
          placeholder="${t("list.bulkCancel.reasonPlaceholder")}"
          rows="4"
        ></textarea>
      </div>
    `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#94a3b8",
      confirmButtonText: t("list.bulkCancel.confirm"),
      cancelButtonText: t("list.bulkCancel.keep"),
      preConfirm: () => {
        const reason = document.getElementById("bulk-cancel-reason").value;
        if (!reason?.trim()) {
          Swal.showValidationMessage(t("list.bulkCancel.reasonRequired"));
          return false;
        }
        return reason;
      },
    });

    if (!result.isConfirmed) return;

    try {
      await bulkCancelAppointments({
        appointmentIds: selectedPatients,
        cancellationReason: result.value,
      }).unwrap();
      showAlert(
        "success",
        t("list.toast.cancelledSuccess", { count: selectedPatients.length })
      );
      setSelectedPatients([]);
      refetchAppointments();
    } catch (err) {
      showAlert("error", err?.data?.message || t("list.toast.cancelFailed"));
    }
  }, [selectedPatients, bulkCancelAppointments, refetchAppointments, t]);

  const handleDownloadInvoice = useCallback(
    (row) => {
      const invoice = row?.__raw?.invoice || row?.invoice;
      const invoiceId =
        invoice?.id ||
        invoice?.invoiceId ||
        row?.invoiceId ||
        row?.__raw?.invoiceId;

      if (!invoiceId) {
        showAlert("error", t("list.toast.invoiceNotFound"));
        return;
      }
      router.push(`/dashboard/invoiceView?InvoiceId=${invoiceId}`);
    },
    [router, t]
  );

  const handleGenerateInvoice = useCallback(
    (row) => {
      prepareAppointmentInvoice(row);
      router.push("/dashboard/invoiceCreation/create");
    },
    [router]
  );

  /* ---------- Columns ---------- */
  const columns = useMemo(
    () =>
      getAppointmentColumns({
        paginatedData: enrichedData,
        selectedPatients,
        handleSelectAll,
        handleSelectRow,
        router,
        openActionModal,
        handleDownloadInvoice,
        handleGenerateInvoice,
        setRescheduleModal,
        t,
        direction,
      }),
    [
      enrichedData,
      selectedPatients,
      handleSelectAll,
      handleSelectRow,
      router,
      openActionModal,
      handleDownloadInvoice,
      handleGenerateInvoice,
      t,
      direction,
    ]
  );

  const walkInColumns = useMemo(
    () => getWalkInColumns({ router, t: tOpd, direction }),
    [router, tOpd, direction]
  );

  /* ---------- Error state ---------- */
  if (appointmentsError) {
    return (
      <div
        className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-80px)] mt-18 w-full flex items-center justify-center"
        dir={direction}
      >
        <p className="text-center text-red-600">{t("list.loadError")}</p>
      </div>
    );
  }

  const viewToggleClass = (mode) =>
    `flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition ${
      viewMode === mode
        ? "bg-red-500 text-white"
        : "text-gray-600 hover:bg-gray-50"
    }`;

  return (
    <div
      className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-80px)] mt-18 w-full"
      dir={direction}
    >
      <div className="w-full grid grid-cols-1">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold uppercase text-gray-700">
              {t("list.title")}
            </h2>
            <p className="text-gray-500">{t("list.subtitle")}</p>
          </div>

          <div className="flex gap-3 items-center w-full sm:w-auto">
            {/* View toggle */}
            <div className="flex rounded-lg border border-gray-300 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title={t("list.viewListTitle")}
                className={viewToggleClass("list")}
              >
                <LayoutList className="h-4 w-4" />
                {t("list.viewList")}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                title={t("list.viewCalendarTitle")}
                className={viewToggleClass("calendar")}
              >
                <CalendarDays className="h-4 w-4" />
                {t("list.viewCalendar")}
              </button>
            </div>

            {/* Bulk cancel */}
            {selectedPatients.length > 0 && (
              <>
                <Button
                  onClick={handleBulkCancel}
                  variant="danger"
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <BsXCircle className="w-4 h-4 me-2" />
                  {t("list.cancelSelected", { total: selectedPatients.length })}
                </Button>
                <Button
                  onClick={() => setSelectedPatients([])}
                  variant="outline"
                  className="border-gray-300"
                >
                  {t("list.clearSelection")}
                </Button>
              </>
            )}

            <Button variant="danger" onClick={() => setShowWalkIn(true)}>
              <IoAddCircleOutline />
              {t("list.walkIn")}
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                router.push("/dashboard/appointmentCreation/addNew")
              }
              icon={<IoAddCircleOutline size={20} />}
            >
              {t("list.add")}
            </Button>
          </div>
        </div>

        <AppointmentStats
          t={t}
          activeTab={activeTab}
          onSelectTab={handleTabChange}
        />

        {viewMode === "calendar" ? (
          <AppointmentCalendarView
            appointments={enrichedData}
            date={calendarDate}
            onDateChange={setCalendarDate}
            view={calendarView}
            onViewChange={setCalendarView}
            onSelectAppointment={(row) =>
              router.push(`/dashboard/appointmentCreation/${row.id}`)
            }
          />
        ) : (
          <>
            <AppointmentToolbar
              t={t}
              search={searchText}
              onSearchChange={setSearchText}
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              showStatus={showStatusFilter}
            />

            <div className="flex flex-col bg-white pt-2 rounded-lg overflow-hidden border">
              <ButtonTabs
                value={activeTab}
                onValueChange={handleTabChange}
                className="gap-0"
                dir={direction}
              >
                <div className="px-2 mb-2">
                  <ButtonTabsList>
                    {TABS.map((id) => (
                      <ButtonTabsTrigger key={id} value={id}>
                        {t(`list.tabs.${id}`)}
                      </ButtonTabsTrigger>
                    ))}
                  </ButtonTabsList>
                </div>

                {APPOINTMENT_TABS.map((id) => (
                  <ButtonTabsContent key={id} value={id}>
                    <DataTable
                      height="auto"
                      columns={columns}
                      data={enrichedData}
                      notfound={t("list.noAppointments")}
                      pageName={t("list.tableName")}
                      showSearchAndFilter={false}
                      showGlobalSearch={false}
                      loading={appointmentsLoading}
                      pagination={paginationConfig}
                      cardShow
                    />
                  </ButtonTabsContent>
                ))}

                <ButtonTabsContent value="walkin">
                  <DataTable
                    height="auto"
                    columns={walkInColumns}
                    data={walkInRows}
                    notfound={t("list.noAppointments")}
                    pageName={t("list.tableName")}
                    showSearchAndFilter={false}
                    showGlobalSearch={false}
                    loading={walkInLoading}
                    pagination={walkInPaginationConfig}
                  />
                </ButtonTabsContent>
              </ButtonTabs>
            </div>
          </>
        )}
      </div>

      {actionModal.open && (
        <ActionModal
          type={actionModal.type}
          row={actionModal.row}
          onClose={closeActionModal}
          onSuccess={refetchAppointments}
          appointmentTypeOptions={appointmentTypeOptions}
        />
      )}

      <RescheduleApp
        isOpen={rescheduleModal.open}
        row={rescheduleModal.row}
        onClose={() => setRescheduleModal({ open: false, row: null })}
      />

      <Dialog open={showWalkIn} onOpenChange={setShowWalkIn}>
        <WalkInAppointmentDialog
          appointmentsData={appointmentsData}
          initialPatient={walkInInitialPatient}
          onSubmit={handleWalkInSubmit}
          isSubmitting={walkingIn}
        />
      </Dialog>
    </div>
  );
};

export default AppointmentCreationPage;
