import React from "react";
import { useT } from "@/lib/i18n/useT";

export const StatusBadge = ({ active }) => {
  const t = useT("patient");
  return (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
    }`}
  >
    <span className={`size-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
    {active ? t("options.status.active") : t("options.status.inactive")}
  </span>
  );
};

export const Avatar = ({ src, name }) => {
  const initials = (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="size-28 rounded-full border border-slate-200 object-cover"
      />
    );
  }
  return (
    <div className="flex size-28 items-center justify-center rounded-full border border-slate-200 bg-red-50 text-2xl font-semibold text-red-600">
      {initials}
    </div>
  );
};

export const Tabs = ({ tabs, active, onChange }) => (
  <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => onChange(t)}
        className={`shrink-0 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
          active === t
            ? "border-red-600 text-red-600"
            : "border-transparent text-slate-500 hover:text-slate-700"
        }`}
      >
        {t}
      </button>
    ))}
  </div>
);

export const SidebarListItem = ({ icon: Icon, children, onClick }) => (
  <button
    onClick={onClick}
    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start text-sm text-slate-600 hover:bg-slate-50"
  >
    <Icon className="size-4 text-red-500" />
    {children}
  </button>
);