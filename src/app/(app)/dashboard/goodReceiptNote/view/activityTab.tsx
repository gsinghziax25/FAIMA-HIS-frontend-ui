import { CheckSquare } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

const activities = [
  [
    "goodReceiptNote.activity.vendorDispatchConfirmed",
    "MediCore Pharma · 2026-05-17 16:40",
    "Challan DC-88210",
  ],
  ["goodReceiptNote.activity.grnCreatedDraft", "S. Kumar · 2026-05-18 11:25"],
  [
    "goodReceiptNote.activity.qualityCheckPassed",
    "Dr. N. Iyer · 2026-05-18 12:05",
    "Cold chain verified",
  ],
  [
    "goodReceiptNote.activity.inventoryUpdated",
    "System · 2026-05-18 12:10",
    "3 batches created, 2 bins allocated",
  ],
  [
    "goodReceiptNote.activity.purchaseShortAutoCreated",
    "System · 2026-05-18 12:11",
    "PS-2026-0031 · 20 vials",
  ],
  [
    "goodReceiptNote.activity.purchaseReturnRaised",
    "S. Kumar · 2026-05-19 09:20",
    "PRT-2026-0018 · 12 bottles leakage",
  ],
  ["goodReceiptNote.activity.invoiceReceived", "Accounts · 2026-05-19 14:02", "MC/26-27/1184"],
];

export default function ActivityTab() {
  const t = useT("stock");
  return (
    <div className="min-h-[480px] w-full bg-white">
      <div className="relative max-w-3xl pb-5 pt-3">
        <div className="absolute bottom-1 start-4 top-0 border-s border-dotted border-slate-400" />
        <span className="absolute -top-1 start-[13px] h-1.5 w-1.5 rounded-full bg-slate-500" />

        <div className="space-y-5 py-3">
          {activities.map(([titleKey, meta, detail]) => (
            <div
              key={titleKey}
              className="relative flex min-h-11 items-start gap-[18px]"
            >
              <div className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                <CheckSquare className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-semibold text-slate-900">{t(titleKey)}</p>
                <p className="mt-1 text-[10px] text-slate-400">
                  <bdi>{meta}</bdi>
                </p>
                {detail && (
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    <bdi>{detail}</bdi>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <span className="absolute bottom-0 start-[13px] h-1.5 w-1.5 rounded-full bg-slate-500" />
      </div>
    </div>
  );
}
