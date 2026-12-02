"use client";
import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, timeLocale } from "@/lib/i18n/format";

const AppointmentCalendar = ({
  doctorId,
  availableDates = [],
  onDateSelect,
  selectedDate,
  // Time slots
  slotByDate = [],
  selectedTimeSlot,
  onTimeSlotSelect,
}) => {
  const t = useT("shell");
  const lang = useTranslation().i18n.language;
  const locale = dateLocale(lang);
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Month info
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleString(locale, {
    month: "long",
  });


  const availableDatesInMonth = useMemo(() => {
    // Today's date without time
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return availableDates
      .filter((dateStr) => {
        const date = new Date(dateStr);

        // remove time part
        date.setHours(0, 0, 0, 0);

        return (
          date >= today &&
          date.getMonth() === month &&
          date.getFullYear() === year
        );
      })
      .map((dateStr) => new Date(dateStr).getDate());
  }, [availableDates, month, year]);

  // Change month
  const changeMonth = (direction) => {
    const newDate = new Date(year, month + direction, 1);

    setCurrentDate(newDate);

    // clear selected date on month change
    onDateSelect?.(null);
  };

  // Handle date click
  const handleDateClick = (day) => {
    if (!availableDatesInMonth.includes(day)) return;
    const selectedDateStr = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;
    onDateSelect?.(selectedDateStr);
  };

  // Day status — only available vs unavailable vs selected
  const getDayStatus = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}-${String(day).padStart(2, "0")}`;

    const isSelected = selectedDate === dateStr;
    const isAvailable = availableDatesInMonth.includes(day);

    if (isSelected) return "selected";
    if (isAvailable) return "available";
    return "unavailable";
  };

  // Empty cells before month start
  const emptyDays = Array(firstDayOfMonth).fill(null);

  return (
    <div className="shadow-lg overflow-hidden rounded-lg border">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label={t("calendar.previousMonth")}
          className="w-8 h-8 rounded border hover:bg-gray-100 flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
        </button>

        <h2 className="text-lg font-semibold text-red-500">
          {monthName} {year}
        </h2>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label={t("calendar.nextMonth")}
          className="w-8 h-8 rounded border hover:bg-gray-100 flex items-center justify-center"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-7">
        {Array.from({ length: 7 }, (_, i) =>
          // 2023-01-01 was a Sunday, so this yields Sun..Sat in the UI language.
          new Date(2023, 0, 1 + i).toLocaleDateString(locale, { weekday: "short" })
        ).map((day) => (
          <div
            key={day}
            className="bg-slate-700 text-white text-center py-3 text-sm font-semibold"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div className="grid grid-cols-7">
        {/* Empty Cells */}
        {emptyDays.map((_, index) => (
          <div
            key={`empty-${index}`}
            className="h-14 bg-gray-50 border"
          />
        ))}

        {/* Dates */}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const status = getDayStatus(day);

          let classes =
            "h-14 border text-sm font-medium transition-all ";

          switch (status) {
            case "selected":
              classes +=
                "bg-red-500 text-white ring-2 ring-red-600";
              break;

            case "available":
              classes +=
                "bg-green-500 text-white hover:bg-green-600 cursor-pointer";
              break;

            case "unavailable":
              classes +=
                "bg-gray-100 text-gray-400 cursor-not-allowed";
              break;

            default:
              classes += "bg-gray-100";
          }

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDateClick(day)}
              disabled={status === "unavailable"}
              className={classes}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Selected Date */}
      {selectedDate && (
        <div className="bg-orange-50 text-orange-700 px-6 py-4 border-t">
          <span className="font-semibold">
            {t("calendar.selectedDate")}
          </span>{" "}
          {new Date(selectedDate).toLocaleDateString(locale, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      )}

      {/* Time Slots — driven by slotByDate from API */}
      {selectedDate && (
        <div className="border-t px-6 py-4">
          <p className="text-sm font-semibold mb-3 text-slate-700">
            {t("calendar.availableSlots")} —{" "}
            {new Date(selectedDate).toLocaleDateString(locale, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>

          {slotByDate.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              {t("calendar.noSlots")}
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slotByDate.map((slot, idx) => {
                const label = new Date(slot.slotStart).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                });
                // `label` (en-US) is the value handed to onTimeSlotSelect and must stay stable;
                // only the shown text follows the UI language.
                const shownLabel = new Date(slot.slotStart).toLocaleTimeString(timeLocale(lang), {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                });
                const isSelected = selectedTimeSlot === label;
                const isBooked = !slot.isAvailable;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isBooked}
                    onClick={() => !isBooked && onTimeSlotSelect?.(label)}
                    className={`text-xs px-2 py-2 rounded border font-medium transition-all
                    ${isSelected
                        ? "bg-red-500 text-white border-red-500"
                        : isBooked
                        ? "bg-gray-300 text-gray-400 border-gray-300 cursor-not-allowed"
                        : "bg-green-50 text-green-700 border-green-400 hover:bg-green-500 hover:text-white"
                      }
                    `}
                  >
                    <bdi>{shownLabel}</bdi>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="bg-gray-50 px-6 py-3 border-t">
        <div className="flex flex-wrap gap-4 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>{t("calendar.legend.available")}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>{t("calendar.legend.selected")}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-100 border rounded"></div>
            <span>{t("calendar.legend.unavailable")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;