"use client";

import { Button } from "@/components/ui/button";
import { Clock3, LogOut, RotateCcw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Sample batch (data); labels are translated at render time.
const batchStatus = "Expiring";
const batchDaysRemaining = 56;

const batchDetails = [
  { key: "batch", value: "DIC-110" },
  { key: "itemCode", value: "MED-0110" },
  { key: "store", value: "Pharmacy Store" },
  { key: "vendor", value: "MediCore Pharmaceuticals" },
  { key: "mfgDate", value: "2024-06-10" },
  { key: "expiry", value: "2026-08-25" },
  { key: "daysRemaining", value: null },
  { key: "availableQty", value: "40" },
  { key: "value", value: "SAR 3,200" },
];

const history = [
  {
    id: "grnReceived",
    count: 60,
    meta: "2024-11-04 · GRN-2024-0341",
  },
  {
    id: "transferred",
    count: 20,
    store: "Emergency Cabinet",
    meta: "2025-08-16 · TRF-2025-0221",
  },
  {
    id: "consumption",
    count: 12,
    meta: "2026-06-01 · Auto",
  },
  {
    id: "flagged",
    meta: "2026-06-28 · System",
  },
];

export default function ViewExpiryPageDetails() {
  const router = useRouter();
  const t: any = useT("stock");

  const detailLabel = (key: string) => {
    switch (key) {
      case "batch":
        return t("expiryManagement.view.details.batch");
      case "itemCode":
        return t("expiryManagement.view.details.itemCode");
      case "store":
        return t("expiryManagement.view.details.store");
      case "vendor":
        return t("expiryManagement.view.details.vendor");
      case "mfgDate":
        return t("expiryManagement.view.details.mfgDate");
      case "expiry":
        return t("expiryManagement.view.details.expiry");
      case "daysRemaining":
        return t("expiryManagement.view.details.daysRemaining");
      case "availableQty":
        return t("expiryManagement.view.details.availableQty");
      default:
        return t("expiryManagement.view.details.value");
    }
  };

  const historyTitle = (entry: any) => {
    switch (entry.id) {
      case "grnReceived":
        return t("expiryManagement.view.history.grnReceived", {
          count: entry.count,
        });
      case "transferred":
        return t("expiryManagement.view.history.transferred", {
          count: entry.count,
          store: entry.store,
        });
      case "consumption":
        return t("expiryManagement.view.history.consumption", {
          count: entry.count,
        });
      default:
        return t("expiryManagement.view.history.flagged");
    }
  };

  return (
    <main className="mt-18 min-h-[calc(100vh-72px)] w-full bg-(--main-bg) p-4 md:p-6">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button
            onClick={() => router.back()}
            className="text-md text-gray-600 cursor-pointer flex items-center gap-1 mb-4"
          >
            <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" />{" "}
            {t("common.back")}
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#14293d]">
            Diclofenac Gel · <bdi>DIC-110</bdi>
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            <bdi>MED-0110</bdi>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="h-9 border-gray-300 px-3 text-xs text-gray-600 hover:border-[#446986]"
            onClick={() => router.push("/dashboard/expiryManagement")}
          >
            <LogOut className="h-4 w-4" />
            {t("expiryManagement.exit")}
          </Button>
          <Button
            variant="outline"
            className="h-9 border-gray-300 px-3 text-xs text-gray-600 hover:border-[#446986]"
          >
            <RotateCcw className="h-4 w-4" />
            {t("expiryManagement.view.returnToVendor")}
          </Button>
          <Button variant="danger" className="h-9 px-4 text-xs">
            <Trash2 className="h-4 w-4" />
            {t("expiryManagement.view.dispose")}
          </Button>
        </div>
      </header>

      <section className="mt-5 min-h-[560px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.12)]">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 border-b border-gray-200 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {batchDetails.map((detail) => (
            <div key={detail.key}>
              <p className="text-xs text-gray-500">{detailLabel(detail.key)}</p>
              <p className="mt-2 text-xs font-semibold text-gray-900">
                {detail.key === "daysRemaining" ? (
                  t("expiryManagement.view.daysValue", {
                    count: batchDaysRemaining,
                  })
                ) : detail.key === "store" || detail.key === "vendor" ? (
                  detail.value
                ) : (
                  <bdi>{detail.value}</bdi>
                )}
              </p>
            </div>
          ))}

          <div>
            <p className="text-xs text-gray-500">
              {t("expiryManagement.view.details.status")}
            </p>
            <span className="mt-2 inline-flex rounded border border-orange-200 bg-orange-50 px-1.5 py-1 text-[10px] font-medium text-orange-500">
              {t(`expiryManagement.status.${keySlug(batchStatus)}`, {
                defaultValue: batchStatus,
              })}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase text-gray-800">
            <Clock3 className="h-4 w-4" />
            {t("expiryManagement.view.batchHistory")}
          </div>

          <ol className="space-y-5">
            {history.map((entry) => (
              <li key={entry.id} className="relative ps-4">
                <span className="absolute start-0 top-1.5 h-1.5 w-1.5 rounded-full bg-[#446986]" />
                <p className="text-xs font-semibold text-gray-900">
                  {historyTitle(entry)}
                </p>
                <p className="mt-1 text-[11px] text-gray-500">
                  <bdi>{entry.meta}</bdi>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
