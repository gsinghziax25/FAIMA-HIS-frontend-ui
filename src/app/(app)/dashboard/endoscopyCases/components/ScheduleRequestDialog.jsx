"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useCreateEndoscopyCaseMutation } from "@/features/api/endoscopyApi";
import { inputClass, textareaClass, toLocalInputValue, Field } from "@/src/app/(app)/dashboard/otCases/[id]/shared";
import {
  PRIORITIES,
  PROCEDURE_TYPES,
  enumLabel,
  inferProcedureType,
  normalizePriority,
} from "../constants";

// Next half hour, as a datetime-local value.
const defaultSlot = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
  return toLocalInputValue(d.toISOString());
};

// Schedules an OPD Doctor Station request into the unit (FHIR ServiceRequest accepted -> Procedure
// planned). The unit never re-keys the order: patient, procedure, indication and priority come
// from the request; the unit only adds when / where / who.
const ScheduleRequestDialog = ({ open, onOpenChange, request }) => {
  const t = useT("opd");
  const { direction } = useDirection();
  const loadProviders = useProviderMasterList();
  const [createCase, { isLoading: submitting }] = useCreateEndoscopyCaseMutation();

  const [form, setForm] = useState(() => ({
    scheduledDate: defaultSlot(),
    roomName: "",
    endoscopistId: "",
    procedureType: inferProcedureType(request?.procedureName),
    priority: normalizePriority(request?.priority),
    assistantNotes: "",
  }));
  const [errorText, setErrorText] = useState("");

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    if (!form.scheduledDate) {
      setErrorText(t("endoscopy.schedule.errors.dateRequired"));
      return;
    }
    if (!form.endoscopistId) {
      setErrorText(t("endoscopy.schedule.errors.endoscopistRequired"));
      return;
    }
    setErrorText("");
    try {
      await createCase(
        buildCreatePayload({
          patientId: request.patientId,
          opdProcedureId: request.opdProcedureId,
          procedureName: request.procedureName,
          procedureType: form.procedureType,
          indication: request.indication || null,
          priority: form.priority,
          scheduledDate: new Date(form.scheduledDate).toISOString(),
          roomName: form.roomName.trim() || null,
          endoscopistId: form.endoscopistId,
          assistantNotes: form.assistantNotes.trim() || null,
        })
      ).unwrap();
      handleApiSuccess(t("endoscopy.schedule.toast.scheduled"));
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir={direction} className="max-w-xl p-6 max-h-[90vh] overflow-y-auto">
        <DialogTitle>{t("endoscopy.schedule.title")}</DialogTitle>

        <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
          <div className="font-medium">
            {request?.patientName || "-"}
            {request?.patientMRN && (
              <span className="text-gray-500 font-normal">
                {" "}
                (<bdi>{request.patientMRN}</bdi>)
              </span>
            )}
          </div>
          <div className="text-gray-700">{request?.procedureName || "-"}</div>
          {request?.indication && (
            <div className="text-xs text-gray-500 mt-1">
              {t("endoscopy.requests.columns.indication")}: {request.indication}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label={`${t("endoscopy.schedule.dateTime")} *`}>
            <input
              type="datetime-local"
              className={inputClass}
              value={form.scheduledDate}
              onChange={(e) => setField("scheduledDate", e.target.value)}
            />
          </Field>
          <Field label={t("endoscopy.schedule.room")}>
            <input
              type="text"
              className={inputClass}
              maxLength={100}
              placeholder={t("endoscopy.schedule.roomPlaceholder")}
              value={form.roomName}
              onChange={(e) => setField("roomName", e.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Select
              label={`${t("endoscopy.schedule.endoscopist")} *`}
              loadOptions={loadProviders}
              getOptionLabel={(p) => p.providerName}
              getOptionValue={(p) => p.id}
              value={form.endoscopistId}
              onChange={(val) => setField("endoscopistId", val)}
              placeholder={t("endoscopy.schedule.endoscopistPlaceholder")}
            />
          </div>
          <Field label={t("endoscopy.schedule.procedureType")}>
            <select
              className={inputClass}
              value={form.procedureType}
              onChange={(e) => setField("procedureType", e.target.value)}
            >
              {PROCEDURE_TYPES.map((p) => (
                <option key={p} value={p}>
                  {enumLabel(t, "procedureType", p)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("endoscopy.schedule.priority")}>
            <select
              className={inputClass}
              value={form.priority}
              onChange={(e) => setField("priority", e.target.value)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {enumLabel(t, "priority", p)}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label={t("endoscopy.schedule.assistantNotes")}>
              <textarea
                className={textareaClass}
                maxLength={1000}
                value={form.assistantNotes}
                onChange={(e) => setField("assistantNotes", e.target.value)}
              />
            </Field>
          </div>
        </div>

        {errorText && <p className="text-sm text-red-600">{errorText}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t("endoscopy.common.back")}
          </Button>
          <Button variant="danger" onClick={handleSubmit} disabled={submitting || !request?.patientId}>
            {t("endoscopy.schedule.submit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ScheduleRequestDialog;
