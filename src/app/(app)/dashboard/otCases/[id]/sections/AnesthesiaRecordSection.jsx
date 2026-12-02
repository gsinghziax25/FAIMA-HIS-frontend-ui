"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Select from "@/components/ui/Select";
import { Activity, Save } from "lucide-react";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import {
  useGetOTAnesthesiaRecordByCaseQuery,
  useCreateOTAnesthesiaRecordMutation,
  useUpdateOTAnesthesiaRecordMutation,
} from "@/features/api/otApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  SectionCard,
  toLocalInputValue,
} from "../shared";

const ASA_OPTIONS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "IE",
  "IIE",
  "IIIE",
  "IVE",
  "VE",
];
const ANESTHESIA_TYPE_OPTIONS = [
  "General",
  "Regional",
  "Spinal",
  "Epidural",
  "Local",
  "MAC",
  "Combined",
];
const AIRWAY_MANAGEMENT_OPTIONS = [
  "Mask",
  "LMA",
  "ETT",
  "Nasal",
  "Tracheostomy",
  "None",
];
const MALLAMPATI_OPTIONS = ["I", "II", "III", "IV"];
const PATIENT_POSITION_OPTIONS = [
  "Supine",
  "Prone",
  "Lateral",
  "Lithotomy",
  "Trendelenburg",
  "Sitting",
  "Other",
];
const INDUCTION_TECHNIQUE_OPTIONS = ["IV", "Inhalational", "Combined"];
const VENTILATION_MODE_OPTIONS = ["Spontaneous", "Assisted", "Controlled"];

const emptyForm = {
  asaPhysicalStatus: "",
  anesthesiaTypeActual: "",
  airwayManagement: "",
  airwayDeviceSize: "",
  mallampatiScore: "",
  patientPosition: "",
  inductionTechnique: "",
  inductionTime: "",
  emergenceTime: "",
  ventilationMode: "",
  agentsAdministered: "",
  temperatureManagementMethod: "",
  complicationsNoted: null,
  complicationsDetails: "",
  anesthesiologistNotes: "",
};

export const AnesthesiaRecordSection = ({ caseId }) => {
  const t = useT("ot");
  // Option values stay English (sent to the API); only the displayed text is translated.
  const optLabel = (group, value) =>
    t(`otAnesthesia.options.${group}.${keySlug(value)}`, {
      defaultValue: value,
    });
  const { data: recordResp, isLoading } = useGetOTAnesthesiaRecordByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const [createRecord, { isLoading: creating }] =
    useCreateOTAnesthesiaRecordMutation();
  const [updateRecord, { isLoading: updating }] =
    useUpdateOTAnesthesiaRecordMutation();
  const saving = creating || updating;

  const existing = recordResp?.data ?? null;
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existing) {
      setForm({
        asaPhysicalStatus: existing.asaPhysicalStatus || "",
        anesthesiaTypeActual: existing.anesthesiaTypeActual || "",
        airwayManagement: existing.airwayManagement || "",
        airwayDeviceSize: existing.airwayDeviceSize || "",
        mallampatiScore: existing.mallampatiScore || "",
        patientPosition: existing.patientPosition || "",
        inductionTechnique: existing.inductionTechnique || "",
        inductionTime: toLocalInputValue(existing.inductionTime),
        emergenceTime: toLocalInputValue(existing.emergenceTime),
        ventilationMode: existing.ventilationMode || "",
        agentsAdministered: existing.agentsAdministered || "",
        temperatureManagementMethod: existing.temperatureManagementMethod || "",
        complicationsNoted: existing.complicationsNoted ?? null,
        complicationsDetails: existing.complicationsDetails || "",
        anesthesiologistNotes: existing.anesthesiologistNotes || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [existing]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    for (const name of ["asaPhysicalStatus", "anesthesiaTypeActual", "patientPosition", "complicationsNoted"]) {
      if (form[name] === "" || form[name] == null) {
        nextErrors[name] = t("common.fieldRequired", { field: t(`otAnesthesia.fields.${name}`) });
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const fields = {
      caseId,
      asaPhysicalStatus: form.asaPhysicalStatus || null,
      anesthesiaTypeActual: form.anesthesiaTypeActual || null,
      airwayManagement: form.airwayManagement || null,
      airwayDeviceSize: form.airwayDeviceSize || null,
      mallampatiScore: form.mallampatiScore || null,
      patientPosition: form.patientPosition || null,
      inductionTechnique: form.inductionTechnique || null,
      inductionTime: form.inductionTime
        ? new Date(form.inductionTime).toISOString()
        : null,
      emergenceTime: form.emergenceTime
        ? new Date(form.emergenceTime).toISOString()
        : null,
      ventilationMode: form.ventilationMode || null,
      agentsAdministered: form.agentsAdministered || null,
      temperatureManagementMethod: form.temperatureManagementMethod || null,
      complicationsNoted: form.complicationsNoted,
      complicationsDetails: form.complicationsNoted
        ? form.complicationsDetails
        : null,
      anesthesiologistNotes: form.anesthesiologistNotes || null,
    };
    try {
      if (existing) {
        await updateRecord(
          buildUpdatePayload({ ...existing, ...fields })
        ).unwrap();
      } else {
        await createRecord(buildCreatePayload(fields)).unwrap();
      }
      handleApiSuccess(t("otAnesthesia.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (isLoading) {
    return (
      <SectionCard title={t("otAnesthesia.title")}>
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      </SectionCard>
    );
  }

  const selectFields = [
    ["asaPhysicalStatus", ASA_OPTIONS, null, true],
    ["anesthesiaTypeActual", ANESTHESIA_TYPE_OPTIONS, "anesthesiaType", true],
    ["airwayManagement", AIRWAY_MANAGEMENT_OPTIONS, "airway"],
    ["mallampatiScore", MALLAMPATI_OPTIONS],
    ["patientPosition", PATIENT_POSITION_OPTIONS, "position", true],
    ["inductionTechnique", INDUCTION_TECHNIQUE_OPTIONS, "induction"],
    ["ventilationMode", VENTILATION_MODE_OPTIONS, "ventilation"],
  ];
  const inputFields = ["airwayDeviceSize", "inductionTime", "emergenceTime", "temperatureManagementMethod"];
  const textFields = ["agentsAdministered", ...(form.complicationsNoted === true ? ["complicationsDetails"] : []), "anesthesiologistNotes"];
  const labelClass = "mb-2 block text-sm font-medium text-[#214465]";
  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-md">
      <header className="flex items-center gap-4 bg-gradient-to-r from-[#214465] via-[#2c5277] to-[#55789b] px-5 py-5 text-white md:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"><Activity className="h-6 w-6" aria-hidden="true" /></span>
        <h2 className="border-s border-white/40 ps-4 text-lg font-semibold md:text-xl">{t("otAnesthesia.title")}</h2>
      </header>
      <form onSubmit={handleSave} noValidate>
        <fieldset disabled={saving} className="min-w-0 bg-gradient-to-br from-blue-50/40 to-white p-5 md:p-6">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            {selectFields.map(([name, options, group, required]) => (
              <div key={name} className="min-w-0">
                <Select name={name} label={t("otAnesthesia.fields." + name)} required={Boolean(required)}
                  value={form[name]} onChange={(value) => setField(name, value || "")}
                  options={options.map((value) => ({ value, label: group ? optLabel(group, value) : value }))}
                  placeholder={t("otAnesthesia.placeholders." + name)}
                  error={errors[name] ? { message: errors[name] } : undefined} disabled={saving}
                  className="min-h-11 border-slate-300 bg-white shadow-xs" />
              </div>
            ))}
            {inputFields.map((name) => (
              <div key={name} className="min-w-0">
                <label htmlFor={"anesthesia-" + name} className={labelClass}>{t("otAnesthesia.fields." + name)}</label>
                <Input id={"anesthesia-" + name} name={name}
                  type={name === "inductionTime" || name === "emergenceTime" ? "datetime-local" : "text"}
                  value={form[name]} onChange={(event) => setField(name, event.target.value)}
                  placeholder={t("otAnesthesia.placeholders." + name)}
                  className="min-h-11 min-w-0 border-slate-300 bg-white text-sm shadow-xs" />
              </div>
            ))}
            <div className="min-w-0">
              <Select name="complicationsNoted" label={t("otAnesthesia.fields.complicationsNoted")} required searchable={false}
                value={form.complicationsNoted == null ? "" : form.complicationsNoted ? "yes" : "no"}
                onChange={(value) => setField("complicationsNoted", value === "yes" ? true : value === "no" ? false : null)}
                options={[{ value: "yes", label: t("common.yes") }, { value: "no", label: t("common.no") }]}
                placeholder={t("otAnesthesia.placeholders.complicationsNoted")}
                error={errors.complicationsNoted ? { message: errors.complicationsNoted } : undefined} disabled={saving}
                className="min-h-11 border-slate-300 bg-white shadow-xs" />
            </div>
            {textFields.map((name) => (
              <div key={name} className="min-w-0 md:col-span-2">
                <label htmlFor={"anesthesia-" + name} className={labelClass}>{t("otAnesthesia.fields." + name)}</label>
                <Textarea id={"anesthesia-" + name} name={name} value={form[name]}
                  onChange={(event) => setField(name, event.target.value)} placeholder={t("otAnesthesia.placeholders." + name)}
                  className="min-h-28 border-slate-300 shadow-xs" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button type="submit" variant="danger" disabled={saving} className="min-h-11 gap-2 rounded-lg px-5">
              <Save className="h-4 w-4" aria-hidden="true" />{saving ? t("common.saving") : t("otAnesthesia.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  );
};
