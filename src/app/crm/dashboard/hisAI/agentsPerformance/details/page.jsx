"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  AudioLines,
  ArrowRight,
  Download,
  FileText,
  Headphones,
  PhoneCall,
  Pencil,
} from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useGetCallLogsQuery,
  useGetCallLogByIdQuery,
  useGetSummaryCardsDataQuery,
  useGetAppointmentsBySpecialityBreakdownQuery,
} from "@/features/api/aiApi";
import Link from "next/link";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";

import { useT } from "@/lib/i18n/useT";
import { formatDuration as formatLogDuration } from "../../logs/constants";
import CallsAppointmentsLineChart from "./callsAppointmentsLineChart";
import {
  callRecordingTranscriptColumns,
  SPECIALITY_COLUMNS,
  STAT_CARDS,
  TONES,
} from "./constants";
import BestTimeToTalk from "./bestTimeToTalk";

const CARD =
  "min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5";
const CARD_TITLE = "text-base font-semibold text-gray-800";
const OUTLINE_BTN =
  "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#40566c]/25 bg-white px-4 text-sm font-medium text-[#40566c] shadow-sm transition-colors hover:border-[#40566c] hover:bg-[#40566c]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#40566c]/30 focus-visible:ring-offset-2";

function StatCard({ label, value, icon: Icon, tone, loading }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${TONES[tone].icon}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="my-0.5 text-2xl font-bold">
          {loading ? (
            <span
              aria-label="Loading"
              className="block h-8 w-20 animate-pulse rounded bg-gray-100"
            />
          ) : (
            value
          )}
        </div>
      </div>
    </div>
  );
}

const ErrorMessage = ({ children }) => (
  <p role="alert" className="text-sm text-red-600">
    {children}
  </p>
);

function CallRecordingPanel({ callId, selectedCall }) {
  const { currentData, isFetching, isError } = useGetCallLogByIdQuery(
    { callId },
    { skip: !callId }
  );
  const call = currentData?.data ?? currentData?.item ?? currentData;
  const recording =
    call?.recording_path ||
    call?.recording_url ||
    call?.recordingUrl ||
    call?.audio_url ||
    call?.recording;
  const transcriptUrl =
    typeof call?.transcript === "string" &&
    /^https?:\/\//i.test(call.transcript)
      ? call.transcript
      : "";
  const [remoteTranscript, setRemoteTranscript] = useState({
    url: "",
    text: "",
    loading: false,
    error: false,
  });
  const [audioFailed, setAudioFailed] = useState(false);
  useEffect(() => {
    if (!transcriptUrl) return;
    const controller = new AbortController();
    setRemoteTranscript({
      url: transcriptUrl,
      text: "",
      loading: true,
      error: false,
    });
    fetch(`/api/transcript?url=${encodeURIComponent(transcriptUrl)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load transcript");
        return response.text();
      })
      .then((text) => {
        if (!controller.signal.aborted)
          setRemoteTranscript({
            url: transcriptUrl,
            text,
            loading: false,
            error: false,
          });
      })
      .catch((error) => {
        if (error.name !== "AbortError")
          setRemoteTranscript({
            url: transcriptUrl,
            text: "",
            loading: false,
            error: true,
          });
      });
    return () => controller.abort();
  }, [transcriptUrl]);
  const transcript =
    call?.messages ||
    call?.conversation ||
    (transcriptUrl
      ? remoteTranscript.url === transcriptUrl
        ? remoteTranscript.text
        : ""
      : call?.transcript);
  const items = Array.isArray(transcript)
    ? transcript
        .map((item, index) => ({
          id: item.id ?? index,
          role:
            item.role || item.speaker || item.who || item.type || "Assistant",
          text: item.text || item.content || item.message || "",
        }))
        .filter((item) => item.text)
    : typeof transcript === "string"
    ? transcript
        .split("\n")
        .filter((text) => text.trim())
        .map((text, id) => ({ id, role: "", text }))
    : [];
  return (
    <aside
      className="flex h-[460px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#40566c]/10 bg-white shadow-sm xl:h-0 xl:min-h-full"
      aria-busy={isFetching}
    >
      {!callId ? (
        <p className="text-sm text-slate-500">No call records available.</p>
      ) : isFetching ? (
        <div
          role="status"
          className="h-48 animate-pulse rounded-lg bg-slate-50"
          aria-label="Loading recording and transcript"
        />
      ) : isError ? (
        <p role="alert" className="text-sm text-slate-500">
          No recording or transcript available for this call.
        </p>
      ) : (
        <>
          <div className="flex shrink-0 items-center gap-3 border-b border-[#40566c]/5 bg-[#40566c]/5 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#40566c]/10 text-[#40566c]">
              <AudioLines className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="break-all text-sm font-semibold text-[#40566c]">
                Call ID: {call?.call_id || call?.id || callId}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                <span>
                  From: <bdi>{selectedCall?.from_number}</bdi>
                </span>
                <ArrowRight className="h-3 w-3" />
                <span>
                  To: <bdi>{selectedCall?.to_number}</bdi>
                </span>
                <span>| Duration: {selectedCall?.duration}</span>
              </p>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4">
            <div className="shrink-0 rounded-xl border border-[#40566c]/10 bg-gradient-to-br from-white to-slate-50/70 p-3 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-3 text-sm font-semibold text-[#40566c]">
                  <Headphones className="h-5 w-5 text-[#2563EB]" />
                  Recording
                </h3>
                {typeof recording === "string" && recording && (
                  <a
                    href={recording}
                    download
                    className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2.5 py-1 text-xs font-medium text-[#2563EB] hover:bg-[#BFDBFE]"
                  >
                    <Download className="h-3 w-3 text-[#2563EB]" />
                    Download
                  </a>
                )}
              </div>
              {typeof recording === "string" && recording && !audioFailed ? (
                <audio
                  key={recording}
                  controls
                  preload="metadata"
                  className="h-12 w-full rounded-full accent-[#40566c]"
                  src={recording}
                  onError={() => setAudioFailed(true)}
                />
              ) : (
                <p className="rounded-lg bg-[#40566c]/5 p-4 text-sm text-slate-500">
                  No recording available.
                </p>
              )}
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#40566c]/10 bg-gradient-to-br from-white to-slate-50/70 p-3 shadow-sm">
              <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-3 text-sm font-semibold text-[#40566c]">
                  <FileText className="h-5 w-5  text-[#2563EB]" />
                  Transcript
                </h3>
                {!items.length && !transcriptUrl && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-600">
                    No transcript available
                  </span>
                )}
              </div>
              {transcriptUrl &&
              (remoteTranscript.url !== transcriptUrl ||
                remoteTranscript.loading) ? (
                <p role="status" className="text-sm text-slate-500">
                  Loading transcript…
                </p>
              ) : transcriptUrl && remoteTranscript.error ? (
                <p role="alert" className="text-sm text-slate-500">
                  Unable to load transcript.
                </p>
              ) : items.length ? (
                <ul
                  aria-label="Call transcript"
                  tabIndex={0}
                  className="scrollbarstyle min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pe-1"
                >
                  {items.map((item) => {
                    const isCaller =
                      /^(caller|user|customer|patient|human)$/i.test(item.role);
                    return (
                      <li
                        key={item.id}
                        className={`rounded-lg p-3 text-sm ${
                          isCaller ? "bg-slate-50" : "bg-[#40566c]/5"
                        }`}
                      >
                        {item.role && (
                          <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-500">
                            {item.role}
                          </span>
                        )}
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {item.text}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-xl bg-[#40566c]/[0.03] p-4 text-center text-xs text-slate-400">
                  <FileText className="h-8 w-8 text-[#40566c]/35" />
                  No transcript available for this call.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </aside>
  );
}

function AgentCallLogs({ assistantId }) {
  const [selectedCallId, setSelectedCallId] = useState("");
  const t = useT("crm");

  const { currentData, isFetching, isError } = useGetCallLogsQuery(
    { assistant_id: assistantId, pageNumber: 1, pageSize: 5 },
    { skip: !assistantId }
  );
  const rows = Array.isArray(currentData?.items)
    ? currentData.items.slice(0, 5).map((item) => ({
        id: item.id,
        from_number: item.from_number || "—",
        to_number: item.to_number || "—",
        duration: formatLogDuration(item.duration_in_seconds, t),
      }))
    : [];
  const activeCallId =
    rows.find((row) => row.id === selectedCallId)?.id || rows[0]?.id;
  const columns = callRecordingTranscriptColumns({
    setSelectedCallId,
    activeCallId,
    t,
  });
  return (
    <section className="min-w-0 rounded-2xl border border-[#40566c]/5 bg-white p-4 shadow-[0_8px_30px_-15px_#40566c30] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
            <PhoneCall className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Call Recordings &amp; Transcripts
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              View and listen to call recordings with their corresponding
              transcripts.
            </p>
          </div>
        </div>
        {assistantId && (
          <Link
            href={`/crm/dashboard/hisAI/logs?assistant_id=${encodeURIComponent(
              assistantId
            )}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#40566c]/5 px-4 py-2.5 text-xs font-medium text-[#40566c] transition-colors hover:bg-[#40566c]/10"
          >
            View all calls <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      {!assistantId ? (
        <p className="text-sm text-slate-500">
          Select an assistant to see call logs.
        </p>
      ) : isError ? (
        <p role="alert" className="text-sm text-red-600">
          Unable to load call logs.
        </p>
      ) : isFetching ? (
        <TableSkeleton rows={5} columns={4} />
      ) : (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex min-h-[425px] min-w-0 flex-col overflow-hidden rounded-2xl border [&_td]:py-3">
            <DataTable
              columns={columns}
              data={rows}
              cardShow
              pageName="Call Logs"
              showSearchAndFilter={false}
              showGlobalSearch={false}
              pagination={false}
            />
            <p className="mt-auto border-t border-[#40566c]/10 px-4 py-4 text-xs text-slate-500">
              Showing {rows.length} of{" "}
              {currentData?.totalCount ??
                currentData?.total_count ??
                rows.length}{" "}
              recordings
            </p>
          </div>
          <CallRecordingPanel
            key={activeCallId || "empty"}
            callId={activeCallId}
            selectedCall={rows.find((row) => row.id === activeCallId)}
          />
        </div>
      )}
    </section>
  );
}

export default function AgentDetails() {
  const assistantId = useSearchParams().get("assistantId")?.trim();

  const router = useRouter();

  const {
    currentData,
    isFetching: loading,
    isError,
  } = useGetSummaryCardsDataQuery({ assistantId }, { skip: !assistantId });
  const summary = currentData?.data ?? currentData;
  const {
    currentData: specialityData,
    isFetching: specialityLoading,
    isError: specialityError,
  } = useGetAppointmentsBySpecialityBreakdownQuery(
    { assistant_id: assistantId },
    { skip: !assistantId }
  );
  const specialityBreakdown = specialityData?.data ?? specialityData;
  const specialityRows = Array.isArray(specialityBreakdown?.rows)
    ? specialityBreakdown.rows.map((row) => ({ ...row, id: row.speciality_id }))
    : [];

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[1800px] grid-cols-1 gap-5 px-3 py-6 text-gray-800 sm:px-5 lg:px-7">
      <header>
        <nav className="text-xs text-gray-500">
          CRM AI ›{" "}
          <Link
            href={"/crm/dashboard/hisAI/agentsPerformance"}
            className="hover:underline"
          >
            Agent Performance
          </Link>{" "}
          › <b className="font-medium text-gray-800">Agent Details</b>
        </nav>

        <h1 className="mb-1 text-2xl font-semibold text-gray-700">
          Agent Performance Details
        </h1>
        <p className="text-sm text-gray-500">
          Track agent performance, calls, appointments and insights — all in one
          place.
        </p>
      </header>
      <section className={`${CARD} flex flex-wrap items-center gap-3.5`}>
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
          <Bot className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
            DrCare – {summary?.assistant?.name}
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                summary?.assistant?.is_active
                  ? "bg-[#dcf7e8] text-[#15935a]"
                  : "bg-[#fee2e2] text-[#dc2626]"
              }`}
            >
              {summary?.assistant?.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="mt-1 text-xs capitalize text-gray-500">
            {summary?.assistant?.type} - {summary?.assistant?.purpose} -{" "}
            {summary?.assistant?.outbound_purpose}
          </div>
        </div>
        <button
          type="button"
          className={OUTLINE_BTN}
          onClick={() =>
            router.push(
              `/crm/dashboard/hisAI/agents/agentAiDetails?assistantId=${assistantId}`
            )
          }
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit Agent
        </button>
      </section>
      {isError && <ErrorMessage>Unable to load agent summary.</ErrorMessage>}
      {!assistantId && (
        <ErrorMessage>
          Assistant ID is missing. Open agent details from Agent Performance.
        </ErrorMessage>
      )}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {STAT_CARDS.map(({ getValue, ...card }) => (
          <StatCard
            key={card.label}
            {...card}
            value={getValue(summary)}
            loading={loading}
          />
        ))}
      </section>

      {/* Appointments by speciality */}
      <section className={CARD}>
        <h2 className={`${CARD_TITLE} mb-4`}>Appointments by Speciality</h2>
        {!assistantId ? (
          <p className="text-sm text-slate-500">
            Select an assistant to see appointments by speciality.
          </p>
        ) : specialityLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : specialityError ? (
          <ErrorMessage>
            Unable to load appointments by speciality.
          </ErrorMessage>
        ) : specialityBreakdown?.supports_speciality === false ? (
          <p className="text-sm text-slate-500">
            Speciality breakdown is not supported for this assistant.
          </p>
        ) : (
          <DataTable
            columns={SPECIALITY_COLUMNS}
            data={specialityRows}
            pageName="Speciality"
            showSearchAndFilter={false}
            showGlobalSearch={false}
            pagination={false}
          />
        )}
      </section>

      {/* calls and appointments line chat */}
      <section className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        {/* Line chart */}
        <CallsAppointmentsLineChart CARD={CARD} assistantId={assistantId} />
        {/* Best time to talk card */}
        <BestTimeToTalk assistantId={assistantId} CARD={CARD} />
      </section>
      <AgentCallLogs key={assistantId} assistantId={assistantId} />
    </div>
  );
}
