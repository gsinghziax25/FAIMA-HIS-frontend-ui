"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useGetEDZonesQuery, useCreateEDZoneMutation } from "@/features/api/edApi";
import { useT } from "@/lib/i18n/useT";

const inputClass =
  "w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

export default function EDZoneMasterPage() {
  const t = useT("ed");
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const { data: zonesResp, isLoading, refetch } = useGetEDZonesQuery({ pageNumber: 1, pageSize: 100 });
  const zones = zonesResp?.data ?? [];

  const [createZone, { isLoading: saving }] = useCreateEDZoneMutation();

  const [form, setForm] = useState({ code: "", name: "", description: "" });
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    if (!form.code.trim() || !form.name.trim()) {
      handleApiError(t("zoneMaster.validation.codeNameRequired"));
      return;
    }
    try {
      await createZone(buildCreatePayload(form)).unwrap();
      setForm({ code: "", name: "", description: "" });
      setShowForm(false);
      handleApiSuccess(t("zoneMaster.toast.created"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("zoneMaster.toast.createFailed"));
    }
  };

  const columns = useMemo(
    () => [
      { header: t("zoneMaster.columns.code"), accessor: "code", render: (row) => <span className="font-medium">{row?.code}</span> },
      { header: t("zoneMaster.columns.name"), accessor: "name" },
      { header: t("zoneMaster.columns.description"), accessor: "description", render: (row) => <span className="text-sm text-gray-600">{row?.description || "-"}</span> },
    ],
    [t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("zoneMaster.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => setShowForm((v) => !v)}>
            <FiPlus className="w-5 h-5" /> {t("zoneMaster.newZone")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/edVisits`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("zoneMaster.exit")}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-md p-5 mb-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-800">{t("zoneMaster.form.title")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("zoneMaster.form.code")}</label>
              <input value={form.code} onChange={(e) => setField("code", e.target.value)} placeholder="RESUS" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("zoneMaster.form.name")}</label>
              <input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder={t("zoneMaster.form.namePlaceholder")} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("zoneMaster.form.description")}</label>
              <input value={form.description} onChange={(e) => setField("description", e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
              {saving ? t("common.saving") : t("zoneMaster.form.create")}
            </Button>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
        <DataTable columns={columns} data={zones} cardShow pageName={t("zoneMaster.tableName")} loading={isLoading} />
      </div>
    </div>
  );
}
