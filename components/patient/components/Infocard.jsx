import React from "react";

// Section container: icon + title header, content below.
export const InfoCard = ({ icon: Icon, title, action, children, className = "" }) => (
  <div className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
    <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="size-4 text-rer-600" />}
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      {action}
    </div>
    {children}
  </div>
);

// Responsive label/value grid — pass an array of { label, value, icon } items.
// Pass `wide: true` to span 2 columns (for longer values) and `raw: true` to
// opt out of the default single-line truncate/capitalize (for custom value nodes).
export const InfoGrid = ({ items, cols = "sm:grid-cols-3 lg:grid-cols-4" }) => (
  <div className={`grid grid-cols-2 gap-x-6 gap-y-5 ${cols}`}>
    {items.map(({ label, value, icon: Icon, wide, raw }) => (
      <div key={label} className={`min-w-0 ${wide ? "col-span-2" : ""}`}>
        <p className="text-xs text-slate-500">{label}</p>
        <div
          className={`mt-1 flex items-center gap-1.5 text-[16px] font-medium text-slate-800 ${
            raw ? "" : "truncate capitalize"
          }`}
        >
          {Icon && <Icon className="size-3.5 shrink-0 text-slate-400" />}
          {value}
        </div>
      </div>
    ))}
  </div>
);