"use client";

import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

export default function ApproveTransferModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: (remarks: string) => void }) {
  const t: any = useT("stock");
  const [remarks, setRemarks] = useState("");

  return (
    <Modal
      title={t("stockTransfer.approveModal.title")}
      bgWhite="true"
      modalClass="sm:max-w-2xl !p-0 overflow-hidden"
      headerClass="!mb-0 !border-b-0 bg-[#162f45] px-6 !py-6 [&_h3]:text-xl [&_h3]:text-white [&_svg]:text-white"
      bodyClass="!pt-0"
      onClose={onClose}
    >
      <form onSubmit={(event) => { event.preventDefault(); onConfirm(remarks); }}>
        <div className="px-6 py-7 sm:px-10">
          <p className="mb-5 text-sm text-gray-600">
            <Trans
              t={t}
              i18nKey="stockTransfer.approveModal.question"
              values={{
                number: "TRF-2026-0003",
                qty: 80,
                from: "Pharmacy Store",
                to: "Surgical Store",
              }}
              components={{
                strong: <strong className="text-gray-900 [unicode-bidi:isolate]" />,
              }}
            />
          </p>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-800">{t("stockTransfer.approveModal.remarks")}</span>
            <textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} className="min-h-24 w-full resize-none rounded-md border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986]" />
          </label>
        </div>
        <div className="flex justify-center gap-5 border-t border-gray-200 px-6 py-6">
          <Button type="button" variant="outline" className="border-gray-200 text-gray-500" onClick={onClose}>{t("common.cancel")}</Button>
          <button type="submit" className="h-10 rounded-md bg-green-600 px-6 text-sm font-medium text-white transition hover:bg-green-700 hover:shadow-lg">{t("stockTransfer.approveModal.confirm")}</button>
        </div>
      </form>
    </Modal>
  );
}
