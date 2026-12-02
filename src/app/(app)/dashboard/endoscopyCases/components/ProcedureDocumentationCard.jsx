"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";
import { SectionCard, Field, inputClass, textareaClass } from "@/src/app/(app)/dashboard/otCases/[id]/shared";
import { SEDATION_TYPES, enumLabel } from "../constants";

const Check = ({ label, checked, onChange, disabled }) => (
  <label className={`flex items-center gap-2 text-sm text-gray-800 select-none ${disabled ? "opacity-60" : "cursor-pointer"}`}>
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="cursor-pointer"
    />
    {label}
  </label>
);

// Procedure report body following the ESGE / ASGE minimum reporting elements: sedation, scope and
// extent, bowel preparation (Boston Bowel Preparation Scale, colonoscopy), findings, interventions,
// biopsy / specimen and complications.
const ProcedureDocumentationCard = ({ endoCase, form, setField, canEditSedation, canEditDoc }) => {
  const t = useT("opd");
  const isColonoscopy = endoCase.procedureType === "Colonoscopy";
  const bbps = form.bowelPrepScore === "" ? null : Number(form.bowelPrepScore);

  return (
    <SectionCard title={t("endoscopy.doc.title")}>
      {!canEditDoc && endoCase.status === "Scheduled" && (
        <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 mb-4">
          {t("endoscopy.doc.availableAfterStart")}
        </p>
      )}

      <h3 className="font-semibold text-gray-800 mb-2">{t("endoscopy.doc.sedationTitle")}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Field label={t("endoscopy.doc.sedation")}>
          <select
            className={inputClass}
            value={form.sedation}
            disabled={!canEditSedation}
            onChange={(e) => setField("sedation", e.target.value)}
          >
            <option value="">{t("endoscopy.common.notRecorded")}</option>
            {SEDATION_TYPES.map((s) => (
              <option key={s} value={s}>
                {enumLabel(t, "sedation", s)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("endoscopy.doc.sedationDrugs")}>
          <input
            type="text"
            className={inputClass}
            maxLength={500}
            placeholder={t("endoscopy.doc.sedationDrugsPlaceholder")}
            value={form.sedationDrugs}
            disabled={!canEditSedation}
            onChange={(e) => setField("sedationDrugs", e.target.value)}
          />
        </Field>
      </div>

      <h3 className="font-semibold text-gray-800 mb-2">{t("endoscopy.doc.scopeTitle")}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Field label={t("endoscopy.doc.scopeUsed")}>
          <input
            type="text"
            className={inputClass}
            maxLength={100}
            placeholder={t("endoscopy.doc.scopeUsedPlaceholder")}
            value={form.scopeUsed}
            disabled={!canEditDoc}
            onChange={(e) => setField("scopeUsed", e.target.value)}
          />
        </Field>
        <Field label={t("endoscopy.doc.extentReached")}>
          <input
            type="text"
            className={inputClass}
            maxLength={200}
            placeholder={t("endoscopy.doc.extentPlaceholder")}
            value={form.extentReached}
            disabled={!canEditDoc}
            onChange={(e) => setField("extentReached", e.target.value)}
          />
        </Field>
        {isColonoscopy && (
          <Field label={t("endoscopy.doc.bowelPrep")}>
            <input
              type="number"
              min={0}
              max={9}
              step={1}
              className={inputClass}
              value={form.bowelPrepScore}
              disabled={!canEditDoc}
              onChange={(e) => setField("bowelPrepScore", e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1">
              {t("endoscopy.doc.bowelPrepHint")}
              {bbps != null && !Number.isNaN(bbps) && (
                <span className={bbps >= 6 ? " text-green-700" : " text-amber-700"}>
                  {" "}
                  {bbps >= 6 ? t("endoscopy.doc.bowelPrepAdequate") : t("endoscopy.doc.bowelPrepInadequate")}
                </span>
              )}
            </p>
          </Field>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Field label={`${t("endoscopy.doc.findings")} *`}>
          <textarea
            className={`${textareaClass} min-h-32`}
            value={form.findings}
            disabled={!canEditDoc}
            placeholder={t("endoscopy.doc.findingsPlaceholder")}
            onChange={(e) => setField("findings", e.target.value)}
          />
        </Field>
        <Field label={t("endoscopy.doc.interventions")}>
          <textarea
            className={textareaClass}
            value={form.interventions}
            disabled={!canEditDoc}
            placeholder={t("endoscopy.doc.interventionsPlaceholder")}
            onChange={(e) => setField("interventions", e.target.value)}
          />
        </Field>

        <div className="border border-gray-200 rounded-md p-4">
          <div className="flex flex-wrap gap-x-6 gap-y-2 mb-3">
            <Check
              label={t("endoscopy.doc.biopsyTaken")}
              checked={!!form.biopsyTaken}
              disabled={!canEditDoc}
              onChange={(v) => setField("biopsyTaken", v)}
            />
            <Check
              label={t("endoscopy.doc.specimenSent")}
              checked={!!form.specimenSent}
              disabled={!canEditDoc}
              onChange={(v) => setField("specimenSent", v)}
            />
          </div>
          {(form.biopsyTaken || form.specimenSent) && (
            <Field label={t("endoscopy.doc.biopsyDetails")}>
              <textarea
                className={textareaClass}
                maxLength={1000}
                value={form.biopsyDetails}
                disabled={!canEditDoc}
                placeholder={t("endoscopy.doc.biopsyDetailsPlaceholder")}
                onChange={(e) => setField("biopsyDetails", e.target.value)}
              />
            </Field>
          )}
        </div>

        <Field label={t("endoscopy.doc.complications")}>
          <textarea
            className={textareaClass}
            maxLength={1000}
            value={form.complications}
            disabled={!canEditDoc}
            placeholder={t("endoscopy.doc.complicationsPlaceholder")}
            onChange={(e) => setField("complications", e.target.value)}
          />
        </Field>
      </div>
    </SectionCard>
  );
};

export default ProcedureDocumentationCard;
