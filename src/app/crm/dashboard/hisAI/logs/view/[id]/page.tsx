"use client";

import { useGetCallLogByIdQuery } from "@/features/api/aiApi";
import {
  AlertCircle,
  Bot,
  Clock3,
  DoorOpen,
  PhoneCall,
  RefreshCw,
  Search,
  User,
  Waves,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GoArrowLeft } from "react-icons/go";
import CallStatusBadge from "@/components/reuseableComponents/CallStatusBadge";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

const LOAD_FAILED = "__load_failed__";

const displayValue = (value) =>
  value === undefined || value === null || value === "" ? "—" : String(value);

const formatDateTime = (value, lang) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  return new Intl.DateTimeFormat(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatDuration = (value, t) => {
  const totalSeconds = Math.max(0, Math.floor(Number(value) || 0));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (!minutes) return t("hisAIB.duration.sec", { n: seconds });
  return seconds
    ? t("hisAIB.duration.minSec", { min: minutes, sec: seconds })
    : t("hisAIB.duration.min", { n: minutes });
};

const getTranscriptItems = (call) => {
  const transcript =
    call?.messages || call?.conversation || call?.transcript || [];
  const callerRoles = ["caller", "user", "customer", "patient", "human"];

  if (Array.isArray(transcript)) {
    return transcript.map((item, index) => ({
      id: item.id || index,
      role: callerRoles.includes(
        String(item.role || item.speaker || item.type)
          .trim()
          .toLowerCase()
      )
        ? "caller"
        : "assistant",
      text: item.text || item.content || item.message || "",
    }));
  }

  if (typeof transcript === "string" && transcript.trim()) {
    return transcript
      .split("\n")
      .map((text) => text.trim())
      .filter(Boolean)
      .map((text, index) => {
        const speakerMatch = text.match(
          /^(caller|user|customer|patient|human|assistant|ai assistant|agent|bot)\s*:\s*/i
        );
        const speaker = speakerMatch?.[1]?.toLowerCase() || "";

        return {
          id: index,
          role: callerRoles.includes(speaker) ? "caller" : "assistant",
          text: speakerMatch ? text.slice(speakerMatch[0].length).trim() : text,
        };
      });
  }

  return [];
};

export default function ViewCallLogs() {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const params = useParams();
  const callId = String(params.id || "");
  const [transcriptSearch, setTranscriptSearch] = useState("");
  const [transcriptContent, setTranscriptContent] = useState("");
  const [isTranscriptLoading, setIsTranscriptLoading] = useState(false);
  const [transcriptError, setTranscriptError] = useState("");
  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useGetCallLogByIdQuery({ callId }, { skip: !callId });

  const call = useMemo(
    () => response?.data || response?.item || response || {},
    [response]
  );
  const transcriptUrl =
    typeof call.transcript === "string" && /^https?:\/\//i.test(call.transcript)
      ? call.transcript
      : "";

  useEffect(() => {
    if (!transcriptUrl) {
      setTranscriptContent("");
      setTranscriptError("");
      setIsTranscriptLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsTranscriptLoading(true);
    setTranscriptContent("");
    setTranscriptError("");

    fetch(`/api/transcript?url=${encodeURIComponent(transcriptUrl)}`, {
      signal: controller.signal,
    })
      .then(async (result) => {
        if (!result.ok) {
          const error = await result.json().catch(() => null);
          throw new Error(error?.message || LOAD_FAILED);
        }
        return result.text();
      })
      .then(setTranscriptContent)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setTranscriptContent("");
          setTranscriptError(error.message || LOAD_FAILED);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsTranscriptLoading(false);
      });

    return () => controller.abort();
  }, [transcriptUrl]);
  const assistant = call?.assistant || {};
  const transcriptItems = useMemo(() => {
    const search = transcriptSearch.trim().toLowerCase();
    const items = getTranscriptItems({
      ...call,
      transcript: transcriptContent || (transcriptUrl ? [] : call.transcript),
    });

    if (!search) return items;
    return items.filter(
      (item) =>
        item.text.toLowerCase().includes(search) ||
        item.role.toLowerCase().includes(search)
    );
  }, [call, transcriptContent, transcriptSearch, transcriptUrl]);

  const status = displayValue(call.status);
  const recordingUrl =
    call.recording_path ||
    call.recording_url ||
    call.recordingUrl ||
    call.audio_url ||
    call.recording;

  const information = [
    ["callId", call?.call_id || call?.id || callId],
    ["assistantName", assistant?.assistant_name || call?.assistant_name || "—"],
    ["assistantId", assistant?.id || call?.assistant_id || call?.entity_id],
    ["callStatus", status, "status"],
    ["callType", call?.call_type || call?.assistant?.type || call.direction],
    ["from", call?.from_number],
    ["to", call?.to_number],
    [
      "duration",
      formatDuration(call?.duration_in_seconds ?? call?.duration, t),
    ],
    ["startTime", formatDateTime(call?.started_at || call?.start_time, lang)],
    ["endTime", formatDateTime(call?.ended_at || call?.end_time, lang)],
    ["endReason", call?.end_reason],
    // [
    //   "Labels",
    //   Array.isArray(call.labels) ? call.labels.join(", ") : call.labels,
    // ],
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 text-sm text-slate-500">
        {t("hisAIB.callLog.loading")}
      </div>
    );
  }

  if (isError) {
    return (
      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-(--main-bg) p-4 md:p-6">
        <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm md:px-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-8 w-8 text-(--primary-red)" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-slate-900">
            {t("hisAIB.callLog.errorTitle")}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            {t("hisAIB.callLog.errorBody")}
          </p>

          <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <GoArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("hisAIB.callLog.backToLogs")}
            </button>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-(--primary-red) px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              {t("hisAIB.callLog.tryAgain")}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6">
      <button
        onClick={() => router.back()}
        className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("common.back")}
      </button>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900">
            {t("hisAIB.callLog.title")}
          </h1>
          {/* <CallStatusBadge status={call.status} /> */}
        </div>
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <DoorOpen size={16} />
          {t("hisAIB.callLog.exit")}
        </button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="p-5 md:p-7">
          <SectionTitle
            icon={PhoneCall}
            title={t("hisAIB.callLog.sections.info")}
          />
          <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {information.map(([id, value, type]) => {
              const formattedValue =
                id === "callType" && typeof value === "string"
                  ? t(`hisAIB.agentType.${keySlug(value)}`, {
                      defaultValue:
                        value.charAt(0).toUpperCase() +
                        value.slice(1).toLowerCase(),
                    })
                  : displayValue(value);

              return (
                <div key={id}>
                  <p className="text-xs text-slate-400">
                    {t(`hisAIB.callLog.fields.${id}`)}
                  </p>
                  {type === "status" ? (
                    <CallStatusBadge status={value} className="mt-1" />
                  ) : (
                    <p className="mt-3 text-sm font-medium text-slate-800">
                      <bdi>{formattedValue}</bdi>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-200 p-5 md:p-7">
          <SectionTitle
            icon={Waves}
            title={t("hisAIB.callLog.sections.recording")}
          />
          <div className="mt-4 rounded-full border border-slate-200 bg-slate-50 px-3 py-2">
            {recordingUrl ? (
              <audio controls className="h-10 w-full" preload="metadata">
                <source src={recordingUrl} />
                {t("hisAIB.callLog.audioUnsupported")}
              </audio>
            ) : (
              <div className="flex h-10 items-center gap-2 px-2 text-sm text-slate-400">
                <Clock3 size={16} />
                {t("hisAIB.callLog.recordingUnavailable")}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 p-5 md:p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <SectionTitle
              icon={Clock3}
              title={t("hisAIB.callLog.sections.transcript")}
            />
            <label className="relative block w-full sm:w-72">
              <Search
                size={15}
                className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={transcriptSearch}
                onChange={(event) => setTranscriptSearch(event.target.value)}
                placeholder={t("hisAIB.callLog.searchTranscript")}
                className="h-10 w-full rounded-md border border-slate-200 ps-9 pe-3 text-sm outline-none focus:border-slate-400"
              />
            </label>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 p-4">
            {isTranscriptLoading ? (
              <p className="py-8 text-center text-sm text-slate-400">
                {t("hisAIB.callLog.loadingTranscript")}
              </p>
            ) : transcriptError ? (
              <p className="py-8 text-center text-sm text-red-500">
                {transcriptError === LOAD_FAILED
                  ? t("hisAIB.callLog.transcriptLoadFailed")
                  : transcriptError}
              </p>
            ) : transcriptItems.length ? (
              <div className="space-y-3">
                {transcriptItems.map((item) => {
                  const isCaller = ["caller", "user", "customer"].includes(
                    item.role.toLowerCase()
                  );
                  const TranscriptIcon = isCaller ? User : Bot;
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-[100px_1fr] items-start gap-3"
                    >
                      <div
                        className={`flex items-center gap-2 text-xs font-medium ${
                          isCaller ? "text-green-600" : "text-sky-700"
                        }`}
                      >
                        <span
                          className={`rounded-full p-2 ${
                            isCaller ? "bg-green-50" : "bg-sky-50"
                          }`}
                        >
                          <TranscriptIcon size={14} />
                        </span>
                        {isCaller
                          ? t("hisAIB.callLog.caller")
                          : t("hisAIB.callLog.aiAssistant")}
                      </div>
                      <p
                        className={`rounded-md px-4 py-3 text-sm ${
                          isCaller
                            ? "bg-green-50 text-green-900"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-400">
                {t("hisAIB.callLog.noTranscript")}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-sky-50 p-2 text-sky-700">
        <Icon size={17} />
      </span>
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
    </div>
  );
}
