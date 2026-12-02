"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiRefreshCw } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";
import {
  useGetMRDDeficienciesQuery,
  useScanMRDDeficienciesMutation,
  useCompleteMRDDeficiencyMutation,
  useWaiveMRDDeficiencyMutation,
} from "@/features/api/mrdApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

const STATUS_STYLES = {
  Open: "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Waived: "bg-gray-100 text-gray-600 border-gray-300",
};
const StatusBadge = ({ status }) => {
  const t = useT("mrd");
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"}`}>
      {status ? t(`deficiencies.status.${keySlug(status)}`, { defaultValue: status }) : "-"}
    </span>
  );
};

const isOverdue = (dueDate, status) => status === "Open" && dueDate && new Date(dueDate) < new Date();

const WaiveDialog = ({ open, onOpenChange, deficiency, onConfirm, submitting }) => {
  const t = useT("mrd");
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("deficiencies.waiveDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">{deficiency?.deficiencyType ? t(`deficiencies.type.${keySlug(deficiency.deficiencyType)}`, { defaultValue: deficiency.deficiencyType }) : ""} — {deficiency?.patientName}</p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("deficiencies.waiveDialog.reasonPlaceholder")}
          className={`${inputClass} mt-4 min-h-24`}
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>{t("common.back")}</Button>
          <Button variant="danger" disabled={submitting || !reason.trim()} onClick={() => onConfirm(reason)}>{t("deficiencies.waiveDialog.confirm")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const MrdDeficienciesPage = () => {
  const router = useRouter();
  const t = useT("mrd");
  const { date } = useLocaleFormat();
  const [statusFilter, setStatusFilter] = useState("Open");
  const [waiveTarget, setWaiveTarget] = useState(null);

  const { data: resp, isLoading } = useGetMRDDeficienciesQuery(statusFilter || undefined);
  const items = resp?.data ?? [];

  const [scan, { isLoading: scanning }] = useScanMRDDeficienciesMutation();
  const [completeDeficiency] = useCompleteMRDDeficiencyMutation();
  const [waiveDeficiency, { isLoading: waiving }] = useWaiveMRDDeficiencyMutation();

  const currentUser = useMemo(() => getCurrentUser(), []);

  const handleScan = async () => {
    try {
      const result = await scan({
        tenantId: currentUser?.tenantId,
        entityId: currentUser?.selectedEntityId,
        currentUserId: currentUser?.id,
      }).unwrap();
      handleApiSuccess(t("deficiencies.toast.scanComplete", { count: result?.data?.created ?? 0 }));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleComplete = async (row) => {
    try {
      await completeDeficiency({ id: row.id, userId: currentUser?.id }).unwrap();
      handleApiSuccess(t("deficiencies.toast.completed"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleConfirmWaive = async (reason) => {
    try {
      await waiveDeficiency({ id: waiveTarget.id, reason, userId: currentUser?.id }).unwrap();
      handleApiSuccess(t("deficiencies.toast.waived"));
      setWaiveTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-2">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("deficiencies.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("deficiencies.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={handleScan} disabled={scanning}>
            <FiRefreshCw className="w-5 h-5" /> {t("deficiencies.scan")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5" /> {t("deficiencies.exit")}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mt-4 mb-4">
        {["Open", "Completed", "Waived", ""].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer ${
              statusFilter === s ? "bg-(--primary-red) text-white border-(--primary-red)" : "bg-white text-gray-600 border-gray-300"
            }`}
          >
            {s ? t(`deficiencies.status.${keySlug(s)}`, { defaultValue: s }) : t("deficiencies.filter.all")}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-md overflow-x-auto">
        {isLoading ? (
          <p className="text-sm text-gray-400 p-6">{t("common.loading")}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-400 p-6">{t("deficiencies.empty")}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-blue-900 text-white text-start text-xs uppercase tracking-wide">
                <th className="py-3 px-3">{t("deficiencies.columns.patient")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.encounter")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.deficiency")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.assignedTo")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.dueDate")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.status")}</th>
                <th className="py-3 px-3">{t("deficiencies.columns.action")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className="border-b border-gray-100">
                  <td className="py-2 px-3">
                    <div className="font-medium">{row.patientName || "-"}</div>
                    {row.patientNameArabic && (
                      <div dir="rtl" className="text-xs text-gray-500 text-start">
                        {row.patientNameArabic}
                      </div>
                    )}
                    {row.patientMRN && <div className="text-xs text-gray-500">{t("deficiencies.mrn")} <bdi>{row.patientMRN}</bdi></div>}
                  </td>
                  <td className="py-2 px-3">
                    {row.encounterType ? t(`deficiencies.encounterType.${keySlug(row.encounterType)}`, { defaultValue: row.encounterType }) : ""}{" "}
                    {row.encounterLabel ? <>— <bdi>{row.encounterLabel}</bdi></> : ""}
                  </td>
                  <td className="py-2 px-3">{row.deficiencyType ? t(`deficiencies.type.${keySlug(row.deficiencyType)}`, { defaultValue: row.deficiencyType }) : ""}</td>
                  <td className="py-2 px-3">{row.assignedToName || "-"}</td>
                  <td className={`py-2 px-3 ${isOverdue(row.dueDate, row.status) ? "text-red-600 font-semibold" : ""}`}>
                    {row.dueDate ? date(row.dueDate) : "-"}{isOverdue(row.dueDate, row.status) ? ` (${t("deficiencies.overdue")})` : ""}
                  </td>
                  <td className="py-2 px-3"><StatusBadge status={row.status} /></td>
                  <td className="py-2 px-3">
                    {row.status === "Open" && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="primary" onClick={() => handleComplete(row)}>{t("deficiencies.complete")}</Button>
                        <Button size="sm" variant="dangerOutline" onClick={() => setWaiveTarget(row)}>{t("deficiencies.waive")}</Button>
                      </div>
                    )}
                    {row.status !== "Open" && <span className="text-xs text-gray-400">{row.status === "Waived" ? row.waivedReason : "-"}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <WaiveDialog
        open={!!waiveTarget}
        onOpenChange={(open) => !open && setWaiveTarget(null)}
        deficiency={waiveTarget}
        onConfirm={handleConfirmWaive}
        submitting={waiving}
      />
    </div>
  );
};

export default MrdDeficienciesPage;
