"use client";
import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import { usePatientsQuery } from "@/features/api/patientApi";
import { useGetOPDAppointmentListQuery } from "@/features/api/opdMasterApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { getDoctorColumns } from "./constants";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { X, Filter } from "lucide-react";
import { FiSearch } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import FilterDialog from "@/components/customFilter/FilterDialog";
import IncomingReferrals from "./IncomingReferrals";
import IncomingHandoffs from "./IncomingHandoffs";
import DoctorInboxBadge from "../doctorInbox/components/DoctorInboxBadge";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import PageWrapper from "@/components/layout/PageWrapper";
import { getAuthContext } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale, timeLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { useDirection } from "@/context/DirectionContext";

const STATUS_MAP = {
  1: "Scheduled",
  2: "Confirmed",
  3: "Checked In",
  4: "In Progress",
  5: "Completed",
  6: "Cancelled",
  7: "Rescheduled",
  8: "No Show",
};

const STATUS_OPTIONS = [
  { label: "Confirmed", value: 2 },
  { label: "Checked In", value: 3 },
  { label: "In Progress", value: 4 },
  { label: "Completed", value: 5 },
];

const formatAppointmentTime = (time, lang) => {
  if (!time) return "-";
  const [h = "0", m = "0"] = time.split(".")[0].split(":");

  // Fixed UTC date + UTC formatting = no timezone shift, just locale formatting
  const d = new Date(Date.UTC(1970, 0, 1, Number(h), Number(m)));

  return new Intl.DateTimeFormat(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(d);
};

const normalizeList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  return [];
};

const formatDate = (date) => {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// ── session storage helpers ───
const STORAGE_KEY = "opd-doctor-filters";
const storage = typeof window !== "undefined" ? window.sessionStorage : null;

const getTodayRange = () => {
  const today = new Date();
  return { from: today, to: today, fromTime: "00:00", toTime: "23:59" };
};

const getSavedFilters = () => {
  if (typeof window === "undefined") return {};
  const saved = storage?.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : {};
};

const getInitialDateRange = (saved) => {
  if (!saved?.dateRange) return getTodayRange();
  return {
    ...saved.dateRange,
    from: saved.dateRange.from ? new Date(saved.dateRange.from) : null,
    to: saved.dateRange.to ? new Date(saved.dateRange.to) : null,
  };
};

const OpdDoctor = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const { providerMasterId, role } = getAuthContext();
  const router = useRouter();
  const [selectedPatients, setSelectedPatients] = useState([]);

  const savedFilters = useMemo(() => getSavedFilters(), []);

  const filterRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [queryParams, setQueryParams] = useState(
    savedFilters.queryParams || {}
  );

  const {
    searchPagination,
    setSearchPagination,
    handleSearchChange,
    getPaginationProps,
  } = useDataTablePagination();

  const [dateRange, setDateRange] = useState(() =>
    getInitialDateRange(savedFilters)
  );

  // restore saved search term once on mount (hook owns the state, so we push into it)
  useEffect(() => {
    if (savedFilters.searchTerm) {
      setSearchPagination((prev) => ({
        ...prev,
        searchTerm: savedFilters.searchTerm,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const today = new Date();
  const isTodayRange =
    dateRange?.from &&
    dateRange?.to &&
    formatDate(dateRange.from) === formatDate(today) &&
    formatDate(dateRange.to) === formatDate(today);

  const hasActiveFilters =
    (searchPagination.searchTerm ?? "").trim() !== "" ||
    Object.keys(queryParams).length > 0 ||
    !isTodayRange;

  // persist on change
  useEffect(() => {
    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({
        searchTerm: searchPagination.searchTerm || "",
        queryParams,
        dateRange: {
          ...dateRange,
          from: dateRange.from?.toISOString() || null,
          to: dateRange.to?.toISOString() || null,
        },
      })
    );
  }, [searchPagination.searchTerm, queryParams, dateRange]);

  const filters = useMemo(
    () => ({
      SearchText: searchPagination.searchTerm || "",
      FromDate: dateRange?.from ? formatDate(dateRange.from) : "",
      ToDate: dateRange?.to ? formatDate(dateRange.to) : "",
      ...(role === "Doctor" && providerMasterId
        ? { ProviderId: providerMasterId }
        : {}),
      ...queryParams,
    }),
    [
      searchPagination.searchTerm,
      dateRange,
      queryParams,
      role,
      providerMasterId,
    ]
  );

  const apiParams = {
    ...filters,
    ...searchPagination,
  };

  const { data: patientsResponse } = usePatientsQuery();
  const { data: appointmentsResponse, isLoading: isDoctorLoading } =
    useGetOPDAppointmentListQuery(apiParams, { pollingInterval: 30000 });
  const { data: providersResponse } = useDoctorsQuery();

  const providers = useMemo(() => {
    if (Array.isArray(providersResponse)) return providersResponse;
    if (Array.isArray(providersResponse?.data)) return providersResponse.data;
    return [];
  }, [providersResponse]);

  const providerOptions = useMemo(
    () =>
      providers?.map((doctor) => ({
        label: doctor.providerName,
        value: doctor.id,
      })) || [],
    [providers]
  );

  // Option values (status codes) go to the API; only the labels are translated.
  const statusOptions = useMemo(
    () =>
      STATUS_OPTIONS.map((o) => ({
        ...o,
        label: t(`doctorList.status.${keySlug(o.label)}`, {
          defaultValue: o.label,
        }),
      })),
    [t]
  );

  const filterFields = useMemo(
    () => [
      {
        type: "select",
        name: "ProviderId",
        label: t("doctorList.filters.provider"),
        placeholder: t("doctorList.filters.selectProvider"),
        options: providerOptions,
      },
      {
        type: "select",
        name: "Statuses",
        label: t("doctorList.filters.status"),
        placeholder: t("doctorList.filters.selectStatus"),
        options: statusOptions,
      },
    ],
    [providerOptions, statusOptions, t]
  );

  const tableData = useMemo(() => {
    const appointments = normalizeList(appointmentsResponse);

    return appointments.map((appt) => {
      const provider = appt?.provider?.providerName;
      const LastVisitdate = appt?.opVisit?.visitDate
        ? new Date(appt.opVisit.visitDate).toLocaleDateString(
            dateLocale(lang),
            {
              year: "numeric",
              month: "long",
              day: "numeric",
            }
          )
        : "-";
      const appointment = appt.appointment || appt.appointmentDetails || appt;

      return {
        ...appt,
        id: appt.appointmentId || appt.AppointmentId || appointment.id,
        appointmentNo: appt.appointmentNo,
        opdAppointmentId: appt.opVisit?.id,
        OPDAppointmentId: appt.id,
        patientId: appt?.patient?.id,
        name: appt?.patient?.patientName,
        nameArabic: appt?.patient?.patientNameArabic,
        contactNumber: appt?.patient?.contactNumber,
        date: appt?.appointmentDate
          ? new Date(
              `${appt.appointmentDate.split("T")[0]}T${appt.appointmentTime}`
            ).toLocaleDateString(dateLocale(lang), {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          : undefined,
        diagnose:
          appt.reasonForVisit ||
          appointment.reasonForVisit ||
          appt.reason ||
          "-",
        status: appt?.status,
        // finalStatus: STATUS_MAP[appt?.status],
        finalStatus:
          (appt?.status === 4 &&
            appt?.opVisit?.visitStatus === "Consultation Completed") ||
          appt?.opVisit?.visitStatus === "Completed"
            ? "Consultation Completed"
            : STATUS_MAP[appt?.status],
        provider: provider || "-",
        LastVisitdate,
        // time: appt.appointmentTime
        //   ? formatAppointmentTime(
        //       appt.appointmentDate,
        //       appt.appointmentTime,
        //       lang
        //     )
        //   : "-",
        time: appt.appointmentTime
          ? formatAppointmentTime(appt.appointmentTime, lang)
          : "-",
        appointmentType: appt?.appointmentType?.name ?? "_",
        isWalkIn: appt?.isWalkIn === true,
        visitNumber: appt?.opVisit?.visitNumber ?? null,
      };
    });
  }, [appointmentsResponse, patientsResponse, lang]);

  const doctorColumns = getDoctorColumns(
    selectedPatients,
    tableData,
    setSelectedPatients,
    router,
    t
  );

  const handleResetFilters = () => {
    storage?.removeItem(STORAGE_KEY);
    setSearchPagination((prev) => ({
      ...prev,
      pageNumber: 1,
      searchTerm: "",
    }));
    setQueryParams({});
    setDateRange(getTodayRange());
  };

  const handleApply = useCallback(
    (values) => {
      setQueryParams(values);
      setSearchPagination((prev) => ({ ...prev, pageNumber: 1 }));
    },
    [setSearchPagination]
  );

  const handleReset = useCallback(
    (emptyValues) => {
      setQueryParams(emptyValues);
      setSearchPagination((prev) => ({ ...prev, pageNumber: 1 }));
    },
    [setSearchPagination]
  );

  return (
    <PageWrapper>
      <div className="flex flex-col md:flex-row justify-between items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-700 uppercase">
          {t("doctorList.title")}
        </h1>
        <DoctorInboxBadge />
      </div>

      <Tabs defaultValue="appointments" className="mt-2" dir={direction}>
        <TabsList>
          <TabsTrigger value="appointments">
            {t("doctorList.tabs.appointments")}
          </TabsTrigger>
          <TabsTrigger value="referrals">
            {t("doctorList.tabs.referrals")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="appointments">
          <div className="flex flex-col bg-white gap-3 mt-2 rounded-lg overflow-hidden border">
            <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
              {/* Left Section — search */}
              <div className="relative w-full md:w-72">
                <div className="relative">
                  <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={searchPagination.searchTerm || ""}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={t("doctorList.searchPlaceholder")}
                    className="ps-9"
                  />
                </div>
              </div>

              {/* Right Section — date range, reset, filter */}
              <div className="flex items-end gap-2">
                <div className="w-full">
                  <DateTimeRangePicker
                    value={dateRange}
                    onChange={(selectedRange) => {
                      setDateRange(selectedRange);
                      setSearchPagination((prev) => ({
                        ...prev,
                        pageNumber: 1,
                      }));
                    }}
                    showTime={false}
                    showPresets={true}
                    placeholder={t("doctorList.dateRangePlaceholder")}
                    maxDate={new Date()}
                  />
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 h-10 px-2.5 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <X size={16} />
                    {t("common.reset")}
                  </button>
                )}

                <button
                  ref={triggerRef}
                  type="button"
                  onClick={() => setOpen(true)}
                  className="relative px-4 py-2.5 rounded-md flex items-center justify-center border border-gray-300 bg-white hover:bg-gray-50"
                  aria-label={t("doctorList.openFilters")}
                >
                  <Filter className="w-4 h-4" />
                  {filterRef.current?.activeFilterCount > 0 && (
                    <span className="absolute -top-1 -end-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                      {filterRef.current.activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <DataTable
              columns={doctorColumns}
              data={tableData}
              height="auto"
              pageName={t("doctorList.tableName")}
              cardShow={true}
              showSearchAndFilter={false}
              showGlobalSearch={false}
              pagination={getPaginationProps(appointmentsResponse)}
              loading={isDoctorLoading}
            />
          </div>

          <FilterDialog
            ref={filterRef}
            fields={filterFields}
            open={open}
            onOpenChange={setOpen}
            onApply={handleApply}
            onReset={handleReset}
            anchorRef={triggerRef}
            side="bottom"
            align="end"
          />
        </TabsContent>
        <TabsContent value="referrals">
          <IncomingReferrals />
          <IncomingHandoffs />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
};

export default OpdDoctor;
