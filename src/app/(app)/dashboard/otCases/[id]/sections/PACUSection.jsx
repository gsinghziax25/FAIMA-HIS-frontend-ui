"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  getCurrentUser,
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import {
  useGetOTPACURecordByCaseQuery,
  useCreateOTPACURecordMutation,
  useUpdateOTPACURecordMutation,
} from "@/features/api/otApi";
import { toLocalInputValue } from "../shared";

import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";

// `labelKey` resolves under otPacu.aldrete.*
const ALDRETE_FIELDS = [
  { key: "aldreteActivity", labelKey: "activity" },
  { key: "aldreteRespiration", labelKey: "respiration" },
  { key: "aldreteCirculation", labelKey: "circulation" },
  { key: "aldreteConsciousness", labelKey: "consciousness" },
  { key: "aldreteO2Saturation", labelKey: "o2Saturation" },
];

const DISCHARGE_DESTINATIONS = ["Ward", "ICU", "Home", "HDU"];

const emptyForm = {
  pacuAdmissionTime: "",
  pacuDischargeTime: "",
  aldreteActivity: "",
  aldreteRespiration: "",
  aldreteCirculation: "",
  aldreteConsciousness: "",
  aldreteO2Saturation: "",
  painScore: "",
  complicationsInPACU: null,
  complicationsDetails: "",
  dischargeDestination: "",
};

const mapRecordToForm = (record) => ({
  pacuAdmissionTime: toLocalInputValue(record?.pacuAdmissionTime),
  pacuDischargeTime: toLocalInputValue(record?.pacuDischargeTime),
  aldreteActivity:
    record?.aldreteActivity == null ? "" : String(record.aldreteActivity),
  aldreteRespiration:
    record?.aldreteRespiration == null ? "" : String(record.aldreteRespiration),
  aldreteCirculation:
    record?.aldreteCirculation == null ? "" : String(record.aldreteCirculation),
  aldreteConsciousness:
    record?.aldreteConsciousness == null
      ? ""
      : String(record.aldreteConsciousness),
  aldreteO2Saturation:
    record?.aldreteO2Saturation == null
      ? ""
      : String(record.aldreteO2Saturation),
  painScore: record?.painScore ?? "",
  complicationsInPACU: record?.complicationsInPACU ?? null,
  complicationsDetails: record?.complicationsDetails || "",
  dischargeDestination: record?.dischargeDestination || "",
});

export const PACUSection = ({ caseId }) => {
  const t = useT("ot");
  const {
    data: getResp,
    isLoading,
    refetch,
  } = useGetOTPACURecordByCaseQuery(caseId, {
    skip: !caseId,
  });
  const [createRecord, { isLoading: creating }] =
    useCreateOTPACURecordMutation();
  const [updateRecord, { isLoading: updating }] =
    useUpdateOTPACURecordMutation();
  const saving = creating || updating;

  const [existing, setExisting] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!getResp) return;
    const record = getResp.data || null;
    setExisting(record);
    setForm(mapRecordToForm(record));
  }, [getResp]);

  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const recordNow = (key) =>
    setField(key, toLocalInputValue(new Date().toISOString()));

  const handleSave = async (event) => {
    event.preventDefault();
    const requiredFields = [
      ["pacuAdmissionTime", t("otPacu.admissionTime")],
      ...ALDRETE_FIELDS.map((f) => [f.key, t(`otPacu.aldrete.${f.labelKey}`)]),
      ["complicationsInPACU", t("otPacu.complicationsLabel")],
    ];
    if (form.complicationsInPACU === true)
      requiredFields.push([
        "complicationsDetails",
        t("otPacu.complicationDetails"),
      ]);
    if (!validate(form, requiredFields)) return;
    const currentUser = getCurrentUser();
    const fields = {
      caseId,
      pacuAdmissionTime: form.pacuAdmissionTime
        ? new Date(form.pacuAdmissionTime).toISOString()
        : null,
      pacuDischargeTime: form.pacuDischargeTime
        ? new Date(form.pacuDischargeTime).toISOString()
        : null,
      aldreteActivity:
        form.aldreteActivity === "" ? null : Number(form.aldreteActivity),
      aldreteRespiration:
        form.aldreteRespiration === "" ? null : Number(form.aldreteRespiration),
      aldreteCirculation:
        form.aldreteCirculation === "" ? null : Number(form.aldreteCirculation),
      aldreteConsciousness:
        form.aldreteConsciousness === ""
          ? null
          : Number(form.aldreteConsciousness),
      aldreteO2Saturation:
        form.aldreteO2Saturation === ""
          ? null
          : Number(form.aldreteO2Saturation),
      painScore: form.painScore === "" ? null : Number(form.painScore),
      complicationsInPACU: form.complicationsInPACU,
      complicationsDetails: form.complicationsInPACU
        ? form.complicationsDetails
        : "",
      dischargeDestination: form.dischargeDestination || null,
      dischargedBy: form.dischargeDestination ? currentUser?.id || null : null,
    };

    try {
      let res;
      if (existing?.id) {
        res = await updateRecord(
          buildUpdatePayload({ ...existing, ...fields, id: existing.id })
        ).unwrap();
      } else {
        res = await createRecord(buildCreatePayload(fields)).unwrap();
      }
      const saved = res?.data || null;
      if (saved) {
        setExisting(saved);
        setForm(mapRecordToForm(saved));
      } else {
        refetch();
      }
      handleApiSuccess(t("otPacu.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (isLoading) {
    return (
      <SectionCard title={t("otPacu.title")}>
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      </SectionCard>
    );
  }

  const totalScore = existing?.aldreteTotalScore;
  const readyForDischarge = typeof totalScore === "number" && totalScore >= 9;

  return (
    <SectionCard title={t("otPacu.title")}>
      <form onSubmit={handleSave} noValidate>
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <div>
              <OTFormField
                name="pacuAdmissionTime"
                label={t("otPacu.admissionTime")}
                type="datetime-local"
                value={form.pacuAdmissionTime}
                onChange={(value) => setField("pacuAdmissionTime", value)}
                required
                error={errors.pacuAdmissionTime}
                placeholder={t("otFormPlaceholders.pacuAdmissionTime")}
                disabled={saving}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => recordNow("pacuAdmissionTime")}
              >
                {t("otPacu.now")}
              </Button>
            </div>
            <div>
              <OTFormField
                name="pacuDischargeTime"
                label={t("otPacu.dischargeTime")}
                type="datetime-local"
                value={form.pacuDischargeTime}
                onChange={(value) => setField("pacuDischargeTime", value)}
                error={errors.pacuDischargeTime}
                placeholder={t("otFormPlaceholders.pacuDischargeTime")}
                disabled={saving}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => recordNow("pacuDischargeTime")}
              >
                {t("otPacu.now")}
              </Button>
            </div>
          </div>
          <div className="mt-6 rounded-lg border border-blue-100 bg-white p-4 md:p-5">
            <h3 className="mb-4 text-sm font-semibold text-[#214465]">
              {t("otPacu.aldrete.title")}
            </h3>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              {ALDRETE_FIELDS.map((f) => (
                <OTFormField
                  key={f.key}
                  name={f.key}
                  label={t(`otPacu.aldrete.${f.labelKey}`)}
                  value={form[f.key]}
                  onChange={(value) => setField(f.key, value)}
                  required
                  error={errors[f.key]}
                  placeholder={t("otFormPlaceholders.aldreteScore")}
                  options={[0, 1, 2].map((value) => ({
                    value: String(value),
                    label: String(value),
                  }))}
                />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#214465]">
              <span>
                {typeof totalScore === "number" ? (
                  <>
                    {t("otPacu.aldrete.total")} <bdi>{totalScore} / 10</bdi>
                  </>
                ) : (
                  t("otPacu.aldrete.notCalculated")
                )}
              </span>
              {readyForDischarge && (
                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                  {t("otPacu.aldrete.readyForDischarge")}
                </span>
              )}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            <OTFormField
              name="painScore"
              label={t("otPacu.painScore")}
              type="number"
              value={form.painScore}
              onChange={(value) => setField("painScore", value)}
              error={errors.painScore}
              placeholder={t("otFormPlaceholders.painScore")}
              disabled={saving}
              min={0}
              max={10}
            />
            <OTFormField
              name="dischargeDestination"
              label={t("otPacu.dischargeDestination")}
              type="text"
              value={form.dischargeDestination}
              onChange={(value) => setField("dischargeDestination", value)}
              error={errors.dischargeDestination}
              placeholder={t("otFormPlaceholders.dischargeDestination")}
              disabled={saving}
              options={DISCHARGE_DESTINATIONS.map((value) => ({
                value,
                label: t(`otPacu.destinations.${keySlug(value)}`, {
                  defaultValue: value,
                }),
              }))}
            />
            <OTFormField
              name="complicationsInPACU"
              label={t("otPacu.complicationsLabel")}
              type="boolean"
              value={form.complicationsInPACU}
              onChange={(value) => setField("complicationsInPACU", value)}
              required
              error={errors.complicationsInPACU}
              placeholder={t("otFormPlaceholders.complicationsInPACU")}
              disabled={saving}
            />
            {form.complicationsInPACU === true && (
              <OTFormField
                name="complicationsDetails"
                label={t("otPacu.complicationDetails")}
                type="textarea"
                value={form.complicationsDetails}
                onChange={(value) => setField("complicationsDetails", value)}
                required
                error={errors.complicationsDetails}
                placeholder={t("otFormPlaceholders.complicationsDetails")}
                disabled={saving}
              />
            )}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button type="submit" variant="danger" disabled={saving}>
              {saving ? t("common.saving") : t("otPacu.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </SectionCard>
  );
};
