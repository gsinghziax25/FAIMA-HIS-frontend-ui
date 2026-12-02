"use client";

import Modal from "@/components/reuseableComponents/Modal";
import {
  useDeleteAssistantAvailabilityMutation,
  useGetAssistantAvailabilityQuery,
  useSetAssistantAvailabilityMutation,
  useUpdateAssistantAvailabilityMutation,
} from "@/features/api/aiApi";
import { showAlert } from "@/utils/sweetalert";
import { ChevronUp, Plus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { weekDays } from "../constants";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";

const MAX_SLOTS = 5;
const weekDayNames = Object.keys(weekDays) as Array<keyof typeof weekDays>;
const emptySlot = () => ({
  id: Date.now(),
  startTime: "09:00",
  endTime: "17:00",
  isPersisted: false,
});

export default function AgentAvailabilityModal({
  createdAssistantId,
  setIsAvailabilityOpen,
  assistantId,
}: {
  createdAssistantId: string;
  setIsAvailabilityOpen: (isOpen: boolean) => void;
  assistantId: any;
}) {
  const t = useT("crm");
  const router = useRouter();
  const [setAssistantAvailability, { isLoading }] =
    useSetAssistantAvailabilityMutation();

  const {
    data: getAssistantAvailability,
    isLoading: isGetAssistantLoading,
    refetch: refetchAssistantAvailability,
  } = useGetAssistantAvailabilityQuery<any>(
    { assistantId },
    { skip: !assistantId }
  );
  const [updateAssistantAvailability, { isLoading: isUpdateAssistantLoading }] =
    useUpdateAssistantAvailabilityMutation();

  const [deleteAssistantAvailability, { isLoading: isDeleteAssistantLoading }] =
    useDeleteAssistantAvailabilityMutation();
  const originalSlotsRef = useRef<
    Record<string, { start_time: string; end_time: string }>
  >({});

  const [availability, setAvailability] = useState<any>(() =>
    weekDayNames.reduce((acc, day) => {
      acc[day] =
        day === "Monday"
          ? [
              { id: 1, startTime: "09:00", endTime: "09:15" },
              { id: 2, startTime: "09:20", endTime: "09:25" },
            ]
          : [];

      return acc;
    }, {})
  );

  useEffect(() => {
    if (!assistantId || !getAssistantAvailability) return;

    const response = getAssistantAvailability?.data ?? getAssistantAvailability;
    const savedSlots = Array.isArray(response?.slots) ? response.slots : null;
    const savedAvailability = response?.availability;
    if (
      !savedSlots &&
      (!savedAvailability || typeof savedAvailability !== "object")
    ) {
      return;
    }

    const normalizedAvailability = weekDayNames.reduce(
      (acc, day) => {
        const daySlots = savedSlots
          ? savedSlots.filter(
              (slot) => Number(slot?.day_of_week) === weekDays[day]
            )
          : savedAvailability[weekDays[day]] ?? [];
        acc[day] = Array.isArray(daySlots)
          ? daySlots
              .filter((slot) => slot?.is_enabled !== false)
              .slice(0, MAX_SLOTS)
              .map((slot, index) => ({
                id: slot.id ?? `${weekDays[day]}-${index}`,
                startTime: String(
                  slot.start_time ?? slot.startTime ?? "09:00"
                ).slice(0, 5),
                endTime: String(slot.end_time ?? slot.endTime ?? "17:00").slice(
                  0,
                  5
                ),
                isPersisted: Boolean(slot.id),
              }))
          : [];
        return acc;
      },
      {} as Record<
        string,
        Array<{
          id: string | number;
          startTime: string;
          endTime: string;
          isPersisted: boolean;
        }>
      >
    );

    setAvailability(normalizedAvailability);
    originalSlotsRef.current = Object.fromEntries(
      weekDayNames.flatMap((day) =>
        normalizedAvailability[day]
          .filter((slot) => slot.isPersisted)
          .map((slot) => [
            String(slot.id),
            { start_time: slot.startTime, end_time: slot.endTime },
          ])
      )
    );
  }, [assistantId, getAssistantAvailability]);

  const addSlot = (day) =>
    setAvailability((cur) =>
      cur[day].length >= MAX_SLOTS
        ? cur
        : { ...cur, [day]: [...cur[day], emptySlot()] }
    );

  const updateSlot = (day, id, field, value) =>
    setAvailability((cur) => ({
      ...cur,
      [day]: cur[day].map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));

  const removeSlot = async (day, slot) => {
    const activeAssistantId = assistantId ?? createdAssistantId;

    if (slot.isPersisted) {
      if (!activeAssistantId || isDeleteAssistantLoading) return;

      try {
        await deleteAssistantAvailability({
          assistantId: activeAssistantId,
          slot_ids: [slot.id],
        }).unwrap();
        await refetchAssistantAvailability();
      } catch (error) {
        const apiError = error as {
          data?: { detail?: string; message?: string };
        };
        showAlert(
          "error",
          apiError.data?.detail ||
            apiError.data?.message ||
            t("hisAIB.availability.deleteFailed")
        );
        return;
      }
    }

    setAvailability((cur) => ({
      ...cur,
      [day]: cur[day].filter((item) => item.id !== slot.id),
    }));
  };

  const handleSave = async () => {
    const activeAssistantId = assistantId ?? createdAssistantId;
    if (!activeAssistantId) {
      showAlert("error", t("hisAIB.availability.assistantIdMissing"));
      return;
    }

    const changedExistingSlots = weekDayNames.flatMap((day) =>
      availability[day]
        .filter((slot) => slot.isPersisted)
        .filter((slot) => {
          const originalSlot = originalSlotsRef.current[String(slot.id)];
          return (
            !originalSlot ||
            originalSlot.start_time !== slot.startTime ||
            originalSlot.end_time !== slot.endTime
          );
        })
        .map((slot) => ({
          id: slot.id,
          start_time: slot.startTime,
          end_time: slot.endTime,
          is_enabled: true,
        }))
    );
    const newSlots = weekDayNames.flatMap((day) =>
      availability[day]
        .filter((slot) => !slot.isPersisted)
        .map((slot) => ({
          day_of_week: weekDays[day],
          start_time: slot.startTime,
          end_time: slot.endTime,
          is_enabled: true,
        }))
    );

    try {
      if (assistantId) {
        if (changedExistingSlots.length === 0 && newSlots.length === 0) {
          showAlert("info", t("hisAIB.availability.noChanges"));
          return;
        }
        if (changedExistingSlots.length > 0) {
          await updateAssistantAvailability({
            assistantId: activeAssistantId,
            slots: changedExistingSlots,
          }).unwrap();
        }
        if (newSlots.length > 0) {
          await setAssistantAvailability({
            assistantId: activeAssistantId,
            slots: newSlots,
          }).unwrap();
        }
      } else {
        await setAssistantAvailability({
          assistantId: activeAssistantId,
          slots: newSlots,
        }).unwrap();
      }
      showAlert("success", t("hisAIB.availability.saved"));
      setIsAvailabilityOpen(false);
      router.push("/crm/dashboard/hisAI/agents");
    } catch (error) {
      const apiError = error as {
        data?: { detail?: string; message?: string };
      };
      showAlert(
        "error",
        apiError.data?.detail ||
          apiError.data?.message ||
          t("hisAIB.availability.saveFailed")
      );
    }
  };

  return (
    <Modal
      title=""
      bgWhite="true"
      isButtonHidden
      hideTopBorder
      modalClass="sm:max-w-[500px] !p-0 overflow-hidden"
      headerClass="!hidden"
      bodyClass="!p-0"
      onClose={() => setIsAvailabilityOpen(false)}
    >
      <div className="flex max-h-[90vh] flex-col bg-white">
        <div className="flex shrink-0 items-center justify-between bg-[#142d43] px-7 py-6 text-white">
          <h2 className="text-xl font-semibold">
            {assistantId
              ? t("hisAIB.availability.editTitle")
              : t("hisAIB.availability.setTitle")}
          </h2>
          <button
            aria-label={t("hisAIB.availability.close")}
            onClick={() => setIsAvailabilityOpen(false)}
            className="rounded-full p-1 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-7 py-7">
          {weekDayNames.map((day) => {
            const slots = availability[day];
            const available = slots.length > 0;

            return (
              <div
                key={day}
                className="rounded-lg border border-gray-200 bg-white"
              >
                <div className="flex min-h-12 items-center gap-3 px-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-50 text-[11px] font-medium text-slate-700">
                    {t(`hisAIB.availability.dayInitials.${day.toLowerCase()}`)}
                  </span>
                  <span className="flex-1 text-sm font-medium text-slate-900">
                    {t(`hisAIB.availability.days.${day.toLowerCase()}`)}
                  </span>
                  <span
                    className={`text-xs ${
                      available
                        ? "rounded bg-green-50 px-2 py-1 text-green-500"
                        : "text-slate-400"
                    }`}
                  >
                    {available
                      ? t("hisAIB.availability.available")
                      : t("hisAIB.availability.unavailable")}
                  </span>
                  {available ? (
                    <ChevronUp className="h-4 w-4 text-slate-500" />
                  ) : (
                    <button
                      aria-label={t("hisAIB.availability.addFor", {
                        day: t(`hisAIB.availability.days.${day.toLowerCase()}`),
                      })}
                      onClick={() => addSlot(day)}
                      className="flex h-7 w-7 items-center justify-center rounded border border-red-400 text-red-500 hover:bg-red-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {available && (
                  <div className="mx-3 mb-3 space-y-3 rounded-lg border border-gray-200 p-4">
                    {slots.map((slot) => (
                      <div key={slot.id} className="flex items-center gap-2">
                        {(["startTime", "endTime"] as const).map((field, i) => (
                          <>
                            {i === 1 && (
                              <span className="text-slate-400">-</span>
                            )}
                            <input
                              key={field}
                              type="time"
                              aria-label={t(`hisAIB.availability.${field}For`, {
                                day: t(
                                  `hisAIB.availability.days.${day.toLowerCase()}`
                                ),
                              })}
                              value={slot[field]}
                              onChange={(e) =>
                                updateSlot(day, slot.id, field, e.target.value)
                              }
                              className="h-10 min-w-0 flex-1 rounded-md border border-gray-200 px-3 text-xs text-slate-500 outline-none focus:border-red-400"
                            />
                          </>
                        ))}
                        <button
                          aria-label={t("hisAIB.availability.removeSlotFor", {
                            day: t(
                              `hisAIB.availability.days.${day.toLowerCase()}`
                            ),
                          })}
                          onClick={() => removeSlot(day, slot)}
                          disabled={isDeleteAssistantLoading}
                          className="p-1.5 text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {slots.length < MAX_SLOTS && (
                      <button
                        onClick={() => addSlot(day)}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 text-xs font-medium text-red-500 hover:bg-red-50"
                      >
                        <Plus className="h-4 w-4" />{" "}
                        {t("hisAIB.availability.addAnotherSlot")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-center gap-5 border-t border-gray-200 px-6 py-6">
          <button
            onClick={() => setIsAvailabilityOpen(false)}
            className="h-10 rounded-md border border-gray-200 px-6 text-sm text-slate-500 hover:bg-slate-50"
          >
            {t("common.cancel")}
          </button>
          <button
            onClick={handleSave}
            disabled={
              isGetAssistantLoading || isLoading || isUpdateAssistantLoading
            }
            className="h-10 rounded-md bg-red-500 px-7 text-sm font-medium text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading || isUpdateAssistantLoading
              ? t("common.saving")
              : assistantId
              ? t("hisAIB.availability.update")
              : t("hisAIB.availability.save")}{" "}
          </button>
        </div>
      </div>
    </Modal>
  );
}
