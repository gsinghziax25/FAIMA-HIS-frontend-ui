"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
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
  useGetOTBloodProductTransfusionsByCaseQuery,
  useCreateOTBloodProductTransfusionMutation,
  useGetOTFluidBalanceByCaseQuery,
  useCreateOTFluidBalanceMutation,
  useUpdateOTFluidBalanceMutation,
} from "@/features/api/otApi";
import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

const PRODUCT_TYPES = [
  "PRBC",
  "FFP",
  "Platelets",
  "Cryoprecipitate",
  "WholeBlood",
];

const EMPTY_TRANSFUSION_FORM = {
  productType: "",
  unitNumber: "",
  volumeMl: "",
  startTime: "",
  endTime: "",
  reactionObserved: null,
  reactionDetails: "",
};

const TransfusionLog = ({ caseId }) => {
  const t = useT("ot");
  const { data: transfusionsResp, isLoading } =
    useGetOTBloodProductTransfusionsByCaseQuery(caseId, { skip: !caseId });
  const transfusions = transfusionsResp?.data ?? [];
  const [createTransfusion, { isLoading: saving }] =
    useCreateOTBloodProductTransfusionMutation();

  const [form, setForm] = useState(EMPTY_TRANSFUSION_FORM);
  const startTime = form.startTime ? new Date(form.startTime) : null;
  const endTime = form.endTime ? new Date(form.endTime) : null;
  const startTimeError =
    startTime && Number.isNaN(startTime.getTime())
      ? t("otBlood.transfusion.invalidDateTime")
      : "";
  let endTimeError = "";
  if (endTime && Number.isNaN(endTime.getTime())) {
    endTimeError = t("otBlood.transfusion.invalidDateTime");
  } else if (startTime && endTime && endTime < startTime) {
    endTimeError = t("otBlood.transfusion.endBeforeStart");
  }

  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const productLabel = (p) =>
    t(`otBlood.productTypes.${keySlug(p)}`, { defaultValue: p });

  const columns = [
    {
      header: t("otBlood.transfusion.cols.product"),
      accessor: "productType",
      render: (row) => productLabel(row.productType),
    },
    {
      header: t("otBlood.transfusion.cols.unit"),
      accessor: "unitNumber",
      render: (row) => <bdi>{row.unitNumber || "-"}</bdi>,
    },
    {
      header: t("otBlood.transfusion.cols.volume"),
      accessor: "volumeMl",
      render: (row) =>
        row.volumeMl != null ? <bdi>{`${row.volumeMl} mL`}</bdi> : "-",
    },
    {
      header: t("otBlood.transfusion.cols.start"),
      accessor: "startTime",
      render: (row) => <bdi>{UtcToLocal(row.startTime)}</bdi>,
    },
    {
      header: t("otBlood.transfusion.cols.end"),
      accessor: "endTime",
      render: (row) => <bdi>{UtcToLocal(row.endTime)}</bdi>,
    },
    {
      header: t("otBlood.transfusion.cols.reaction"),
      accessor: "reactionObserved",
      render: (row) =>
        row.reactionObserved ? (
          <span className="text-red-600 font-medium">
            {t("common.yes")}
            {row.reactionDetails ? ` — ${row.reactionDetails}` : ""}
          </span>
        ) : (
          t("common.no")
        ),
    },
    {
      header: t("otBlood.transfusion.cols.administeredBy"),
      accessor: "administeredByName",
      render: (row) => row.administeredByName || "-",
    },
  ];

  const handleLog = async (event) => {
    event.preventDefault();
    if (startTimeError || endTimeError) return;
    if (
      !validate(form, [
        ["productType", t("otBlood.transfusion.productType")],
        ["unitNumber", t("otBlood.transfusion.unitNumber")],
        ["volumeMl", t("otBlood.transfusion.volume"), true],
        ["reactionObserved", t("otBlood.transfusion.reactionObservedLabel")],
      ])
    )
      return;
    if (form.reactionObserved && !form.reactionDetails.trim()) {
      handleApiError(t("otBlood.transfusion.reactionDetailsRequired"));
      return;
    }
    const currentUser = getCurrentUser();
    const fields = {
      caseId,
      productType: form.productType,
      unitNumber: form.unitNumber || null,
      volumeMl: form.volumeMl !== "" ? Number(form.volumeMl) : null,
      startTime: startTime?.toISOString() ?? null,
      endTime: endTime?.toISOString() ?? null,
      reactionObserved: form.reactionObserved,
      reactionDetails: form.reactionObserved ? form.reactionDetails : null,
      administeredBy: currentUser?.id || null,
    };
    try {
      await createTransfusion(buildCreatePayload(fields)).unwrap();
      handleApiSuccess(t("otBlood.transfusion.logged"));
      setForm(EMPTY_TRANSFUSION_FORM);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <form onSubmit={handleLog} noValidate>
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
            <OTFormField
              name="productType"
              label={t("otBlood.transfusion.productType")}
              value={form.productType}
              onChange={(value) => setField("productType", value)}
              type="text"
              required={true}
              error={errors.productType}
              placeholder={t("otFormPlaceholders.productType")}
              disabled={saving}
              options={PRODUCT_TYPES.map((value) => ({
                value,
                label: productLabel(value),
              }))}
            />
            <OTFormField
              name="unitNumber"
              label={t("otBlood.transfusion.unitNumber")}
              value={form.unitNumber}
              onChange={(value) => setField("unitNumber", value)}
              type="text"
              required={true}
              error={errors.unitNumber}
              placeholder={t("otFormPlaceholders.unitNumber")}
              disabled={saving}
            />
            <OTFormField
              name="volumeMl"
              label={t("otBlood.transfusion.volume") + " (mL)"}
              type="number"
              value={form.volumeMl}
              onChange={(value) => setField("volumeMl", value)}
              required
              error={errors.volumeMl}
              placeholder={t("otFormPlaceholders.volumeMl")}
            />
            <OTFormField
              name="startTime"
              label={t("otBlood.transfusion.startTime")}
              value={form.startTime}
              onChange={(value) => setField("startTime", value)}
              type="datetime-local"
              required={false}
              error={startTimeError}
              placeholder={t("otFormPlaceholders.startTime")}
              disabled={saving}
            />
            <OTFormField
              name="endTime"
              label={t("otBlood.transfusion.endTime")}
              value={form.endTime}
              onChange={(value) => setField("endTime", value)}
              type="datetime-local"
              required={false}
              error={endTimeError}
              placeholder={t("otFormPlaceholders.endTime")}
              disabled={saving}
            />
            <OTFormField
              name="reactionObserved"
              label={t("otBlood.transfusion.reactionObservedLabel")}
              type="boolean"
              value={form.reactionObserved}
              onChange={(value) => setField("reactionObserved", value)}
              required
              error={errors.reactionObserved}
              placeholder={t("otFormPlaceholders.reactionObserved")}
            />
            {form.reactionObserved === true && (
              <OTFormField
                name="reactionDetails"
                label={t("otBlood.transfusion.reactionDetails")}
                value={form.reactionDetails}
                onChange={(value) => setField("reactionDetails", value)}
                type="textarea"
                required={false}
                error={errors.reactionDetails}
                placeholder={t("otFormPlaceholders.reactionDetails")}
                disabled={saving}
              />
            )}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving || Boolean(startTimeError || endTimeError)}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otBlood.transfusion.log")}
            </Button>
          </div>
        </fieldset>
      </form>

      <div className="mt-6">
        <DataTable
          columns={columns}
          data={transfusions}
          loading={isLoading}
          notfound={t("otBlood.transfusion.empty")}
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Fluid Balance — 1:1 per case
// ---------------------------------------------------------------------------
const FLUID_FIELDS = [
  "crystalloidVolumeMl",
  "colloidVolumeMl",
  "urineOutputMl",
  "otherLossesMl",
];

const FluidBalance = ({ caseId }) => {
  const t = useT("ot");
  const { data: fluidResp, isLoading } = useGetOTFluidBalanceByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const existing = fluidResp?.data ?? null;
  const [createFluidBalance, { isLoading: creating }] =
    useCreateOTFluidBalanceMutation();
  const [updateFluidBalance, { isLoading: updating }] =
    useUpdateOTFluidBalanceMutation();
  const saving = creating || updating;

  const [form, setForm] = useState({
    crystalloidVolumeMl: "",
    colloidVolumeMl: "",
    urineOutputMl: "",
    otherLossesMl: "",
    notes: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        crystalloidVolumeMl: existing.crystalloidVolumeMl ?? "",
        colloidVolumeMl: existing.colloidVolumeMl ?? "",
        urineOutputMl: existing.urineOutputMl ?? "",
        otherLossesMl: existing.otherLossesMl ?? "",
        notes: existing.notes || "",
      });
    }
  }, [existing]);

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSave = async (event) => {
    event.preventDefault();
    const fields = {
      caseId,
      crystalloidVolumeMl:
        form.crystalloidVolumeMl !== ""
          ? Number(form.crystalloidVolumeMl)
          : null,
      colloidVolumeMl:
        form.colloidVolumeMl !== "" ? Number(form.colloidVolumeMl) : null,
      urineOutputMl:
        form.urineOutputMl !== "" ? Number(form.urineOutputMl) : null,
      otherLossesMl:
        form.otherLossesMl !== "" ? Number(form.otherLossesMl) : null,
      notes: form.notes || null,
    };
    try {
      if (existing) {
        await updateFluidBalance(
          buildUpdatePayload({ ...existing, ...fields })
        ).unwrap();
      } else {
        await createFluidBalance(buildCreatePayload(fields)).unwrap();
      }
      handleApiSuccess(t("otBlood.fluid.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-gray-400">{t("common.loading")}</p>;
  }

  return (
    <div>
      <form onSubmit={handleSave} noValidate>
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {FLUID_FIELDS.map((name) => (
              <OTFormField
                key={name}
                name={name}
                label={t("otBlood.fluid.fields." + name) + " (mL)"}
                type="number"
                value={form[name]}
                onChange={(value) => setField(name, value)}
                placeholder={t("otFormPlaceholders.fluidVolume")}
              />
            ))}
            <div className="md:col-span-2 xl:col-span-4">
              <OTFormField
                name="fluidNotes"
                label={t("common.notes")}
                type="textarea"
                value={form.notes}
                onChange={(value) => setField("notes", value)}
                placeholder={t("otFormPlaceholders.notes")}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otBlood.fluid.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main section
// ---------------------------------------------------------------------------
export const BloodFluidSection = ({ caseId }) => {
  const t = useT("ot");
  return (
    <>
      <SectionCard title={t("otBlood.transfusion.title")}>
        <TransfusionLog caseId={caseId} />
      </SectionCard>
      <SectionCard title={t("otBlood.fluid.title")}>
        <FluidBalance caseId={caseId} />
      </SectionCard>
    </>
  );
};
