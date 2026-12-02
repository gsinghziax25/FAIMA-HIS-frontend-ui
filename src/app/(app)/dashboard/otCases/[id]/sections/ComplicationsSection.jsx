"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser, buildCreatePayload } from "@/utils/buildPayloadMeta";
import {
  useGetOTComplicationsByCaseQuery,
  useCreateOTComplicationMutation,
} from "@/features/api/otApi";
import { formatDateTime, toLocalInputValue } from "../shared";

import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";

const CLAVIEN_DINDO_GRADES = ["I", "II", "IIIa", "IIIb", "IVa", "IVb", "V"];

const gradeBadgeClass = (grade) => {
  if (!grade) return "bg-gray-100 text-gray-600 border-gray-200";
  if (grade === "I" || grade === "II")
    return "bg-yellow-50 text-yellow-700 border-yellow-200";
  if (grade === "V") return "bg-red-100 text-red-800 border-red-300";
  return "bg-orange-50 text-orange-700 border-orange-200";
};

const EMPTY_FORM = {
  complicationType: "",
  clavienDindoGrade: "",
  description: "",
  actionTaken: "",
  outcome: "",
  detectedAt: toLocalInputValue(new Date().toISOString()),
};

const ComplicationCard = ({ complication }) => {
  const t = useT("ot");
  return (
    <div className="border border-gray-200 border-s-4 border-s-red-400 rounded-md p-4 bg-white">
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
        <h3 className="font-semibold text-gray-800 text-sm">
          {complication.complicationType}
        </h3>
        <span
          className={`text-xs font-medium border rounded-full px-2.5 py-0.5 ${gradeBadgeClass(
            complication.clavienDindoGrade
          )}`}
        >
          {complication.clavienDindoGrade ? (
            <>
              {t("otComplications.gradeLabel")}{" "}
              <bdi>{complication.clavienDindoGrade}</bdi>
            </>
          ) : (
            t("otComplications.notGraded")
          )}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm mt-2">
        <div className="md:col-span-2">
          <span className="text-xs text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block">
            {t("otComplications.description")}
          </span>
          <p className="text-gray-800 whitespace-pre-wrap">
            {complication.description || "-"}
          </p>
        </div>
        <div>
          <span className="text-xs text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block">
            {t("otComplications.actionTaken")}
          </span>
          <p className="text-gray-800 whitespace-pre-wrap">
            {complication.actionTaken || "-"}
          </p>
        </div>
        <div>
          <span className="text-xs text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block">
            {t("otComplications.outcome")}
          </span>
          <p className="text-gray-800 whitespace-pre-wrap">
            {complication.outcome || "-"}
          </p>
        </div>
        <div>
          <span className="text-xs text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block">
            {t("otComplications.detected")}
          </span>
          <p className="text-gray-800">
            <bdi>{formatDateTime(complication.detectedAt)}</bdi>
          </p>
        </div>
        <div>
          <span className="text-xs text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block">
            {t("otComplications.reportedBy")}
          </span>
          <p className="text-gray-800">{complication.reportedByName || "-"}</p>
        </div>
      </div>
    </div>
  );
};

export const ComplicationsSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: complicationsResp, isLoading } =
    useGetOTComplicationsByCaseQuery(caseId, { skip: !caseId });
  const complications = complicationsResp?.data ?? [];

  const [createComplication, { isLoading: saving }] =
    useCreateOTComplicationMutation();
  const [form, setForm] = useState(EMPTY_FORM);

  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleLog = async (event) => {
    event.preventDefault();
    if (
      !validate(form, [
        ["complicationType", t("otComplications.type")],
        ["description", t("otComplications.description")],
        ["actionTaken", t("otComplications.actionTaken")],
        ["outcome", t("otComplications.outcome")],
        ["detectedAt", t("otComplications.detectedAt")],
      ])
    )
      return;
    const currentUser = getCurrentUser();
    const payload = buildCreatePayload({
      caseId,
      complicationType: form.complicationType,
      clavienDindoGrade: form.clavienDindoGrade || null,
      description: form.description,
      actionTaken: form.actionTaken || null,
      outcome: form.outcome || null,
      detectedAt: form.detectedAt
        ? new Date(form.detectedAt).toISOString()
        : null,
      reportedBy: currentUser?.id || null,
    });
    try {
      await createComplication(payload).unwrap();
      handleApiSuccess(t("otComplications.logged"));
      setForm({
        ...EMPTY_FORM,
        detectedAt: toLocalInputValue(new Date().toISOString()),
      });
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <SectionCard title={t("otComplications.title")}>
      <form onSubmit={handleLog} noValidate className="mb-6">
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <OTFormField
              name="complicationType"
              label={t("otComplications.type")}
              type="text"
              value={form.complicationType}
              onChange={(value) => setField("complicationType", value)}
              required
              error={errors.complicationType}
              placeholder={t("otFormPlaceholders.complicationType")}
              disabled={saving}
            />
            <OTFormField
              name="clavienDindoGrade"
              label={t("otComplications.grade")}
              type="text"
              value={form.clavienDindoGrade}
              onChange={(value) => setField("clavienDindoGrade", value)}
              error={errors.clavienDindoGrade}
              placeholder={t("otFormPlaceholders.clavienDindoGrade")}
              disabled={saving}
              options={CLAVIEN_DINDO_GRADES.map((value) => ({
                value,
                label: value,
              }))}
            />
            <OTFormField
              name="description"
              label={t("otComplications.description")}
              type="textarea"
              value={form.description}
              onChange={(value) => setField("description", value)}
              required
              error={errors.description}
              placeholder={t("otFormPlaceholders.description")}
              disabled={saving}
            />
            <OTFormField
              name="actionTaken"
              label={t("otComplications.actionTaken")}
              type="textarea"
              value={form.actionTaken}
              onChange={(value) => setField("actionTaken", value)}
              required
              error={errors.actionTaken}
              placeholder={t("otFormPlaceholders.actionTaken")}
              disabled={saving}
            />
            <OTFormField
              name="outcome"
              label={t("otComplications.outcome")}
              type="text"
              value={form.outcome}
              onChange={(value) => setField("outcome", value)}
              required
              error={errors.outcome}
              placeholder={t("otFormPlaceholders.outcome")}
              disabled={saving}
            />
            <OTFormField
              name="detectedAt"
              label={t("otComplications.detectedAt")}
              type="datetime-local"
              value={form.detectedAt}
              onChange={(value) => setField("detectedAt", value)}
              required
              error={errors.detectedAt}
              placeholder={t("otFormPlaceholders.detectedAt")}
              disabled={saving}
            />
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button type="submit" variant="danger" disabled={saving}>
              {saving ? t("common.saving") : t("otComplications.log")}
            </Button>
          </div>
        </fieldset>
      </form>

      {isLoading ? (
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      ) : complications.length === 0 ? (
        <p className="text-sm text-gray-500">{t("otComplications.empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {complications.map((c) => (
            <ComplicationCard key={c.id} complication={c} />
          ))}
        </div>
      )}
    </SectionCard>
  );
};
