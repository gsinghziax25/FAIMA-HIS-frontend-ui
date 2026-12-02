"use client";

import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FiPrinter } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export type QuickAction = "transfer" | "adjust" | "return" | "barcode";
export type StockItem = { id: number; itemName: string; quantity: number };

export default function QuickStockModal({ action, item, onClose }: { action: QuickAction; item: StockItem; onClose: () => void }) {
  const t: any = useT("stock");
  const router = useRouter();
  const [quantity, setQuantity] = useState(action === "adjust" ? "-5" : "0");
  const [reason, setReason] = useState("");
  const [adjustmentType, setAdjustmentType] = useState("Damage");
  const [returnType, setReturnType] = useState("Vendor Return");

  if (action === "barcode") {
    return (
      <Modal title={t("currentStock.quick.barcode.title")} bgWhite="true" modalClass="sm:max-w-xl !p-0 overflow-hidden" headerClass="!mb-0 !border-b-0 bg-[#162f45] px-6 !py-6 [&_h3]:text-xl [&_h3]:text-white [&_svg]:text-white" bodyClass="!pt-0" onClose={onClose}>
        <div className="px-6 py-9 text-center">
          <p className="text-xs text-gray-500"><bdi>MED-0142 · PCM2604A</bdi></p>
          <div dir="ltr" className="mx-auto my-6 flex h-16 w-32 items-stretch justify-center gap-1" aria-label={t("currentStock.quick.barcode.ariaLabel")}>
            {[2, 1, 3, 1, 2, 4, 1, 3, 2, 1].map((width, index) => <span key={index} className="bg-gray-700" style={{ width: `${width * 2}px` }} />)}
          </div>
          <p className="text-sm font-semibold text-gray-900"><bdi>MED-0142</bdi></p>
          <p className="mt-3 text-xs text-gray-500">{item.itemName}</p>
        </div>
        <div className="flex justify-center gap-4 border-t border-gray-200 px-6 py-5">
          <Button variant="outline" className="border-gray-200 text-gray-500" onClick={onClose}>{t("common.close")}</Button>
          <Button variant="danger" icon={<FiPrinter />} onClick={() => window.print()}>{t("common.print")}</Button>
        </div>
      </Modal>
    );
  }

  const config = {
    transfer: { title: t("currentStock.quick.transfer.title"), route: "/dashboard/stockTransfer/create" },
    adjust: { title: t("currentStock.quick.adjust.title"), route: "/dashboard/stockAdjustment/create" },
    return: { title: t("currentStock.quick.return.title"), route: "/dashboard/stockReturn/create" },
  }[action];

  return (
    <Modal title={config.title} bgWhite="true" modalClass="sm:max-w-5xl !p-0 overflow-hidden" headerClass="!mb-0 !border-b-0 bg-[#162f45] px-6 !py-6 [&_h3]:text-xl [&_h3]:text-white [&_svg]:text-white" bodyClass="!pt-0" onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); router.push(config.route); }}>
        <div className="min-h-72 px-6 py-8 sm:px-8">
          {action === "transfer" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label={t("currentStock.quick.fields.fromStore")}><Select options={["Pharmacy Store", "Main Store"]} /></Field>
              <Field label={t("currentStock.quick.fields.toStore")}><Select options={["OT Store, ICU Store", "Surgical Store"]} /></Field>
              <Field label={t("currentStock.quick.fields.availableQty")}><Input value={String(item.quantity)} disabled /></Field>
              <Field label={t("currentStock.quick.fields.transferQty")} required><Input type="number" value={quantity} onChange={setQuantity} /></Field>
            </div>
          )}
          {action === "adjust" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label={t("currentStock.quick.fields.adjustmentType")} required><Select value={adjustmentType} onChange={setAdjustmentType} options={["Damage", "Expired", "Correction", "Stock Count"].map((value) => ({ value, label: t(`currentStock.quick.adjustmentTypes.${keySlug(value)}`, { defaultValue: value }) }))} /></Field>
              <Field label={t("currentStock.quick.fields.currentQty")}><Input value={String(item.quantity)} disabled /></Field>
              <Field label={t("currentStock.quick.fields.adjustmentQty")} required><Input type="number" value={quantity} onChange={setQuantity} /></Field>
              <Field label={t("currentStock.quick.fields.newQty")}><Input value={String(item.quantity + Number(quantity || 0))} disabled /></Field>
            </div>
          )}
          {action === "return" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Field label={t("currentStock.quick.fields.returnType")} required><Select value={returnType} onChange={setReturnType} options={["Vendor Return", "Department Return"].map((value) => ({ value, label: t(`currentStock.quick.returnTypes.${keySlug(value)}`, { defaultValue: value }) }))} /></Field>
              <Field label={t("currentStock.quick.fields.vendorDept")}><Select options={["MediCore Pharmaceuticals", "Emergency Department"]} /></Field>
              <Field label={t("currentStock.quick.fields.returnQty")} required><Input type="number" value={quantity} onChange={setQuantity} /></Field>
              <Field label={t("currentStock.quick.fields.referencePo")}><Input value="PO-2026-..." /></Field>
            </div>
          )}
          <label className="mt-5 block"><span className="mb-2 block text-xs font-medium text-gray-700">{t("currentStock.quick.fields.reason")} <span className="text-red-500">*</span></span><textarea required value={reason} onChange={(event) => setReason(event.target.value)} className="min-h-28 w-full resize-none rounded-md border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986]" /></label>
        </div>
        <div className="flex justify-center gap-4 border-t border-gray-200 px-6 py-5">
          <Button type="button" variant="outline" className="border-gray-200 text-gray-500" onClick={onClose}>{t("common.cancel")}</Button>
          <Button type="submit" variant="danger">{t("currentStock.quick.goToFullForm")}</Button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, required = false, children }: { label: string; required?: boolean; children: ReactNode }) {
  return <label className="block"><span className="mb-2 block text-xs font-medium text-gray-700">{label} {required && <span className="text-red-500">*</span>}</span>{children}</label>;
}
function Input({ value, onChange, type = "text", disabled = false }: { value: string; onChange?: (value: string) => void; type?: string; disabled?: boolean }) {
  return <input type={type} value={value} disabled={disabled} onChange={(event) => onChange?.(event.target.value)} className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 outline-none focus:border-[#446986]" />;
}
function Select({ options, value, onChange }: { options: (string | { value: string; label: string })[]; value?: string; onChange?: (value: string) => void }) {
  return <select value={value} onChange={(event) => onChange?.(event.target.value)} className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 outline-none focus:border-[#446986]">{options.map((option) => { const o = typeof option === "string" ? { value: option, label: option } : option; return <option key={o.value} value={o.value}>{o.label}</option>; })}</select>;
}
