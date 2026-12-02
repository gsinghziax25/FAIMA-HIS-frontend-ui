"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import type { ComponentType } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiPlus, FiUpload } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { MdOutlineRecordVoiceOver } from "react-icons/md";
import { TbMessageChatbot } from "react-icons/tb";
import {
  AGENT_TYPES,
  agentTypeOptions,
  EDITING_MODES,
  getAgentsTable,
} from "./constants";
import { useRouter } from "next/navigation";
import Modal from "@/components/reuseableComponents/Modal";
import {
  useDeleteAgentMutation,
  useEditAgentMutation,
  useGetAssistantQuery,
} from "@/features/api/aiApi";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import Swal from "sweetalert2";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { confirmAction, showError, showSuccess } from "@/utils/alertServices";

const AgentTypeSelect = Select as ComponentType<any>;

function ChoiceCard({ active, onClick, title, description = "", icon = "" }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl border p-4 text-start transition-colors ${
        active
          ? "border-red-500 bg-red-50"
          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
      }`}
    >
      {icon && (
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg ${
            active ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"
          }`}
        >
          {icon}
        </span>
      )}
      <span className="flex-1">
        <span className="block text-sm font-semibold text-gray-900">
          {title}
        </span>
        {description && (
          <span className="mt-1 block text-xs text-gray-500">
            {description}
          </span>
        )}
      </span>
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          active ? "border-red-500" : "border-gray-300"
        }`}
      >
        {active && <span className="h-2 w-2 rounded-full bg-red-500" />}
      </span>
    </button>
  );
}

// Titles/descriptions are translated at render: hisAIA.agents.menu.<key>.{title,description}
const NEW_AGENT_MENU_ITEMS = [
  {
    key: "voice",
    icon: MdOutlineRecordVoiceOver,
    highlighted: true,
  },
  {
    key: "chat",
    icon: TbMessageChatbot,
  },
  {
    key: "import",
    icon: FiUpload,
  },
];

function SelectableCard({
  isSelected,
  onClick,
  icon: Icon,
  title,
  description,
  minHeight = "",
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-start rounded-xl border p-4 transition-colors ${minHeight} ${
        isSelected
          ? "border-red-500 bg-red-50/40"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <span
        className={`absolute top-4 end-4 w-4 h-4 rounded-full border flex items-center justify-center ${
          isSelected ? "border-red-500" : "border-gray-300"
        }`}
      >
        {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-red-500" />}
      </span>
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
          isSelected ? "bg-red-100 text-red-500" : "bg-gray-100 text-gray-500"
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    </button>
  );
}

export default function Agents() {
  const t: any = useT("crm");
  const router = useRouter();
  const [deleteAgent] = useDeleteAgentMutation();
  const [editAgent] = useEditAgentMutation();
  const statusPending = useRef(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const [selectedAgentType, setSelectedAgentType] = useState<string | null>(
    "inbound"
  );
  const [selectedType, setSelectedType] = useState("");
  const [inboundPurpose, setInboundPurpose] = useState("");
  const [appointmentScope, setAppointmentScope] = useState("");
  const canProceed =
    ["inbound", "outbound"].includes(selectedAgentType || "") &&
    Boolean(inboundPurpose) &&
    (selectedAgentType !== "outbound" ||
      inboundPurpose !== "appointment" ||
      Boolean(appointmentScope));
  const [isNewAgentMenuOpen, setIsNewAgentMenuOpen] = useState(false);
  const newAgentMenuRef = useRef<HTMLDivElement>(null);
  const [selectedEditingMode, setSelectedEditingMode] =
    useState("prompt-builder");
  const [show, setShow] = useState({
    isVoiceAgentModal: false,
    isPromptModal: false,
  });

  const handleNext = () => {
    if (canProceed) {
      setShow({ isVoiceAgentModal: false, isPromptModal: true });
    }
  };

  const handleDeleteAgent = async (assistantId: string) => {
    const result = await Swal.fire({
      title: t("hisAIA.agents.delete.confirmTitle"),
      text: t("hisAIA.agents.delete.confirmText"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("hisAIA.agents.delete.confirmButton"),
      cancelButtonText: t("common.cancel"),
    });
    if (!result.isConfirmed) return;

    try {
      await deleteAgent({ assistantId }).unwrap();
      await Swal.fire({
        title: t("hisAIA.agents.delete.doneTitle"),
        text: t("hisAIA.agents.delete.doneText"),
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      const apiError = error as {
        data?: { detail?: string; message?: string };
      };
      await Swal.fire({
        title: t("hisAIA.agents.delete.failedTitle"),
        text:
          apiError.data?.detail ||
          apiError.data?.message ||
          t("hisAIA.agents.delete.failedFallback"),
        icon: "error",
      });
    }
  };

  const handleEditAgent = (assistantId: string) => {
    router.push(
      `/crm/dashboard/hisAI/agents/agentAiDetails?assistantId=${encodeURIComponent(
        assistantId
      )}`
    );
  };

  const handleStatusChange = async (row) => {
    if (statusPending.current) return;
    statusPending.current = true;
    setIsStatusUpdating(true);
    const active = !row.status;
    try {
      const confirmation = await confirmAction({
        titleKey: active ? "Activate agent?" : "Deactivate agent?",
        textKey: `Are you sure you want to ${
          active ? "activate" : "deactivate"
        } ${row.agentName}?`,
      });
      if (!confirmation.isConfirmed) return;
      const response = await editAgent({
        assistantId: row.id,
        statusOnly: true,
        body: { is_active: active },
      }).unwrap();
      if (response?.success === false) throw new Error(response.message);
      showSuccess(
        active
          ? "Agent activated successfully."
          : "Agent deactivated successfully."
      );
    } catch {
      showError("Unable to update agent status.");
    } finally {
      statusPending.current = false;
      setIsStatusUpdating(false);
    }
  };

  const columns = getAgentsTable(
    handleDeleteAgent,
    handleEditAgent,
    router,
    t,
    handleStatusChange,
    isStatusUpdating
  );
  const translatedTypeOptions = useMemo(
    () =>
      agentTypeOptions.map((o) => ({
        ...o,
        label: t(`hisAIA.agents.typeFilter.${o.value || "all"}`, {
          defaultValue: o.label,
        }),
      })),
    [t]
  );
  const selectedTypeLabel =
    translatedTypeOptions.find((o) => o.value === selectedType)?.label || "";
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  useEffect(() => {
    if (!isNewAgentMenuOpen) return;
    const closeMenu = (e: MouseEvent) => {
      if (!newAgentMenuRef.current?.contains(e.target as Node))
        setIsNewAgentMenuOpen(false);
    };
    const closeOnEscape = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsNewAgentMenuOpen(false);

    document.addEventListener("mousedown", closeMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isNewAgentMenuOpen]);

  const { data: agentsList, isLoading } = useGetAssistantQuery(
    {
      type: selectedType || undefined,
      searchPagination,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const tableData = useMemo(
    () =>
      agentsList?.items?.map((item) => ({
        id: item.id,
        agentName: item.assistant_name,
        phone: item.phone_number?.number,
        voice: item.voice_id,
        purpose: item?.purpose,
        outbound_purpose: item?.outbound_purpose || "--",
        language:
          item.language === "en-US"
            ? t("hisAIA.agents.languageNames.english")
            : t("hisAIA.agents.languageNames.arabic"),
        type: item.type,
        timezone: item.timezone,
        status: item?.is_active,
        createdOn: UtcToLocal(item.created_at, { showTime: false }),
      })) ?? [],
    [agentsList, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("hisAIA.agents.title")}
        </h1>
        <div className="flex items-start gap-2">
          <div ref={newAgentMenuRef} className="relative">
            <Button
              variant="danger"
              aria-haspopup="menu"
              aria-expanded={isNewAgentMenuOpen}
              onClick={() => setIsNewAgentMenuOpen((open) => !open)}
            >
              <FiPlus className="w-5 h-5" /> {t("hisAIA.agents.newAgent")}
            </Button>

            {isNewAgentMenuOpen && (
              <div
                role="menu"
                className="absolute end-0 top-[calc(100%+6px)] z-50 w-64 overflow-hidden rounded-lg border border-gray-200 bg-white p-1.5 shadow-xl"
              >
                {NEW_AGENT_MENU_ITEMS.map(
                  ({ key, icon: Icon, highlighted }) => (
                    <button
                      key={key}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewAgentMenuOpen(false);
                        if (key === "voice")
                          setShow((prev) => ({
                            ...prev,
                            isVoiceAgentModal: true,
                          }));
                      }}
                      className={`flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-start transition ${
                        highlighted
                          ? "bg-red-500 text-white hover:bg-red-600"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          highlighted ? "" : "text-slate-500"
                        }`}
                      />
                      <span>
                        <span
                          className={`block text-sm ${
                            highlighted ? "font-semibold" : "font-medium"
                          }`}
                        >
                          {t(`hisAIA.agents.menu.${key}.title`)}
                        </span>
                        <span
                          className={`block text-xs ${
                            highlighted ? "text-red-50" : "text-slate-500"
                          }`}
                        >
                          {t(`hisAIA.agents.menu.${key}.description`)}
                        </span>
                      </span>
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("hisAIA.agents.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-lg font-semibold text-slate-700">
            {selectedTypeLabel}
          </span>
          <div className="w-full sm:w-48">
            <AgentTypeSelect
              value={selectedType}
              options={translatedTypeOptions}
              onChange={setSelectedType}
              searchable={false}
            />
          </div>
        </div>
        {isLoading ? (
          <TableSkeleton rows={6} columns={5} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow
            pageName={t("hisAIA.agents.pageName")}
            showSearchAndFilter={false}
            showGlobalSearch={false}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(agentsList)}
          />
        )}
      </div>

      {show.isVoiceAgentModal && (
        <Modal
          title={
            <h1 className="text-lg font-semibold text-white">
              {t("hisAIA.agents.chooseType")}
            </h1>
          }
          bgWhite="true"
          modalClass="sm:max-w-1xl !p-0 overflow-hidden"
          headerClass="!bg-[#101828] !mb-0 !border-b-0 !pb-4 !flex !items-center !justify-between rounded-t-xl sm:rounded-t-xl px-4 !pt-4 sm:px-6 [&_button]:flex [&_button]:items-center [&_button]:justify-center [&_button]:hover:bg-white/10 [&_svg]:text-white [&_svg]:opacity-90 hover:[&_svg]:opacity-100"
          bodyClass="px-4 sm:px-6 py-4 sm:py-6"
          onClose={() =>
            setShow((prev) => ({ ...prev, isVoiceAgentModal: false }))
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
            {AGENT_TYPES.map((type) => (
              <SelectableCard
                key={type.id}
                isSelected={selectedAgentType === type.id}
                onClick={() => {
                  setSelectedAgentType(type.id);
                  setInboundPurpose("");
                  setAppointmentScope("");
                }}
                icon={type.icon}
                title={t(`hisAIA.agents.agentTypes.${keySlug(type.id)}.title`, {
                  defaultValue: type.title,
                })}
                description={t(
                  `hisAIA.agents.agentTypes.${keySlug(type.id)}.description`,
                  { defaultValue: type.description }
                )}
              />
            ))}
          </div>
          {["inbound", "outbound"].includes(selectedAgentType || "") && (
            <div className="mx-6 my-5 space-y-5 rounded-xl border border-gray-200 bg-white p-5">
              <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Call purpose
                </h3>
                <p className="mb-3 text-xs text-gray-500">
                  Select the purpose of your {selectedAgentType} agent.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(selectedAgentType === "inbound"
                    ? ["appointment", "generalEnquiry"]
                    : ["appointment", "followup"]
                  ).map((purpose) => (
                    <ChoiceCard
                      key={purpose}
                      active={inboundPurpose === purpose}
                      icon={purpose === "appointment" ? "▦" : "↻"}
                      title={
                        purpose === "generalEnquiry"
                          ? "General Enquiry"
                          : t(`hisAIA.agents.inboundOptions.${purpose}`)
                      }
                      description={
                        purpose === "appointment"
                          ? "Handle new appointments"
                          : purpose === "followup"
                          ? "Manage follow-up calls"
                          : "Select the type of enquiry you want to handle."
                      }
                      onClick={() => {
                        setInboundPurpose(purpose);
                        setAppointmentScope("");
                      }}
                    />
                  ))}
                </div>
              </div>
              {selectedAgentType === "outbound" &&
                inboundPurpose === "appointment" && (
                  <div className="border-t border-gray-100 pt-5">
                    <h3 className="mb-3 text-sm font-semibold text-gray-900">
                      Appointment type
                    </h3>
                    <p className="mb-3 text-xs text-gray-500">
                      Choose how appointments should be handled.
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {["speciality", "universal"].map((scope) => (
                        <ChoiceCard
                          key={scope}
                          active={appointmentScope === scope}
                          title={t(`hisAIA.agents.inboundOptions.${scope}`)}
                          onClick={() => {
                            setAppointmentScope(scope);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() =>
                setShow((prev) => ({ ...prev, isVoiceAgentModal: false }))
              }
              className="px-4 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleNext}
              className="px-5 py-2 text-sm font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("common.next")}
            </button>
          </div>
        </Modal>
      )}

      {show.isPromptModal && (
        <Modal
          title={
            <h2 className="text-lg font-semibold text-white">
              {t("hisAIA.agents.selectEditingMode")}
            </h2>
          }
          bgWhite="true"
          modalClass="sm:max-w-xl !p-0 overflow-hidden"
          headerClass="!bg-[#142d43] !mb-0 !border-b-0 !pb-4 !flex !items-center !justify-between rounded-t-xl px-4 !pt-4 sm:px-6 [&_button]:flex [&_button]:items-center [&_button]:justify-center [&_button]:hover:bg-white/10 [&_svg]:text-white [&_svg]:opacity-90 hover:[&_svg]:opacity-100"
          bodyClass="!pt-0"
          onClose={() => setShow((prev) => ({ ...prev, isPromptModal: false }))}
        >
          <div className="grid grid-cols-1 gap-4 px-6 py-6 sm:grid-cols-2">
            {EDITING_MODES.map((mode) => (
              <SelectableCard
                key={mode.id}
                isSelected={selectedEditingMode === mode.id}
                onClick={() => setSelectedEditingMode(mode.id)}
                icon={mode.icon}
                title={t(
                  `hisAIA.agents.editingModes.${keySlug(mode.id)}.title`,
                  {
                    defaultValue: mode.title,
                  }
                )}
                description={t(
                  `hisAIA.agents.editingModes.${keySlug(mode.id)}.description`,
                  { defaultValue: mode.description }
                )}
                minHeight="min-h-40"
              />
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 px-6 py-5">
            <Button
              variant="outline"
              onClick={() =>
                setShow({ isVoiceAgentModal: true, isPromptModal: false })
              }
            >
              {t("common.back")}
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  setShow({ isVoiceAgentModal: false, isPromptModal: false })
                }
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                disabled={selectedEditingMode === "flow-designer"}
                onClick={() => {
                  setShow({ isVoiceAgentModal: false, isPromptModal: false });
                  const params = new URLSearchParams({
                    type: selectedAgentType || "inbound",
                    purpose: inboundPurpose,
                    outbound_purpose:
                      selectedAgentType === "outbound" &&
                      inboundPurpose === "appointment"
                        ? appointmentScope
                        : "",
                  });
                  router.push(
                    `/crm/dashboard/hisAI/agents/agentAiDetails?${params}`
                  );
                }}
              >
                {t("hisAIA.agents.createAgent")}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
