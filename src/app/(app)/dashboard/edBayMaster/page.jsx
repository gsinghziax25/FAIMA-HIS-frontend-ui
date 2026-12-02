"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, buildUpdatePayload } from "@/utils/buildPayloadMeta";
import {
  useGetEDBaysQuery,
  useCreateEDBayMutation,
  useUpdateEDBayMutation,
  useReleaseEDBayMutation,
  useGetEDZonesQuery,
} from "@/features/api/edApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

const STATUS_STYLES = {
  Vacant: "bg-green-50 text-green-700 border-green-200",
  Occupied: "bg-red-50 text-red-700 border-red-200",
  Cleaning: "bg-amber-50 text-amber-700 border-amber-200",
  OutOfService: "bg-slate-50 text-slate-500 border-slate-200",
};

const StatusBadge = ({ status }) => {
  const t = useT("ed");
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] || "bg-slate-50 text-slate-600 border-slate-200"
      }`}
    >
      {status ? t(`bayMaster.status.${keySlug(status)}`, { defaultValue: status }) : status}
    </span>
  );
};

export default function EDBayMasterPage() {
  const t = useT("ed");
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const { data: baysResp, isLoading, refetch } = useGetEDBaysQuery({ pageNumber: 1, pageSize: 100 });
  const bays = baysResp?.data ?? [];

  const { data: zonesResp } = useGetEDZonesQuery({ pageNumber: 1, pageSize: 100 });
  const zones = zonesResp?.data ?? [];

  const [createBay, { isLoading: saving }] = useCreateEDBayMutation();
  const [updateBay] = useUpdateEDBayMutation();
  const [releaseBay] = useReleaseEDBayMutation();

  const [form, setForm] = useState({ bayCode: "", bayName: "", zoneId: "", description: "" });
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    if (!form.bayCode.trim() || !form.bayName.trim()) {
      handleApiError(t("bayMaster.validation.codeNameRequired"));
      return;
    }
    try {
      await createBay(buildCreatePayload({ ...form, zoneId: form.zoneId || null })).unwrap();
      setForm({ bayCode: "", bayName: "", zoneId: "", description: "" });
      setShowForm(false);
      handleApiSuccess(t("bayMaster.toast.created"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("bayMaster.toast.createFailed"));
    }
  };

  const handleMarkCleaning = async (row) => {
    try {
      await updateBay(buildUpdatePayload({ ...row, status: "Cleaning" })).unwrap();
      handleApiSuccess(t("bayMaster.toast.markedCleaning"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("bayMaster.toast.updateFailed"));
    }
  };

  const handleRelease = async (row) => {
    try {
      await releaseBay(row.id).unwrap();
      handleApiSuccess(t("bayMaster.toast.released"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("bayMaster.toast.releaseFailed"));
    }
  };

  const columns = useMemo(
    () => [
      { header: t("bayMaster.columns.bayCode"), accessor: "bayCode", render: (row) => <span className="font-medium"><bdi>{row?.bayCode}</bdi></span> },
      { header: t("bayMaster.columns.bayName"), accessor: "bayName" },
      { header: t("bayMaster.columns.zone"), accessor: "zoneName", render: (row) => row?.zoneName || row?.zone || "-" },
      { header: t("bayMaster.columns.status"), accessor: "status", render: (row) => <StatusBadge status={row?.status} /> },
      {
        header: "",
        accessor: "actions",
        render: (row) => (
          <div className="flex items-center gap-3">
            {row?.status === "Occupied" && (
              <button type="button" onClick={() => handleRelease(row)} className="text-xs text-primary hover:underline">
                {t("bayMaster.actions.release")}
              </button>
            )}
            {row?.status === "Vacant" && (
              <button type="button" onClick={() => handleMarkCleaning(row)} className="text-xs text-amber-600 hover:underline">
                {t("bayMaster.actions.markCleaning")}
              </button>
            )}
            {row?.status === "Cleaning" && (
              <button type="button" onClick={() => handleRelease(row)} className="text-xs text-green-600 hover:underline">
                {t("bayMaster.actions.markReady")}
              </button>
            )}
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("bayMaster.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => setShowForm((v) => !v)}>
            <FiPlus className="w-5 h-5" /> {t("bayMaster.newBay")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/edVisits`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("bayMaster.exit")}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-md p-5 mb-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-800">{t("bayMaster.form.title")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("bayMaster.form.bayCode")}</label>
              <input value={form.bayCode} onChange={(e) => setField("bayCode", e.target.value)} placeholder="ED-01" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("bayMaster.form.bayName")}</label>
              <input value={form.bayName} onChange={(e) => setField("bayName", e.target.value)} placeholder={t("bayMaster.form.bayNamePlaceholder")} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("bayMaster.form.zone")}</label>
              <select value={form.zoneId} onChange={(e) => setField("zoneId", e.target.value)} className={inputClass}>
                <option value="">{t("bayMaster.form.selectZone")}</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("bayMaster.form.description")}</label>
              <input value={form.description} onChange={(e) => setField("description", e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
              {saving ? t("common.saving") : t("bayMaster.form.create")}
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
        <DataTable columns={columns} data={bays} cardShow pageName={t("bayMaster.tableName")} loading={isLoading} />
      </div>
    </div>
  );
}
