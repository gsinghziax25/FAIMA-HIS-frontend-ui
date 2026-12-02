import React from "react";

const presets = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "last7" },
  { label: "Last 30 Days", value: "last30" },
  { label: "This Month", value: "thisMonth" },
  { label: "Previous Month", value: "previousMonth" },
];

const PresetRanges = React.memo( function PresetRanges({ onSelect }) {
  return (
    <div className="flex flex-wrap gap-2 pb-3">
      {presets.map((preset) => (
        <button
          key={preset.value}
          type="button"
          onClick={() => onSelect(preset.value)}
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
});

export default PresetRanges;