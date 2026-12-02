import React, { useMemo, useState } from "react";
import { format } from "date-fns";
import { getMonthDays, isSelectedDay, isCurrentMonth } from "./utils/dateUtils";
import { isDateDisabled } from "./utils/validation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

// Month / weekday names come from Intl in the active language (Gregorian, Western digits).
const monthNames = (lang) => {
  const f = new Intl.DateTimeFormat(dateLocale(lang), { month: "short" });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(2021, i, 1)));
};
// Monday-first narrow weekday letters (2021-03-01 is a Monday).
const weekdayLetters = (lang) => {
  const f = new Intl.DateTimeFormat(dateLocale(lang), { weekday: "narrow" });
  return Array.from({ length: 7 }, (_, i) => f.format(new Date(2021, 2, 1 + i)));
};

export default function Calendar({ selectedDate, onSelect, minDate, maxDate }) {
  const t = useT("shell");
  const { lang } = useLocaleFormat();
  const MONTHS = useMemo(() => monthNames(lang), [lang]);
  const WEEK_DAYS = useMemo(() => weekdayLetters(lang), [lang]);
  const today = new Date();

  const [viewMonth, setViewMonth] = useState(selectedDate || today);

  const currentYear = viewMonth.getFullYear();

  const years = useMemo(() => {
    const startYear = minDate ? minDate.getFullYear() : currentYear - 100;

    const endYear = maxDate ? maxDate.getFullYear() : currentYear + 20;

    return Array.from(
      { length: endYear - startYear + 1 },
      (_, i) => startYear + i
    );
  }, [currentYear, minDate, maxDate]);

  const days = getMonthDays(viewMonth);

  const handleMonthChange = (month) => {
    const next = new Date(viewMonth);
    next.setMonth(Number(month));
    setViewMonth(next);
  };

  const handleYearChange = (year) => {
    const next = new Date(viewMonth);
    next.setFullYear(Number(year));
    setViewMonth(next);
  };

  return (
    <div className="">
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          aria-label={t("calendar.previousMonth")}
          onClick={() => {
            const prev = new Date(viewMonth);
            prev.setMonth(prev.getMonth() - 1);
            setViewMonth(prev);
          }}
          className="h-7 w-7 rounded-md hover:bg-gray-100 flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="text-gray-600 rtl:rotate-180" />
        </button>

        <div className="flex gap-2">
          <select
            value={viewMonth.getMonth()}
            onChange={(e) => handleMonthChange(e.target.value)}
            className="px-2 py-1 text-sm rounded-md border-none bg-white outline-none "
          >
            {MONTHS.map((month, index) => (
              <option key={index} value={index}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={currentYear}
            onChange={(e) => handleYearChange(e.target.value)}
            className="px-2 py-1 text-sm rounded-md border-none bg-white outline-none"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          aria-label={t("calendar.nextMonth")}
          onClick={() => {
            const next = new Date(viewMonth);
            next.setMonth(next.getMonth() + 1);
            setViewMonth(next);
          }}
          className="h-7 w-7 rounded-md hover:bg-gray-100 flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="text-gray-600 rtl:rotate-180" />
        </button>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 mb-2">
        {WEEK_DAYS.map((day, index) => (
          <div
            key={`${day}-${index}`}
            className="text-center text-xs font-semibold text-gray-500 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const disabled = isDateDisabled(day, minDate, maxDate);

          const selected = selectedDate && isSelectedDay(day, selectedDate);

          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={`
                h-8 w-8 rounded-md text-sm
                transition-colors
                flex items-center justify-center
                ${selected ? "bg-[#8B0000] text-white" : "hover:bg-gray-100"}
                ${!isCurrentMonth(day, viewMonth) ? "opacity-40" : ""}
                ${disabled ? "cursor-not-allowed opacity-25" : "cursor-pointer"}
              `}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
