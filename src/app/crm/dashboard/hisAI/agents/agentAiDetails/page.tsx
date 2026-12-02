"use client";

import Modal from "@/components/reuseableComponents/Modal";
import Select from "@/components/ui/Select";
import { useRouter, useSearchParams } from "next/navigation";
import type { ElementType, ReactNode } from "react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Flag } from "@next-languages/flags";
import {
  ArrowLeft,
  Bot,
  Box,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Database,
  EllipsisVertical,
  GitBranch,
  MessageCircle,
  Mic,
  Pause,
  Pencil,
  PhoneCall,
  Play,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sparkles,
  TriangleAlert,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { initialPrompt, settingsItems, voiceLanguages } from "../constants";
import {
  useCreateAssistantMutation,
  useDeleteAgentSpecialitiesMutation,
  useEditAgentMutation,
  useGetAssistantByIdQuery,
  useGetAssistantVoicesQuery,
  useGetConfigEnumsQuery,
  useGetPromptByTypeQuery,
  useGetPurchasePhoneNumberQuery,
} from "@/features/api/aiApi";
import { showAlert } from "@/utils/sweetalert";
import AgentAvailabilityModal from "../modals/agentAvailabilityModal";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";

// Accent values are sent to the API; labels are translated at render (hisAIA.details.accents.<value>).
const voiceAccentsByLanguage: Record<string, string[]> = {
  en: ["american", "british", "australian"],
  ar: ["saudi"],
};

const ToolbarButton = ({
  icon: Icon,
  children,
  className = "",
  iconClassName = "",
  ariaLabel,
  onClick,
}: {
  icon: ElementType;
  children?: ReactNode;
  className?: string;
  iconClassName?: string;
  ariaLabel?: string;
  onClick?: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm text-slate-600 transition hover:bg-slate-50 ${className}`}
  >
    <Icon className={`h-4 w-4 ${iconClassName}`} />
    {children && <span>{children}</span>}
  </button>
);

const FieldLabel = ({
  children,
  help,
}: {
  children: ReactNode;
  help?: string;
}) => (
  <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-500">
    {children}
    {help && (
      <span title={help} className="cursor-help">
        <CircleHelp className="h-3.5 w-3.5 text-slate-300" />
      </span>
    )}
  </label>
);

const SettingSelect = ({
  value,
  onChange,
  options,
  prefix,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<string | { label: string; value: string }>;
  prefix?: ReactNode;
}) => {
  const normalizedOptions = options.map((option) =>
    typeof option === "string" ? { label: option, value: option } : option
  );

  return (
    <div className="relative flex items-center rounded-lg border border-gray-200 bg-slate-50/50">
      {prefix && <span className="ps-3 text-base">{prefix}</span>}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none bg-transparent px-3 pe-9 text-sm text-slate-600 outline-none"
      >
        {normalizedOptions.map((option, index) => (
          <option key={`${option.value}-${index}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 h-4 w-4 text-slate-400" />
    </div>
  );
};

const RangeControl = ({
  label,
  help,
  value,
  choices,
  onChange,
}: {
  label: string;
  help?: string;
  value: number;
  choices: number[];
  onChange: (value: number) => void;
}) => {
  const selectedIndex = Math.max(choices.indexOf(value), 0);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <FieldLabel help={help}>{label}</FieldLabel>
        <bdi className="text-xs font-medium text-slate-700">{value}</bdi>
      </div>
      <input
        type="range"
        min={0}
        max={choices.length - 1}
        step={1}
        value={selectedIndex}
        onChange={(event) => onChange(choices[Number(event.target.value)])}
        className="h-1.5 w-full cursor-pointer accent-red-500"
      />
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        {choices.map((choice) => (
          <span key={choice}>{choice}</span>
        ))}
      </div>
    </div>
  );
};

const Toggle = ({
  checked,
  onChange,
  label,
  help,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  help?: string;
}) => (
  <div className="grid w-full grid-cols-[36px_minmax(0,1fr)_14px] items-center gap-x-2">
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative z-10 h-5 w-9 rounded-full transition-colors ${
        checked ? "bg-red-500" : "bg-slate-200"
      }`}
    >
      <span
        className={`absolute start-0 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked
            ? "translate-x-4 rtl:-translate-x-4"
            : "translate-x-0.5 rtl:-translate-x-0.5"
        }`}
      />
    </button>
    <span className="min-w-0 text-sm leading-5 text-slate-600">{label}</span>
    {help && (
      <span
        title={help}
        className="flex h-4 w-4 cursor-help items-center justify-center justify-self-end"
      >
        <CircleHelp className="h-3.5 w-3.5 text-slate-300" />
      </span>
    )}
  </div>
);

const K = "hisAIA.details.";

export default function AgentAiDetails() {
  const t: any = useT("crm");
  const searchParams = useSearchParams();
  const assistantId = searchParams.get("assistantId");
  const requestedAgentType = searchParams.get("type");
  const [specialities, setSpecialities] = useState<string[]>(() =>
    searchParams.getAll("specialities")
  );
  const { data: specialityData, isFetching: loadingSpecialities } =
    useSpecialityMasterQuery({});
  const specialityOptions = (specialityData?.data || []).map((item) => ({
    label: item.specialityName,
    value: item.id,
  }));

  const promptType = requestedAgentType || "inbound";
  const [voiceLanguageFilter, setVoiceLanguageFilter] = useState("");
  const [voiceAccentFilter, setVoiceAccentFilter] = useState("");
  const [voiceGenderFilter, setVoiceGenderFilter] = useState("");
  const [voicePage, setVoicePage] = useState(1);
  const { data: assistantResponse, refetch: refetchAssistantDetails } =
    useGetAssistantByIdQuery({ assistantId }, { skip: !assistantId });
  const { data: getPhoneNumbersList } = useGetPurchasePhoneNumberQuery({});
  const { data: promptResponse } = useGetPromptByTypeQuery(
    { promptType },
    { skip: Boolean(assistantId), refetchOnMountOrArgChange: true }
  );
  const { data: getVoicesList, isFetching: isVoicesFetching } =
    useGetAssistantVoicesQuery(
      {
        gender: voiceGenderFilter,
        accent: voiceAccentFilter,
        language: voiceLanguageFilter,
        page: voicePage,
        page_size: 20,
      },
      { refetchOnMountOrArgChange: true }
    );
  const [editAgent, { isLoading: isEditing }] = useEditAgentMutation();
  const [deleteAgentSpecialities, { isLoading: deletingSpecialities }] =
    useDeleteAgentSpecialitiesMutation();
  const specialityDeletePending = useRef(false);

  const purchasedPhoneNumbers = Array.isArray(getPhoneNumbersList)
    ? getPhoneNumbersList
    : getPhoneNumbersList?.items ?? [];
  const allVoicesList = Array.isArray(getVoicesList)
    ? getVoicesList
    : getVoicesList?.results ?? getVoicesList?.data ?? [];
  const voiceList = allVoicesList
    .map((item) => {
      const voiceId = item?.voice_id ?? item?.voiceId ?? item?.id;
      if (!voiceId) return null;
      return {
        id: String(voiceId),
        name:
          item?.name?.split(" - ")[0] ||
          item?.voice_name ||
          t(K + "voice.unnamed"),
        description:
          item?.description || item?.name || t(K + "voice.defaultDescription"),
        language: item?.labels?.language || item?.language || "English",
        accent: item?.labels?.accent || item?.accent || "None",
        gender: item?.labels?.gender || item?.gender || "Not specified",
        previewUrl:
          item?.preview_url || item?.previewUrl || item?.audio_url || "",
      };
    })
    .filter(Boolean);

  const attachedPhoneNumberOptions = [
    { label: t(K + "general.selectPhoneNumber"), value: "" },
    ...purchasedPhoneNumbers.map(
      (phone: {
        id: string;
        phone_number_id?: string;
        phoneNumberId?: string;
        number?: string;
        phone_number?: string;
        friendly_name?: string;
      }) => {
        const phoneNumberId =
          phone.phone_number_id ?? phone.phoneNumberId ?? phone.id;
        if (!phoneNumberId) return null;
        return {
          label:
            phone.number ||
            phone.phone_number ||
            phone.friendly_name ||
            t(K + "general.unnamedNumber"),
          value: String(phoneNumberId),
        };
      }
    ),
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  const router = useRouter();
  const [createAssistant, { isLoading: isSaving }] =
    useCreateAssistantMutation();
  const isSubmitting = isSaving || isEditing || deletingSpecialities;
  const [createdAssistantId, setCreatedAssistantId] = useState<string | null>(
    null
  );
  const [prompt, setPrompt] = useState(initialPrompt);
  const [assistantName, setAssistantName] = useState("");
  const [draftAssistantName, setDraftAssistantName] = useState("");
  const [isEditingAssistantName, setIsEditingAssistantName] = useState(false);
  const [isGreetingModalOpen, setIsGreetingModalOpen] = useState(false);
  const [greetingMode, setGreetingMode] = useState<"agent" | "human">("agent");
  const [greetingMessage, setGreetingMessage] = useState(
    "Hello! Thanks for calling, how can I help you today?"
  );
  const [draftGreetingMode, setDraftGreetingMode] = useState<"agent" | "human">(
    "agent"
  );
  const [draftGreetingMessage, setDraftGreetingMessage] = useState(
    "Hello! Thanks for calling, how can I help you today?"
  );
  const [activeSettings, setActiveSettings] = useState<Set<string>>(
    () => new Set(["general"])
  );
  const [endCallReason, setEndCallReason] = useState("");
  const [endCallReasons, setEndCallReasons] = useState<
    Array<{ id: number; reason: string; closingMessage: boolean }>
  >([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(true);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const [aiModel, setAiModel] = useState("GPT-4o");
  const [selectedPhoneNumberId, setSelectedPhoneNumberId] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [voice, setVoice] = useState("O7LV5fxosQChiBE7l6Wz");
  const [draftVoice, setDraftVoice] = useState("O7LV5fxosQChiBE7l6Wz");
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [voiceSearch, setVoiceSearch] = useState("");
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const voicePreviewRef = useRef<HTMLAudioElement | null>(null);
  const originalAgentPayloadRef = useRef<Record<string, unknown> | null>(null);
  const [speed, setSpeed] = useState(1);
  const [stability, setStability] = useState(0.5);
  const [similarity, setSimilarity] = useState(0.75);
  const [saveRecordings, setSaveRecordings] = useState(true);
  const [saveTranscripts, setSaveTranscripts] = useState(true);
  const [attachModal, setAttachModal] = useState<"knowledge" | "memory" | null>(
    null
  );
  const [attachmentSearch, setAttachmentSearch] = useState("");
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] =
    useState("insight-engine");
  const [isTestMenuOpen, setIsTestMenuOpen] = useState(false);
  const testMenuRef = useRef<HTMLDivElement>(null);
  const [isWebCallOpen, setIsWebCallOpen] = useState(false);
  const [webCallStatus, setWebCallStatus] = useState<"idle" | "connecting">(
    "idle"
  );
  const selectedPhoneNumberLabel = selectedPhoneNumberId
    ? attachedPhoneNumberOptions.find(
        (option) => option.value === selectedPhoneNumberId
      )?.label
    : undefined;
  const attachedPhoneNumber =
    selectedPhoneNumberLabel ||
    (assistantResponse?.data ?? assistantResponse)?.phone_number?.number ||
    "";
  const isPhoneNumberAttached = Boolean(attachedPhoneNumber);
  const displayedPhoneNumber =
    attachedPhoneNumber || t(K + "header.noPhoneNumber");
  const agentType =
    (assistantResponse?.data ?? assistantResponse)?.type ||
    requestedAgentType ||
    "inbound";
  const selectedVoice = voiceList.find((item) => item?.id === voice);
  const savedAgent = assistantResponse?.data ?? assistantResponse;
  const purpose = assistantId
    ? savedAgent?.purpose
    : searchParams.get("purpose");
  const scope = assistantId
    ? savedAgent?.outbound_purpose
    : searchParams.get("outbound_purpose");
  const needsSpeciality =
    purpose === "generalEnquiry" ||
    (agentType === "outbound" &&
      purpose === "appointment" &&
      scope === "speciality");
  const languageAccentValues = voiceLanguageFilter
    ? voiceAccentsByLanguage[voiceLanguageFilter] ?? []
    : Array.from(new Set(Object.values(voiceAccentsByLanguage).flat()));
  const availableVoiceAccentOptions = [
    { label: t(K + "voiceModal.allAccents"), value: "" },
    ...languageAccentValues.map((value) => ({
      label: t(K + `accents.${value}`, { defaultValue: value }),
      value,
    })),
  ];
  const voiceFilterLanguageOptions = [
    { label: t(K + "voiceModal.allLanguages"), value: "" },
    ...voiceLanguages.map((item) => ({
      value: item.code,
      label: (
        <span className="flex items-center gap-2">
          <Suspense fallback={<span className="h-4 w-6 bg-slate-100" />}>
            <Flag
              countryCode={item.countryCode}
              size="none"
              width={24}
              height={16}
              className="shrink-0 overflow-hidden rounded-sm"
            />
          </Suspense>
          {t(K + `voiceLanguages.${keySlug(item.name)}`, {
            defaultValue: item.name,
          })}
        </span>
      ),
    })),
  ];
  // Fixed vocab coming back from the voices API (value kept English, label translated).
  const voiceAttrLabel = (group: string, value: string) =>
    t(K + `${group}.${keySlug(value)}`, { defaultValue: value });
  const filteredVoices = voiceList.filter((item) => {
    if (!item) return false;
    const searchValue = voiceSearch.trim().toLowerCase();
    return (
      !searchValue ||
      item.name.toLowerCase().includes(searchValue) ||
      item.id.toLowerCase().includes(searchValue)
    );
  });

  const openVoiceModal = () => {
    setDraftVoice(voice);
    setVoiceSearch("");
    setIsVoiceModalOpen(true);
  };

  const previewVoice = (voiceId: string, previewUrl: string) => {
    if (!previewUrl) return;

    if (playingVoiceId === voiceId && voicePreviewRef.current) {
      voicePreviewRef.current.pause();
      setPlayingVoiceId(null);
      return;
    }

    voicePreviewRef.current?.pause();
    const audio = new Audio(previewUrl);
    voicePreviewRef.current = audio;
    setPlayingVoiceId(voiceId);
    audio.addEventListener("ended", () => setPlayingVoiceId(null), {
      once: true,
    });
    void audio.play().catch(() => setPlayingVoiceId(null));
  };

  useEffect(
    () => () => {
      voicePreviewRef.current?.pause();
    },
    []
  );
  useEffect(() => {
    if (assistantId || !promptResponse) return;

    const promptDefaults = promptResponse?.data ?? promptResponse;
    const defaultPrompt =
      promptDefaults?.prompt ?? promptDefaults?.default_prompt;
    const defaultGreeting = promptDefaults?.greeting;
    const defaultVoiceId =
      promptDefaults?.voice?.id ??
      promptDefaults?.voice_id ??
      promptDefaults?.voiceId;

    if (typeof defaultPrompt === "string") setPrompt(defaultPrompt);
    if (typeof defaultGreeting === "string") {
      setGreetingMode(defaultGreeting ? "agent" : "human");
      setDraftGreetingMode(defaultGreeting ? "agent" : "human");
      setGreetingMessage(defaultGreeting);
      setDraftGreetingMessage(defaultGreeting);
    }
    if (defaultVoiceId) {
      const normalizedVoiceId = String(defaultVoiceId);
      setVoice(normalizedVoiceId);
      setDraftVoice(normalizedVoiceId);
    }
  }, [assistantId, promptResponse]);

  useEffect(() => {
    if (!assistantId || !assistantResponse) return;

    const agent = assistantResponse?.data ?? assistantResponse;

    const name = agent.assistant_name ?? "";
    const greeting = agent.greeting ?? "";
    const reasons = Array.isArray(agent.end_call_reasons)
      ? agent.end_call_reasons
      : [];
    const normalizedReasons = reasons.map((reason) =>
      typeof reason === "string" ? reason : reason?.reason ?? ""
    );
    const agentLanguage = agent.language ?? agent.assistant_language;
    const normalizedLanguage = String(
      typeof agentLanguage === "object"
        ? agentLanguage?.value ?? agentLanguage?.code ?? ""
        : agentLanguage ?? ""
    );
    const normalizedPhoneNumberId = String(
      agent.phone_number_id ?? agent.phone_number?.id ?? ""
    );

    setCreatedAssistantId(String(agent.id ?? assistantId));
    setSpecialities(
      Array.isArray(agent.specialities)
        ? agent.specialities.map((item) =>
            typeof item === "string" ? item : item.speciality_id
          )
        : []
    );
    setAssistantName(name);
    setDraftAssistantName(name);
    setPrompt(agent.default_prompt ?? initialPrompt);
    setVoice(agent.voice_id ? String(agent.voice_id) : "");
    setSelectedPhoneNumberId(normalizedPhoneNumberId);
    setStatusFilter(normalizedLanguage);
    setTimezone(agent.timezone ?? "Asia/Kolkata");
    setSpeed(Number(agent.speed ?? 1));
    setStability(Number(agent.stability ?? 0.5));
    setSimilarity(Number(agent.similarity_boost ?? 0.75));
    setSaveRecordings(Boolean(agent.recording));
    setSaveTranscripts(Boolean(agent.transcript));
    setGreetingMode(greeting ? "agent" : "human");
    setDraftGreetingMode(greeting ? "agent" : "human");
    setGreetingMessage(greeting);
    setDraftGreetingMessage(greeting);
    setEndCallReasons(
      normalizedReasons.map((reason, index) => ({
        id: index + 1,
        reason,
        closingMessage: false,
      }))
    );
    originalAgentPayloadRef.current = {
      assistant_name:
        name.trim() ||
        ((agent.type ?? requestedAgentType ?? "inbound") === "inbound"
          ? "My Inbound Assistant"
          : "My Outbound Assistant"),
      voice_id: agent.voice_id ? String(agent.voice_id) : "",
      default_prompt: agent.default_prompt ?? initialPrompt,
      transcript: Boolean(agent.transcript),
      recording: Boolean(agent.recording),
      phone_number_id: normalizedPhoneNumberId,
      type: agent.type ?? requestedAgentType ?? "inbound",
      speed: Number(agent.speed ?? 1),
      stability: Number(agent.stability ?? 0.5),
      similarity_boost: Number(agent.similarity_boost ?? 0.75),
      language: normalizedLanguage,
      greeting,
      end_call_reasons: normalizedReasons,
      timezone: agent.timezone ?? "Asia/Kolkata",
      is_active: agent.is_active ?? true,
      purpose: agent.purpose ?? "appointment",
      outbound_purpose: agent.outbound_purpose ?? "",
      specialities: Array.isArray(agent.specialities) ? agent.specialities : [],
    };
    const populatedSettings = new Set<string>(["general"]);
    if (
      (agent.voice_id != null,
      agent.speed != null ||
        agent.stability != null ||
        agent.similarity_boost != null)
    ) {
      populatedSettings.add("voice");
    }
    if (agent.recording != null || agent.transcript != null) {
      populatedSettings.add("security");
    }
    if (reasons.length > 0) {
      populatedSettings.add("end-call");
    }
    setActiveSettings(populatedSettings);
  }, [assistantId, assistantResponse, requestedAgentType]);

  useEffect(() => {
    if (!isTestMenuOpen) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!testMenuRef.current?.contains(event.target as Node)) {
        setIsTestMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsTestMenuOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isTestMenuOpen]);

  const [statusFilter, setStatusFilter] = useState("");

  const { data: configEnums, isLoading: areEnumsLoading } =
    useGetConfigEnumsQuery({});

  const languageOptions = useMemo(
    () =>
      (Array.isArray(configEnums?.AssistantLanguage)
        ? configEnums.AssistantLanguage
        : []
      )
        .map((option) => ({
          label: option.name.replaceAll("_", " - "),
          value: option.value,
        }))
        .sort(
          (a, b) => Number(b.value === "en-US") - Number(a.value === "en-US")
        ),
    [configEnums]
  );

  const specialityRecords = (ids: string[]) =>
    ids.map((id) => ({
      speciality_id: id,
      speciality_name:
        specialityOptions.find((item) => String(item.value) === String(id))
          ?.label ||
        savedAgent?.specialities?.find((item) => item?.speciality_id === id)
          ?.speciality_name ||
        "",
    }));

  const handleSpecialitiesChange = async (nextIds: string[]) => {
    if (specialityDeletePending.current || isSubmitting) return;
    const saved = (originalAgentPayloadRef.current?.specialities ||
      []) as Array<string | { speciality_id: string }>;
    const persistedIds = saved.map((item) =>
      typeof item === "string" ? item : item.speciality_id
    );
    const removedIds = specialities.filter(
      (id) => !nextIds.includes(id) && persistedIds.includes(id)
    );
    const addedIds = nextIds.filter((id) => !persistedIds.includes(id));
    if (!assistantId) {
      setSpecialities(nextIds);
      return;
    }
    if (nextIds.length === 0) {
      showAlert(
        "error",
        "At least one speciality is required. Add another before removing this one."
      );
      return;
    }
    specialityDeletePending.current = true;
    try {
      if (addedIds.length > 0) {
        const idsToSave = [...new Set([...persistedIds, ...nextIds])];
        const records = specialityRecords(idsToSave);
        const result = await editAgent({
          assistantId,
          specialitiesOnly: true,
          body: { specialities: records },
        }).unwrap();
        if (result?.success === false) throw new Error(result.message);
        if (originalAgentPayloadRef.current)
          originalAgentPayloadRef.current.specialities = records;
        setSpecialities(idsToSave);
      }
      if (removedIds.length > 0) {
        const result = await deleteAgentSpecialities({
          assistantId,
          speciality_ids: removedIds,
        }).unwrap();
        if (result?.success === false) throw new Error(result.message);
      }
      setSpecialities(nextIds);
      if (originalAgentPayloadRef.current) {
        originalAgentPayloadRef.current.specialities =
          specialityRecords(nextIds);
      }
    } catch (error) {
      const apiError = error as {
        data?: { message?: string };
        message?: string;
      };
      showAlert(
        "error",
        apiError.data?.message ||
          apiError.message ||
          "Unable to update specialities."
      );
    } finally {
      specialityDeletePending.current = false;
    }
  };

  const handleSave = async () => {
    if (needsSpeciality && specialities.length === 0) {
      showAlert("error", "Please select at least one speciality.");
      return;
    }
    if (isSubmitting) return;
    if (!voice) {
      showAlert("error", t(K + "alerts.selectVoice"));
      return;
    }
    if (!selectedPhoneNumberId) {
      showAlert("error", t(K + "alerts.selectPhone"));
      return;
    }
    const payload = {
      assistant_name:
        assistantName.trim() ||
        (agentType === "inbound"
          ? "My Inbound Assistant"
          : "My Outbound Assistant"),
      voice_id: voice,
      default_prompt: prompt,
      transcript: saveTranscripts,
      recording: saveRecordings,
      phone_number_id: selectedPhoneNumberId,
      type: agentType,
      speed,
      stability,
      similarity_boost: similarity,
      language: statusFilter,
      greeting: greetingMode === "agent" ? greetingMessage : "",
      end_call_reasons: endCallReasons.map((item) => item.reason),
      timezone,
      is_active: true,
      purpose: assistantId
        ? (assistantResponse?.data ?? assistantResponse)?.purpose ??
          "appointment"
        : searchParams.get("purpose") || "appointment",
      outbound_purpose: assistantId
        ? (assistantResponse?.data ?? assistantResponse)?.outbound_purpose ?? ""
        : searchParams.get("outbound_purpose") || "",
      specialities: specialityRecords(specialities),
    };
    try {
      if (assistantId) {
        const originalPayload = originalAgentPayloadRef.current ?? {};
        const changedPayload = Object.fromEntries(
          Object.entries(payload).filter(
            ([key, value]) =>
              JSON.stringify(value) !== JSON.stringify(originalPayload[key])
          )
        );

        if (Object.keys(changedPayload).length === 0) {
          showAlert("info", t(K + "alerts.noChanges"));
          return;
        }

        await editAgent({ assistantId, body: changedPayload }).unwrap();
        originalAgentPayloadRef.current = { ...payload };
        await refetchAssistantDetails();
        setCreatedAssistantId(assistantId);
        showAlert("success", t(K + "alerts.updated"));
        setIsAvailabilityOpen(true);
        return;
      }
      const response = await createAssistant(payload).unwrap();
      const createdId =
        response?.id ??
        response?.assistant_id ??
        response?.data?.id ??
        response?.data?.assistant_id;
      if (!createdId) {
        showAlert("error", t(K + "alerts.missingId"));
        return;
      }
      setCreatedAssistantId(String(createdId));
      showAlert("success", t(K + "alerts.saved"));
      setIsAvailabilityOpen(true);
    } catch (error) {
      const apiError = error as {
        data?: { detail?: string; message?: string };
      };
      showAlert(
        "error",
        apiError.data?.detail ||
          apiError.data?.message ||
          t(K + "alerts.saveFailed")
      );
    }
  };

  const addEndCallReason = () => {
    const reason = endCallReason.trim();
    if (!reason) return;

    setEndCallReasons((currentReasons) => [
      ...currentReasons,
      { id: Date.now(), reason, closingMessage: false },
    ]);
    setEndCallReason("");
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-slate-100 p-3 sm:p-5">
      <div className="mx-auto overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
        <header className="flex min-h-16 flex-wrap items-center gap-2 overflow-visible border-b border-gray-200 px-3 py-2">
          <ToolbarButton
            icon={ArrowLeft}
            iconClassName="rtl:rotate-180"
            ariaLabel={t("common.back")}
            onClick={() => router.back()}
          />

          <div className="flex min-w-64 items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-slate-400">
              <Bot className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {isEditingAssistantName ? (
                  <input
                    autoFocus
                    value={draftAssistantName}
                    onChange={(event) =>
                      setDraftAssistantName(event.target.value)
                    }
                    onFocus={(event) => event.currentTarget.select()}
                    onBlur={(event) => {
                      const nextName = event.currentTarget.value.trim();
                      setAssistantName(nextName || assistantName);
                      setDraftAssistantName(nextName || assistantName);
                      setIsEditingAssistantName(false);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.blur();
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        event.currentTarget.value = assistantName;
                        setDraftAssistantName(assistantName);
                        setIsEditingAssistantName(false);
                      }
                    }}
                    aria-label={t(K + "header.assistantNameAria")}
                    className="h-7 w-44 rounded border border-red-300 bg-white px-2 text-sm font-semibold text-slate-900 outline-none ring-2 ring-red-100"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftAssistantName(assistantName);
                      setIsEditingAssistantName(true);
                    }}
                    className="group flex min-w-0 items-center gap-2 text-start"
                    aria-label={t(K + "header.editNameAria")}
                  >
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {assistantName ||
                        (agentType === "inbound"
                          ? t(K + "header.defaultInbound")
                          : t(K + "header.defaultOutbound"))}
                    </span>
                    <Pencil className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-red-500" />
                  </button>
                )}
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  V1
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">
                {t(`hisAIA.agents.agentTypes.${keySlug(agentType)}.title`, {
                  defaultValue: agentType,
                })}{" "}
                •
                <span
                  className={`ms-1 ${
                    isPhoneNumberAttached ? "text-black" : "text-amber-500"
                  }`}
                >
                  {!isPhoneNumberAttached && "△ "}
                  {isPhoneNumberAttached ? (
                    <bdi>{displayedPhoneNumber}</bdi>
                  ) : (
                    displayedPhoneNumber
                  )}
                </span>
              </p>
            </div>
          </div>

          <span className="ms-auto flex shrink-0 items-center gap-1 text-xs text-slate-400"></span>

          <ToolbarButton
            icon={Settings}
            className={isSettingsOpen ? "!bg-slate-50 !text-slate-900" : ""}
            onClick={() => {
              setIsWebCallOpen(false);
              setIsSettingsOpen((open) => !open);
            }}
          >
            {t(K + "header.settings")}
          </ToolbarButton>
          {assistantId && (
            <ToolbarButton
              icon={Settings}
              className={
                isAvailabilityOpen ? "!bg-slate-50 !text-slate-900" : ""
              }
              onClick={() => {
                if (!createdAssistantId) {
                  showAlert("error", t(K + "alerts.saveFirst"));
                  return;
                }
                setIsAvailabilityOpen(true);
              }}
            >
              {t(K + "header.editAvailability")}
            </ToolbarButton>
          )}

          <div ref={testMenuRef} className="relative shrink-0">
            <ToolbarButton
              icon={Play}
              className="!border-green-600 !bg-green-600 !text-white hover:!bg-green-700"
              onClick={() => setIsTestMenuOpen((isOpen) => !isOpen)}
            >
              {t(K + "header.test")}
            </ToolbarButton>

            {isTestMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 top-[calc(100%+6px)] z-50 w-44 rounded-lg border border-gray-200 bg-white p-1.5 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsTestMenuOpen(false);
                    setIsSettingsOpen(false);
                    setWebCallStatus("idle");
                    setIsWebCallOpen(true);
                  }}
                  className="flex w-full items-center gap-2 rounded-md bg-red-500 px-3 py-2.5 text-start text-sm font-medium text-white hover:bg-red-600"
                >
                  <Volume2 className="h-4 w-4" /> {t(K + "header.webCall")}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setIsTestMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-start text-sm text-slate-500 hover:bg-slate-100"
                >
                  <PhoneCall className="h-4 w-4" /> {t(K + "header.phoneCall")}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setIsTestMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-start text-sm text-slate-500 hover:bg-slate-100"
                >
                  <MessageCircle className="h-4 w-4" /> {t(K + "header.chat")}
                </button>
              </div>
            )}
          </div>
          <ToolbarButton
            icon={Save}
            className={`!border-red-500 !bg-red-500 !text-white hover:!bg-red-600 ${
              isSubmitting ? "pointer-events-none opacity-60" : ""
            }`}
            onClick={handleSave}
          >
            {isSubmitting
              ? t("common.saving")
              : assistantId
              ? t(K + "header.update")
              : t("common.save")}
          </ToolbarButton>
          <ToolbarButton
            icon={EllipsisVertical}
            ariaLabel={t(K + "header.moreActions")}
          />
        </header>

        <div
          className={`grid ${
            isSettingsOpen || isWebCallOpen
              ? "lg:grid-cols-[minmax(0,1fr)_320px]"
              : "grid-cols-1"
          }`}
        >
          <main className="min-w-0 p-4 sm:p-5">
            <section className="mb-5">
              <div className="flex items-center gap-1.5">
                <h2 className="text-xs font-semibold text-slate-900">
                  {t(K + "greeting.title")}
                </h2>
                <CircleHelp className="h-3.5 w-3.5 text-slate-400" />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {greetingMode === "agent" ? (
                    <>
                      {t(K + "greeting.agentFirst")} • “
                      {greetingMessage ? (
                        <bdi>{greetingMessage}</bdi>
                      ) : (
                        t(K + "greeting.autoGenerated")
                      )}
                      ”
                    </>
                  ) : (
                    t(K + "greeting.humanFirst")
                  )}
                </span>
                <span className="hidden">
                  Agent speaks first • “Hey, you&apos;ve called to [company].
                  How may I assist you today?”
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraftGreetingMode(greetingMode);
                    setDraftGreetingMessage(greetingMessage);
                    setIsGreetingModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-gray-200 px-2 py-1 text-slate-600 hover:bg-slate-50"
                >
                  <Settings className="h-3 w-3" /> {t(K + "greeting.configure")}
                </button>
              </div>
            </section>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-bold text-slate-950">
                {t(K + "prompt.title")}
              </h1>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-600"
              >
                {t(K + "prompt.guidelines")}{" "}
                <Sparkles className="h-3.5 w-3.5" />
              </button>
            </div>

            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="flex min-h-12 flex-wrap items-center justify-end gap-4 border-b border-gray-200 px-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Box className="h-4 w-4" /> {t(K + "prompt.preCallVariables")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch className="h-4 w-4" />{" "}
                  {t(K + "prompt.actionResults")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-4 w-4" /> {t(K + "prompt.actions")}
                </span>
              </div>
              <textarea
                aria-label={t(K + "prompt.aria")}
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                }}
                className="min-h-[470px] w-full resize-y px-4 py-4 text-sm leading-8 text-slate-600 outline-none placeholder:text-slate-400"
              />
            </section>
          </main>

          {isSettingsOpen && (
            <aside className="border-t border-gray-200 bg-slate-50/60 p-4 lg:border-s lg:border-t-0">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-950">
                  {t(K + "settings.title")}
                </h2>
                <button
                  type="button"
                  aria-label={t(K + "settings.closeAria")}
                  onClick={() => setIsSettingsOpen(false)}
                  className="rounded-full p-1 text-slate-500 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {settingsItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    !item.disabled && activeSettings.has(item.id);

                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-lg border border-gray-200 bg-white"
                    >
                      <button
                        type="button"
                        disabled={item.disabled}
                        aria-disabled={item.disabled}
                        onClick={() =>
                          setActiveSettings((current) => {
                            const next = new Set(current);
                            if (next.has(item.id)) {
                              next.delete(item.id);
                            } else {
                              next.add(item.id);
                            }
                            return next;
                          })
                        }
                        className="flex w-full items-center gap-3 px-3 py-3 text-start text-sm text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-60"
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded ${
                            isActive
                              ? "bg-red-50 text-red-500"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>
                          {t(K + `settings.items.${keySlug(item.id)}`, {
                            defaultValue: item.label,
                          })}
                        </span>
                        {isActive ? (
                          <ChevronDown className="ms-auto h-4 w-4" />
                        ) : (
                          <ChevronRight className="ms-auto h-4 w-4 rtl:rotate-180" />
                        )}
                      </button>

                      {item.id === "general" && isActive && (
                        <div className="space-y-4 border-t border-gray-100 px-3 pb-4 pt-3">
                          {(needsSpeciality || specialities.length > 0) && (
                            <div>
                              <FieldLabel help="Select the specialities this agent should handle.">
                                <span className="text-red-500">* </span>{" "}
                                Speciality
                              </FieldLabel>
                              <Select
                                multiple
                                options={specialityOptions}
                                value={specialities}
                                onChange={handleSpecialitiesChange}
                                disabled={isSubmitting}
                                loading={loadingSpecialities}
                                placeholder="Select specialties"
                              />
                            </div>
                          )}
                          <div>
                            <FieldLabel>
                              {t(K + "general.attachPhoneNumber")}
                            </FieldLabel>
                            <SettingSelect
                              value={selectedPhoneNumberId}
                              onChange={setSelectedPhoneNumberId}
                              options={attachedPhoneNumberOptions}
                            />
                          </div>
                          <div>
                            <FieldLabel help={t(K + "general.languageHelp")}>
                              {t(K + "general.language")}
                            </FieldLabel>

                            <Select
                              placeholder={t(K + "general.languagePlaceholder")}
                              value={statusFilter}
                              onChange={setStatusFilter}
                              options={languageOptions}
                              loading={areEnumsLoading}
                              searchable
                              onSearchChange={undefined}
                              isLoading={undefined}
                              isMulti={undefined}
                              loadOptions={undefined}
                              label={undefined}
                              name={undefined}
                              register={undefined}
                              error={undefined}
                            />
                          </div>
                          <div>
                            <FieldLabel help={t(K + "general.aiModelHelp")}>
                              {t(K + "general.aiModel")}
                            </FieldLabel>
                            <SettingSelect
                              value={aiModel}
                              onChange={setAiModel}
                              options={["GPT"]}
                              prefix={
                                <Sparkles className="h-4 w-4 text-sky-600" />
                              }
                            />
                          </div>
                          <div>
                            <FieldLabel>{t(K + "general.timezone")}</FieldLabel>
                            <SettingSelect
                              value={timezone}
                              onChange={setTimezone}
                              options={[
                                "Asia/Kolkata",
                                "Asia/Riyadh",
                                "Europe/London",
                                "America/New_York",
                              ]}
                            />
                          </div>
                        </div>
                      )}

                      {item.id === "voice" && isActive && (
                        <div className="space-y-4 border-t border-gray-100 px-3 pb-4 pt-3">
                          <div>
                            <FieldLabel>{t(K + "voice.label")}</FieldLabel>
                            <button
                              type="button"
                              onClick={openVoiceModal}
                              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white p-2 text-start transition hover:border-[
#f1f5f9] hover:bg-violet-50/30"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-200 bg-violet-50 text-[#192e43]">
                                <Volume2 className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-slate-800">
                                  {selectedVoice?.name || t(K + "voice.select")}
                                </span>
                                <span className="block truncate text-xs text-slate-500">
                                  {selectedVoice ? (
                                    <>
                                      {voiceAttrLabel(
                                        "accents",
                                        selectedVoice.accent
                                      )}
                                      •
                                      {voiceAttrLabel(
                                        "genders",
                                        selectedVoice.gender
                                      )}
                                      • {t(K + "voice.idLabel")}:
                                      <bdi>{selectedVoice.id}</bdi>
                                    </>
                                  ) : (
                                    t(K + "voice.choose")
                                  )}
                                </span>
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-[#192e43] rtl:rotate-180" />
                            </button>
                          </div>

                          <RangeControl
                            label={t(K + "voice.speed")}
                            help={t(K + "voice.speedHelp")}
                            value={speed}
                            choices={[0.7, 1, 1.2]}
                            onChange={setSpeed}
                          />
                          <RangeControl
                            label={t(K + "voice.stability")}
                            help={t(K + "voice.stabilityHelp")}
                            value={stability}
                            choices={[0, 0.5, 1]}
                            onChange={setStability}
                          />
                          <RangeControl
                            label={t(K + "voice.similarity")}
                            help={t(K + "voice.similarityHelp")}
                            value={similarity}
                            choices={[0, 0.75, 1]}
                            onChange={setSimilarity}
                          />
                          <div className="flex items-center gap-2"></div>
                        </div>
                      )}

                      {item.id === "security" && isActive && (
                        <div className="space-y-4 border-t border-gray-100 px-3 pb-4 pt-3">
                          <Toggle
                            checked={saveRecordings}
                            onChange={setSaveRecordings}
                            label={t(K + "security.saveRecordings")}
                            help={t(K + "security.saveRecordingsHelp")}
                          />
                          <Toggle
                            checked={saveTranscripts}
                            onChange={setSaveTranscripts}
                            label={t(K + "security.saveTranscripts")}
                            help={t(K + "security.saveTranscriptsHelp")}
                          />
                        </div>
                      )}

                      {item.id === "end-call" && isActive && (
                        <div className="border-t border-gray-100 px-3 pb-3 pt-3">
                          <p className="text-xs leading-5 text-slate-500">
                            {t(K + "endCall.description")}
                          </p>
                          {endCallReasons.length > 0 && (
                            <div className="mt-4 space-y-2.5">
                              {endCallReasons.map((endCallItem) => (
                                <div
                                  key={endCallItem.id}
                                  className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <p className="min-w-0 break-words text-sm font-medium leading-5 text-slate-800">
                                      {endCallItem.reason}
                                    </p>
                                    <button
                                      type="button"
                                      aria-label={t(K + "endCall.removeAria", {
                                        reason: endCallItem.reason,
                                      })}
                                      onClick={() => {
                                        setEndCallReasons((currentReasons) =>
                                          currentReasons.filter(
                                            (reason) =>
                                              reason.id !== endCallItem.id
                                          )
                                        );
                                      }}
                                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-400 text-slate-500 transition hover:border-red-400 hover:bg-red-50 hover:text-red-500"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="mt-3 flex rounded-md border border-gray-200 bg-white p-1">
                            <input
                              value={endCallReason}
                              onChange={(event) =>
                                setEndCallReason(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  addEndCallReason();
                                }
                              }}
                              placeholder={t(K + "endCall.placeholder")}
                              className="min-w-0 flex-1 px-2 text-xs outline-none"
                            />
                            <button
                              type="button"
                              onClick={addEndCallReason}
                              disabled={!endCallReason.trim()}
                              className="rounded border border-gray-200 px-3 py-1.5 text-xs text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {t(K + "endCall.enter")}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
          )}

          {isWebCallOpen && (
            <aside className="flex min-h-[620px] flex-col border-t border-gray-200 bg-white lg:border-s lg:border-t-0">
              <div className="flex h-14 items-center justify-between border-b border-gray-200 px-4">
                <h2 className="text-lg font-bold text-slate-950">
                  {t(K + "webCall.title")}
                </h2>
                <button
                  type="button"
                  aria-label={t(K + "webCall.closeAria")}
                  onClick={() => {
                    setIsWebCallOpen(false);
                    setWebCallStatus("idle");
                  }}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {webCallStatus === "idle" ? (
                <>
                  <div className="flex-1 p-4">
                    <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-600">
                      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      {t(K + "webCall.transferNote")}
                    </div>
                  </div>
                  <div className="border-t border-gray-100 p-4">
                    <button
                      type="button"
                      onClick={() => setWebCallStatus("connecting")}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-green-600 text-sm font-semibold text-white shadow hover:bg-green-700"
                    >
                      <Volume2 className="h-4 w-4" /> {t(K + "webCall.start")}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-4 pt-4">
                    <div className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                      {t(K + "webCall.title")}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)] p-[2px]">
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                        <div className="flex h-16 items-center gap-0.5">
                          {[
                            [22, "bg-violet-500"],
                            [38, "bg-pink-500"],
                            [52, "bg-red-500"],
                            [30, "bg-orange-500"],
                            [60, "bg-amber-500"],
                            [40, "bg-lime-500"],
                            [54, "bg-green-500"],
                            [34, "bg-cyan-500"],
                            [48, "bg-blue-500"],
                            [26, "bg-violet-500"],
                          ].map(([height, color], index) => (
                            <span
                              key={index}
                              className={`w-1 rounded-full ${color} animate-pulse`}
                              style={{ height: `${height}px` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <h3 className="mt-5 text-sm font-semibold text-slate-900">
                      {t(K + "webCall.connecting")}
                    </h3>
                    <p className="mt-2 text-xs text-slate-400">
                      {t(K + "webCall.settingUp")}
                    </p>
                  </div>

                  <div className="space-y-4 border-t border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={t(K + "webCall.toggleMic")}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-slate-500 hover:bg-slate-50"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                      <Volume2 className="h-4 w-4 text-slate-400" />
                      <input
                        aria-label={t(K + "webCall.volumeAria")}
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="100"
                        className="min-w-0 flex-1 accent-red-500"
                      />
                      <bdi className="text-xs text-slate-600">100%</bdi>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWebCallStatus("idle")}
                      className="h-11 w-full rounded-md bg-red-500 text-sm font-semibold text-white shadow hover:bg-red-600"
                    >
                      {t(K + "webCall.end")}
                    </button>
                  </div>
                </>
              )}
            </aside>
          )}
        </div>
      </div>

      {isGreetingModalOpen && (
        <Modal
          title=""
          bgWhite="true"
          isButtonHidden={true}
          hideTopBorder={true}
          modalClass="sm:max-w-lg !p-0 overflow-hidden"
          headerClass="!hidden"
          bodyClass="!p-0"
          onClose={() => setIsGreetingModalOpen(false)}
        >
          <div className="bg-white p-5 sm:p-6">
            <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setDraftGreetingMode("agent")}
                className={`rounded-md px-3 py-3 text-sm font-medium transition ${
                  draftGreetingMode === "agent"
                    ? "bg-red-500 text-white shadow-sm"
                    : "text-slate-500 hover:bg-white"
                }`}
              >
                {t(K + "greeting.agentFirst")}
              </button>
              <button
                type="button"
                onClick={() => setDraftGreetingMode("human")}
                className={`rounded-md px-3 py-3 text-sm font-medium transition ${
                  draftGreetingMode === "human"
                    ? "bg-red-500 text-white shadow-sm"
                    : "text-slate-500 hover:bg-white"
                }`}
              >
                {t(K + "greeting.humanFirst")}
              </button>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              {draftGreetingMode === "agent"
                ? t(K + "greeting.agentDescription")
                : t(K + "greeting.humanDescription")}
            </p>

            {draftGreetingMode === "agent" && (
              <>
                <label className="mt-5 flex items-center gap-1 text-sm font-medium text-slate-800">
                  {t(K + "greeting.message")}
                  <span title={t(K + "greeting.messageHelp")}>
                    <CircleHelp className="h-3.5 w-3.5 text-slate-300" />
                  </span>
                </label>
                <textarea
                  value={draftGreetingMessage}
                  onChange={(event) =>
                    setDraftGreetingMessage(event.target.value)
                  }
                  rows={2}
                  placeholder={t(K + "greeting.placeholder")}
                  className="mt-2 w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm leading-5 text-slate-600 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
              </>
            )}

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setIsGreetingModalOpen(false)}
                className="h-11 rounded-lg border border-gray-200 px-7 text-sm text-slate-500 transition hover:bg-slate-50"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGreetingMode(draftGreetingMode);
                  setGreetingMessage(draftGreetingMessage.trim());
                  setIsGreetingModalOpen(false);
                }}
                className="h-11 rounded-lg bg-red-500 px-8 text-sm font-medium text-white transition hover:bg-red-600"
              >
                {t("common.save")}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {isVoiceModalOpen && (
        <Modal
          title=""
          bgWhite="true"
          isButtonHidden
          hideTopBorder
          modalClass="sm:max-w-4xl !p-0 overflow-hidden"
          headerClass="!hidden"
          bodyClass="!p-0"
          onClose={() => setIsVoiceModalOpen(false)}
        >
          <div className="flex max-h-[85vh] flex-col bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {t(K + "voiceModal.title")}
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(false)}
                  className="rounded-md border border-gray-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  disabled={!draftVoice}
                  onClick={() => {
                    setVoice(draftVoice);
                    setIsVoiceModalOpen(false);
                  }}
                  className="rounded-md bg-[#192e43] px-4 py-2 text-sm font-medium text-white hover:bg-[#192e43] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("common.save")}
                </button>
              </div>
            </div>

            <div className="grid min-h-0 flex-1 md:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="space-y-5 border-e border-gray-200 bg-slate-50/60 p-4">
                <h3 className="font-medium text-slate-700">
                  {t(K + "voiceModal.filters")}
                </h3>
                <div>
                  <FieldLabel>{t(K + "voiceModal.language")}</FieldLabel>
                  <Select
                    value={voiceLanguageFilter}
                    onChange={(value) => {
                      setVoiceLanguageFilter(value);
                      setVoiceAccentFilter("");
                      setVoicePage(1);
                    }}
                    options={voiceFilterLanguageOptions}
                    searchable={false}
                    onSearchChange={undefined}
                    isLoading={undefined}
                    isMulti={undefined}
                    loadOptions={undefined}
                    label={undefined}
                    name={undefined}
                    register={undefined}
                    error={undefined}
                  />
                </div>
                <div>
                  <FieldLabel>{t(K + "voiceModal.accent")}</FieldLabel>
                  <SettingSelect
                    value={voiceAccentFilter}
                    onChange={(value) => {
                      setVoiceAccentFilter(value);
                      setVoicePage(1);
                    }}
                    options={availableVoiceAccentOptions}
                  />
                </div>
                <div>
                  <FieldLabel>{t(K + "voiceModal.gender")}</FieldLabel>
                  <div className="space-y-2">
                    {[
                      { label: t(K + "voiceModal.all"), value: "" },
                      { label: t(K + "voiceModal.female"), value: "female" },
                      { label: t(K + "voiceModal.male"), value: "male" },
                    ].map((gender) => (
                      <label
                        key={gender.label}
                        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
                      >
                        <input
                          type="radio"
                          name="voice-gender"
                          value={gender.value}
                          checked={voiceGenderFilter === gender.value}
                          onChange={() => {
                            setVoiceGenderFilter(gender.value);
                            setVoicePage(1);
                          }}
                          className="h-4 w-4 accent-[#192e43]"
                        />
                        {gender.label}
                      </label>
                    ))}
                  </div>
                </div>
              </aside>

              <section className="flex min-h-0 flex-col">
                <div className="flex items-center gap-2 border-b border-gray-100 p-3">
                  <div className="flex h-10 flex-1 items-center gap-2 rounded-md border border-gray-200 px-3">
                    <Search className="h-4 w-4 text-slate-400" />
                    <input
                      value={voiceSearch}
                      onChange={(event) => setVoiceSearch(event.target.value)}
                      placeholder={t(K + "voiceModal.searchPlaceholder")}
                      className="min-w-0 flex-1 text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={t(K + "voiceModal.clearSearchAria")}
                    onClick={() => setVoiceSearch("")}
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-slate-500 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-[55vh] overflow-y-auto">
                  {filteredVoices.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                      {t(K + "voiceModal.noMatch")}
                    </p>
                  ) : (
                    filteredVoices.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 border-b border-dashed border-gray-200 px-4 py-4 hover:bg-slate-50"
                      >
                        <input
                          type="radio"
                          name="selected-voice"
                          checked={draftVoice === item.id}
                          onChange={() => setDraftVoice(item.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-[#192e43]"
                        />
                        <button
                          type="button"
                          onClick={() => setDraftVoice(item.id)}
                          className="min-w-0 flex-1 text-start"
                        >
                          <span className="block text-sm font-medium text-slate-800">
                            {item.name}
                          </span>
                          <span className="mt-0.5 block truncate text-sm text-slate-500">
                            {item.description}
                          </span>
                          <span className="mt-2 flex flex-wrap gap-1.5 text-xs text-slate-600">
                            <span className="rounded border border-gray-200 px-2 py-0.5">
                              {t(K + "voiceModal.languageLabel", {
                                value: voiceAttrLabel(
                                  "voiceLanguages",
                                  item.language
                                ),
                              })}
                            </span>
                            <span className="rounded border border-gray-200 px-2 py-0.5">
                              {t(K + "voiceModal.accentLabel", {
                                value: voiceAttrLabel("accents", item.accent),
                              })}
                            </span>
                            <span className="rounded border border-gray-200 px-2 py-0.5 capitalize">
                              {voiceAttrLabel("genders", item.gender)}
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={!item.previewUrl}
                          onClick={() => previewVoice(item.id, item.previewUrl)}
                          aria-label={t(K + "voiceModal.previewAria", {
                            name: item.name,
                          })}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-[#192e43] hover:bg-
#f1f5f9 disabled:text-slate-300"
                        >
                          {playingVoiceId === item.id ? (
                            <Pause
                              className="h-4 w-4 fill-
#f1f5f9 text-
#f1f5f9"
                            />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>
        </Modal>
      )}

      {attachModal && (
        <Modal
          title=""
          bgWhite="true"
          isButtonHidden={true}
          hideTopBorder={true}
          modalClass="sm:max-w-2xl !p-0 overflow-hidden min-h-[70vh]"
          headerClass="!hidden"
          bodyClass="!p-0"
          onClose={() => setAttachModal(null)}
        >
          <div className="flex min-h-[70vh] flex-col bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                {attachModal === "knowledge"
                  ? t(K + "attach.knowledgeTitle")
                  : t(K + "attach.memoryTitle")}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAttachModal(null)}
                  className="rounded-md border border-gray-200 px-3 py-2 text-xs text-slate-500 hover:bg-slate-50"
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  onClick={() => setAttachModal(null)}
                  className="rounded-md bg-red-500 px-3 py-2 text-xs font-medium text-white hover:bg-red-600"
                >
                  {t("common.add")}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-4">
              <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-gray-200 px-3">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  value={attachmentSearch}
                  onChange={(event) => setAttachmentSearch(event.target.value)}
                  placeholder={
                    attachModal === "knowledge"
                      ? t(K + "attach.searchKnowledge")
                      : t(K + "attach.searchMemory")
                  }
                  className="min-w-0 flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                type="button"
                aria-label={t(K + "attach.refreshAria")}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-slate-500 hover:bg-slate-50"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            {attachModal === "knowledge" ? (
              <div className="flex-1">
                {"insight engine".includes(attachmentSearch.toLowerCase()) && (
                  <button
                    type="button"
                    onClick={() => setSelectedKnowledgeBase("insight-engine")}
                    className={`flex w-full items-center gap-3 border-b border-red-100 px-5 py-3 text-start ${
                      selectedKnowledgeBase === "insight-engine"
                        ? "bg-red-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        selectedKnowledgeBase === "insight-engine"
                          ? "border-red-500"
                          : "border-gray-300"
                      }`}
                    >
                      {selectedKnowledgeBase === "insight-engine" && (
                        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                      )}
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-slate-800">
                        {t(K + "attach.insightEngine")}
                      </span>
                      <span className="block text-xs text-slate-400">
                        {t(K + "attach.oneDocument")}
                      </span>
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 shadow-sm">
                  <Database className="h-6 w-6" />
                </span>
                <h3 className="text-sm font-semibold text-slate-900">
                  {t(K + "attach.noMemory")}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  {t(K + "attach.noMemoryDesc")}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {isAvailabilityOpen && (
        <AgentAvailabilityModal
          assistantId={assistantId}
          createdAssistantId={createdAssistantId}
          setIsAvailabilityOpen={setIsAvailabilityOpen}
        />
      )}
    </div>
  );
}
