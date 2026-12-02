"use client";

import React, { useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { SectionCard, Field, inputClass, textareaClass, formatDateTime } from "@/src/app/(app)/dashboard/otCases/[id]/shared";
import { ALDRETE_THRESHOLD } from "../constants";

// Modified Aldrete score criteria, each scored 0-2 (total 0-10).
const CRITERIA = ["activity", "respiration", "circulation", "consciousness", "oxygenSaturation"];

// Post-procedure recovery: modified Aldrete score (discharge from recovery at >= 9), recovery notes,
// discharge and follow-up advice.
const RecoveryCard = ({ endoCase, form, setField, canEdit }) => {
  const t = useT("opd");
  const [criteria, setCriteria] = useState({});

  const setCriterion = (key, value) => {
    const next = { ...criteria, [key]: value };
    setCriteria(next);
    // Once all five criteria are scored the total is calculated for the clinician.
    if (CRITERIA.every((k) => next[k] !== undefined && next[k] !== "")) {
      setField("aldreteScore", String(CRITERIA.reduce((sum, k) => sum + Number(next[k]), 0)));
    }
  };

  const score = form.aldreteScore === "" ? null : Number(form.aldreteScore);
  const fit = score != null && !Number.isNaN(score) && score >= ALDRETE_THRESHOLD;

  return (
    <SectionCard title={t("endoscopy.recovery.title")}>
      {!canEdit && endoCase.status !== "Completed" && endoCase.status !== "Cancelled" && (
        <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 mb-4">
          {t("endoscopy.recovery.availableInRecovery")}
        </p>
      )}

      {endoCase.recoveryStartedAt && (
        <p className="text-sm text-gray-600 mb-4">
          {t("endoscopy.recovery.startedAt")} <bdi>{formatDateTime(endoCase.recoveryStartedAt)}</bdi>
        </p>
      )}

      <div className="border border-gray-200 rounded-md p-4 mb-4">
        <h3 className="font-semibold text-gray-800 mb-1">{t("endoscopy.recovery.aldreteTitle")}</h3>
        <p className="text-xs text-gray-500 mb-3">{t("endoscopy.recovery.aldreteHint", { threshold: ALDRETE_THRESHOLD })}</p>
        {canEdit && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {CRITERIA.map((key) => (
              <Field key={key} label={t(`endoscopy.recovery.criteria.${key}.label`)}>
                <select
                  className={inputClass}
                  value={criteria[key] ?? ""}
                  onChange={(e) => setCriterion(key, e.target.value)}
                >
                  <option value="">{t("endoscopy.common.select")}</option>
                  {[2, 1, 0].map((pts) => (
                    <option key={pts} value={pts}>
                      {pts} — {t(`endoscopy.recovery.criteria.${key}.points${pts}`)}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
          <Field label={t("endoscopy.recovery.aldreteScore")}>
            <input
              type="number"
              min={0}
              max={10}
              step={1}
              className={inputClass}
              value={form.aldreteScore}
              disabled={!canEdit}
              onChange={(e) => setField("aldreteScore", e.target.value)}
            />
          </Field>
          {score != null && !Number.isNaN(score) && (
            <p className={`text-sm font-medium ${fit ? "text-green-700" : "text-amber-700"}`}>
              {fit
                ? t("endoscopy.recovery.fitForDischarge")
                : t("endoscopy.recovery.notFitForDischarge", { threshold: ALDRETE_THRESHOLD })}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Field label={t("endoscopy.recovery.notes")}>
          <textarea
            className={textareaClass}
            maxLength={1000}
            value={form.recoveryNotes}
            disabled={!canEdit}
            onChange={(e) => setField("recoveryNotes", e.target.value)}
          />
        </Field>
        <Field label={t("endoscopy.recovery.dischargeAdvice")}>
          <textarea
            className={`${textareaClass} min-h-28`}
            maxLength={2000}
            value={form.dischargeAdvice}
            disabled={!canEdit}
            placeholder={t("endoscopy.recovery.dischargeAdvicePlaceholder")}
            onChange={(e) => setField("dischargeAdvice", e.target.value)}
          />
        </Field>
        <Field label={t("endoscopy.recovery.followUpAdvice")}>
          <textarea
            className={textareaClass}
            maxLength={1000}
            value={form.followUpAdvice}
            disabled={!canEdit}
            placeholder={t("endoscopy.recovery.followUpPlaceholder")}
            onChange={(e) => setField("followUpAdvice", e.target.value)}
          />
        </Field>
        {endoCase.completionOverrideReason && (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
            <div className="text-xs font-semibold text-amber-800">{t("endoscopy.recovery.overrideRecorded")}</div>
            <div className="text-amber-900 whitespace-pre-wrap">{endoCase.completionOverrideReason}</div>
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default RecoveryCard;
