"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

type QuotationItem = {
  id: string;
  itemId: string;
  itemName: string;
  requiredQuantity: number;
  unit: string;
  make: string;
  unitPrice: string;
  taxPercent: string;
  deliveryDays: string;
  remarks: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_BACKEND_URL8 || "";

const DEMO_ITEMS: QuotationItem[] = [
  {
    id: "demo-1",
    itemId: "MED-001",
    itemName: "Paracetamol 500 mg Tablets",
    requiredQuantity: 500,
    unit: "Tablets",
    make: "",
    unitPrice: "",
    taxPercent: "",
    deliveryDays: "",
    remarks: "",
  },
  {
    id: "demo-2",
    itemId: "MED-002",
    itemName: "Amoxicillin 500 mg Capsules",
    requiredQuantity: 250,
    unit: "Capsules",
    make: "",
    unitPrice: "",
    taxPercent: "",
    deliveryDays: "",
    remarks: "",
  },
  {
    id: "demo-3",
    itemId: "SUP-001",
    itemName: "Disposable Syringe 5 ml",
    requiredQuantity: 1000,
    unit: "Pieces",
    make: "",
    unitPrice: "",
    taxPercent: "",
    deliveryDays: "",
    remarks: "",
  },
];

const unwrapData = (response: any) =>
  response?.data?.data ?? response?.data ?? response;

const normalizeItems = (response: any): QuotationItem[] => {
  const data = unwrapData(response);
  const items = Array.isArray(data)
    ? data
    : data?.items || data?.indentItems || [];

  return items.map((item: any, index: number) => ({
    id: String(item.id || item.indentItemId || item.itemId || index),
    itemId: String(item.itemId || item.inventoryItemId || item.id || ""),
    itemName: item.itemName || item.inventoryItemName || item.name || "",
    requiredQuantity: Number(item.requiredQuantity || item.quantity || 0),
    unit: item.unitName || item.unit || item.uom || "-",
    make: item.make || item.brand || "",
    unitPrice: item.unitPrice != null ? String(item.unitPrice) : "",
    taxPercent: item.taxPercent != null ? String(item.taxPercent) : "",
    deliveryDays: item.deliveryDays != null ? String(item.deliveryDays) : "",
    remarks: item.remarks || "",
  }));
};

function VendorQuotationForm() {
  const t = useT("stock");
  const { lang } = useLocaleFormat();
  const searchParams = useSearchParams();
  const indentId = searchParams.get("indentId") || "";
  const indentNumber = searchParams.get("indentNumber") || "";
  const vendorId = searchParams.get("vendorId") || "";
  const isDemoMode = !indentId || !vendorId;
  const [items, setItems] = useState<QuotationItem[]>([]);
  const [vendorName, setVendorName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // `key` = dictionary key for our own messages, `message` = text returned by the server (data, shown as-is)
  const [error, setError] = useState<{ key?: string; message?: string } | null>(
    null
  );

  const requestQuery = useMemo(
    () => new URLSearchParams({ indentId, vendorId }).toString(),
    [indentId, vendorId]
  );

  useEffect(() => {
    if (!indentId || !vendorId) {
      const demoDeadline = new Date();
      demoDeadline.setDate(demoDeadline.getDate() + 7);
      setItems(DEMO_ITEMS.map((item) => ({ ...item })));
      setVendorName("Demo Medical Supplier");
      setDeadline(demoDeadline.toISOString());
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    fetch(
      `${apiBaseUrl}/api/QuotationMaster/vendor-quotation?${requestQuery}`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      }
    )
      .then(async (response) => {
        if (!response.ok) throw new Error("OPEN_FAILED");
        return response.json();
      })
      .then((response) => {
        const data = unwrapData(response);
        setItems(normalizeItems(response));
        setVendorName(data?.vendorName || data?.vendor?.name || "");
        setDeadline(data?.quotationDeadline || data?.deadline || "");
      })
      .catch((reason) => {
        if (reason.name !== "AbortError")
          setError({ key: "vendorQuotation.errors.openFailed" });
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [indentId, vendorId, requestQuery]);

  const updateItem = (
    id: string,
    field: keyof QuotationItem,
    value: string
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (items.some((item) => !item.unitPrice || Number(item.unitPrice) < 0)) {
      setError({ key: "vendorQuotation.errors.invalidUnitPrice" });
      return;
    }

    setSubmitting(true);
    try {
      if (isDemoMode) {
        setSubmitted(true);
        return;
      }

      const response = await fetch(
        `${apiBaseUrl}/api/QuotationMaster/vendor-quotation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            indentId,
            indentNumber,
            vendorId,
            items: items.map((item) => ({
              indentItemId: item.id,
              itemId: item.itemId,
              make: item.make,
              unitPrice: Number(item.unitPrice),
              taxPercent: Number(item.taxPercent || 0),
              deliveryDays: Number(item.deliveryDays || 0),
              remarks: item.remarks,
            })),
          }),
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError({
          message: result?.title || result?.message || undefined,
          key: "vendorQuotation.errors.submitFailed",
        });
        return;
      }
      setSubmitted(true);
    } catch {
      setError({ key: "vendorQuotation.errors.submitFailed" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">
            {t("vendorQuotation.success.title")}
          </h1>
          <p className="mt-2 text-slate-600">
            {t("vendorQuotation.success.message")}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <header className="bg-[#162d43] px-6 py-6 text-white sm:px-8">
          <p className="text-sm text-slate-300">
            {t("vendorQuotation.header.rfq")}
          </p>
          <h1 className="mt-1 text-2xl font-semibold">
            {t("vendorQuotation.header.indent")}{" "}
            <bdi>{indentNumber || indentId || "DEMO-RFQ-001"}</bdi>
          </h1>
          <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-sm text-slate-200">
            {vendorName && (
              <span>
                {t("vendorQuotation.header.vendor")}: {vendorName}
              </span>
            )}
            {deadline && (
              <span>
                {t("vendorQuotation.header.deadline")}:{" "}
                <bdi>
                  {new Date(deadline).toLocaleDateString(dateLocale(lang))}
                </bdi>
              </span>
            )}
          </div>
        </header>

        <section className="p-5 sm:p-8">
          <p className="mb-5 text-sm text-slate-600">
            {t("vendorQuotation.intro")}
          </p>
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error.message || (error.key ? t(error.key) : "")}
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[1050px] text-start text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                <tr>
                  {[
                    "index",
                    "item",
                    "requiredQty",
                    "make",
                    "unitPrice",
                    "taxPercent",
                    "deliveryDays",
                    "remarks",
                  ].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-semibold">
                      {t(`vendorQuotation.table.${heading}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, index) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-4 text-slate-500">{index + 1}</td>
                    <td className="px-4 py-4 font-medium text-slate-900">
                      {item.itemName || t("vendorQuotation.table.itemFallback")}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      <bdi>{item.requiredQuantity}</bdi> {item.unit}
                    </td>
                    {(
                      [
                        "make",
                        "unitPrice",
                        "taxPercent",
                        "deliveryDays",
                        "remarks",
                      ] as const
                    ).map((field) => (
                      <td key={field} className="px-3 py-3">
                        <input
                          required={field === "unitPrice"}
                          type={
                            [
                              "unitPrice",
                              "taxPercent",
                              "deliveryDays",
                            ].includes(field)
                              ? "number"
                              : "text"
                          }
                          min={field === "unitPrice" ? "0.01" : "0"}
                          step={field === "deliveryDays" ? "1" : "0.01"}
                          value={item[field]}
                          onChange={(event) =>
                            updateItem(item.id, field, event.target.value)
                          }
                          className="w-full min-w-28 rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!items.length && !error && (
            <p className="py-10 text-center text-slate-500">
              {t("vendorQuotation.empty")}
            </p>
          )}
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={submitting || !items.length}
              className="rounded-lg bg-red-600 px-6 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? t("vendorQuotation.submitting")
                : t("vendorQuotation.submit")}
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}

export default function VendorQuotationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </main>
      }
    >
      <VendorQuotationForm />
    </Suspense>
  );
}
