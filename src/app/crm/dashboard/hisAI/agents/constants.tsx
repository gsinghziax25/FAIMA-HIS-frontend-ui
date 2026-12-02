import {
  ArrowDownLeft,
  ArrowUpRight,
  AudioWaveform,
  CircleUserRound,
  FileText,
  Gauge,
  History,
  MessageSquareText,
  MoreVertical,
  Pencil,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  ShieldCheck,
  Trash2,
  Volume2,
  Workflow,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  De,
  Fr,
  In,
  It,
  Jp,
  Kr,
  Ru,
  Sa,
  Si,
  Th,
  Tr,
  Ua,
  Us,
} from "@next-languages/flags";
import i18n from "@/lib/i18n/config";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import { keySlug } from "@/lib/i18n/slug";

// The label/title tables below keep their English defaults as exported constants (stable ids
// and values are what the API and URL params use). The get*(t) factories return the same
// arrays with the displayed text translated; `t` is optional and falls back to the global
// i18n instance so existing call sites keep working.
const resolveT = (t?: any) => t ?? i18n.getFixedT(null, "crm");

function AgentRowActions({ row, handleDeleteAgent, handleEditAgent, router }) {
  const t = useT("crm");
  const { direction } = useDirection();

  return (
    <DropdownMenu modal={false} dir={direction}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("common.actions")}
          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="w-48 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg"
      >
        <DropdownMenuItem
          onClick={() => handleEditAgent(row.id)}
          className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm text-slate-700 outline-none transition-colors focus:bg-slate-100"
          inset={""}
        >
          <Pencil className="h-4 w-4 text-blue-500" />
          <span>{t("hisAIB.agentsTable.editAgent")}</span>
        </DropdownMenuItem>
        <div className="my-1 border-t border-slate-100" />

        {/* Call Logs */}
        <DropdownMenuItem
          inset={""}
          onClick={() =>
            router.push(
              `/crm/dashboard/hisAI/logs?assistant_id=${encodeURIComponent(
                row.id
              )}`
            )
          }
          className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm text-slate-700 outline-none transition-colors focus:bg-slate-100"
        >
          <History className="h-4 w-4 text-slate-500" />
          <span>{t("hisAIB.agentsTable.viewCallLogs")}</span>
        </DropdownMenuItem>

        {/* Divider */}
        <div className="my-1 border-t border-slate-100" />

        {/* Delete */}
        <DropdownMenuItem
          inset={""}
          onClick={() => handleDeleteAgent(row.id)}
          className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm text-red-600 outline-none transition-colors focus:bg-red-50 focus:text-red-600"
        >
          <Trash2 className="h-4 w-4 text-red-500" />
          <span>{t("hisAIB.agentsTable.deleteAgent")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const getAgentsTable = (
  handleDeleteAgent,
  handleEditAgent,
  router,
  t?: any,
  onStatusChange?: (row: any) => void,
  isStatusUpdating = false
) => {
  const tr = resolveT(t);
  return [
    {
      header: tr("hisAIB.agentsTable.agentName"),
      accessor: "agentName",
      sortable: true,
      columnSearchable: true,
      render: (row) => {
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
              <CircleUserRound className="h-6 w-6 text-gray-400" />
            </div>

            <span
              className="font-medium text-gray-700 hover:text-blue-600 hover:underline cursor-pointer transition-colors duration-200"
              onClick={() => handleEditAgent(row.id)}
            >
              {row?.agentName}
            </span>
          </div>
        );
      },
    },
    {
      header: tr("hisAIB.agentsTable.type"),
      accessor: "type",
      render: (row) => {
        const type = row?.type?.toLowerCase();

        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700">
            {type === "inbound" ? (
              <ArrowDownLeft size={13} className="text-green-500" />
            ) : (
              <ArrowUpRight size={13} className="text-blue-500" />
            )}
            {row?.type
              ? tr(`hisAIB.agentType.${keySlug(row.type)}`, {
                  defaultValue: row.type,
                })
              : row?.type}
          </span>
        );
      },
    },
    {
      header: "Purpose",
      accessor: "purpose",
      render: (row) => <div className="capitalize">{row?.purpose}</div>,
    },
    {
      header: "Outbound Category",
      accessor: "outbound_purpose",
      render: (row) => (
        <div className="capitalize">{row?.outbound_purpose}</div>
      ),
    },
    {
      header: tr("hisAIB.agentsTable.phone"),
      accessor: "phone",
      render: (row) => <bdi>{row?.phone}</bdi>,
    },

    {
      header: tr("hisAIB.agentsTable.language"),
      accessor: "language",
    },

    {
      header: tr("hisAIB.agentsTable.timezone"),
      accessor: "timezone",
    },
    {
      header: tr("hisAIB.agentsTable.createdOn"),
      accessor: "createdOn",
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => (
        <button
          type="button"
          role="switch"
          aria-checked={row.status === true}
          aria-label={`Active status for ${row.agentName}`}
          disabled={
            isStatusUpdating ||
            !onStatusChange ||
            typeof row.status !== "boolean"
          }
          onClick={() => onStatusChange?.(row)}
          className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            row.status ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
              row.status ? "translate-x-5 rtl:-translate-x-5" : ""
            }`}
          />
        </button>
      ),
    },
    {
      header: tr("hisAIB.agentsTable.action"),
      accessor: "action",
      render: (row) => (
        <AgentRowActions
          row={row}
          handleDeleteAgent={handleDeleteAgent}
          handleEditAgent={handleEditAgent}
          router={router}
        />
      ),
    },
  ];
};

export const initialPrompt = `Inquire specifically about the service they need and gather relevant details related to the issue (e.g., type of plumbing problem, location of the issue).

Explore if the service is required for them personally or someone else.

After capturing the information proceed with Book appointment. Use get_availability and create_booking tools.

Provide Information or Assistance Based on Caller's Needs:

For general inquiries about Company's Services/Products, offer a concise overview and explain how they can meet the caller's needs.

For specific service-related questions, provide detailed information about availability, the booking process, or direct them to appropriate online resources if applicable.

Handle Specific Requests or Transfer the Call:

Proceed to Call Transfer if during the working hours.

If not working hours, propose to leave their details to be contacted later or schedule an appointment.

Confirm Call Back Details:

If a call back is necessary or preferred by the caller:

Request and confirm their best contact number.`;

export const AGENT_TYPES = [
  {
    id: "inbound",
    title: "Inbound",
    description: "For incoming calls",
    icon: PhoneIncoming,
  },
  {
    id: "outbound",
    title: "Outbound",
    description: "For outcoming calls",
    icon: PhoneOutgoing,
  },
  {
    id: "voice-widget",
    title: "Voice Widget",
    description: "Embeddable widget",
    icon: AudioWaveform,
  },
];

export const agentTypeOptions = [
  { label: "All Types", value: "" },
  { label: "Inbound", value: "inbound" },
  { label: "Outbound", value: "outbound" },
];

export const EDITING_MODES = [
  {
    id: "prompt-builder",
    title: "Prompt Builder",
    description: "Write a single prompt to define your agent's behavior.",
    icon: MessageSquareText,
  },
  {
    id: "flow-designer",
    title: "Flow Designer",
    description: "Design structured dialogue path with nodes and conditions.",
    icon: Workflow,
  },
];

export const weekDays = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
  Sunday: 6,
};

const LANGUAGE_DEFS = [
  { value: "en", Flag: Us, name: "English" },
  { value: "hi", Flag: In, name: "Hindi" },
  { value: "ar", Flag: Sa, name: "Arabic" },
  { value: "de", Flag: De, name: "German" },
  { value: "fr", Flag: Fr, name: "French" },
  { value: "it", Flag: It, name: "Italian" },
  { value: "ko", Flag: Kr, name: "Korean" },
  { value: "ja", Flag: Jp, name: "Japanese" },
  { value: "ru", Flag: Ru, name: "Russian" },
  { value: "tr", Flag: Tr, name: "Turkish" },
  { value: "th", Flag: Th, name: "Thai" },
  { value: "uk", Flag: Ua, name: "Ukrainian" },
  { value: "sl", Flag: Si, name: "Slovenian" },
];

const buildLanguageOptions = (tr: any) =>
  LANGUAGE_DEFS.map(({ value, Flag, name }) => ({
    value,
    label: (
      <span className="flex items-center gap-2">
        <Flag className="h-4 w-6 shrink-0" />
        {tr(`hisAIB.languages.${value}`, { defaultValue: name })}
      </span>
    ),
  }));

// English labels (kept for existing imports); use getLanguageOptions(t) for translated labels.
export const languageOptions = buildLanguageOptions(
  (_key: string, opts: any) => opts.defaultValue
);
export const getLanguageOptions = (t?: any) =>
  buildLanguageOptions(resolveT(t));

export const settingsItems = [
  { id: "general", label: "General", icon: Gauge, disabled: false },
  { id: "voice", label: "Voice", icon: Volume2, disabled: false },
  { id: "end-call", label: "End-Call Reasons", icon: Phone, disabled: false },
  {
    id: "security",
    label: "Security & Compliance",
    icon: ShieldCheck,
    disabled: false,
  },
  {
    id: "knowledge",
    label: "Knowledge & Memory",
    icon: FileText,
    disabled: true,
  },
  {
    id: "call",
    label: "Call Configuration",
    icon: Phone,
    disabled: true,
  },
];

export const voiceLanguages = [
  { name: "English", code: "en", countryCode: "US" },
  { name: "Arabic", code: "ar", countryCode: "SA" },
];

// ---- Translated variants of the constant tables above (ids/values are unchanged) ----
export const getAgentTypes = (t?: any) => {
  const tr = resolveT(t);
  return AGENT_TYPES.map((item) => ({
    ...item,
    title: tr(`hisAIB.agentCards.${keySlug(item.id)}.title`, {
      defaultValue: item.title,
    }),
    description: tr(`hisAIB.agentCards.${keySlug(item.id)}.description`, {
      defaultValue: item.description,
    }),
  }));
};

export const getAgentTypeOptions = (t?: any) => {
  const tr = resolveT(t);
  return agentTypeOptions.map((item) => ({
    ...item,
    label: tr(`hisAIB.agentTypeOptions.${keySlug(item.value) || "all"}`, {
      defaultValue: item.label,
    }),
  }));
};

export const getEditingModes = (t?: any) => {
  const tr = resolveT(t);
  return EDITING_MODES.map((item) => ({
    ...item,
    title: tr(`hisAIB.editingModes.${keySlug(item.id)}.title`, {
      defaultValue: item.title,
    }),
    description: tr(`hisAIB.editingModes.${keySlug(item.id)}.description`, {
      defaultValue: item.description,
    }),
  }));
};

export const getSettingsItems = (t?: any) => {
  const tr = resolveT(t);
  return settingsItems.map((item) => ({
    ...item,
    label: tr(`hisAIB.settingsItems.${keySlug(item.id)}`, {
      defaultValue: item.label,
    }),
  }));
};

export const getVoiceLanguages = (t?: any) => {
  const tr = resolveT(t);
  return voiceLanguages.map((item) => ({
    ...item,
    name: tr(`hisAIB.languages.${item.code}`, { defaultValue: item.name }),
  }));
};
