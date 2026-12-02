// "use client";
// import React, { useState, useMemo, useCallback } from "react";
// import { useRouter } from "next/navigation";
// import Swal from "sweetalert2";
// import { FaUserPlus } from "react-icons/fa6";
// import { FiSearch } from "react-icons/fi";

// import DataTable from "@/components/reuseableComponents/DataTable";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import Select from "@/components/ui/Select";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
//   DialogTrigger,
// } from "@/components/ui/Dialog";

// import { useMarkNoShowMutation as useApptMarkNoShow } from "@/features/api/appointmentApi";
// import {
//   useCheckInPatientMutation,
//   useWalkInCheckInMutation,
//   useAssignRoomMutation,
//   useHoldVisitMutation,
//   useResumeVisitMutation,
//   useMarkLwbsMutation,
//   useMarkLeftBeforeCompletionMutation,
//   useCancelVisitMutation,
// } from "@/features/api/opdWorkflowApi";
// import {
//   useGetAppointmentTypeMasterQuery,
//   useGetRoomMasterQuery,
// } from "@/features/api/opdMasterApi";
// import { useDoctorsQuery } from "@/features/api/doctorApi";
// import { getAuthContext } from "@/hooks/useAuth";
// import AppointmentColumns from "./components/AppointmentColumns";
// import { useGetOPDAppointmentListQuery } from "@/features/api/opdMasterApi";
// import TimeConvert from "@/components/helper/TimeConverter";
// import DateTimeRangePicker from "@/components/DateTimeRangePicker";
// import { X } from "lucide-react";
// import { useRef } from "react";
// import FilterDialog from "@/components/customFilter/FilterDialog";
// import { Filter } from "lucide-react";
// import { useEffect } from "react";
// import { CalendarCheck2 } from "lucide-react";
// // import WalkInAppointmentDialog from "./components/WalkInAppointmentDialog";
// import { useDataTablePagination } from "@/hooks/useDataTablePagination";
// import { useT } from "@/lib/i18n/useT";
// import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

// const STATUS_MAPS = {
//   1: "Scheduled",
//   2: "Confirmed",
//   3: "Checked In",
//   4: "In Progress",
//   5: "Completed",
//   6: "Cancelled",
//   7: "Rescheduled",
//   8: "No Show",
// };

// const formatAppointmentTime = (time, lang) => {
//   if (!time) return "-";
//   const [h = "0", m = "0"] = time.split(".")[0].split(":");

//   // Fixed UTC date + UTC formatting = no timezone shift, just locale formatting
//   const d = new Date(Date.UTC(1970, 0, 1, Number(h), Number(m)));

//   return new Intl.DateTimeFormat(timeLocale(lang), {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//     timeZone: "UTC",
//   }).format(d);
// };

// const formatDate = (date) => {
//   const y = date.getFullYear();
//   const m = String(date.getMonth() + 1).padStart(2, "0");
//   const d = String(date.getDate()).padStart(2, "0");
//   return `${y}-${m}-${d}`;
// };

// const getTodayRange = () => {
//   const today = new Date();

//   return {
//     from: today,
//     to: today,
//     fromTime: "00:00",
//     toTime: "23:59",
//   };
// };

// const STORAGE_KEY = "opd-nurse-filters";
// const storage = typeof window !== "undefined" ? window.sessionStorage : null;

// const getInitialDateRange = () => {
//   if (typeof window === "undefined") return getTodayRange();
//   const saved = storage?.getItem(STORAGE_KEY);

//   if (!saved) return getTodayRange();
//   const parsed = JSON.parse(saved);
//   if (!parsed.dateRange) return getTodayRange();

//   return {
//     ...parsed.dateRange,
//     from: parsed.dateRange.from ? new Date(parsed.dateRange.from) : null,
//     to: parsed.dateRange.to ? new Date(parsed.dateRange.to) : null,
//   };
// };
// 0;

// // ── main component ───
// const getSavedFilters = () => {
//   if (typeof window === "undefined") return {};

//   const saved = storage?.getItem(STORAGE_KEY);

//   return saved ? JSON.parse(saved) : {};
// };

// const OpdNurse = () => {
//   const t = useT("opd");
//   const { lang } = useLocaleFormat();
//   const router = useRouter();

//   const savedFilters = getSavedFilters();

//   const filterRef = useRef(null);
//   const triggerRef = useRef(null);
//   const [open, setOpen] = useState(false);
//   const [queryParams, setQueryParams] = useState(
//     savedFilters.queryParams || {}
//   );
//   const { userId, tenantId, entityId } = getAuthContext();

//   const [searchInput, setSearchInput] = useState("");
//   const [dateRange, setDateRange] = useState(getInitialDateRange);

//   const today = new Date();

//   const {
//     searchPagination,
//     handleSearchChange,
//     setSearchPagination,
//     getPaginationProps,
//   } = useDataTablePagination();

//   useEffect(() => {
//     setSearchInput(searchPagination.searchTerm || "");
//   }, []);

//   const isTodayRange =
//     dateRange?.from &&
//     dateRange?.to &&
//     formatDate(dateRange.from) === formatDate(today) &&
//     formatDate(dateRange.to) === formatDate(today);

//   const hasActiveFilters = Object.keys(queryParams).length > 0 || !isTodayRange;

//   useEffect(() => {
//     storage?.setItem(
//       STORAGE_KEY,
//       JSON.stringify({
//         queryParams,
//         dateRange: {
//           ...dateRange,
//           from: dateRange.from?.toISOString() || null,
//           to: dateRange.to?.toISOString() || null,
//         },
//       })
//     );
//   }, [queryParams, dateRange]);

//   const apiParams = useMemo(
//     () => ({
//       ...searchPagination,
//       SearchText: searchPagination.searchTerm || "",
//       FromDate: dateRange?.from ? formatDate(dateRange.from) : "",
//       ToDate: dateRange?.to ? formatDate(dateRange.to) : "",
//       ...queryParams,
//     }),
//     [searchPagination, dateRange, queryParams]
//   );

//   const handleResetFilters = () => {
//     storage?.removeItem(STORAGE_KEY);

//     setSearchInput("");
//     setQueryParams({});
//     setDateRange(getTodayRange());

//     setSearchPagination((prev) => ({
//       ...prev,
//       pageNumber: 1,
//       searchTerm: "",
//     }));
//   };

//   // ── API call ───
//   const {
//     data: appointmentsResponse,
//     isLoading,
//     refetch: refetchAppointments,
//   } = useGetOPDAppointmentListQuery(apiParams);

//   const { data: providersResponse } = useDoctorsQuery();

//   const [selectedPatients, setSelectedPatients] = useState([]);
//   const [showWalkIn, setShowWalkIn] = useState(false);

//   // ── Assign Room dialog state ───
//   const [assignRoomOpen, setAssignRoomOpen] = useState(false);
//   const [assignRoomRow, setAssignRoomRow] = useState(null);
//   const [selectedRoomId, setSelectedRoomId] = useState(null);
//   const [isAssigningRoom, setIsAssigningRoom] = useState(false);

//   const { data: appointmentType } = useGetAppointmentTypeMasterQuery();
//   const [checkInPatient, { isLoading: checkingIn }] =
//     useCheckInPatientMutation();
//   const [markNoShow] = useApptMarkNoShow();
//   const [walkInCheckIn, { isLoading: walkingIn }] = useWalkInCheckInMutation();

//   // Handle both wrapped { data: [...] } and direct array responses
//   const providers = useMemo(() => {
//     if (Array.isArray(providersResponse)) return providersResponse;
//     if (Array.isArray(providersResponse?.data)) return providersResponse.data;
//     return [];
//   }, [providersResponse]);

//   const providerOptions = useMemo(() => {
//     return (
//       providers?.map((doctor) => ({
//         label: doctor.providerName,
//         value: doctor.id,
//       })) || []
//     );
//   }, [providers]);

//   const appointmentTypeOptions =
//     appointmentType?.data
//       ?.filter((item) => item.isActive)
//       .map((app) => ({
//         value: app.id,
//         label: app?.name,
//       })) || [];

//   // ── Map new API response into table rows ───
//   const patientData = useMemo(() => {
//     const appointments = Array.isArray(appointmentsResponse)
//       ? appointmentsResponse
//       : appointmentsResponse?.data ?? [];

//     return appointments.map((appt) => ({
//       ...appt,
//       id: appt.id,
//       patientId: appt.patientId,
//       generalAppointmentId: appt?.appointmentId,
//       appointmentNo: appt.appointmentNo ?? "-",
//       name: appt.patient?.patientName ?? t("nurseList.unknownPatient"),
//       nameArabic: appt.patient?.patientNameArabic,
//       contactNumber: appt.patient?.contactNumber ?? "-",
//       providerName: appt.provider?.providerName ?? "-",
//       providerTypeName: appt.provider?.providerTypeName ?? "-",
//       departmentId: appt?.departmentId ?? null,
//       departmentName: appt.department?.specialityName ?? "-",
//       appointmentTypeName: appt.appointmentType?.name ?? "-",
//       date: appt.appointmentDate
//         ? // ? new Date(appt.appointmentDate).toLocaleDateString("en-GB")
//           TimeConvert({ utcDateTime: appt.appointmentDate })
//         : "-",
//       time: appt.appointmentTime
//         ? formatAppointmentTime(appt.appointmentTime, lang)
//         : "-",
//       reason: appt.reason ?? "-",
//       statusCode: STATUS_MAPS[appt.status] ?? "-",
//       // visitStatus: appt.opVisit?.visitStatus ?? null,
//       visitStatus:
//         appt.opVisit?.visitStatus === "Completed"
//           ? "Consultation Completed"
//           : appt.opVisit?.visitStatus ?? null,
//       isVIP: appt.patient?.isVIP ?? false,
//       isConfidential: appt.patient?.isConfidential ?? false,
//       isWalkIn: appt.isWalkIn,
//       providerId: appt.providerId,
//       opVisitId: appt?.opVisit?.id ?? null,
//       visitNumber: appt?.opVisit?.visitNumber ?? null,
//       appointmentType: appt.appointmentType?.name ?? "_",
//     }));
//   }, [appointmentsResponse, t, lang]);

//   const handleCheckIn = useCallback(
//     async (row) => {
//       try {
//         const result = await checkInPatient({
//           appointmentId: row?.id,
//           patientId: row.patientId,
//           providerId: row.providerId,
//           reasonForVisit: row.reason,
//           departmentId: row.departmentId,
//           checkInTime: new Date().toISOString(),
//           checkedInBy: userId,
//           tenantId,
//           entityId,
//         }).unwrap();
//         const token =
//           result?.data?.tokenNumber ?? result?.tokenNumber ?? t("nurseList.na");
//         const waitTime =
//           result?.data?.estimatedWaitTime ?? result?.estimatedWaitTime ?? "—";
//         Swal.fire({
//           icon: "success",
//           title: t("nurseList.swal.checkIn.success", { token }),
//           text: t("nurseList.swal.checkIn.created", { wait: waitTime }),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//         refetchAppointments();
//       } catch (error) {
//         const errorMessage =
//           error?.data?.message ||
//           error?.message ||
//           t("nurseList.swal.checkIn.failed");

//         Swal.fire({
//           icon: "error",
//           text: errorMessage,
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//       }
//     },
//     [checkInPatient, userId, tenantId, entityId, refetchAppointments, t]
//   );

//   const handleNoShow = useCallback(
//     async (row) => {
//       if (!row?.generalAppointmentId) {
//         Swal.fire({
//           icon: "warning",
//           text: t("nurseList.swal.noShow.notApplicable"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//         return;
//       }
//       const { isConfirmed } = await Swal.fire({
//         title: t("nurseList.swal.noShow.title"),
//         text: t("nurseList.swal.noShow.text", {
//           name: row?.patient?.patientName,
//         }),
//         showCancelButton: true,
//         confirmButtonColor: "#446986",
//         cancelButtonColor: "#D9D9D9",
//         confirmButtonText: t("nurseList.swal.noShow.confirm"),
//         cancelButtonText: t("common.cancel"),
//       });
//       if (!isConfirmed) return;
//       try {
//         await markNoShow(row?.generalAppointmentId).unwrap();
//         Swal.fire({
//           icon: "success",
//           text: t("nurseList.swal.noShow.success"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//         refetchAppointments();
//       } catch {
//         Swal.fire({
//           icon: "error",
//           text: t("nurseList.swal.noShow.failed"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//       }
//     },
//     [markNoShow, refetchAppointments, t]
//   );

//   const handleWalkInSubmit = async (payload) => {
//     const finalPayload = {
//       ...payload,
//       tenantId,
//       entityId,
//       checkInTime: new Date().toISOString(),
//       checkedInBy: userId,
//     };
//     try {
//       const result = await walkInCheckIn(finalPayload).unwrap();
//       const token =
//         result?.data?.tokenNumber ?? result?.tokenNumber ?? t("nurseList.na");
//       setShowWalkIn(false);
//       Swal.fire({
//         icon: "success",
//         title: t("nurseList.swal.walkIn.success", { token }),
//         confirmButtonText: t("nurseList.swal.ok"),
//         confirmButtonColor: "#446986",
//       });
//       refetchAppointments();
//     } catch (error) {
//       setShowWalkIn(false);
//       document.activeElement?.blur();

//       await Swal.fire({
//         icon: "error",
//         title: t("nurseList.swal.walkIn.failedTitle"),
//         text: error?.data?.message || t("nurseList.swal.walkIn.failedFallback"),
//         confirmButtonText: t("nurseList.swal.ok"),
//         confirmButtonColor: "#446986",
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.getConfirmButton().focus();
//         },
//       });
//     }
//   };

//   // ── Patient Visit Journey (Assign Room / Hold / Resume / LWBS / Left Before Completion / Cancel) ──
//   const { data: roomMasterData } = useGetRoomMasterQuery({
//     pageNumber: 1,
//     pageSize: 200,
//   });
//   const roomOptions = useMemo(() => {
//     const map = {};
//     (roomMasterData?.data ?? []).forEach((r) => {
//       map[r.id] = r.roomName ? `${r.roomNumber} - ${r.roomName}` : r.roomNumber;
//     });
//     return map;
//   }, [roomMasterData]);

//   const [assignRoom] = useAssignRoomMutation();
//   const [holdVisit] = useHoldVisitMutation();
//   const [resumeVisit] = useResumeVisitMutation();
//   const [markLwbs] = useMarkLwbsMutation();
//   const [markLeftBeforeCompletion] = useMarkLeftBeforeCompletionMutation();
//   const [cancelVisit] = useCancelVisitMutation();

//   const promptReasonAndRun = useCallback(
//     async ({
//       title,
//       confirmButtonText,
//       mutationFn,
//       buildPayload,
//       successText,
//       failText,
//     }) => {
//       const { value: reason, isConfirmed } = await Swal.fire({
//         title,
//         input: "textarea",
//         inputPlaceholder: t("nurseList.swal.reason.placeholder"),
//         showCancelButton: true,
//         confirmButtonText,
//         cancelButtonText: t("common.cancel"),
//         confirmButtonColor: "#446986",
//         cancelButtonColor: "#D9D9D9",
//         inputValidator: (value) =>
//           !value?.trim() ? t("nurseList.swal.reason.required") : undefined,
//       });
//       if (!isConfirmed) return;
//       try {
//         await mutationFn(buildPayload(reason)).unwrap();
//         Swal.fire({
//           icon: "success",
//           text: successText,
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//         refetchAppointments();
//       } catch (error) {
//         Swal.fire({
//           icon: "error",
//           text: error?.data?.message || failText,
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//       }
//     },
//     [refetchAppointments, t]
//   );

//   const handleAssignRoom = useCallback(
//     (row) => {
//       setAssignRoomRow(row);
//       setSelectedRoomId(null);
//       setAssignRoomOpen(true);
//     },
//     []
//   );

//   const handleAssignRoomSubmit = useCallback(async () => {
//     if (!selectedRoomId || !assignRoomRow) return;
//     setIsAssigningRoom(true);
//     try {
//       await assignRoom({
//         opVisitId: assignRoomRow.opVisitId,
//         roomId: selectedRoomId,
//         assignedBy: userId,
//       }).unwrap();
//       // Close dialog first, then show Swal after Radix unmounts its focus trap
//       setAssignRoomOpen(false);
//       setAssignRoomRow(null);
//       setSelectedRoomId(null);
//       refetchAppointments();
//       setTimeout(() => {
//         Swal.fire({
//           icon: "success",
//           text: t("nurseList.swal.assignRoom.success"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//       }, 200);
//     } catch {
//       // The global baseQuery (baseApi4) already fires an error toast automatically.
//       // Just close the dialog cleanly — no duplicate Swal needed.
//       setAssignRoomOpen(false);
//       setAssignRoomRow(null);
//       setSelectedRoomId(null);
//     } finally {
//       setIsAssigningRoom(false);
//     }
//   }, [assignRoom, assignRoomRow, selectedRoomId, userId, refetchAppointments, t]);

//   const handleHold = useCallback(
//     (row) =>
//       promptReasonAndRun({
//         title: t("nurseList.swal.hold.title"),
//         confirmButtonText: t("nurseList.swal.hold.confirm"),
//         mutationFn: holdVisit,
//         buildPayload: (reason) => ({
//           opVisitId: row.opVisitId,
//           holdReason: reason,
//           heldBy: userId,
//         }),
//         successText: t("nurseList.swal.hold.success"),
//         failText: t("nurseList.swal.hold.failed"),
//       }),
//     [promptReasonAndRun, holdVisit, userId, t]
//   );

//   const handleResume = useCallback(
//     async (row) => {
//       const { isConfirmed } = await Swal.fire({
//         title: t("nurseList.swal.resume.title"),
//         text: t("nurseList.swal.resume.text"),
//         showCancelButton: true,
//         confirmButtonText: t("nurseList.swal.resume.confirm"),
//         cancelButtonText: t("common.cancel"),
//         confirmButtonColor: "#446986",
//         cancelButtonColor: "#D9D9D9",
//       });
//       if (!isConfirmed) return;
//       try {
//         await resumeVisit({
//           opVisitId: row.opVisitId,
//           resumedBy: userId,
//         }).unwrap();
//         Swal.fire({
//           icon: "success",
//           text: t("nurseList.swal.resume.success"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//         refetchAppointments();
//       } catch (error) {
//         Swal.fire({
//           icon: "error",
//           text: error?.data?.message || t("nurseList.swal.resume.failed"),
//           confirmButtonText: t("nurseList.swal.ok"),
//           confirmButtonColor: "#446986",
//         });
//       }
//     },
//     [resumeVisit, userId, refetchAppointments, t]
//   );

//   const handleMarkLwbs = useCallback(
//     (row) =>
//       promptReasonAndRun({
//         title: t("nurseList.swal.lwbs.title"),
//         confirmButtonText: t("common.confirm"),
//         mutationFn: markLwbs,
//         buildPayload: (reason) => ({
//           opVisitId: row.opVisitId,
//           reason,
//           markedBy: userId,
//         }),
//         successText: t("nurseList.swal.lwbs.success"),
//         failText: t("nurseList.swal.updateFailed"),
//       }),
//     [promptReasonAndRun, markLwbs, userId, t]
//   );

//   const handleMarkLeftBeforeCompletion = useCallback(
//     (row) =>
//       promptReasonAndRun({
//         title: t("nurseList.swal.leftBeforeCompletion.title"),
//         confirmButtonText: t("common.confirm"),
//         mutationFn: markLeftBeforeCompletion,
//         buildPayload: (reason) => ({
//           opVisitId: row.opVisitId,
//           reason,
//           markedBy: userId,
//         }),
//         successText: t("nurseList.swal.leftBeforeCompletion.success"),
//         failText: t("nurseList.swal.updateFailed"),
//       }),
//     [promptReasonAndRun, markLeftBeforeCompletion, userId, t]
//   );

//   const handleCancelVisit = useCallback(
//     (row) =>
//       promptReasonAndRun({
//         title: t("nurseList.swal.cancelVisit.title"),
//         confirmButtonText: t("nurseList.swal.cancelVisit.confirm"),
//         mutationFn: cancelVisit,
//         buildPayload: (reason) => ({
//           opVisitId: row.opVisitId,
//           cancellationReason: reason,
//           cancelledBy: userId,
//         }),
//         successText: t("nurseList.swal.cancelVisit.success"),
//         failText: t("nurseList.swal.cancelVisit.failed"),
//       }),
//     [promptReasonAndRun, cancelVisit, userId, t]
//   );

//   const appointmentColumns = useMemo(
//     () =>
//       AppointmentColumns({
//         selectedPatients,
//         setSelectedPatients,
//         router,
//         handleCheckIn,
//         handleNoShow,
//         checkingIn,
//         handleAssignRoom,
//         handleHold,
//         handleResume,
//         handleMarkLwbs,
//         handleMarkLeftBeforeCompletion,
//         handleCancelVisit,
//         t,
//       }),
//     [
//       selectedPatients,
//       router,
//       handleCheckIn,
//       handleNoShow,
//       checkingIn,
//       handleAssignRoom,
//       handleHold,
//       handleResume,
//       handleMarkLwbs,
//       handleMarkLeftBeforeCompletion,
//       handleCancelVisit,
//       t,
//     ]
//   );

//   const STATUS_OPTIONS = [
//     // { label: "Scheduled", value: 1 },
//     { label: t("nurseList.statusOptions.confirmed"), value: 2 },
//     { label: t("nurseList.statusOptions.checked_in"), value: 3 },
//     { label: t("nurseList.statusOptions.in_progress"), value: 4 },
//     { label: t("nurseList.statusOptions.completed"), value: 5 },
//     // { label: "Cancelled", value: 6 },
//     // { label: "Rescheduled", value: 7 },
//     // { label: "No Show", value: 8 },
//   ];

//   const filterFields = [
//     // {
//     //   type: "text",
//     //   name: "patientName",
//     //   label: "Patient Name",
//     //   placeholder: "Enter patient name",
//     // },
//     {
//       type: "select",
//       name: "ProviderId",
//       label: t("nurseList.filters.provider"),
//       placeholder: t("nurseList.filters.providerPlaceholder"),
//       options: providerOptions,
//     },
//     {
//       type: "select",
//       name: "Statuses",
//       label: t("nurseList.filters.status"),
//       placeholder: t("nurseList.filters.statusPlaceholder"),
//       options: STATUS_OPTIONS,
//     },
//     {
//       type: "select",
//       name: "AppointmentTypeId",
//       label: t("nurseList.filters.appointmentType"),
//       placeholder: t("nurseList.filters.appointmentTypePlaceholder"),
//       options: appointmentTypeOptions,
//     },
//     // {
//     //   type: "date",
//     //   name: "appointmentDate",
//     //   label: "Appointment Date",
//     // },
//     // {
//     //   type: "date-range",
//     //   name: "createdDate",
//     //   label: "Created Between",
//     //   showPresets: true,
//     //   maxDate: new Date(), // e.g. disable future dates
//     // },
//     // {
//     //   type: "radio",
//     //   name: "status",
//     //   label: "Status",
//     //   defaultValue: "",
//     //   options: [
//     //     { label: "Active", value: "true" },
//     //     { label: "Inactive", value: "false" },
//     //   ],
//     // },
//   ];

//   const handleApply = useCallback((values) => {
//     // values => { patientName, gender, appointmentDate, createdDate: {from,to}, status }
//     setQueryParams(values);
//     // fetchPatients({ ...values, page: 1 }) -> call your API here
//   }, []);

//   const handleReset = useCallback((emptyValues) => {
//     storage?.removeItem(STORAGE_KEY);

//     setQueryParams(emptyValues);
//   }, []);
//   function NoAppointmentsToday({ today = new Date() }) {
//     return (
//       <div className="flex min-h-105 flex-col items-center justify-center px-6 py-12">
//         <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
//           <CalendarCheck2 className="h-7 w-7 text-slate-500" />
//         </div>

//         <h3 className="mt-5 text-lg font-semibold text-slate-700">
//           {t("nurseList.empty.title")}
//         </h3>

//         <p className="mt-2 max-w-md text-center text-sm leading-6 text-slate-500">
//           {t("nurseList.empty.body")}
//         </p>

//         <div className="mt-6 border-t border-slate-200 pt-4">
//           <p className="text-sm text-slate-500">
//             {t("nurseList.empty.today")} •
//             <span className="ms-1 font-medium text-slate-700">
//               <bdi>{formatDate(today)}</bdi>
//             </span>
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // ── Room options as [{ label, value }] for Select component ───
//   const roomSelectOptions = useMemo(
//     () =>
//       (roomMasterData?.data ?? []).map((r) => ({
//         value: r.id,
//         label: r.roomName ? `${r.roomNumber} - ${r.roomName}` : r.roomNumber,
//       })),
//     [roomMasterData]
//   );

//   return (
//     <Dialog open={showWalkIn} onOpenChange={setShowWalkIn}>
//       <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-14 pt-4 w-full">
//         <div className="mt-5 grid grid-cols-1">
//           {/* Header */}
//           <div className="flex flex-col md:flex-row justify-between items-center gap-3">
//             <h1 className="text-2xl font-semibold text-gray-700 uppercase">
//               {t("nurseList.title")}
//             </h1>
//             {/* <div className="flex items-center gap-3">
//               <DialogTrigger asChild>
//                 <Button
//                   type="button"
//                   variant="danger"
//                   onClick={() => setShowWalkIn(true)}
//                 >
//                   <FaUserPlus className="mr-1" /> Walk-In
//                 </Button>
//               </DialogTrigger>
//             </div> */}
//           </div>

//           <div className=" flex flex-col bg-white gap-3 mt-4 rounded-lg overflow-hidden border">
//             <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
//               {/* Left Section */}
//               <div className="relative w-full md:w-72">
//                 {/* <label className="block text-xs font-medium text-gray-500 mb-1">
//               Search
//             </label> */}
//                 <div className="relative">
//                   <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
//                   <Input
//                     value={searchInput}
//                     onChange={(e) => {
//                       const value = e.target.value;
//                       setSearchInput(value); // Instant UI update
//                       handleSearchChange(value); // Debounced API search
//                     }}
//                     placeholder={t("nurseList.searchPlaceholder")}
//                     className="ps-9"
//                   />
//                 </div>
//               </div>

//               {/* Right Section */}
//               <div className="flex items-end gap-2">
//                 <div className="w-full">
//                   <DateTimeRangePicker
//                     value={dateRange}
//                     onChange={(selectedRange) => {
//                       setDateRange(selectedRange);
//                     }}
//                     showTime={false}
//                     showPresets={true}
//                     placeholder={t("nurseList.dateRangePlaceholder")}
//                     maxDate={new Date()}
//                   />
//                 </div>

//                 {hasActiveFilters && (
//                   <button
//                     type="button"
//                     onClick={handleResetFilters}
//                     className="inline-flex items-center gap-2 h-10 px-2.5 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
//                   >
//                     <X size={16} />
//                     {t("common.reset")}
//                   </button>
//                 )}

//                 <Button
//                   ref={triggerRef}
//                   onClick={() => setOpen(true)}
//                   variant="outline"
//                   className="relative px-4 py-2.5 rounded-md flex items-center justify-center hover:translate-y-0"
//                   aria-label={t("nurseList.openFilters")}
//                 >
//                   <Filter className="w-4 h-4" />
//                   {filterRef.current?.activeFilterCount > 0 && (
//                     <span className="absolute -top-1 -end-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
//                       {filterRef.current?.activeFilterCount}
//                     </span>
//                   )}
//                 </Button>
//               </div>
//             </div>

//             <div className="">
//               <DataTable
//                 columns={appointmentColumns}
//                 data={patientData}
//                 showSearchAndFilter={false}
//                 showGlobalSearch={false}
//                 cardShow={true}
//                 notfound={<NoAppointmentsToday />}
//                 loading={isLoading}
//                 pagination={getPaginationProps(appointmentsResponse)}
//               />
//             </div>
//           </div>

//           <FilterDialog
//             ref={filterRef}
//             fields={filterFields}
//             open={open}
//             onOpenChange={setOpen}
//             onApply={handleApply}
//             onReset={handleReset}
//             anchorRef={triggerRef}
//             side="bottom"
//             align="end"
//           />
//         </div>
//       </div>

//       {/* <WalkInAppointmentDialog
//         onSubmit={handleWalkInSubmit}
//         isSubmitting={walkingIn}
//       /> */}

//       {/* ── Assign Room Dialog ── */}
//       <Dialog open={assignRoomOpen} onOpenChange={(isOpen) => {
//         setAssignRoomOpen(isOpen);
//         if (!isOpen) {
//           setAssignRoomRow(null);
//           setSelectedRoomId(null);
//         }
//       }}>
//         <DialogContent className="max-w-xl" showCloseButton={false} closeClassName="bg-gray-400 hover:bg-gray-600 rounded-full p-1 opacity-100">
//           <DialogHeader className="px-6 py-4">
//             <DialogTitle className="text-primary">
//              <p className="text-xl text-primary"> {t("nurseList.swal.assignRoom.title")}</p>
//             </DialogTitle>
//           </DialogHeader>

//           <div className="px-6 py-4">
//             <Select
//               options={roomSelectOptions}
//               value={selectedRoomId}
//               onChange={(val) => setSelectedRoomId(val)}
//               placeholder={t("nurseList.swal.assignRoom.placeholder")}
//               searchable
//             />
//           </div>

//           <DialogFooter className="px-6 py-4 border-t gap-2">
//             <Button
//               type="button"
//               variant="outline"
//               onClick={() => setAssignRoomOpen(false)}
//               disabled={isAssigningRoom}
//             >
//               {t("common.cancel")}
//             </Button>
//             <Button
//               type="button"
//               variant="danger"
//               onClick={handleAssignRoomSubmit}
//               disabled={!selectedRoomId || isAssigningRoom}
//               className=""
//             >
//               {isAssigningRoom
//                 ? t("common.loading") ?? "Assigning..."
//                 : t("nurseList.swal.assignRoom.confirm")}
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </Dialog>
//   );
// };

// export default OpdNurse;

"use client";
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { CalendarCheck2 } from "lucide-react";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";

import { useMarkNoShowMutation as useApptMarkNoShow } from "@/features/api/appointmentApi";
import {
  useCheckInPatientMutation,
  useWalkInCheckInMutation,
  useAssignRoomMutation,
  useHoldVisitMutation,
  useResumeVisitMutation,
  useMarkLwbsMutation,
  useMarkLeftBeforeCompletionMutation,
  useCancelVisitMutation,
} from "@/features/api/opdWorkflowApi";
import {
  useGetAppointmentTypeMasterQuery,
  useGetRoomMasterQuery,
  useGetOPDAppointmentListQuery,
} from "@/features/api/opdMasterApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";
import { getAuthContext } from "@/hooks/useAuth";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { formatAppointmentDateTime } from "@/components/helper/formatAppointmentDateTime";

import AppointmentColumns from "./components/AppointmentColumns";
import NurseStats from "./components/NurseStats";
import NurseToolbar from "./components/NurseToolbar";
// import WalkInAppointmentDialog from "./components/WalkInAppointmentDialog";

/* ================================================================
   Constants & helpers
   ================================================================ */
const STATUS_MAPS = {
  1: "Scheduled",
  2: "Confirmed",
  3: "Checked In",
  4: "In Progress",
  5: "Completed",
  6: "Cancelled",
  7: "Rescheduled",
  8: "No Show",
};

const SWAL_BTN = { confirmButtonColor: "#446986" };

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getTodayRange = () => {
  const today = new Date();
  return { from: today, to: today, fromTime: "00:00", toTime: "23:59" };
};

const STORAGE_KEY = "opd-nurse-filters";
const storage = typeof window !== "undefined" ? window.sessionStorage : null;

const getSavedFilters = () => {
  try {
    const saved = storage?.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const getInitialDateRange = () => {
  const { dateRange } = getSavedFilters();
  if (!dateRange) return getTodayRange();
  return {
    ...dateRange,
    from: dateRange.from ? new Date(dateRange.from) : null,
    to: dateRange.to ? new Date(dateRange.to) : null,
  };
};

// Defined outside the component so it isn't re-created (and remounted) every render
function NoAppointmentsToday({ t, today = new Date() }) {
  return (
    <div className="flex min-h-105 flex-col items-center justify-center px-6 py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <CalendarCheck2 className="h-7 w-7 text-slate-500" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-700">
        {t("nurseList.empty.title")}
      </h3>
      <p className="mt-2 max-w-md text-center text-sm leading-6 text-slate-500">
        {t("nurseList.empty.body")}
      </p>
      <div className="mt-6 border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-500">
          {t("nurseList.empty.today")} •
          <span className="ms-1 font-medium text-slate-700">
            <bdi>{formatDate(today)}</bdi>
          </span>
        </p>
      </div>
    </div>
  );
}

/* ================================================================
   Page
   ================================================================ */
const OpdNurse = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { userId, tenantId, entityId } = getAuthContext();

  /* ---------- Filters / search / pagination ---------- */
  const [queryParams, setQueryParams] = useState(
    () => getSavedFilters().queryParams || {}
  );
  const [searchInput, setSearchInput] = useState("");
  const [dateRange, setDateRange] = useState(getInitialDateRange);

  const {
    searchPagination,
    handleSearchChange,
    setSearchPagination,
    getPaginationProps,
  } = useDataTablePagination();

  useEffect(() => {
    setSearchInput(searchPagination.searchTerm || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    storage?.setItem(
      STORAGE_KEY,
      JSON.stringify({
        queryParams,
        dateRange: {
          ...dateRange,
          from: dateRange?.from?.toISOString() || null,
          to: dateRange?.to?.toISOString() || null,
        },
      })
    );
  }, [queryParams, dateRange]);

  const todayStr = formatDate(new Date());
  const isTodayRange =
    dateRange?.from &&
    dateRange?.to &&
    formatDate(dateRange.from) === todayStr &&
    formatDate(dateRange.to) === todayStr;

  const activeFilterCount =
    (searchInput ? 1 : 0) +
    Object.keys(queryParams).length +
    (isTodayRange ? 0 : 1);

  const apiParams = useMemo(
    () => ({
      ...searchPagination,
      SearchText: searchPagination.searchTerm || "",
      FromDate: dateRange?.from ? formatDate(dateRange.from) : "",
      ToDate: dateRange?.to ? formatDate(dateRange.to) : "",
      ...queryParams,
    }),
    [searchPagination, dateRange, queryParams]
  );

  const resetToFirstPage = useCallback(
    () => setSearchPagination((prev) => ({ ...prev, pageNumber: 1 })),
    [setSearchPagination]
  );

  const handleSearch = useCallback(
    (value) => {
      setSearchInput(value); // instant UI
      handleSearchChange(value); // debounced API
    },
    [handleSearchChange]
  );

  const handleFilterChange = useCallback(
    (key, value) => {
      setQueryParams((prev) => {
        const next = { ...prev };
        if (value === "" || value == null) delete next[key];
        else next[key] = value;
        return next;
      });
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const handleDateRangeChange = useCallback(
    (range) => {
      setDateRange(range);
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const handleResetFilters = useCallback(() => {
    storage?.removeItem(STORAGE_KEY);
    setSearchInput("");
    setQueryParams({});
    setDateRange(getTodayRange());
    setSearchPagination((prev) => ({ ...prev, pageNumber: 1, searchTerm: "" }));
  }, [setSearchPagination]);

  /* ---------- API ---------- */
  const {
    data: appointmentsResponse,
    isLoading,
    refetch: refetchAppointments,
  } = useGetOPDAppointmentListQuery(apiParams);

  const { data: providersResponse } = useDoctorsQuery();
  const { data: appointmentType } = useGetAppointmentTypeMasterQuery();
  const { data: roomMasterData } = useGetRoomMasterQuery({
    pageNumber: 1,
    pageSize: 200,
  });

  const [checkInPatient, { isLoading: checkingIn }] =
    useCheckInPatientMutation();
  const [markNoShow] = useApptMarkNoShow();
  const [walkInCheckIn, { isLoading: walkingIn }] = useWalkInCheckInMutation();
  const [assignRoom] = useAssignRoomMutation();
  const [holdVisit] = useHoldVisitMutation();
  const [resumeVisit] = useResumeVisitMutation();
  const [markLwbs] = useMarkLwbsMutation();
  const [markLeftBeforeCompletion] = useMarkLeftBeforeCompletionMutation();
  const [cancelVisit] = useCancelVisitMutation();

  /* ---------- UI state ---------- */
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [assignRoomOpen, setAssignRoomOpen] = useState(false);
  const [assignRoomRow, setAssignRoomRow] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [isAssigningRoom, setIsAssigningRoom] = useState(false);

  /* ---------- Options ---------- */
  const providerOptions = useMemo(() => {
    const list = Array.isArray(providersResponse)
      ? providersResponse
      : Array.isArray(providersResponse?.data)
      ? providersResponse.data
      : [];
    return list.map((d) => ({ label: d.providerName, value: d.id }));
  }, [providersResponse]);

  const appointmentTypeOptions = useMemo(
    () =>
      (appointmentType?.data ?? [])
        .filter((item) => item.isActive)
        .map((app) => ({ value: app.id, label: app?.name })),
    [appointmentType]
  );

  const statusOptions = useMemo(
    () => [
      { label: t("nurseList.statusOptions.confirmed"), value: 2 },
      { label: t("nurseList.statusOptions.checked_in"), value: 3 },
      { label: t("nurseList.statusOptions.in_progress"), value: 4 },
      { label: t("nurseList.statusOptions.completed"), value: 5 },
    ],
    [t]
  );

  const roomSelectOptions = useMemo(
    () =>
      (roomMasterData?.data ?? []).map((r) => ({
        value: r.id,
        label: r.roomName ? `${r.roomNumber} - ${r.roomName}` : r.roomNumber,
      })),
    [roomMasterData]
  );

  /* ---------- Rows ---------- */
  const patientData = useMemo(() => {
    const appointments = Array.isArray(appointmentsResponse)
      ? appointmentsResponse
      : appointmentsResponse?.data ?? [];

    return appointments.map((appt) => ({
      ...appt,
      id: appt.id,
      patientId: appt.patientId,
      generalAppointmentId: appt?.appointmentId,
      appointmentNo: appt.appointmentNo ?? "-",
      name: appt.patient?.patientName ?? t("nurseList.unknownPatient"),
      nameArabic: appt.patient?.patientNameArabic,
      contactNumber: appt.patient?.contactNumber ?? "-",
      providerName: appt.provider?.providerName ?? "-",
      providerTypeName: appt.provider?.providerTypeName ?? "-",
      departmentId: appt?.departmentId ?? null,
      departmentName: appt.department?.specialityName ?? "-",
      appointmentTypeName: appt.appointmentType?.name ?? "-",
      ...formatAppointmentDateTime(appt.appointmentDate, appt.appointmentTime, lang),
      reason: appt.reason ?? "-",
      statusCode: STATUS_MAPS[appt.status] ?? "-",
      visitStatus:
        appt.opVisit?.visitStatus === "Completed"
          ? "Consultation Completed"
          : appt.opVisit?.visitStatus ?? null,
      isVIP: appt.patient?.isVIP ?? false,
      isConfidential: appt.patient?.isConfidential ?? false,
      isWalkIn: appt.isWalkIn,
      providerId: appt.providerId,
      opVisitId: appt?.opVisit?.id ?? null,
      visitNumber: appt?.opVisit?.visitNumber ?? null,
      appointmentType: appt.appointmentType?.name ?? "_",
    }));
  }, [appointmentsResponse, t, lang]);

  /* ---------- Handlers ---------- */
  const handleCheckIn = useCallback(
    async (row) => {
      try {
        const result = await checkInPatient({
          appointmentId: row?.id,
          patientId: row.patientId,
          providerId: row.providerId,
          reasonForVisit: row.reason,
          departmentId: row.departmentId,
          checkInTime: new Date().toISOString(),
          checkedInBy: userId,
          tenantId,
          entityId,
        }).unwrap();
        const token =
          result?.data?.tokenNumber ?? result?.tokenNumber ?? t("nurseList.na");
        const waitTime =
          result?.data?.estimatedWaitTime ?? result?.estimatedWaitTime ?? "—";
        Swal.fire({
          icon: "success",
          title: t("nurseList.swal.checkIn.success", { token }),
          text: t("nurseList.swal.checkIn.created", { wait: waitTime }),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
        refetchAppointments();
      } catch (error) {
        Swal.fire({
          icon: "error",
          text:
            error?.data?.message ||
            error?.message ||
            t("nurseList.swal.checkIn.failed"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
      }
    },
    [checkInPatient, userId, tenantId, entityId, refetchAppointments, t]
  );

  const handleNoShow = useCallback(
    async (row) => {
      if (!row?.generalAppointmentId) {
        Swal.fire({
          icon: "warning",
          text: t("nurseList.swal.noShow.notApplicable"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
        return;
      }
      const { isConfirmed } = await Swal.fire({
        title: t("nurseList.swal.noShow.title"),
        text: t("nurseList.swal.noShow.text", {
          name: row?.patient?.patientName,
        }),
        showCancelButton: true,
        cancelButtonColor: "#D9D9D9",
        confirmButtonText: t("nurseList.swal.noShow.confirm"),
        cancelButtonText: t("common.cancel"),
        ...SWAL_BTN,
      });
      if (!isConfirmed) return;
      try {
        await markNoShow(row.generalAppointmentId).unwrap();
        Swal.fire({
          icon: "success",
          text: t("nurseList.swal.noShow.success"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
        refetchAppointments();
      } catch {
        Swal.fire({
          icon: "error",
          text: t("nurseList.swal.noShow.failed"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
      }
    },
    [markNoShow, refetchAppointments, t]
  );

  // Kept for when the Walk-In dialog is re-enabled
  // eslint-disable-next-line no-unused-vars
  const handleWalkInSubmit = async (payload) => {
    try {
      const result = await walkInCheckIn({
        ...payload,
        tenantId,
        entityId,
        checkInTime: new Date().toISOString(),
        checkedInBy: userId,
      }).unwrap();
      const token =
        result?.data?.tokenNumber ?? result?.tokenNumber ?? t("nurseList.na");
      setShowWalkIn(false);
      Swal.fire({
        icon: "success",
        title: t("nurseList.swal.walkIn.success", { token }),
        confirmButtonText: t("nurseList.swal.ok"),
        ...SWAL_BTN,
      });
      refetchAppointments();
    } catch (error) {
      setShowWalkIn(false);
      document.activeElement?.blur();
      await Swal.fire({
        icon: "error",
        title: t("nurseList.swal.walkIn.failedTitle"),
        text: error?.data?.message || t("nurseList.swal.walkIn.failedFallback"),
        confirmButtonText: t("nurseList.swal.ok"),
        allowOutsideClick: false,
        didOpen: () => Swal.getConfirmButton().focus(),
        ...SWAL_BTN,
      });
    }
  };

  const promptReasonAndRun = useCallback(
    async ({
      title,
      confirmButtonText,
      mutationFn,
      buildPayload,
      successText,
      failText,
    }) => {
      const { value: reason, isConfirmed } = await Swal.fire({
        title,
        input: "textarea",
        inputPlaceholder: t("nurseList.swal.reason.placeholder"),
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText: t("common.cancel"),
        cancelButtonColor: "#D9D9D9",
        inputValidator: (value) =>
          !value?.trim() ? t("nurseList.swal.reason.required") : undefined,
        ...SWAL_BTN,
      });
      if (!isConfirmed) return;
      try {
        await mutationFn(buildPayload(reason)).unwrap();
        Swal.fire({
          icon: "success",
          text: successText,
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
        refetchAppointments();
      } catch (error) {
        Swal.fire({
          icon: "error",
          text: error?.data?.message || failText,
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
      }
    },
    [refetchAppointments, t]
  );

  const closeAssignRoom = useCallback(() => {
    setAssignRoomOpen(false);
    setAssignRoomRow(null);
    setSelectedRoomId(null);
  }, []);

  const handleAssignRoom = useCallback((row) => {
    setAssignRoomRow(row);
    setSelectedRoomId(null);
    setAssignRoomOpen(true);
  }, []);

  const handleAssignRoomSubmit = useCallback(async () => {
    if (!selectedRoomId || !assignRoomRow) return;
    setIsAssigningRoom(true);
    try {
      await assignRoom({
        opVisitId: assignRoomRow.opVisitId,
        roomId: selectedRoomId,
        assignedBy: userId,
      }).unwrap();
      closeAssignRoom();
      refetchAppointments();
      // Wait for Radix to release its focus trap before opening Swal
      setTimeout(() => {
        Swal.fire({
          icon: "success",
          text: t("nurseList.swal.assignRoom.success"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
      }, 200);
    } catch {
      // Global baseQuery already shows an error toast
      closeAssignRoom();
    } finally {
      setIsAssigningRoom(false);
    }
  }, [
    assignRoom,
    assignRoomRow,
    selectedRoomId,
    userId,
    refetchAppointments,
    closeAssignRoom,
    t,
  ]);

  const handleHold = useCallback(
    (row) =>
      promptReasonAndRun({
        title: t("nurseList.swal.hold.title"),
        confirmButtonText: t("nurseList.swal.hold.confirm"),
        mutationFn: holdVisit,
        buildPayload: (reason) => ({
          opVisitId: row.opVisitId,
          holdReason: reason,
          heldBy: userId,
        }),
        successText: t("nurseList.swal.hold.success"),
        failText: t("nurseList.swal.hold.failed"),
      }),
    [promptReasonAndRun, holdVisit, userId, t]
  );

  const handleResume = useCallback(
    async (row) => {
      const { isConfirmed } = await Swal.fire({
        title: t("nurseList.swal.resume.title"),
        text: t("nurseList.swal.resume.text"),
        showCancelButton: true,
        confirmButtonText: t("nurseList.swal.resume.confirm"),
        cancelButtonText: t("common.cancel"),
        cancelButtonColor: "#D9D9D9",
        ...SWAL_BTN,
      });
      if (!isConfirmed) return;
      try {
        await resumeVisit({
          opVisitId: row.opVisitId,
          resumedBy: userId,
        }).unwrap();
        Swal.fire({
          icon: "success",
          text: t("nurseList.swal.resume.success"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
        refetchAppointments();
      } catch (error) {
        Swal.fire({
          icon: "error",
          text: error?.data?.message || t("nurseList.swal.resume.failed"),
          confirmButtonText: t("nurseList.swal.ok"),
          ...SWAL_BTN,
        });
      }
    },
    [resumeVisit, userId, refetchAppointments, t]
  );

  const handleMarkLwbs = useCallback(
    (row) =>
      promptReasonAndRun({
        title: t("nurseList.swal.lwbs.title"),
        confirmButtonText: t("common.confirm"),
        mutationFn: markLwbs,
        buildPayload: (reason) => ({
          opVisitId: row.opVisitId,
          reason,
          markedBy: userId,
        }),
        successText: t("nurseList.swal.lwbs.success"),
        failText: t("nurseList.swal.updateFailed"),
      }),
    [promptReasonAndRun, markLwbs, userId, t]
  );

  const handleMarkLeftBeforeCompletion = useCallback(
    (row) =>
      promptReasonAndRun({
        title: t("nurseList.swal.leftBeforeCompletion.title"),
        confirmButtonText: t("common.confirm"),
        mutationFn: markLeftBeforeCompletion,
        buildPayload: (reason) => ({
          opVisitId: row.opVisitId,
          reason,
          markedBy: userId,
        }),
        successText: t("nurseList.swal.leftBeforeCompletion.success"),
        failText: t("nurseList.swal.updateFailed"),
      }),
    [promptReasonAndRun, markLeftBeforeCompletion, userId, t]
  );

  const handleCancelVisit = useCallback(
    (row) =>
      promptReasonAndRun({
        title: t("nurseList.swal.cancelVisit.title"),
        confirmButtonText: t("nurseList.swal.cancelVisit.confirm"),
        mutationFn: cancelVisit,
        buildPayload: (reason) => ({
          opVisitId: row.opVisitId,
          cancellationReason: reason,
          cancelledBy: userId,
        }),
        successText: t("nurseList.swal.cancelVisit.success"),
        failText: t("nurseList.swal.cancelVisit.failed"),
      }),
    [promptReasonAndRun, cancelVisit, userId, t]
  );

  /* ---------- Columns ---------- */
  const appointmentColumns = useMemo(
    () =>
      AppointmentColumns({
        selectedPatients,
        setSelectedPatients,
        router,
        handleCheckIn,
        handleNoShow,
        checkingIn,
        handleAssignRoom,
        handleHold,
        handleResume,
        handleMarkLwbs,
        handleMarkLeftBeforeCompletion,
        handleCancelVisit,
        t,
      }),
    [
      selectedPatients,
      router,
      handleCheckIn,
      handleNoShow,
      checkingIn,
      handleAssignRoom,
      handleHold,
      handleResume,
      handleMarkLwbs,
      handleMarkLeftBeforeCompletion,
      handleCancelVisit,
      t,
    ]
  );

  /* ---------- Render ---------- */
  return (
    <Dialog open={showWalkIn} onOpenChange={setShowWalkIn}>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-14 pt-4 w-full">
        <div className="grid grid-cols-1">
          {/* Header */}
          <h1 className="text-2xl font-bold text-gray-700 uppercase mt-2">
            {t("nurseList.title")}
          </h1>
          <p className="text-gray-500">{t("nurseList.subtitle")}</p>

          {/* Stats (static for now) */}
          <NurseStats t={t} />

          {/* Search + filters */}
          <NurseToolbar
            t={t}
            search={searchInput}
            onSearchChange={handleSearch}
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
            filters={queryParams}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            activeCount={activeFilterCount}
            statusOptions={statusOptions}
            providerOptions={providerOptions}
            appointmentTypeOptions={appointmentTypeOptions}
          />

          {/* Table */}
          <div className="mt-4 bg-white rounded-lg overflow-hidden border">
            <DataTable
              columns={appointmentColumns}
              data={patientData}
              showSearchAndFilter={false}
              showGlobalSearch={false}
              cardShow
              notfound={<NoAppointmentsToday t={t} />}
              loading={isLoading}
              pagination={getPaginationProps(appointmentsResponse)}
            />
          </div>
        </div>
      </div>

      {/* <WalkInAppointmentDialog onSubmit={handleWalkInSubmit} isSubmitting={walkingIn} /> */}

      {/* ── Assign Room Dialog ── */}
      <Dialog
        open={assignRoomOpen}
        onOpenChange={(isOpen) =>
          isOpen ? setAssignRoomOpen(true) : closeAssignRoom()
        }
      >
        <DialogContent
          className="max-w-xl"
          showCloseButton={false}
          closeClassName="bg-gray-400 hover:bg-gray-600 rounded-full p-1 opacity-100"
        >
          <DialogHeader className="px-6 py-4">
            <DialogTitle className="text-xl text-primary">
              {t("nurseList.swal.assignRoom.title")}
            </DialogTitle>
          </DialogHeader>

          <div className="px-6 py-4">
            <Select
              options={roomSelectOptions}
              value={selectedRoomId}
              onChange={setSelectedRoomId}
              placeholder={t("nurseList.swal.assignRoom.placeholder")}
              searchable
            />
          </div>

          <DialogFooter className="px-6 py-4 border-t gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeAssignRoom}
              disabled={isAssigningRoom}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleAssignRoomSubmit}
              disabled={!selectedRoomId || isAssigningRoom}
            >
              {isAssigningRoom
                ? t("common.loading")
                : t("nurseList.swal.assignRoom.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default OpdNurse;
