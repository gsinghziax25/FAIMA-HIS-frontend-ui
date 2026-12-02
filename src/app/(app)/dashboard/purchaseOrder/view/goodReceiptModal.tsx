"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import Modal from "@/components/reuseableComponents/Modal";
import { Button } from "@/components/ui/button";
import { useMemo, useState, type ReactNode } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

type ReceiptItem = {
  id: number;
  item: string;
  batch: string;
  expiry: string;
  ordered: number;
  alreadyReceived: number;
  receivingNow: number;
  qc: string;
};

const initialItems: ReceiptItem[] = [
  {
    id: 1,
    item: "Paracetamol 500mg Tablet",
    batch: "PCM2604A",
    expiry: "2028-03-31",
    ordered: 300,
    alreadyReceived: 200,
    receivingNow: 100,
    qc: "Pass",
  },
  {
    id: 2,
    item: "Insulin Glargine 100IU",
    batch: "INS-GL-118",
    expiry: "2027-08-30",
    ordered: 80,
    alreadyReceived: 0,
    receivingNow: 80,
    qc: "Pass",
  },
  {
    id: 3,
    item: "Ondansetron 4mg Injection",
    batch: "ON-2104",
    expiry: "2027-06-30",
    ordered: 90,
    alreadyReceived: 20,
    receivingNow: 70,
    qc: "Pass",
  },
];

export default function GoodReceiptModal({ onClose }: { onClose: () => void }) {
  const t: any = useT("stock");
  const [items, setItems] = useState(initialItems);
  const [receiptDate, setReceiptDate] = useState("2026-05-19");
  const [invoiceNumber, setInvoiceNumber] = useState("INV/123456");
  const [invoiceDate, setInvoiceDate] = useState("2026-05-18");
  const [receivedBy, setReceivedBy] = useState("M. Verma · Store Keeper");
  const [qcStatus, setQcStatus] = useState("Passed");
  const [store, setStore] = useState("Central Pharmacy");
  const [vehicle, setVehicle] = useState("MH-04-AB-1234");
  const [remarks, setRemarks] = useState("");

  const updateItem = <K extends keyof ReceiptItem>(
    id: number,
    key: K,
    value: ReceiptItem[K]
  ) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  const columns = useMemo(
    () => [
      { header: t("purchaseOrder.grn.columns.item"), accessor: "item" },
      {
        header: t("purchaseOrder.grn.columns.batch"),
        accessor: "batch",
        render: (row: ReceiptItem) => (
          <TableInput
            value={row.batch}
            onChange={(value) => updateItem(row.id, "batch", value)}
          />
        ),
      },
      {
        header: t("purchaseOrder.grn.columns.expiry"),
        accessor: "expiry",
        render: (row: ReceiptItem) => (
          <TableInput
            type="date"
            value={row.expiry}
            onChange={(value) => updateItem(row.id, "expiry", value)}
          />
        ),
      },
      {
        header: t("purchaseOrder.grn.columns.ordered"),
        accessor: "ordered",
        render: (row: ReceiptItem) => <bdi>{row.ordered}</bdi>,
      },
      {
        header: t("purchaseOrder.grn.columns.alreadyReceived"),
        accessor: "alreadyReceived",
        render: (row: ReceiptItem) => <bdi>{row.alreadyReceived}</bdi>,
      },
      {
        header: t("purchaseOrder.grn.columns.receivingNow"),
        accessor: "receivingNow",
        render: (row: ReceiptItem) => (
          <input
            type="number"
            min={0}
            max={row.ordered - row.alreadyReceived}
            value={row.receivingNow}
            onChange={(event) =>
              updateItem(row.id, "receivingNow", Number(event.target.value))
            }
            className="h-9 w-20 rounded-md border border-gray-200 bg-gray-50 px-2 text-xs outline-none focus:border-[#446986]"
          />
        ),
      },
      {
        header: t("purchaseOrder.grn.columns.qc"),
        accessor: "qc",
        render: (row: ReceiptItem) => (
          <select
            value={row.qc}
            onChange={(event) => updateItem(row.id, "qc", event.target.value)}
            className="h-9 rounded-md border border-gray-200 bg-gray-50 px-2 text-xs outline-none focus:border-[#446986]"
          >
            <option value="Pass">{t("purchaseOrder.grn.qcRow.pass")}</option>
            <option value="Fail">{t("purchaseOrder.grn.qcRow.fail")}</option>
            <option value="Hold">{t("purchaseOrder.grn.qcRow.hold")}</option>
          </select>
        ),
      },
    ],
    [t]
  );

  return (
    <Modal
      title={
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            {t("purchaseOrder.grn.title")}
          </h2>
          <p className="mt-1 text-xs font-normal text-gray-500">
            <bdi>PO-2026-1192</bdi>
          </p>
        </div>
      }
      bgWhite="true"
      modalClass="sm:max-w-5xl !p-0 overflow-hidden"
      headerClass="!mb-0 px-5 sm:px-8 !py-5 bg-white"
      bodyClass="!pt-0"
      onClose={onClose}
    >
      <form
        onSubmit={(event) => event.preventDefault()}
        className="text-[#344054]"
      >
        <div className="px-5 py-7 sm:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={t("purchaseOrder.grn.fields.grnNo")}>
              <TextInput
                value={t("purchaseOrder.grn.autoNumber", {
                  number: "GRN-2026-0844",
                })}
                disabled
              />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.receiptDate")}>
              <TextInput
                type="date"
                value={receiptDate}
                onChange={setReceiptDate}
              />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.invoiceNo")}>
              <TextInput value={invoiceNumber} onChange={setInvoiceNumber} />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.invoiceDate")}>
              <TextInput
                type="date"
                value={invoiceDate}
                onChange={setInvoiceDate}
              />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.receivedBy")}>
              <TextInput value={receivedBy} onChange={setReceivedBy} />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.qcStatus")}>
              <SelectInput
                value={qcStatus}
                onChange={setQcStatus}
                options={[
                  { value: "Passed", label: t("purchaseOrder.grn.qcStatus.passed") },
                  { value: "Failed", label: t("purchaseOrder.grn.qcStatus.failed") },
                  { value: "Pending", label: t("purchaseOrder.grn.qcStatus.pending") },
                ]}
              />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.store")}>
              <SelectInput
                value={store}
                onChange={setStore}
                options={[
                  { value: "Central Pharmacy", label: "Central Pharmacy" },
                  { value: "Main Store", label: "Main Store" },
                  { value: "Emergency Store", label: "Emergency Store" },
                ]}
              />
            </Field>
            <Field label={t("purchaseOrder.grn.fields.vehicle")}>
              <TextInput value={vehicle} onChange={setVehicle} />
            </Field>
          </div>

          <div className="mt-5 overflow-hidden rounded-lg border border-gray-200 [&_th]:!px-4 [&_th]:!py-3 [&_th]:!text-[11px] [&_td]:!px-4 [&_td]:!py-2 [&_td]:!text-xs [&>div]:!shadow-none">
            <DataTable
              columns={columns}
              data={items}
              showGlobalSearch={false}
              showSearchAndFilter={false}
            />
          </div>

          <label className="mt-6 block">
            <span className="mb-2 block text-xs font-medium text-gray-700">
              {t("purchaseOrder.grn.fields.remarks")}
            </span>
            <textarea
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              placeholder={t("purchaseOrder.grn.remarksPlaceholder")}
              className="min-h-36 w-full resize-none rounded-md border border-gray-200 bg-gray-50 p-3 text-sm outline-none placeholder:text-gray-400 focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
            />
          </label>
        </div>

        <div className="flex justify-center gap-3 border-t border-gray-200 px-5 py-5">
          <Button
            type="button"
            variant="outline"
            className="border-gray-200 text-gray-500"
            onClick={onClose}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="border-gray-200 text-gray-500"
          >
            {t("purchaseOrder.grn.saveDraft")}
          </Button>
          <Button type="submit" variant="danger" icon={<FiCheckCircle />}>
            {t("purchaseOrder.grn.post")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  type = "text",
  disabled = false,
}: {
  value: string;
  onChange?: (value: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange?.(event.target.value)}
      className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 outline-none disabled:text-gray-400 focus:border-[#446986] focus:ring-1 focus:ring-[#446986]"
    />
  );
}

function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 outline-none focus:border-[#446986]"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function TableInput({
  value,
  onChange,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 w-28 rounded-md border border-gray-200 bg-gray-50 px-2 text-xs outline-none focus:border-[#446986]"
    />
  );
}
