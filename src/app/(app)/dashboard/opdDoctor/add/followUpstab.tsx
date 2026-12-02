// "use client";

// import DataTable from "@/components/reuseableComponents/DataTable";
// import { Button } from "@/components/ui/button";
// import {
//   useGetOPDListFollowupQuery,
//   usePostFollowUpByDocMutation,
//   useBookFollowUpAppointmentMutation,
// } from "@/features/api/opdMasterApi";
// import { useGetOPVisitByIdQuery } from "@/features/api/opdWorkflowApi";
// import { useGetProviderAvailabilityByDateAnySubServiceQuery } from "@/features/api/doctorApi";
// import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
// import { buildCreatePayload } from "@/utils/buildPayloadMeta";
// import { useMemo, useState } from "react";

// // Fallback shown only when the provider has no real availability configured
// // for the chosen date — booking still works, just without a live slot list.
// const fallbackSlotOptions = [
//   { value: "09:00", label: "09:00 AM" },
//   { value: "09:30", label: "09:30 AM" },
//   { value: "10:00", label: "10:00 AM" },
//   { value: "10:30", label: "10:30 AM" },
//   { value: "11:00", label: "11:00 AM" },
//   { value: "11:30", label: "11:30 AM" },
//   { value: "12:00", label: "12:00 PM" },
// ];

// const formatSlotLabel = (isoString: string) =>
//   new Date(isoString).toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

// const toHHmm = (isoString: string) => {
//   const d = new Date(isoString);
//   return `${String(d.getHours()).padStart(2, "0")}:${String(
//     d.getMinutes()
//   ).padStart(2, "0")}`;
// };

// export default function FollowUpstab({ opVisitId }) {
//   const {
//     data: followUpSavedList,
//     refetch: refetchFollowUpSavedList,
//   } = useGetOPDListFollowupQuery(
//     { opVisitId },
//     { skip: !opVisitId, refetchOnMountOrArgChange: true }
//   );
//   const [postFollowUp, { isLoading: isSavingDiagnosis }] =
//     usePostFollowUpByDocMutation();
//   const [bookAppointment, { isLoading: booking }] =
//     useBookFollowUpAppointmentMutation();

//   // The visit's own assigned provider — fetched directly (not from the
//   // follow-up list, which is empty before the first follow-up is saved) —
//   // used to look up that provider's real availability instead of a
//   // hardcoded slot list.
//   const { data: visitResponse } = useGetOPVisitByIdQuery(opVisitId, {
//     skip: !opVisitId,
//   });
//   const visitProviderId =
//     visitResponse?.data?.providerId || visitResponse?.data?.ProviderId;

//   // Default follow-up: one week out (matches the backend's default)
//   const defaultFollowUpDate = (() => {
//     const date = new Date();
//     date.setDate(date.getDate() + 7);
//     return date.toISOString().slice(0, 10);
//   })();
//   const [followUpDate, setFollowUpDate] = useState(defaultFollowUpDate);
//   const [reason, setReason] = useState("");

//   const { data: availabilityResponse, isFetching: loadingSlots } =
//     useGetProviderAvailabilityByDateAnySubServiceQuery(
//       { providerId: visitProviderId, date: followUpDate },
//       { skip: !visitProviderId || !followUpDate }
//     );

//   const liveSlotOptions = useMemo(() => {
//     const windows = Array.isArray(availabilityResponse)
//       ? availabilityResponse
//       : Array.isArray(availabilityResponse?.data)
//         ? availabilityResponse.data
//         : [];
//     return windows
//       .flatMap((w: any) => w?.slots || w?.Slots || [])
//       .filter((s: any) => s?.isAvailable ?? s?.IsAvailable)
//       .map((s: any) => {
//         const iso = s.slotStart || s.SlotStart;
//         return { value: toHHmm(iso), label: formatSlotLabel(iso) };
//       });
//   }, [availabilityResponse]);

//   const usingLiveSlots = liveSlotOptions.length > 0;
//   const slotOptions = usingLiveSlots ? liveSlotOptions : fallbackSlotOptions;
//   const [slot, setSlot] = useState(fallbackSlotOptions[0].value);

//   // Keep the selection valid as the slot list changes with the chosen date/provider.
//   const effectiveSlot = slotOptions.some((o) => o.value === slot)
//     ? slot
//     : slotOptions[0]?.value;

//   const handleSaveFollowUps = async () => {
//     if (!reason.trim()) {
//       handleApiError("Please enter a follow-up reason");
//       return;
//     }
//     const payload = buildCreatePayload({
//       opVisitId: opVisitId,
//       followUpDate: followUpDate,
//       followUpReason: reason,
//       instructions: "",
//       status: "1",
//     });

//     console.log("payload:", payload)
//     try {
//       await postFollowUp(payload).unwrap();
//       if (opVisitId) {
//         await refetchFollowUpSavedList();
//       }
//       setReason("");
//       handleApiSuccess({ en: "Follow-up saved successfully!" });
//     } catch (error) {
//       handleApiError(error, "Failed to save follow-up");
//     }
//   };

//   const handleBookAppointment = async (id: string) => {
//     try {
//       await bookAppointment({ id, appointmentTime: effectiveSlot }).unwrap();
//       await refetchFollowUpSavedList();
//       handleApiSuccess({ en: "Follow-up appointment booked." });
//     } catch (error) {
//       handleApiError(error, "Failed to book follow-up appointment");
//     }
//   };

//   const followupColumns = [
//     { header: "Date", accessor: "followupDate", sortable: true },
//     { header: "Reason", accessor: "reason", sortable: true },
//     {
//       header: "Appointment",
//       accessor: "appointment",
//       render: (row: any) =>
//         row.bookedAppointmentId ? (
//           <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 border border-green-200">
//             Booked
//           </span>
//         ) : (
//           <Button
//             type="button"
//             variant="outline"
//             disabled={booking}
//             onClick={() => handleBookAppointment(row.id)}
//           >
//             Book Follow-up Appointment
//           </Button>
//         ),
//     },
//   ];

//   const tableData = (followUpSavedList ?? []).map((item: any) => ({
//     id: item.id,
//     followupDate: item.followUpDate
//       ? new Date(item.followUpDate).toLocaleDateString("en-GB", {
//           day: "numeric",
//           month: "short",
//           year: "numeric",
//         })
//       : "-",
//     reason: item?.followUpReason,
//     bookedAppointmentId: item?.bookedAppointmentId,
//   }));

//   return (
//     <div className="w-full p-4">
//       <div className="space-y-5">
//         <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//           <div>
//             <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
//               Follow-up Date
//             </label>
//             <input
//               type="date"
//               value={followUpDate}
//               onChange={(event) => setFollowUpDate(event.target.value)}
//               className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-100"
//             />
//           </div>

//           <div>
//             <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
//               Preferred Time (for booking)
//             </label>
//             <select
//               value={effectiveSlot}
//               onChange={(event) => setSlot(event.target.value)}
//               disabled={loadingSlots}
//               className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-100"
//             >
//               {slotOptions.map((option) => (
//                 <option key={option.value} value={option.value}>
//                   {option.label}
//                 </option>
//               ))}
//             </select>
//             <p className="mt-1 text-xs text-slate-400">
//               {loadingSlots
//                 ? "Checking provider availability..."
//                 : usingLiveSlots
//                   ? "Live availability for the assigned provider"
//                   : "No availability configured for this date — showing default times"}
//             </p>
//           </div>
//         </div>

//         <div>
//           <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
//             Reason for Follow-up
//           </label>
//           <textarea
//             value={reason}
//             onChange={(event) => setReason(event.target.value)}
//             className="min-h-[85px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-100"
//           />
//         </div>
//       </div>
//       <div className="flex items-center justify-end gap-3 mt-10">
//         <Button type="button" variant="outline">
//           Cancel
//         </Button>
//         <Button
//           type="button"
//           variant="danger"
//           onClick={handleSaveFollowUps}
//           disabled={isSavingDiagnosis}
//         >
//           Save Follow-ups
//         </Button>
//       </div>
//       <div className="mt-2 pt-2 border-t border-gray-100">
//         <DataTable
//           columns={followupColumns}
//           data={tableData}
//           height="22rem"
//           showSearchAndFilter={false}
//           showGlobalSearch={false}
//         />
//       </div>
//     </div>
//   );
// }







"use client";

import { useMemo, useState } from "react";
import { Plus, Loader2, CalendarDays, FileText, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  useGetOPDListFollowupQuery,
  usePostFollowUpByDocMutation,
} from "@/features/api/opdMasterApi";
import { useGetOPVisitByIdQuery } from "@/features/api/opdWorkflowApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-slate-600";

const defaultFollowUpDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
};

const METHOD_OPTIONS = ["In-Person", "Telehealth", "Phone"];

function FollowUpCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 bg-white p-4">
      <div className="h-3.5 w-24 rounded bg-slate-200" />
      <div className="mt-3 h-3.5 w-full max-w-[220px] rounded bg-slate-100" />
      <div className="mt-4 h-6 w-28 rounded-full bg-slate-100" />
    </div>
  );
}

export default function FollowUpstab({ opVisitId }: { opVisitId: string }) {
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    data: followUpSavedList,
    isLoading,
    refetch: refetchFollowUpSavedList,
  } = useGetOPDListFollowupQuery(
    { opVisitId },
    { skip: !opVisitId, refetchOnMountOrArgChange: true }
  );
  const [postFollowUp, { isLoading: isSavingFollowUp }] =
    usePostFollowUpByDocMutation();

  // Visit context — supplies opVisitNumber and the appointment to attach
  // as bookedAppointmentId (no separate manual booking step anymore).
  const { data: visitResponse } = useGetOPVisitByIdQuery(opVisitId, {
    skip: !opVisitId,
  });
  const visit = visitResponse?.data;

  const [followUpDate, setFollowUpDate] = useState(defaultFollowUpDate());
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState(METHOD_OPTIONS[0]);
  const [instructions, setInstructions] = useState("");

  const resetForm = () => {
    setFollowUpDate(defaultFollowUpDate());
    setReason("");
    setMethod(METHOD_OPTIONS[0]);
    setInstructions("");
  };

  const handleSaveFollowUp = async () => {
    if (!reason.trim()) {
      handleApiError(t("followUp.toast.reasonRequired"));
      return;
    }

    const payload = buildCreatePayload({
      opVisitId,
      opVisitNumber: visit?.visitNumber ?? null,
      followUpDate,
      followUpReason: reason,
      method,
      instructions,
      status: "Pending",
      bookedAppointmentId: visit?.appointmentId ?? null,
    });

    try {
      await postFollowUp(payload).unwrap();
      if (opVisitId) await refetchFollowUpSavedList();
      resetForm();
      handleApiSuccess(t("followUp.toast.saved"));
      setDrawerOpen(false);
    } catch (error) {
      handleApiError(error, t("followUp.toast.saveFailed"), t("followUp.toast.saveFailed"));
    }
  };

  const followUpRows = useMemo(
    () =>
      (followUpSavedList ?? []).map((item: any) => ({
        id: item.id,
        followupDate: item.followUpDate
          ? new Date(item.followUpDate).toLocaleDateString(dateLocale(lang), {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "-",
        reason: item?.followUpReason || "-",
        method: item?.method || "-",
        instructions: item?.instructions || "-",
        status: item?.status || "-",
        booked: Boolean(item?.bookedAppointmentId),
      })),
    [followUpSavedList, lang]
  );

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-4 pt-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{t("followUp.title")}</h2>
          <p className="text-xs text-slate-400">
            {t("followUp.count", { count: followUpRows.length })}
          </p>
        </div>

        <Drawer side={direction === "rtl" ? "left" : "right"} size="md" width="512px" open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerTrigger>
            <Button variant="danger" className="flex h-10 items-center gap-1.5">
              <Plus size={16} />
              {t("followUp.add")}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>{t("followUp.newTitle")}</DrawerHeader>
            <DrawerBody>
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>{t("followUp.fields.date")}</label>
                  <input
                    type="date"
                    value={followUpDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>{t("followUp.fields.method")}</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className={inputClass}
                  >
                    {METHOD_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {t(`followUp.methods.${keySlug(m)}`, { defaultValue: m })}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>{t("followUp.fields.reason")}</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                    placeholder={t("followUp.placeholders.reason")}
                  />
                </div>

                <div>
                  <label className={labelClass}>{t("followUp.fields.instructions")}</label>
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={3}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
                    placeholder={t("followUp.placeholders.instructions")}
                  />
                </div>

                <div>
                  <label className={labelClass}>{t("followUp.fields.visitNumber")}</label>
                  <input
                    value={visit?.visitNumber ?? ""}
                    disabled
                    className={`${inputClass} cursor-not-allowed text-slate-500`}
                  />
                </div>
              </div>
            </DrawerBody>
            <DrawerFooter>
              <Button type="button" onClick={handleSaveFollowUp} disabled={isSavingFollowUp}>
                {isSavingFollowUp ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={14} className="animate-spin" /> {t("common.saving")}
                  </span>
                ) : (
                  t("followUp.save")
                )}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <FollowUpCardSkeleton key={i} />
          ))}
        </div>
      ) : followUpRows.length === 0 ? (
        <div className="mx-4 mb-4 flex flex-col items-center justify-center rounded-lg border border-gray-100 bg-white px-6 py-14 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 ring-8 ring-blue-50/50">
            <FileText className="h-6 w-6 text-primary" />
          </span>
          <p className="text-sm font-semibold text-slate-800">{t("followUp.empty.title")}</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
            {t("followUp.empty.body")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 px-4 pb-4 md:grid-cols-2">
          {followUpRows.map((row) => (
            <div key={row.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100">
                    <CalendarDays className="h-4 w-4 text-purple-600" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-primary">{row.followupDate}</p>
                    <p className="text-xs text-slate-400">{t("followUp.fields.date")}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    row.booked
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {row.booked
                    ? t("followUp.appointmentLinked")
                    : row.status === "-"
                    ? row.status
                    : t(`followUp.status.${keySlug(row.status)}`, {
                        defaultValue: row.status,
                      })}
                </span>
              </div>

              <div className="mt-3 flex items-start gap-2 text-sm">
                <FileText className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">{t("followUp.reasonLabel")}</p>
                  <p className="font-semibold text-gray-600">{row.reason}</p>
                </div>
              </div>

              {row.method !== "-" && (
                <p className="mt-2 text-xs text-slate-500">
                  {t("followUp.fields.method")}:{" "}
                  <span className="font-medium text-slate-700">
                    {t(`followUp.methods.${keySlug(row.method)}`, {
                      defaultValue: row.method,
                    })}
                  </span>
                </p>
              )}

              {row.instructions !== "-" && (
                <div className="mt-3 flex items-start gap-2 text-sm">
                  <Info className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">{t("followUp.fields.instructions")}</p>
                    <p className="font-semibold text-gray-600">{row.instructions}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
