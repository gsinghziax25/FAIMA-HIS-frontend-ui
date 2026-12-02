"use client";

import React, { useState } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import {
  useGetOTImplantDevicesByCaseQuery,
  useCreateOTImplantDeviceMutation,
  useGetOTConsumablesByCaseQuery,
  useCreateOTConsumableMutation,
} from "@/features/api/otApi";
import { useItemMasterList } from "@/hooks/useAsyncOptions/useItemMasterList";
import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

// ---------------------------------------------------------------------------
// Implants sub-section
// ---------------------------------------------------------------------------
const EMPTY_IMPLANT = {
  itemId: "",
  deviceName: "",
  manufacturer: "",
  lotNumber: "",
  serialNumber: "",
  udi: "",
  implantSite: "",
  quantity: 1,
  implantedOn: "",
};

const ImplantsSubSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: implantsResp, isLoading } = useGetOTImplantDevicesByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const implants = implantsResp?.data ?? [];
  const columns = [
    {
      header: t("otImplants.implants.cols.device"),
      accessor: "deviceName",
      render: (row) => (
        <span className="text-sm capitalize">
          {row.deviceName || row.itemName || "-"}
        </span>
      ),
    },
    {
      header: t("otImplants.implants.cols.manufacturer"),
      accessor: "manufacturer",
      render: (row) => row.manufacturer || "-",
    },
    {
      header: t("otImplants.implants.cols.lot"),
      accessor: "lotNumber",
      render: (row) => <bdi>{row.lotNumber || "-"}</bdi>,
    },
    {
      header: t("otImplants.implants.cols.serial"),
      accessor: "serialNumber",
      render: (row) => <bdi>{row.serialNumber || "-"}</bdi>,
    },
    {
      header: t("otImplants.implants.cols.udi"),
      accessor: "udi",
      render: (row) => <bdi>{row.udi || "-"}</bdi>,
    },
    {
      header: t("otImplants.implants.cols.site"),
      accessor: "implantSite",
      render: (row) => row.implantSite || "-",
    },
    {
      header: t("otImplants.implants.cols.qty"),
      accessor: "quantity",
      render: (row) => <bdi>{row.quantity ?? "-"}</bdi>,
    },
    {
      header: t("otImplants.implants.cols.implantedOn"),
      accessor: "implantedOn",
      render: (row) => <bdi>{UtcToLocal(row.implantedOn)}</bdi>,
    },
  ];
  const [createImplant, { isLoading: saving }] =
    useCreateOTImplantDeviceMutation();
  const loadItems = useItemMasterList();

  const [form, setForm] = useState(EMPTY_IMPLANT);
  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };
  const itemLoader = async (search, page) => {
    const result = await loadItems(search, page);
    return {
      ...result,
      options: (result.options || []).map((item) => ({
        ...item,
        value: item.id,
        label:
          item.itemName + (item.itemCode ? " (" + item.itemCode + ")" : ""),
      })),
    };
  };
  const handleAdd = async (event) => {
    event.preventDefault();
    if (
      !validate(
        form,
        [
          "deviceName",
          "manufacturer",
          "implantSite",
          "quantity",
          "implantedOn",
        ].map((name) => [
          name,
          t("otImplants.implants." + name),
          name === "quantity",
        ])
      )
    )
      return;
    try {
      await createImplant(
        buildCreatePayload({
          caseId,
          itemId: form.itemId || null,
          deviceName: form.deviceName,
          manufacturer: form.manufacturer || null,
          lotNumber: form.lotNumber || null,
          serialNumber: form.serialNumber || null,
          udi: form.udi || null,
          implantSite: form.implantSite || null,
          quantity: form.quantity ? Number(form.quantity) : 1,
          implantedOn: form.implantedOn
            ? new Date(form.implantedOn).toISOString()
            : null,
        })
      ).unwrap();
      handleApiSuccess(t("otImplants.implants.recorded"));
      setForm(EMPTY_IMPLANT);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div className="mb-6">
      <h3 className="mb-3 text-base font-semibold text-[#214465]">
        {t("otImplants.implants.title")}
      </h3>
      <form
        onSubmit={handleAdd}
        noValidate
        className="mb-5 rounded-xl border border-blue-100 bg-white p-4"
      >
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
            <OTFormField
              name="implantItemId"
              label={t("otImplants.implants.searchItemMaster")}
              value={form.itemId}
              onChange={(value, option) => {
                setField("itemId", value);
                if (option && !form.deviceName)
                  setField("deviceName", option.itemName || "");
              }}
              loadOptions={itemLoader}
              placeholder={t("otImplants.searchItemPlaceholder")}
              disabled={saving}
            />
            <OTFormField
              name="deviceName"
              label={t("otImplants.implants.deviceName")}
              value={form.deviceName}
              onChange={(value) => setField("deviceName", value)}
              type="text"
              required={true}
              error={errors.deviceName}
              placeholder={t("otFormPlaceholders.deviceName")}
              disabled={saving}
            />
            <OTFormField
              name="manufacturer"
              label={t("otImplants.implants.manufacturer")}
              value={form.manufacturer}
              onChange={(value) => setField("manufacturer", value)}
              type="text"
              required={true}
              error={errors.manufacturer}
              placeholder={t("otFormPlaceholders.manufacturer")}
              disabled={saving}
            />
            <OTFormField
              name="lotNumber"
              label={t("otImplants.implants.lotNumber")}
              value={form.lotNumber}
              onChange={(value) => setField("lotNumber", value)}
              type="text"
              required={false}
              error={errors.lotNumber}
              placeholder={t("otFormPlaceholders.lotNumber")}
              disabled={saving}
            />
            <OTFormField
              name="serialNumber"
              label={t("otImplants.implants.serialNumber")}
              value={form.serialNumber}
              onChange={(value) => setField("serialNumber", value)}
              type="text"
              required={false}
              error={errors.serialNumber}
              placeholder={t("otFormPlaceholders.serialNumber")}
              disabled={saving}
            />
            <OTFormField
              name="udi"
              label={t("otImplants.implants.udi")}
              value={form.udi}
              onChange={(value) => setField("udi", value)}
              type="text"
              required={false}
              error={errors.udi}
              placeholder={t("otFormPlaceholders.udi")}
              disabled={saving}
            />
            <OTFormField
              name="implantSite"
              label={t("otImplants.implants.implantSite")}
              value={form.implantSite}
              onChange={(value) => setField("implantSite", value)}
              type="text"
              required={true}
              error={errors.implantSite}
              placeholder={t("otFormPlaceholders.implantSite")}
              disabled={saving}
            />
            <OTFormField
              name="quantity"
              label={t("otImplants.implants.quantity")}
              value={form.quantity}
              onChange={(value) => setField("quantity", value)}
              type="number"
              required={true}
              error={errors.quantity}
              placeholder={t("otFormPlaceholders.quantity")}
              disabled={saving}
              min="1"
              step="1"
            />
            <OTFormField
              name="implantedOn"
              label={t("otImplants.implants.implantedOn")}
              value={form.implantedOn}
              onChange={(value) => setField("implantedOn", value)}
              type="datetime-local"
              required={true}
              error={errors.implantedOn}
              placeholder={t("otFormPlaceholders.implantedOn")}
              disabled={saving}
            />
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otImplants.implants.add")}
            </Button>
          </div>
        </fieldset>
      </form>

      <DataTable
        columns={columns}
        data={implants}
        loading={isLoading}
        notfound={t("otImplants.implants.empty")}
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
};

const EMPTY_CONSUMABLE = {
  itemId: "",
  quantityUsed: "",
  notes: "",
};

const ConsumablesSubSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: consumablesResp, isLoading } = useGetOTConsumablesByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const consumables = consumablesResp?.data ?? [];
  const columns = [
    {
      header: t("otImplants.consumables.cols.item"),
      accessor: "itemName",
      render: (row) => row.itemName || "-",
    },
    {
      header: t("otImplants.consumables.cols.code"),
      accessor: "itemCode",
      render: (row) => <bdi>{row.itemCode || "-"}</bdi>,
    },
    {
      header: t("otImplants.consumables.cols.qtyUsed"),
      accessor: "quantityUsed",
      render: (row) => <bdi>{row.quantityUsed ?? "-"}</bdi>,
    },
    {
      header: t("common.notes"),
      accessor: "notes",
      render: (row) => row.notes || "-",
    },
  ];

  const [createConsumable, { isLoading: saving }] =
    useCreateOTConsumableMutation();
  const loadItems = useItemMasterList();

  const [form, setForm] = useState(EMPTY_CONSUMABLE);
  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };
  const itemLoader = async (search, page) => {
    const result = await loadItems(search, page);
    return {
      ...result,
      options: (result.options || []).map((item) => ({
        ...item,
        value: item.id,
        label:
          item.itemName + (item.itemCode ? " (" + item.itemCode + ")" : ""),
      })),
    };
  };
  const handleAdd = async (event) => {
    event.preventDefault();
    if (
      !validate(form, [
        ["itemId", t("otImplants.consumables.itemMaster")],
        ["quantityUsed", t("otImplants.consumables.quantityUsed"), true],
      ])
    )
      return;
    try {
      await createConsumable(
        buildCreatePayload({
          caseId,
          itemId: form.itemId,
          quantityUsed: Number(form.quantityUsed),
          notes: form.notes || null,
        })
      ).unwrap();
      handleApiSuccess(t("otImplants.consumables.recorded"));
      setForm(EMPTY_CONSUMABLE);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <h3 className="mb-3 text-base font-semibold text-[#214465]">
        {t("otImplants.consumables.title")}
      </h3>
      <form
        onSubmit={handleAdd}
        noValidate
        className="mb-5 rounded-xl border border-blue-100 bg-white p-4"
      >
        <fieldset disabled={saving} className="min-w-0">
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
            <OTFormField
              name="consumableItemId"
              label={t("otImplants.consumables.itemMaster")}
              value={form.itemId}
              onChange={(value) => setField("itemId", value)}
              loadOptions={itemLoader}
              required
              error={errors.itemId}
              placeholder={t("otImplants.searchItemPlaceholder")}
              disabled={saving}
            />
            <OTFormField
              name="quantityUsed"
              label={t("otImplants.consumables.quantityUsed")}
              value={form.quantityUsed}
              onChange={(value) => setField("quantityUsed", value)}
              type="number"
              required={true}
              error={errors.quantityUsed}
              placeholder={t("otFormPlaceholders.quantityUsed")}
              disabled={saving}
              min="0.01"
              step="0.01"
            />
            <OTFormField
              name="consumableNotes"
              label={t("common.notes")}
              value={form.notes}
              onChange={(value) => setField("notes", value)}
              placeholder={t("otFormPlaceholders.notes")}
              disabled={saving}
            />
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 rounded-lg"
            >
              {saving ? t("common.saving") : t("otImplants.consumables.add")}
            </Button>
          </div>
        </fieldset>
      </form>

      <DataTable
        columns={columns}
        data={consumables}
        loading={isLoading}
        notfound={t("otImplants.consumables.empty")}
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
};

export const ImplantsConsumablesSection = ({ caseId }) => {
  const t = useT("ot");
  return (
    <SectionCard title={t("otImplants.title")}>
      <ImplantsSubSection caseId={caseId} />
      <div className="border-t border-gray-200 pt-6">
        <ConsumablesSubSection caseId={caseId} />
      </div>
    </SectionCard>
  );
};
