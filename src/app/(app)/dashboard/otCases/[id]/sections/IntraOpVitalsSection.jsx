"use client";

import React, { useState } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser, buildCreatePayload } from "@/utils/buildPayloadMeta";
import {
  useGetOTIntraOpVitalsByCaseQuery,
  useCreateOTIntraOpVitalMutation,
} from "@/features/api/otApi";
import { formatDateTime, toLocalInputValue } from "../shared";
import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

// Labels are translated at render: otVitals.fields.<key>.
const VITAL_FIELDS = [
  { key: "heartRate" },
  { key: "systolicBP" },
  { key: "diastolicBP" },
  { key: "spO2" },
  { key: "etCO2" },
  { key: "temperatureCelsius", step: "0.1" },
  { key: "respiratoryRate" },
];

const emptyVitalValues = () =>
  Object.fromEntries(VITAL_FIELDS.map((f) => [f.key, ""]));

export const IntraOpVitalsSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: vitalsResp, isLoading } = useGetOTIntraOpVitalsByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const vitals = vitalsResp?.data ?? [];

  const columns = [
    {
      header: t("otVitals.table.time"),
      accessor: "recordedOn",
      render: (row) => <bdi>{UtcToLocal(row.recordedOn)}</bdi>,
    },
    {
      header: t("otVitals.table.hr"),
      accessor: "heartRate",
      render: (row) => <bdi>{row.heartRate ?? "-"}</bdi>,
    },
    {
      header: t("otVitals.table.bp"),
      accessor: "systolicBP",
      render: (row) => (
        <bdi>
          {row.systolicBP != null && row.diastolicBP != null
            ? `${row.systolicBP}/${row.diastolicBP}`
            : "-"}
        </bdi>
      ),
    },
    ...[
      ["spo2", "spO2"],
      ["etco2", "etCO2"],
      ["temp", "temperatureCelsius"],
      ["rr", "respiratoryRate"],
    ].map(([label, accessor]) => ({
      header: t("otVitals.table." + label),
      accessor,
      render: (row) => <bdi>{row[accessor] ?? "-"}</bdi>,
    })),
    {
      header: t("otVitals.table.recordedBy"),
      accessor: "recordedByName",
      render: (row) => row.recordedByName || "-",
    },
  ];

  const [createVital, { isLoading: saving }] =
    useCreateOTIntraOpVitalMutation();

  const [recordedOn, setRecordedOn] = useState(
    toLocalInputValue(new Date().toISOString())
  );
  const [values, setValues] = useState(emptyVitalValues());

  const { errors, clearError, validate } = useOTValidation();
  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    clearError(key);
  };

  const recordNow = () =>
    setRecordedOn(toLocalInputValue(new Date().toISOString()));

  const handleRecord = async (event) => {
    event.preventDefault();
    if (
      !validate({ ...values, recordedOn }, [
        ["recordedOn", t("otVitals.recordedOn")],
        ...["heartRate", "systolicBP", "diastolicBP", "spO2"].map((name) => [
          name,
          t("otVitals.fields." + name),
        ]),
      ])
    )
      return;
    const currentUser = getCurrentUser();
    const payload = buildCreatePayload({
      caseId,
      recordedOn: recordedOn
        ? new Date(recordedOn).toISOString()
        : new Date().toISOString(),
      recordedBy: currentUser?.id || null,
      heartRate: values.heartRate === "" ? null : Number(values.heartRate),
      systolicBP: values.systolicBP === "" ? null : Number(values.systolicBP),
      diastolicBP:
        values.diastolicBP === "" ? null : Number(values.diastolicBP),
      spO2: values.spO2 === "" ? null : Number(values.spO2),
      etCO2: values.etCO2 === "" ? null : Number(values.etCO2),
      temperatureCelsius:
        values.temperatureCelsius === ""
          ? null
          : Number(values.temperatureCelsius),
      respiratoryRate:
        values.respiratoryRate === "" ? null : Number(values.respiratoryRate),
    });
    try {
      await createVital(payload).unwrap();
      handleApiSuccess(t("otVitals.recorded"));
      setValues(emptyVitalValues());
      recordNow();
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <SectionCard title={t("otVitals.title")}>
      <form
        onSubmit={handleRecord}
        noValidate
        className="mb-5 rounded-xl border border-blue-100 bg-white p-4"
      >
        <fieldset disabled={saving} className="min-w-0">
          <div className="mb-5 flex items-start gap-2">
            <div className="min-w-0 flex-1 md:max-w-sm">
              <OTFormField
                name="recordedOn"
                label={t("otVitals.recordedOn")}
                type="datetime-local"
                value={recordedOn}
                onChange={(value) => {
                  setRecordedOn(value);
                  clearError("recordedOn");
                }}
                required
                error={errors.recordedOn}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-7 min-h-11"
              onClick={() => {
                recordNow();
                clearError("recordedOn");
              }}
            >
              {t("otVitals.now")}
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {VITAL_FIELDS.map((f) => (
              <OTFormField
                key={f.key}
                name={f.key}
                label={t("otVitals.fields." + f.key)}
                type="number"
                step={f.step}
                value={values[f.key]}
                onChange={(value) => setField(f.key, value)}
                required={[
                  "heartRate",
                  "systolicBP",
                  "diastolicBP",
                  "spO2",
                ].includes(f.key)}
                error={errors[f.key]}
                placeholder={t("otFormPlaceholders." + f.key)}
              />
            ))}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otVitals.record")}
            </Button>
          </div>
        </fieldset>
      </form>

      <DataTable
        columns={columns}
        data={vitals}
        loading={isLoading}
        notfound={t("otVitals.empty")}
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </SectionCard>
  );
};
