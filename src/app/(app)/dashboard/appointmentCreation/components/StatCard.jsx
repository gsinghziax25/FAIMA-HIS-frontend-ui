"use client";

import { cn } from "@/lib/utils";

const TONES = {
  blue:   { icon: "bg-blue-50 text-blue-600 ring-blue-100",       bar: "bg-blue-500" },
  green:  { icon: "bg-emerald-50 text-emerald-600 ring-emerald-100", bar: "bg-emerald-500" },
  sky:    { icon: "bg-sky-50 text-sky-600 ring-sky-100",          bar: "bg-sky-500" },
  amber:  { icon: "bg-amber-50 text-amber-600 ring-amber-100",    bar: "bg-amber-500" },
  red:    { icon: "bg-red-50 text-red-600 ring-red-100",          bar: "bg-red-500" },
  slate:  { icon: "bg-slate-100 text-slate-600 ring-slate-200",   bar: "bg-slate-500" },
};

export default function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  tone = "blue",
  percent,          // optional 0–100, renders a thin progress bar
  loading = false,
  onClick,
  active = false,
}) {
  const t = TONES[tone] ?? TONES.blue;
  const Comp = onClick ? "button" : "div";

  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-start",
        "shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all",
        onClick && "cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300",
        active && "border-red-300 ring-1 ring-red-200"
      )}
    >
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
          t.icon
        )}
      >
        {Icon && <Icon className="h-5 w-5" strokeWidth={2.2} />}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-gray-500">{label}</p>

        {loading ? (
          <div className="mt-1.5 space-y-1.5">
            <div className="h-6 w-12 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-20 animate-pulse rounded bg-gray-100" />
          </div>
        ) : (
          <>
            <p className="mt-0.5 text-2xl font-bold leading-tight tabular-nums text-gray-900">
              {value ?? 0}
            </p>
            {caption && (
              <p className="mt-0.5 truncate text-xs text-gray-500">{caption}</p>
            )}
          </>
        )}

        {typeof percent === "number" && !loading && (
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className={cn("h-full rounded-full transition-all duration-500", t.bar)}
              style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
            />
          </div>
        )}
      </div>
    </Comp>
  );
}