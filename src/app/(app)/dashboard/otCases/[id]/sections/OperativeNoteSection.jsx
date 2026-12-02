"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  getCurrentUser,
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import {
  useGetOTOperativeNoteByCaseQuery,
  useCreateOTOperativeNoteMutation,
  useUpdateOTOperativeNoteMutation,
} from "@/features/api/otApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";

const WOUND_CLASSIFICATIONS = [
  "Clean",
  "Clean-Contaminated",
  "Contaminated",
  "Dirty-Infected",
];

const emptyForm = {
  proceduretitle: "",
  postOperativeDiagnosis: "",
  woundClassification: "",
  operativeFindings: "",
  procedurePerformedNarrative: "",
  closureTechnique: "",
  estimatedBloodLossMl: "",
  drainsPlaced: null,
  drainsDetails: "",
  specimensSent: null,
  specimensDetails: "",
};

export const OperativeNoteSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: noteResp, isLoading } = useGetOTOperativeNoteByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const existing = noteResp?.data ?? null;

  const [createNote, { isLoading: creating }] =
    useCreateOTOperativeNoteMutation();
  const [updateNote, { isLoading: updating }] =
    useUpdateOTOperativeNoteMutation();
  const saving = creating || updating;

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (existing) {
      setForm({
        proceduretitle:
          existing.proceduretitle ?? existing.procedureTitle ?? "",
        postOperativeDiagnosis: existing.postOperativeDiagnosis || "",
        woundClassification: existing.woundClassification || "",
        operativeFindings: existing.operativeFindings || "",
        procedurePerformedNarrative: existing.procedurePerformedNarrative || "",
        closureTechnique: existing.closureTechnique || "",
        estimatedBloodLossMl: existing.estimatedBloodLossMl ?? "",
        drainsPlaced: existing.drainsPlaced ?? null,
        drainsDetails: existing.drainsDetails || "",
        specimensSent: existing.specimensSent ?? null,
        specimensDetails: existing.specimensDetails || "",
      });
    }
  }, [existing]);

  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (
      !validate(
        form,
        [
          "proceduretitle",
          "postOperativeDiagnosis",
          "operativeFindings",
          "procedurePerformedNarrative",
          "drainsPlaced",
          "specimensSent",
        ].map((name) => [name, t("otOpNote.fields." + name)])
      )
    )
      return;
    const currentUser = getCurrentUser();
    const fields = {
      caseId,
      procedureTitle: form.proceduretitle.trim(),
      postOperativeDiagnosis: form.postOperativeDiagnosis || null,
      woundClassification: form.woundClassification || null,
      operativeFindings: form.operativeFindings || null,
      procedurePerformedNarrative: form.procedurePerformedNarrative || null,
      closureTechnique: form.closureTechnique || null,
      estimatedBloodLossMl:
        form.estimatedBloodLossMl === ""
          ? null
          : Number(form.estimatedBloodLossMl),
      drainsPlaced: form.drainsPlaced,
      drainsDetails: form.drainsPlaced ? form.drainsDetails || null : null,
      specimensSent: form.specimensSent,
      specimensDetails: form.specimensSent
        ? form.specimensDetails || null
        : null,
      authoredBy: currentUser?.id,
      authoredOn: new Date().toISOString(),
    };
    try {
      if (existing) {
        await updateNote(
          buildUpdatePayload({ ...existing, ...fields })
        ).unwrap();
      } else {
        await createNote(buildCreatePayload(fields)).unwrap();
      }
      handleApiSuccess(t("otOpNote.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (isLoading) {
    return (
      <SectionCard title={t("otOpNote.title")}>
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      </SectionCard>
    );
  }

  return (
    <SectionCard title={t("otOpNote.title")}>
      <form onSubmit={handleSave} noValidate>
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <OTFormField
              name="postOperativeDiagnosis"
              label={t("otOpNote.fields.postOperativeDiagnosis")}
              value={form.postOperativeDiagnosis}
              onChange={(value) => setField("postOperativeDiagnosis", value)}
              type="text"
              required={true}
              error={errors.postOperativeDiagnosis}
              placeholder={t("otFormPlaceholders.postOperativeDiagnosis")}
              disabled={saving}
            />
            <OTFormField
              name="woundClassification"
              label={t("otOpNote.fields.woundClassification")}
              value={form.woundClassification}
              onChange={(value) => setField("woundClassification", value)}
              type="text"
              required={false}
              error={errors.woundClassification}
              placeholder={t("otFormPlaceholders.woundClassification")}
              disabled={saving}
              options={WOUND_CLASSIFICATIONS.map((value) => ({
                value,
                label: t(
                  "otOpNote.options.woundClassification." + keySlug(value),
                  { defaultValue: value }
                ),
              }))}
            />
            <div className="md:col-span-2">
              <OTFormField
                name="operativeFindings"
                label={t("otOpNote.fields.operativeFindings")}
                value={form.operativeFindings}
                onChange={(value) => setField("operativeFindings", value)}
                type="textarea"
                required={true}
                error={errors.operativeFindings}
                placeholder={t("otFormPlaceholders.operativeFindings")}
                disabled={saving}
              />
              <div className="md:col-span-2">
                <OTFormField
                  name="proceduretitle"
                  label={t("otOpNote.fields.proceduretitle")}
                  value={form.proceduretitle}
                  onChange={(value) => setField("proceduretitle", value)}
                  type="text"
                  required={true}
                  error={errors.proceduretitle}
                  placeholder={t("otFormPlaceholders.proceduretitle")}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <OTFormField
                name="procedurePerformedNarrative"
                label={t("otOpNote.fields.procedurePerformedNarrative")}
                value={form.procedurePerformedNarrative}
                onChange={(value) =>
                  setField("procedurePerformedNarrative", value)
                }
                type="textarea"
                required={true}
                error={errors.procedurePerformedNarrative}
                placeholder={t(
                  "otFormPlaceholders.procedurePerformedNarrative"
                )}
                disabled={saving}
              />
            </div>
            <OTFormField
              name="closureTechnique"
              label={t("otOpNote.fields.closureTechnique")}
              value={form.closureTechnique}
              onChange={(value) => setField("closureTechnique", value)}
              type="text"
              required={false}
              error={errors.closureTechnique}
              placeholder={t("otFormPlaceholders.closureTechnique")}
              disabled={saving}
            />
            <OTFormField
              name="estimatedBloodLossMl"
              label={t("otOpNote.fields.estimatedBloodLossMl")}
              value={form.estimatedBloodLossMl}
              onChange={(value) => setField("estimatedBloodLossMl", value)}
              type="number"
              required={false}
              error={errors.estimatedBloodLossMl}
              placeholder={t("otFormPlaceholders.estimatedBloodLossMl")}
              disabled={saving}
            />
            <OTFormField
              name="drainsPlaced"
              label={t("otOpNote.fields.drainsPlaced")}
              value={form.drainsPlaced}
              onChange={(value) => setField("drainsPlaced", value)}
              type="boolean"
              required={true}
              error={errors.drainsPlaced}
              placeholder={t("otFormPlaceholders.drainsPlaced")}
              disabled={saving}
            />
            {form.drainsPlaced === true && (
              <OTFormField
                name="drainsDetails"
                label={t("otOpNote.fields.drainsDetails")}
                value={form.drainsDetails}
                onChange={(value) => setField("drainsDetails", value)}
                type="text"
                required={false}
                error={errors.drainsDetails}
                placeholder={t("otFormPlaceholders.drainsDetails")}
                disabled={saving}
              />
            )}
            <OTFormField
              name="specimensSent"
              label={t("otOpNote.fields.specimensSent")}
              value={form.specimensSent}
              onChange={(value) => setField("specimensSent", value)}
              type="boolean"
              required={true}
              error={errors.specimensSent}
              placeholder={t("otFormPlaceholders.specimensSent")}
              disabled={saving}
            />
            {form.specimensSent === true && (
              <OTFormField
                name="specimensDetails"
                label={t("otOpNote.fields.specimensDetails")}
                value={form.specimensDetails}
                onChange={(value) => setField("specimensDetails", value)}
                type="text"
                required={false}
                error={errors.specimensDetails}
                placeholder={t("otFormPlaceholders.specimensDetails")}
                disabled={saving}
              />
            )}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otOpNote.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </SectionCard>
  );
};
