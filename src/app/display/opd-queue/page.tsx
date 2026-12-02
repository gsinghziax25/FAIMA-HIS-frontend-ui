// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useSearchParams } from "next/navigation";
// import { getAuthContext } from "@/hooks/useAuth";
// import { getUserContext } from "@/utils/buildPayloadMeta";

// // Public, unauthenticated waiting-room token display. Lives outside the
// // (app)/dashboard route group on purpose so it is never wrapped by
// // ProtectedRoute — it must load without a login. Configure per-screen via
// // ?entityId=<branch entity id>; the backend always scopes by that id so a
// // kiosk can never fall back to showing another branch's patients.
// //
// // Patient names are masked (first name + last-name initial) since this
// // screen is unauthenticated and publicly visible in the waiting room.
// //
// // Plain fetch + polling rather than the RTK Query hook: this is a
// // standalone, single-consumer display with no benefit from cross-component
// // cache sharing, and a bare fetch keeps it independent of app-wide
// // auth/session state (a kiosk should keep working even if a staff
// // session elsewhere logs out or its token expires).

// const maskName = (fullName?: string) => {
//   if (!fullName) return "Patient";
//   const parts = fullName.trim().split(/\s+/).filter(Boolean);
//   if (parts.length === 0) return "Patient";
//   if (parts.length === 1) return parts[0];
//   const first = parts[0];
//   const lastInitial = parts[parts.length - 1][0];
//   return `${first} ${lastInitial}.`;
// };

// const statusLabel: Record<string, string> = {
//   WAITING: "Waiting",
//   IN_CONSULTATION: "In Consultation",
//   COMPLETED: "Completed",
//   NO_SHOW: "No Show",
//   CANCELLED: "Cancelled",
// };

// const statusStyle: Record<string, string> = {
//   WAITING: "bg-amber-500/20 text-amber-300 border-amber-500/40",
//   IN_CONSULTATION: "bg-blue-500/20 text-blue-300 border-blue-500/40",
//   COMPLETED: "bg-green-500/20 text-green-300 border-green-500/40",
// };

// export default function PublicOpdQueueDisplay() {
//   const searchParams = useSearchParams();
//   // const entityId = searchParams.get("entityId");

//   const {  entityId } = getUserContext();
//   console.log("Entity ID:", entityId)

//   const [queue, setQueue] = useState<any>(null);
//   const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

//   useEffect(() => {
//     if (!entityId) return;

//     let cancelled = false;
//     const fetchQueue = () => {
//       fetch(
//         `${process.env.NEXT_PUBLIC_BACKEND_URL4}/api/opd/queue/today?entityId=${entityId}`
//       )
//         .then((r) => r.json())
//         .then((json) => {
//           if (cancelled) return;
//           setQueue(json?.data ?? json);
//           setLastUpdated(new Date());
//         })
//         .catch(() => {
//           // Kiosk display: stay on the last-known state rather than blank on a transient error.
//         });
//     };

//     fetchQueue();
//     const interval = setInterval(fetchQueue, 15000);
//     return () => {
//       cancelled = true;
//       clearInterval(interval);
//     };
//   }, [entityId]);

//   const patients = useMemo(() => {
//     const list = queue?.patients ?? [];
//     // Waiting patients first (by token), everything else after.
//     return [...list].sort((a: any, b: any) => {
//       const aWaiting = a?.status === "WAITING" ? 0 : 1;
//       const bWaiting = b?.status === "WAITING" ? 0 : 1;
//       if (aWaiting !== bWaiting) return aWaiting - bWaiting;
//       return Number(a?.tokenNumber) - Number(b?.tokenNumber);
//     });
//   }, [queue]);

//   if (!entityId) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-950 p-8 text-center">
//         <div>
//           <h1 className="mb-3 text-3xl font-bold text-white">
//             Display not configured
//           </h1>
//           <p className="text-lg text-slate-400">
//             Add <code className="rounded bg-slate-800 px-2 py-1">?entityId=&lt;branch id&gt;</code>{" "}
//             to this screen&apos;s URL so it knows which branch&apos;s queue to show.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-950 px-8 py-10 text-white">
//       <div className="mx-auto max-w-6xl">
//         <div className="mb-8 flex items-center justify-between">
//           <h1 className="text-4xl font-bold tracking-tight">
//             OPD Waiting Queue
//           </h1>
//           <div className="flex items-center gap-3 text-slate-400">
//             <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
//             <span className="text-lg">Live</span>
//           </div>
//         </div>

//         {patients.length === 0 ? (
//           <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-16 text-center">
//             <p className="text-2xl text-slate-500">No patients in queue</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
//             {patients.map((p: any) => (
//               <div
//                 key={p.tokenNumber + (p.patientId ?? "")}
//                 className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 px-6 py-5"
//               >
//                 <div className="flex items-center gap-5">
//                   <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-2xl font-bold">
//                     {p.tokenNumber || "—"}
//                   </div>
//                   <div>
//                     <div className="text-xl font-semibold">
//                       {maskName(p.patientName)}
//                     </div>
//                     {p.appointmentTime && (
//                       <div className="text-sm text-slate-400">
//                         Appt {p.appointmentTime}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//                 <span
//                   className={`rounded-full border px-3 py-1 text-sm font-semibold ${
//                     statusStyle[p.status] ||
//                     "border-slate-600 bg-slate-800 text-slate-300"
//                   }`}
//                 >
//                   {statusLabel[p.status] || p.status || "—"}
//                 </span>
//               </div>
//             ))}
//           </div>
//         )}

//         <p className="mt-10 text-center text-sm text-slate-600">
//           {lastUpdated
//             ? `Updated ${lastUpdated.toLocaleTimeString()} — refreshes every 15 seconds`
//             : "Refreshes automatically every 15 seconds"}
//         </p>
//       </div>
//     </div>
//   );
// }




"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Trans } from "react-i18next";
import {
  Users,
  Hourglass,
  Stethoscope,
  CheckCircle2,
  BedDouble,
  PauseCircle,
  Search,
  SlidersHorizontal,
  RefreshCw,
  Calendar,
  Clock,
  ChevronRight,
  UserRound,
} from "lucide-react";
import { getUserContext } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";

// Public, unauthenticated waiting-room token display. Lives outside the
// (app)/dashboard route group on purpose so it is never wrapped by
// ProtectedRoute — it must load without a login. The branch is resolved via
// getUserContext(); the backend always scopes by that entityId so a kiosk
// can never fall back to showing another branch's patients.
//
// Patient names are masked (first name + last-name initial) since this
// screen is unauthenticated and publicly visible in the waiting room.
//
// Plain fetch + polling rather than the RTK Query hook: this is a
// standalone, single-consumer display with no benefit from cross-component
// cache sharing, and a bare fetch keeps it independent of app-wide
// auth/session state (a kiosk should keep working even if a staff
// session elsewhere logs out or its token expires).
//
// This view has no "Call" / row-action controls and no Age-Gender column
// like the internal admin queue screen it mirrors: those need staff auth
// and data (age/gender) the public queue API doesn't return.

type PatientStatus =
  | "WAITING"
  | "IN_CONSULTATION"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED"
  | "ROOMED"
  | "ON_HOLD"
  | string;

interface Patient {
  tokenNumber: string;
  patientName: string;
  patientId: string;
  visitId: string;
  appointmentId: string;
  visitNumber: string;
  appointmentTime: string;
  checkInTime: string;
  status: PatientStatus;
  priority: string;
  chiefComplaint: string;
  waitTime: string;
  queueId: string;
  roomId: string | null;
  roomName: string | null;
}

interface QueueData {
  queueDate: string;
  totalPatients: number;
  waiting: number;
  inConsultation: number;
  completed: number;
  roomed: number;
  onHold: number;
  patients: Patient[];
}

const maskName = (fullName: string | undefined, t: any) => {
  if (!fullName) return t("opdQueueDisplay.patientFallback");
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return t("opdQueueDisplay.patientFallback");
  if (parts.length === 1) return parts[0];
  const first = parts[0];
  const lastInitial = parts[parts.length - 1][0];
  return `${first} ${lastInitial}.`;
};

const formatClockTime = (value: string | undefined, lang: string) => {
  if (!value) return "—";
  const [hh, mm] = value.split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return value;
  // Wall-clock "HH:mm" from the API: format as a local time so no timezone shift is applied.
  return new Intl.DateTimeFormat(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(2000, 0, 1, hh, mm));
};

const waitMinutes = (waitTime?: string) => {
  const match = waitTime?.match(/\d+/);
  return match ? Number(match[0]) : null;
};

const STATUS_BADGE: Record<string, string> = {
  WAITING: "bg-amber-50 text-amber-600 border-amber-200",
  IN_CONSULTATION: "bg-blue-50 text-blue-600 border-blue-200",
  COMPLETED: "bg-green-50 text-green-600 border-green-200",
  ROOMED: "bg-purple-50 text-purple-600 border-purple-200",
  ON_HOLD: "bg-orange-50 text-orange-600 border-orange-200",
  NO_SHOW: "bg-slate-100 text-slate-500 border-slate-200",
  CANCELLED: "bg-rose-50 text-rose-600 border-rose-200",
};

const PRIORITY_BADGE: Record<string, string> = {
  HIGH: "bg-rose-50 text-rose-600",
  NORMAL: "bg-blue-50 text-blue-600",
  LOW: "bg-green-50 text-green-600",
};

const SUMMARY_CARDS = [
  { key: "totalPatients", icon: Users, iconBg: "bg-blue-50", iconColor: "text-blue-500" },
  { key: "waiting", icon: Hourglass, iconBg: "bg-amber-50", iconColor: "text-amber-500" },
  { key: "inConsultation", icon: Stethoscope, iconBg: "bg-sky-50", iconColor: "text-sky-500" },
  { key: "completed", icon: CheckCircle2, iconBg: "bg-green-50", iconColor: "text-green-500" },
  { key: "roomed", icon: BedDouble, iconBg: "bg-purple-50", iconColor: "text-purple-500" },
  { key: "onHold", icon: PauseCircle, iconBg: "bg-orange-50", iconColor: "text-orange-500" },
] as const;

export default function PublicOpdQueueDisplay() {
  const t = useT("public");
  const { lang } = useLocaleFormat();
  const { entityId } = getUserContext();

  const [queue, setQueue] = useState<QueueData | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Live clock, mounted client-side only to avoid a hydration mismatch.
  useEffect(() => {
    setNow(new Date());
    const clock = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  const fetchQueue = useCallback(
    async (signal?: AbortSignal) => {
      if (!entityId) return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL4}/api/opd/queue/today?entityId=${entityId}`,
          { signal }
        );
        const json = await res.json();
        setQueue(json?.data ?? json);
        setLastUpdated(new Date());
      } catch (err) {
        // Kiosk display: stay on the last-known state rather than blank on a transient error.
      } finally {
        setRefreshing(false);
      }
    },
    [entityId]
  );

  useEffect(() => {
    if (!entityId) return;
    const controller = new AbortController();
    fetchQueue(controller.signal);
    const interval = setInterval(() => fetchQueue(controller.signal), 15000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [entityId, fetchQueue]);


  const patients = useMemo(() => {
    const list = queue?.patients ?? [];
    const q = search.trim().toLowerCase();
    const filtered = q
      ? list.filter(
          (p) =>
            p.patientName?.toLowerCase().includes(q) ||
            String(p.tokenNumber).toLowerCase().includes(q) ||
            p.visitNumber?.toLowerCase().includes(q)
        )
      : list;

    // Waiting patients first (by token), everything else after.
    return [...filtered].sort((a, b) => {
      const aWaiting = a.status === "WAITING" ? 0 : 1;
      const bWaiting = b.status === "WAITING" ? 0 : 1;
      if (aWaiting !== bWaiting) return aWaiting - bWaiting;
      return Number(a.tokenNumber) - Number(b.tokenNumber);
    });
  }, [queue, search]);

  const nowServing = useMemo(
    () => queue?.patients?.find((p) => p.status === "IN_CONSULTATION") ?? null,
    [queue]
  );

  const nextWaiting = useMemo(
    () => patients.find((p) => p.status === "WAITING") ?? null,
    [patients]
  );

  const recentlyCompleted = useMemo(
    () => (queue?.patients ?? []).filter((p) => p.status === "COMPLETED"),
    [queue]
  );

  const dateLabel = now
    ? new Intl.DateTimeFormat(dateLocale(lang), { weekday: "long", day: "2-digit", month: "short", year: "numeric" }).format(now)
    : "";
  const timeLabel = now
    ? new Intl.DateTimeFormat(timeLocale(lang), { hour: "2-digit", minute: "2-digit", hour12: true }).format(now)
    : "";

  // Display text for API enum values (status / priority); unknown values render as sent.
  const statusText = (status?: string) =>
    status ? t(`opdQueueDisplay.status.${keySlug(status)}`, { defaultValue: status }) : status;
  const priorityText = (priority?: string) =>
    t(`opdQueueDisplay.priority.${keySlug(priority || "Normal")}`, { defaultValue: priority || "Normal" });

  if (!entityId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-8 text-center">
        <div>
          <h1 className="mb-3 text-2xl font-bold text-slate-800">{t("opdQueueDisplay.notConfigured.title")}</h1>
          <p className="text-slate-500">
            {t("opdQueueDisplay.notConfigured.message")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-[1536px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-6 py-4 shadow-sm">
          <div className="flex items-center gap-4">
            <Image src="/images/logo.png" alt={t("opdQueueDisplay.logoAlt")} width={104} height={40} className="object-contain" />
            <div className="h-9 w-px bg-slate-200" />
            <div>
              <h1 className="text-xl font-bold text-slate-800">{t("opdQueueDisplay.header.title")}</h1>
              <p className="text-sm text-slate-400">{t("opdQueueDisplay.header.subtitle")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">
              <Calendar className="h-4 w-4 text-blue-500" />
              <bdi>{dateLabel}</bdi>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600">
              <Clock className="h-4 w-4 text-blue-500" />
              <bdi>{timeLabel}</bdi>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {SUMMARY_CARDS.map(({ key, icon: Icon, iconBg, iconColor }) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
                  <Icon className={`h-5 w-5 ${iconColor}`} />
                </div>
                <div>
                  <p className="text-sm text-slate-400">{t(`opdQueueDisplay.summary.${key}`)}</p>
                  <p className="text-xl font-bold text-slate-800">{queue?.[key] ?? 0}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-300 rtl:rotate-180" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          {/* Now Serving */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="flex items-center justify-between bg-slate-800 px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{t("opdQueueDisplay.nowServing.title")}</p>
                  <p className="text-xs text-blue-100">{t("opdQueueDisplay.nowServing.subtitle")}</p>
                </div>
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{t("opdQueueDisplay.nowServing.badge")}</span>
            </div>

            <div className="p-6">
              {nowServing ? (
                <div className="flex flex-col items-center rounded-xl border border-blue-100 bg-blue-50/60 py-8 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
                    <bdi>{nowServing.tokenNumber}</bdi>
                  </div>
                  <p className="text-lg font-semibold text-slate-800">{maskName(nowServing.patientName, t)}</p>
                  <p className="text-sm text-slate-400">
                    {t("opdQueueDisplay.nowServing.visit")} <bdi>{nowServing.visitNumber}</bdi>
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center py-6 text-center">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                    <UserRound className="h-9 w-9 text-slate-300" />
                  </div>
                  <p className="text-lg font-semibold text-slate-800">{t("opdQueueDisplay.nowServing.emptyTitle")}</p>
                  <p className="text-sm text-slate-400">{t("opdQueueDisplay.nowServing.emptyMessage")}</p>
                </div>
              )}

              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                <Clock className="h-4 w-4 shrink-0 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-slate-700">{t("opdQueueDisplay.nowServing.nextTitle")}</p>
                  <p className="text-xs text-slate-400">
                    {nextWaiting ? (
                      <>
                        {t("opdQueueDisplay.nowServing.token")} <bdi>{nextWaiting.tokenNumber}</bdi> ·{" "}
                        {maskName(nextWaiting.patientName, t)}
                      </>
                    ) : (
                      t("opdQueueDisplay.nowServing.nextEmpty")
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xs text-slate-400">{t("opdQueueDisplay.nowServing.currentTime")}</p>
                  <p className="text-sm font-semibold text-slate-800"><bdi>{timeLabel || "--:--"}</bdi></p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t("opdQueueDisplay.nowServing.nextAppointment")}</p>
                  <p className="text-sm font-semibold text-slate-800">
                    <bdi>{nextWaiting ? formatClockTime(nextWaiting.appointmentTime, lang) : "--:--"}</bdi>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{t("opdQueueDisplay.columns.priority")}</p>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                      PRIORITY_BADGE[(nextWaiting?.priority ?? "Normal").toUpperCase()] ?? "bg-blue-50 text-blue-600"
                    }`}
                  >
                    {priorityText(nextWaiting?.priority)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Waiting queue table */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-800">{t("opdQueueDisplay.waitingQueue.title")}</h2>
                <p className="text-sm text-slate-400">{t("opdQueueDisplay.waitingQueue.subtitle")}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("opdQueueDisplay.waitingQueue.searchPlaceholder")}
                    className="w-56 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-start text-sm">
                <thead>
                  <tr className="rounded-xl bg-slate-800 text-white">
                    <th className="rounded-s-xl px-4 py-3 font-medium">#</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.token")}</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.patientName")}</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.visitNo")}</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.apptTime")}</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.waitTime")}</th>
                    <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.priority")}</th>
                    <th className="rounded-e-xl px-4 py-3 font-medium">{t("opdQueueDisplay.columns.status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        {t("opdQueueDisplay.waitingQueue.empty")}
                      </td>
                    </tr>
                  ) : (
                    patients.map((p, idx) => {
                      const mins = waitMinutes(p.waitTime);
                      return (
                        <tr key={p.patientId + p.queueId} className="border-b border-slate-100 last:border-0">
                          <td className="px-4 py-4 text-slate-500">{idx + 1}</td>
                          <td className="px-4 py-4">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-600">
                              <bdi>{p.tokenNumber || "—"}</bdi>
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-medium text-slate-800">{maskName(p.patientName, t)}</p>
                          </td>
                          <td className="px-4 py-4 text-slate-500"><bdi>{p.visitNumber}</bdi></td>
                          <td className="px-4 py-4 text-slate-500"><bdi>{formatClockTime(p.appointmentTime, lang)}</bdi></td>
                          <td className={`px-4 py-4 font-medium ${mins !== null && mins >= 30 ? "text-red-500" : "text-slate-500"}`}>
                            <bdi>{p.waitTime ?? "—"}</bdi>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                                PRIORITY_BADGE[p.priority?.toUpperCase()] ?? "bg-blue-50 text-blue-600"
                              }`}
                            >
                              {priorityText(p.priority)}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                STATUS_BADGE[p.status] ?? "border-slate-200 bg-slate-50 text-slate-500"
                              }`}
                            >
                              {statusText(p.status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recently completed */}
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">{t("opdQueueDisplay.recentlyCompleted.title")}</h2>
              <p className="text-sm text-slate-400">{t("opdQueueDisplay.recentlyCompleted.subtitle")}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-start text-sm">
              <thead>
                <tr className="rounded-xl bg-slate-800 text-white">
                  <th className="rounded-s-xl px-4 py-3 font-medium">#</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.token")}</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.patientName")}</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.visitNo")}</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.apptTime")}</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.checkInTime")}</th>
                  <th className="px-4 py-3 font-medium">{t("opdQueueDisplay.columns.waitTime")}</th>
                  <th className="rounded-e-xl px-4 py-3 font-medium">{t("opdQueueDisplay.columns.status")}</th>
                </tr>
              </thead>
              <tbody>
                {recentlyCompleted.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      {t("opdQueueDisplay.recentlyCompleted.empty")}
                    </td>
                  </tr>
                ) : (
                  recentlyCompleted.map((p, idx) => (
                    <tr key={p.patientId + p.queueId} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-4 text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-sm font-semibold text-blue-600">
                          <bdi>{p.tokenNumber}</bdi>
                        </span>
                      </td>
                      <td className="px-4 py-4 font-medium text-slate-800">{maskName(p.patientName, t)}</td>
                      <td className="px-4 py-4 text-slate-500"><bdi>{p.visitNumber}</bdi></td>
                      <td className="px-4 py-4 text-slate-500"><bdi>{formatClockTime(p.appointmentTime, lang)}</bdi></td>
                      <td className="px-4 py-4 text-slate-500"><bdi>{formatClockTime(p.checkInTime, lang)}</bdi></td>
                      <td className="px-4 py-4 text-slate-500"><bdi>{p.waitTime}</bdi></td>
                      <td className="px-4 py-4">
                        <span className="inline-block rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-600">
                          {statusText("COMPLETED")}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          {lastUpdated ? (
            <Trans
              t={t}
              i18nKey="opdQueueDisplay.footer.updated"
              values={{ time: lastUpdated.toLocaleTimeString(timeLocale(lang)) }}
              components={{ bdi: <bdi /> }}
            />
          ) : (
            t("opdQueueDisplay.footer.auto")
          )}
        </p>
      </div>
    </div>
  );
}