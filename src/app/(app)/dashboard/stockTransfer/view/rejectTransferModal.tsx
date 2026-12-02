"use client";

import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

export default function RejectTransferModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: (reason: string) => void }) {
  const t: any = useT("stock");
  const [reason, setReason] = useState("");

  return (
    <Modal
      title={t("stockTransfer.rejectModal.title")}
      bgWhite="true"
      modalClass="sm:max-w-2xl !p-0 overflow-hidden"
      headerClass="!mb-0 !border-b-0 bg-red-500 px-6 !py-6 [&_h3]:text-xl [&_h3]:text-white [&_svg]:text-white"
      bodyClass="!pt-0"
      onClose={onClose}
    >
      <form onSubmit={(event) => { event.preventDefault(); if (reason.trim()) onConfirm(reason.trim()); }}>
        <div className="px-6 py-7 sm:px-10">
          <p className="mb-5 text-sm text-gray-600">
            <Trans
              t={t}
              i18nKey="stockTransfer.rejectModal.question"
              values={{ number: "TRF-2026-0003" }}
              components={{
                strong: <strong className="text-gray-900 [unicode-bidi:isolate]" />,
              }}
            />
          </p>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-800">{t("stockTransfer.rejectModal.reason")} <span className="text-red-500">*</span></span>
            <textarea required value={reason} onChange={(event) => setReason(event.target.value)} className="min-h-24 w-full resize-none rounded-md border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400" />
          </label>
        </div>
        <div className="flex justify-center gap-5 border-t border-gray-200 px-6 py-6">
          <Button type="button" variant="outline" className="border-gray-200 text-gray-500" onClick={onClose}>{t("common.cancel")}</Button>
          <Button type="submit" variant="danger" className="px-6">{t("stockTransfer.rejectModal.confirm")}</Button>
        </div>
      </form>
    </Modal>
  );
}
