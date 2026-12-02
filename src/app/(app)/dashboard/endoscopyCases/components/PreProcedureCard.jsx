"use client";

import React from "react";
import { FiCheckCircle, FiCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import {
  SectionCard,
  Field,
  inputClass,
  textareaClass,
  formatDateTime,
} from "@/src/app/(app)/dashboard/otCases/[id]/shared";

const CHECKLIST = ["consentVerified", "npoConfirmed", "allergiesChecked", "anticoagulantReviewed"];

const Toggle = ({ label, checked, onChange, disabled }) => (
  <label className={`flex items-start gap-2.5 py-1.5 select-none ${disabled ? "opacity-60" : "cursor-pointer"}`}>
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 cursor-pointer"
    />
    <span className="text-sm text-gray-800">{label}</span>
  </label>
);

// Team / room assignment, the pre-procedure safety checklist and the Joint Commission Universal Protocol
// time-out. The time-out is stamped by the server; Start stays locked until consent, an endoscopist
// and the time-out are all in place.
const PreProcedureCard = ({ endoCase, form, setField, canEditChecklist, canEditTeam, onTimeOut, busy }) => {
  const t = useT("opd");
  const loadProviders = useProviderMasterList();

  const requirements = [
    { id: "endoscopist", met: !!form.endoscopistId },
    { id: "consent", met: !!form.consentVerified },
    { id: "timeOut", met: !!endoCase.timeOutDone },
  ];

  return (
    <SectionCard title={t("endoscopy.pre.title")}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label={t("endoscopy.pre.endoscopist")}
          loadOptions={loadProviders}
          getOptionLabel={(p) => p.providerName}
          getOptionValue={(p) => p.id}
          defaultOptions={
            endoCase.endoscopistId
              ? [{ id: endoCase.endoscopistId, providerName: endoCase.endoscopistName || String(endoCase.endoscopistId) }]
              : []
          }
          value={form.endoscopistId}
          onChange={(val) => setField("endoscopistId", val)}
          disabled={!canEditTeam}
          placeholder={t("endoscopy.pre.endoscopistPlaceholder")}
        />
        <Field label={t("endoscopy.pre.room")}>
          <input
            type="text"
            className={inputClass}
            maxLength={100}
            placeholder={t("endoscopy.schedule.roomPlaceholder")}
            value={form.roomName}
            disabled={!canEditTeam}
            onChange={(e) => setField("roomName", e.target.value)}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label={t("endoscopy.pre.assistantNotes")}>
            <textarea
              className={textareaClass}
              maxLength={1000}
              value={form.assistantNotes}
              disabled={!canEditTeam}
              onChange={(e) => setField("assistantNotes", e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="border border-gray-200 rounded-md p-4 mt-4">
        <h3 className="font-semibold text-gray-800 mb-1">{t("endoscopy.pre.checklistTitle")}</h3>
        <div className="divide-y divide-gray-100">
          {CHECKLIST.map((key) => (
            <Toggle
              key={key}
              label={t(`endoscopy.pre.checklist.${key}`)}
              checked={!!form[key]}
              disabled={!canEditChecklist}
              onChange={(v) => setField(key, v)}
            />
          ))}
        </div>
      </div>

      <div className="border border-gray-200 rounded-md p-4 mt-4">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <h3 className="font-semibold text-gray-800">{t("endoscopy.pre.timeOutTitle")}</h3>
          {endoCase.timeOutDone ? (
            <span className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5">
              {t("endoscopy.pre.timeOutDoneAt")} <bdi>{formatDateTime(endoCase.timeOutAt)}</bdi>
            </span>
          ) : (
            <Button size="sm" variant="danger" onClick={onTimeOut} disabled={!canEditChecklist || busy}>
              {t("endoscopy.pre.recordTimeOut")}
            </Button>
          )}
        </div>
        <p className="text-xs text-gray-500">{t("endoscopy.pre.timeOutHint")}</p>
      </div>

      {canEditChecklist && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs">
          {requirements.map((r) => (
            <li key={r.id} className={`flex items-center gap-1.5 ${r.met ? "text-green-700" : "text-gray-500"}`}>
              {r.met ? <FiCheckCircle className="w-4 h-4" /> : <FiCircle className="w-4 h-4" />}
              {t(`endoscopy.pre.requirements.${r.id}`)}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
};

export default PreProcedureCard;
