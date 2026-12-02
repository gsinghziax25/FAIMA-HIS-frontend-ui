import React from "react";
import {
  AlertCircle,
  BedDouble,
  ClipboardPlus,
  FileText,
  HeartPulse,
  Stethoscope,
  UserRound,
  UsersRound,
} from "lucide-react";
import PatientSummaryCard from "./PatientSummaryCard";

const CARD_ICONS = {
  "admission-overview": ClipboardPlus,
  "bed-location": BedDouble,
  "care-team": UsersRound,
  "patient-summary": UserRound,
  "clinical-information": HeartPulse,
  "discharge-status": FileText,
  "additional-information": ClipboardPlus,
  "current-status": AlertCircle,
};

const CARD_TONES = {
  "patient-summary": "bg-slate-100",
  "discharge-status": "bg-orange-50",
  "current-status": "bg-slate-100",
};

const STATUS_STYLES = {
  success: "text-emerald-600",
  danger: "text-red-500",
  warning: "text-amber-600",
};

const ITEM_SPANS = {
  1: "sm:col-span-1",
  2: "sm:col-span-2",
  3: "sm:col-span-3",
};

const itemSpan = (span) => {
  return ITEM_SPANS[span] || "sm:col-span-1";
};

const StatusValue = ({ item }) => {
  if (!item.status) return item.ltr ? <bdi>{item.value}</bdi> : item.value;

  return (
    <span className={`inline-flex items-center gap-1 font-medium ${STATUS_STYLES[item.status]}`}>
      <span className="h-2 w-2 rounded-full border border-current" />
      {item.ltr ? <bdi>{item.value}</bdi> : item.value}
    </span>
  );
};

/** Reusable renderer for the cards returned from getAdmissionCardData. */
const AdmissionInfoCard = ({ card, className = "" }) => {
  const Icon = CARD_ICONS[card.id] || Stethoscope;
  const items = [...card.items].sort((a, b) => a.order - b.order);
  const hasThreeColumnGrid = [
    "admission-overview",
    "clinical-information",
    "additional-information",
  ].includes(card.id);

  if (card.type === "patient-summary") {
    return (
      <PatientSummaryCard
        card={card}
        className={className}
      />
    );
  }

  return (
    <section className={`overflow-hidden rounded-xl border border-gray-200 bg-white ${className}`}>
      <header className={`flex items-center gap-2 border-b border-gray-200 px-4 py-3 ${CARD_TONES[card.id] || "bg-gray-50"}`}>
        <Icon className="h-4 w-4 text-[#3d6d91]" />
        <h2 className="text-sm font-semibold text-gray-900">{card.title}</h2>
      </header>

      <div className={`grid p-4 ${hasThreeColumnGrid ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1"}`}>
        {items.map((item, index) => {
          const isFullWidth = item.type === "textarea" || item.type === "status";
          const span = isFullWidth ? "sm:col-span-3" : itemSpan(item.colSpan);
          const hasDivider = index > 0;
          const divider = hasDivider
            ? hasThreeColumnGrid
              ? "border-t border-gray-200 sm:border-t-0 sm:border-s"
              : "border-t border-gray-200"
            : "";

          return (
            <div
              key={`${card.id}-${item.label}`}
              className={`${span} min-w-0 py-3 sm:px-3 ${divider}`}
            >
              <p className="text-xs text-gray-500">{item.label}</p>
              <div className={`mt-1 wrap-break-words text-sm font-medium text-gray-900 ${item.type === "textarea" ? "leading-6" : ""}`}>
                <StatusValue item={item} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdmissionInfoCard;
