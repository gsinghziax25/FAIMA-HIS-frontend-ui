"use client";

import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiUpload, FiDownload } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter } from "next/navigation";
import { useBudgetsQuery, useImportBudgetsMutation, useDownloadBudgetImportTemplateMutation } from "@/features/api/financeBudgetApi";
import { useAccountingPeriodsQuery } from "@/features/api/financeVouchersMastersApi";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getBudgetsTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const ImportBudgetsDialog = ({ open, onOpenChange }) => {
  const t = useT("finance");
  const fileInputRef = useRef(null);
  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const [downloadTemplate, { isLoading: isDownloading }] = useDownloadBudgetImportTemplateMutation();
  const [importBudgets, { isLoading: isImporting }] = useImportBudgetsMutation();
  const [periodId, setPeriodId] = useState("");
  const [result, setResult] = useState(null);

  const periodOptions = useMemo(() => (periodsResponse?.data ?? []).map((p) => ({ label: `${p.code} - ${p.name}`, value: p.id })), [periodsResponse]);

  const handleDownloadTemplate = async () => {
    if (!periodId) return handleApiError(t("financeBudgets.importDialog.selectPeriodFirst"));
    try {
      const blob = await downloadTemplate(periodId).unwrap();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "budget-import-template.xlsx";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      handleApiError(error?.data?.message || error);
    }
  };

  const handleUpload = async () => {
    if (!periodId) return handleApiError(t("financeBudgets.importDialog.selectPeriodFirst"));
    const file = fileInputRef.current?.files?.[0];
    if (!file) return handleApiError(t("financeBudgets.importDialog.chooseFile"));

    try {
      const response = await importBudgets({ accountingPeriodId: periodId, file }).unwrap();
      setResult(response.data);
      if (response.data.skipped === 0) handleApiSuccess(t("financeBudgets.importDialog.importSuccess", { created: response.data.created, updated: response.data.updated }));
    } catch (error) {
      handleApiError(error?.data?.message || error);
    }
  };

  const handleClose = (next) => {
    if (!next) {
      setResult(null);
      setPeriodId("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{t("financeBudgets.importDialog.title")}</DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-2 space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-500">{t("financeBudgets.importDialog.accountingPeriod")}</label>
            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} className="w-full mt-1 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none">
              <option value="">{t("financeBudgets.importDialog.selectPeriod")}</option>
              {periodOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <Button type="button" variant="outline" size="sm" onClick={handleDownloadTemplate} disabled={isDownloading}>
            <FiDownload className="w-4 h-4" /> {t("financeBudgets.importDialog.downloadTemplate")} (<bdi>{periodOptions.find((o) => o.value === periodId)?.label ?? t("financeBudgets.importDialog.selectPeriodShort")}</bdi>)
          </Button>

          <div>
            <label className="text-xs font-medium text-gray-500">{t("financeBudgets.importDialog.filledTemplate")}</label>
            <input ref={fileInputRef} type="file" accept=".xlsx" className="w-full mt-1 text-sm" />
          </div>

          {result && (
            <div className="border border-gray-200 rounded-md p-3 text-sm space-y-2">
              <div className="flex gap-4">
                <span className="text-emerald-600 font-medium">{t("financeBudgets.importDialog.created", { n: result.created })}</span>
                <span className="text-blue-600 font-medium">{t("financeBudgets.importDialog.updated", { n: result.updated })}</span>
                <span className={result.skipped > 0 ? "text-amber-600 font-medium" : "text-gray-400"}>{t("financeBudgets.importDialog.skipped", { n: result.skipped })}</span>
              </div>
              {result.rows.filter((r) => !r.success).length > 0 && (
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {result.rows.filter((r) => !r.success).map((r) => (
                    <div key={r.rowNumber} className="text-xs text-amber-700">{t("financeBudgets.importDialog.row")} <bdi>{r.rowNumber}</bdi> (<bdi>{r.accountCode}</bdi>): {r.message}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="px-6 pb-6">
          <DialogClose asChild>
            <Button type="button" variant="outline" size="sm">{t("common.close")}</Button>
          </DialogClose>
          <Button type="button" variant="danger" size="sm" onClick={handleUpload} disabled={isImporting}>
            <FiUpload className="w-4 h-4" /> {isImporting ? t("financeBudgets.importDialog.importing") : t("financeBudgets.importDialog.import")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const FinanceBudgetsPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const columns = useMemo(() => getBudgetsTable(router, t), [router, t]);
  const { data: response, isLoading } = useBudgetsQuery(undefined, { refetchOnMountOrArgChange: true });
  const [importOpen, setImportOpen] = useState(false);

  const tableData = useMemo(() => response?.data ?? [], [response]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeBudgets.list.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <FiUpload className="w-5 h-5" /> {t("financeBudgets.list.importFromExcel")}
          </Button>
          <Button variant="danger" onClick={() => router.push(`/dashboard/financeBudgets/create`)}>
            <FiPlus className="w-5 h-5" /> {t("financeBudgets.list.newBudget")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeBudgets.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable columns={columns} data={tableData} cardShow={true} pageName={t("financeBudgets.list.tableName")} />
        )}
      </div>

      <ImportBudgetsDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
};

export default FinanceBudgetsPage;
