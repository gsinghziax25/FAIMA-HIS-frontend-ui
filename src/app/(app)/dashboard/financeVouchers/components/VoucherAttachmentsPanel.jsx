"use client";

import React, { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FiPaperclip, FiDownload, FiTrash2, FiUpload } from "react-icons/fi";
import {
  useVoucherAttachmentsQuery,
  useUploadVoucherAttachmentMutation,
  useDeleteVoucherAttachmentMutation,
} from "@/features/api/financeVoucherApi";
import { getStoredUser } from "@/utils/jwt";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

// Units (B / KB / MB) stay Latin in both languages.
const formatSize = (bytes) => {
  const value = Number(bytes || 0);
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Supporting documents for a voucher — the scanned supplier invoice, the approval email.
 *
 * Downloads go through plain fetch rather than a plain <a href>, because the endpoint needs the
 * Authorization header; a bare link would arrive unauthenticated. Once a voucher is Posted the
 * backend refuses deletion (the document is evidence for a ledger entry by then), so the control
 * is hidden here to match rather than offering an action that will always fail.
 */
const VoucherAttachmentsPanel = ({ voucherId, voucherStatus }) => {
  const t = useT("finance");
  const { date } = useLocaleFormat();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");

  const { data: response, isLoading } = useVoucherAttachmentsQuery(voucherId, {
    skip: !voucherId,
    refetchOnMountOrArgChange: true,
  });
  const [uploadAttachment, { isLoading: isUploading }] = useUploadVoucherAttachmentMutation();
  const [deleteAttachment] = useDeleteVoucherAttachmentMutation();

  const attachments = response?.data ?? [];
  const canDelete = voucherStatus !== "Posted";

  const handleUpload = async () => {
    if (!file) return handleApiError(t("financeVouchersB.attachments.chooseFile"));

    const formData = new FormData();
    formData.append("file", file);
    if (description.trim()) formData.append("description", description.trim());

    const result = await uploadAttachment({ voucherId, formData });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    handleApiSuccess(t("financeVouchersB.attachments.attached"));
    setFile(null);
    setDescription("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownload = async (attachment) => {
    try {
      const stored = getStoredUser();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL9}/api/finance/vouchers/${voucherId}/attachments/${attachment.id}/download`,
        { headers: { Authorization: `Bearer ${stored?.userData?.access}` } }
      );
      if (!response.ok) throw new Error(t("financeVouchersB.attachments.downloadFailed"));

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      handleApiError(error.message);
    }
  };

  const handleDelete = async (attachment) => {
    const result = await deleteAttachment({ voucherId, attachmentId: attachment.id });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeVouchersB.attachments.removed"));
  };

  return (
    <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
      <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
        <CardTitle className="text-lg flex items-center gap-2">
          <FiPaperclip className="w-4 h-4" /> {t("financeVouchersB.attachments.title")}
          {attachments.length > 0 && <span className="text-sm font-normal text-gray-500">(<bdi>{attachments.length}</bdi>)</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {isLoading ? (
          <div className="py-4 text-sm text-gray-400">{t("common.loading")}</div>
        ) : attachments.length === 0 ? (
          <div className="py-3 text-sm text-gray-400">{t("financeVouchersB.attachments.empty")}</div>
        ) : (
          <table className="w-full text-sm mb-3">
            <tbody>
              {attachments.map((a) => (
                <tr key={a.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-2 pe-2">
                    <div className="font-medium text-gray-800">{a.fileName}</div>
                    {a.description && <div className="text-xs text-gray-500">{a.description}</div>}
                  </td>
                  <td className="py-2 px-2 text-xs text-gray-500 whitespace-nowrap"><bdi>{formatSize(a.sizeBytes)}</bdi></td>
                  <td className="py-2 px-2 text-xs text-gray-500 whitespace-nowrap">
                    {date(a.createdOn)}
                  </td>
                  <td className="py-2 ps-2">
                    <div className="flex items-center justify-end gap-3">
                      <button type="button" onClick={() => handleDownload(a)} title={t("financeVouchersB.attachments.download")} aria-label={t("financeVouchersB.attachments.download")} className="text-gray-400 hover:text-primary">
                        <FiDownload className="w-4 h-4" />
                      </button>
                      {canDelete && (
                        <button type="button" onClick={() => handleDelete(a)} title={t("common.remove")} aria-label={t("common.remove")} className="text-gray-400 hover:text-red-500">
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="flex items-end gap-2 flex-wrap border-t border-gray-200 pt-3">
          <input
            ref={fileInputRef}
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-sm file:me-3 file:px-3 file:py-1.5 file:rounded-md file:border file:border-gray-300 file:bg-gray-50 file:text-sm file:text-gray-700 hover:file:bg-gray-100"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t("financeVouchersB.attachments.descriptionPlaceholder")}
            className="flex-1 min-w-[180px] border border-gray-300 rounded-md px-3 py-1.5 text-sm outline-none"
          />
          <Button type="button" variant="outline" size="sm" onClick={handleUpload} disabled={isUploading || !file}>
            <FiUpload className="w-4 h-4" /> {isUploading ? t("financeVouchersB.attachments.uploading") : t("financeVouchersB.attachments.attach")}
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {t("financeVouchersB.attachments.fileHint")}
          {!canDelete && ` ${t("financeVouchersB.attachments.postedLocked")}`}
        </p>
      </CardContent>
    </Card>
  );
};

export default VoucherAttachmentsPanel;
