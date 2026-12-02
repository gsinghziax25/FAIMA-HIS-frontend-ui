import React from "react";
import { useT } from "@/lib/i18n/useT";

const TimePicker = ({ value, onChange }) => {
  const t = useT("shell");
  const hours = value?.getHours() ?? 0;
  const minutes = value?.getMinutes() ?? 0;

  const updateHours = (h) => {
    const next = new Date(value);
    next.setHours(Number(h));
    onChange(next);
  };

  const updateMinutes = (m) => {
    const next = new Date(value);
    next.setMinutes(Number(m));
    onChange(next);
  };

  return (
    <div className="dp-time">
      <select
        aria-label={t("datePicker.hours")}
        value={hours}
        onChange={(e) => updateHours(e.target.value)}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <option key={i} value={i}>
            {String(i).padStart(2, "0")}
          </option>
        ))}
      </select>

      <span>:</span>

      <select
        aria-label={t("datePicker.minutes")}
        value={minutes}
        onChange={(e) => updateMinutes(e.target.value)}
      >
        {Array.from({ length: 60 }, (_, i) => (
          <option key={i} value={i}>
            {String(i).padStart(2, "0")}
          </option>
        ))}
      </select>
    </div>
  );
};

export default TimePicker;
