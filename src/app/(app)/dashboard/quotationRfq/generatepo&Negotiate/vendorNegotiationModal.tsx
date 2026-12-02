"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import React, { useMemo, useRef, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

type VendorNegotiationModalProps = {
  setModalOpen: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
};

type NegotiationHistory = {
  round: number;
  date: string;
  offeredBy: string;
  rate: string;
  remarks: string;
  status: "Resolved" | "Sent";
};

const negotiationHistory: NegotiationHistory[] = [
  {
    round: 1,
    date: "22 May 2026",
    offeredBy: "Vendor",
    rate: "9.80",
    remarks: "Counter Offer",
    status: "Resolved",
  },
  {
    round: 2,
    date: "22 May 2026",
    offeredBy: "Buyer",
    rate: "9.50",
    remarks: "Our Target Price",
    status: "Sent",
  },
];

export default function VendorNegotiationModal({
  setModalOpen,
}: VendorNegotiationModalProps) {
  const t: any = useT("stock");
  const [counterOffer, setCounterOffer] = useState("9.50");
  const [remarks, setRemarks] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("3");
  const [paymentTerms, setPaymentTerms] = useState("45 Days");
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const closeModal = () => {
    setModalOpen((previous) => ({
      ...previous,
      isVendorNegotiateModal: false,
    }));
  };

  const columns = useMemo(
    () => [
      {
        header: t("quotationRfq.negotiation.columns.round"),
        accessor: "round",
        render: (row: NegotiationHistory) => <bdi>{row.round}</bdi>,
      },
      {
        header: t("quotationRfq.negotiation.columns.date"),
        accessor: "date",
        render: (row: NegotiationHistory) => <bdi>{row.date}</bdi>,
      },
      {
        header: t("quotationRfq.negotiation.columns.offeredBy"),
        accessor: "offeredBy",
        render: (row: NegotiationHistory) =>
          t(`quotationRfq.negotiation.offeredBy.${keySlug(row.offeredBy)}`, {
            defaultValue: row.offeredBy,
          }),
      },
      {
        header: t("quotationRfq.negotiation.columns.rate"),
        accessor: "rate",
        render: (row: NegotiationHistory) => <bdi>{row.rate}</bdi>,
      },
      {
        header: t("quotationRfq.negotiation.columns.remarks"),
        accessor: "remarks",
      },
      {
        header: t("quotationRfq.negotiation.columns.status"),
        accessor: "status",
        render: (row: NegotiationHistory) => (
          <span
            className={`inline-flex rounded-sm border px-1.5 py-0.5 text-[10px] font-medium ${
              row.status === "Resolved"
                ? "border-green-200 bg-green-50 text-green-600"
                : "border-sky-200 bg-sky-50 text-sky-600"
            }`}
          >
            {t(`quotationRfq.negotiation.status.${keySlug(row.status)}`, {
              defaultValue: row.status,
            })}
          </span>
        ),
      },
    ],
    [t]
  );

  return (
    <Modal
      title={t("quotationRfq.negotiation.title")}
      bgWhite="true"
      modalClass="sm:max-w-5xl !p-0 overflow-hidden"
      headerClass="!bg-[#101828] !mb-0 !border-b-0 px-5 sm:px-8 !py-5 [&_h3]:text-white [&_svg]:text-white [&_svg]:opacity-90"
      bodyClass="!pt-0"
      onClose={closeModal}
    >
      <form
        onSubmit={(event) => event.preventDefault()}
        className="text-[#344054]"
      >
        <div className="border-b border-gray-200 px-5 py-5 sm:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Summary
              label={t("quotationRfq.negotiation.vendor")}
              value="MediCore Pharmaceuticals Pvt Ltd"
            />
            <Summary
              label={t("quotationRfq.negotiation.item")}
              value="Paracetamol 500mg Tablet"
            />
            <Summary
              label={t("quotationRfq.negotiation.currentRate")}
              value={<bdi>9.80</bdi>}
            />
          </div>
        </div>

        <div className="border-b border-gray-200 px-5 py-5 sm:px-8">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
            <Field label={t("quotationRfq.negotiation.counterOffer")} required>
              <input
                type="number"
                min="0"
                step="0.01"
                value={counterOffer}
                onChange={(event) => setCounterOffer(event.target.value)}
                className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
                required
              />
            </Field>
            <Field label={t("quotationRfq.negotiation.remarks")}>
              <input
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                placeholder={t("quotationRfq.negotiation.remarksPlaceholder")}
                className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
              />
            </Field>
            <Field label={t("quotationRfq.negotiation.expectedDelivery")}>
              <input
                type="number"
                min="1"
                value={deliveryDays}
                onChange={(event) => setDeliveryDays(event.target.value)}
                className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
              />
            </Field>
            <Field label={t("quotationRfq.negotiation.paymentTerms")}>
              <select
                value={paymentTerms}
                onChange={(event) => setPaymentTerms(event.target.value)}
                className="h-10 w-full appearance-auto rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
              >
                <option value="30 Days">
                  {t("quotationRfq.negotiation.days", { count: 30 })}
                </option>
                <option value="45 Days">
                  {t("quotationRfq.negotiation.days", { count: 45 })}
                </option>
                <option value="60 Days">
                  {t("quotationRfq.negotiation.days", { count: 60 })}
                </option>
                <option value="90 Days">
                  {t("quotationRfq.negotiation.days", { count: 90 })}
                </option>
              </select>
            </Field>
            <Field label={t("quotationRfq.negotiation.attachment")}>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(event) =>
                  setAttachment(event.target.files?.[0] ?? null)
                }
              />
              <div className="flex h-10 items-center rounded-md border border-gray-200 bg-gray-50 px-2 text-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="me-2 rounded border border-gray-300 bg-white px-2 py-1 text-gray-600 hover:bg-gray-100"
                >
                  {t("quotationRfq.negotiation.chooseFile")}
                </button>
                <span className="min-w-0 flex-1 truncate text-gray-500">
                  {attachment?.name ?? t("quotationRfq.negotiation.noFile")}
                </span>
                {attachment && (
                  <button
                    type="button"
                    aria-label={t("quotationRfq.negotiation.removeAttachment")}
                    onClick={() => {
                      setAttachment(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="ms-2 text-gray-400 hover:text-gray-700"
                  >
                    <IoClose />
                  </button>
                )}
              </div>
            </Field>
          </div>
        </div>

        <section className="px-5 py-6 sm:px-8">
          <h4 className="mb-4 text-lg font-semibold text-[#162f45]">
            {t("quotationRfq.negotiation.history")}
          </h4>
          <div className="[&_th]:!px-4 [&_th]:!py-3 [&_th]:!text-[11px] [&_td]:!px-4 [&_td]:!py-3 [&_td]:!text-xs [&>div]:!shadow-none">
            <DataTable
              columns={columns}
              data={negotiationHistory}
              showGlobalSearch={false}
              showSearchAndFilter={false}
              notfound={t("quotationRfq.negotiation.noHistory")}
            />
          </div>
        </section>

        <div className="flex justify-center gap-4 border-t border-gray-200 px-5 py-5">
          <Button type="button" variant="outline" onClick={closeModal}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="danger">
            {t("quotationRfq.negotiation.send")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Summary({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}
