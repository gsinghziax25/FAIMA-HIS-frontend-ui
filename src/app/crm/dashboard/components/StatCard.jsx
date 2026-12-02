"use client";

import { useDirection } from "@/context/DirectionContext";

export default function StatCard({
  icon: Icon,
  iconBg = "bg-blue-500",
  borderColor = "bg-blue-500",
  label,
  value,
}) {
  const { direction } = useDirection();
  const isRtl = direction === "rtl";

  // `label` is normally an already-translated string; the {en, ar} object form is kept
  // only for screens that have not been migrated to t() yet.
  const labelText =
    typeof label === "object" ? label[isRtl ? "ar" : "en"] : label;

  return (
    <div className="relative flex items-center gap-4 bg-white rounded-xl shadow-sm p-5 border border-gray-100 overflow-hidden">
      
      {/* Icon */}
      <div
        className={`flex items-center justify-center w-16 h-16 rounded-full text-white ${iconBg}`}
      >
        {Icon && <Icon size={24} />}
      </div>

      {/* Text */}
      <div className="flex flex-col">
        <span className="text-sm text-gray-500">{labelText}</span>
        <span className="text-xl font-semibold text-gray-800">{value}</span>
      </div>

      {/* Right Border */}
      <span
        className={`absolute -end-3 top-5 bottom-5 w-4 rounded ${borderColor}`}
      />
    </div>
  );
}