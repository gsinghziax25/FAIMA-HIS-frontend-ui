"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiDownload, FiUpload, FiCheckCircle, FiAlertTriangle } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useImportVouchersMutation } from "@/features/api/financeVoucherApi";
import { getStoredUser } from "@/utils/jwt";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

// The template is a file download, not JSON, so it goes through plain fetch rather than RTK Query
// — the same Authorization header, just read straight into a blob.
// `t` = useT("finance")
const downloadTemplate = async (t) => {
  const stored = getStoredUser();
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL9}/api/finance/vouchers/import-template`, {
    headers: { Authorization: `Bearer ${stored?.userData?.access}` },
  });
  if (!response.ok) throw new Error(t("financeJournalImport.messages.downloadFailed"));

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "journal-import-template.xlsx";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const FinanceJournalImportPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const [importVouchers, { isLoading: isImporting }] = useImportVouchersMutation();

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadTemplate(t);
    } catch (error) {
      handleApiError(error.message);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleImport = async () => {
    if (!file) return handleApiError(t("financeJournalImport.messages.chooseFile"));

    const formData = new FormData();
    formData.append("file", file);

    const response = await importVouchers(formData);
    if (response?.error) return handleApiError(response.error?.data?.message || response.error);

    const data = response.data?.data;
    setResult(data);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (data?.created > 0) handleApiSuccess(t("financeJournalImport.messages.created", { count: data.created }));
    else handleApiError(t("financeJournalImport.messages.nothingImported"));
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeJournalImport.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeJournalImport.subtitle")}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeJournalImport.exit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 max-w-4xl">
        <ol className="text-sm text-gray-600 space-y-1.5 mb-4 list-decimal list-inside">
          <li>{t("financeJournalImport.steps.download")}</li>
          <li><Trans t={t} i18nKey="financeJournalImport.steps.rows" components={{ b: <b /> }} /></li>
          <li><Trans t={t} i18nKey="financeJournalImport.steps.firstRow" components={{ b: <b /> }} /></li>
          <li>{t("financeJournalImport.steps.balance")}</li>
          <li><Trans t={t} i18nKey="financeJournalImport.steps.draft" components={{ b: <b /> }} /></li>
        </ol>

        <div className="flex items-center gap-3 flex-wrap border-t border-gray-200 pt-4">
          <Button variant="outline" onClick={handleDownload} disabled={isDownloading}>
            <FiDownload className="w-4 h-4" /> {t("financeJournalImport.downloadTemplate")}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-sm file:me-3 file:px-3 file:py-1.5 file:rounded-md file:border file:border-gray-300 file:bg-gray-50 file:text-sm file:text-gray-700 hover:file:bg-gray-100"
          />

          <Button variant="danger" onClick={handleImport} disabled={isImporting || !file}>
            <FiUpload className="w-4 h-4" /> {isImporting ? t("financeJournalImport.importing") : t("financeJournalImport.import")}
          </Button>
        </div>
      </div>

      {result && (
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-4 max-w-4xl">
          <div className="flex items-center gap-4 flex-wrap mb-3">
            <span className="text-sm">
              {t("financeJournalImport.result.created")} <b className="text-emerald-700"><bdi>{result.created}</bdi></b>
            </span>
            <span className="text-sm">
              {t("financeJournalImport.result.skipped")} <b className={result.skipped > 0 ? "text-amber-700" : "text-gray-700"}><bdi>{result.skipped}</bdi></b>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeJournalImport.columns.voucherRef")}</th>
                  <th className="p-2.5 text-end">{t("financeJournalImport.columns.lines")}</th>
                  <th className="p-2.5 text-start">{t("financeJournalImport.columns.result")}</th>
                </tr>
              </thead>
              <tbody>
                {result.groups.map((group) => (
                  <tr key={group.voucherRef} className="border-t border-gray-200 align-top">
                    <td className="p-2.5 font-medium">{group.voucherRef ? <bdi>{group.voucherRef}</bdi> : <span className="text-gray-400">{t("financeJournalImport.blank")}</span>}</td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{group.lineCount}</bdi></td>
                    <td className="p-2.5">
                      {group.success ? (
                        <span className="flex items-center gap-1.5 text-emerald-700">
                          <FiCheckCircle className="w-4 h-4 shrink-0" />
                          <Link href={`/dashboard/financeVouchers/${group.voucherId}`} className="font-medium hover:underline">
                            <bdi>{group.voucherNumber}</bdi>
                          </Link>
                        </span>
                      ) : (
                        <span className="flex items-start gap-1.5 text-amber-700">
                          <FiAlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>{group.message}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceJournalImportPage;
