"use client";
import React, { useMemo, useState } from "react";

import * as Popover from "@radix-ui/react-popover";

import { enUS } from "date-fns/locale";
import { format } from "date-fns";
import DateInput from "./DateInput";
import Calendar from "./Calendar";
import TimePicker from "./TimePicker";
import { formatDisplayDate } from "./utils/dateUtils";

import { useDatePicker } from "./hooks/useDatePicker";
import "./styles.css";
import { useT } from "@/lib/i18n/useT";

const DatePicker = ({
  value,
  defaultValue,
  onChange,

  locale = enUS,
  displayFormat = "dd-MM-yyyy",
  minDate,
  maxDate,

  showTime = false,
  placeholder: placeholderProp,
}) => {
  const t = useT("shell");
  const placeholder = placeholderProp ?? t("datePicker.placeholder");
  const [open, setOpen] = useState(false);

  const { selectedDate, setDate } = useDatePicker({
    value,
    defaultValue,
    onChange,
  });

  const displayDate = selectedDate;

  const handleDateSelect = (day) => {
    if (showTime && displayDate) {
      const next = new Date(day);

      next.setHours(displayDate.getHours(), displayDate.getMinutes(), 0, 0);

      updateValue(next);
    } else {
      updateValue(day);
    }

    if (!showTime) {
      setOpen(false);
    }
  };

  const handleTimeChange = (date) => {
    updateValue(date);
  };

  const emitChange = (date) => {
    if (!date) return;

    onChange?.({
      target: {
        value: format(date, showTime ? "yyyy-MM-dd'T'HH:mm" : "yyyy-MM-dd"),
      },
    });
  };

  const updateValue = (date) => {
    setDate(date);

    emitChange(date);
  };

  const handleClear = () => {
    setDate(null);

    onChange?.({
      target: {
        value: "",
      },
    });

    setOpen(false);
  };

  const handleToday = () => {
    const today = new Date();

    updateValue(today);

    if (!showTime) {
      setOpen(false);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <DateInput
          value={formatDisplayDate(
            displayDate,
            locale,
            showTime,
            displayFormat
          )}
          placeholder={placeholder}
        />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="dp-popover bg-white border border-gray-200 rounded-xl p-3 min-w-64 z-999"
          sideOffset={8}
        >
          <Calendar
            locale={locale}
            // selectedDate={zonedDate}
            selectedDate={displayDate}
            onSelect={handleDateSelect}
            minDate={minDate}
            maxDate={maxDate}
          />

          {showTime && (
            <TimePicker
              value={displayDate || new Date()}
              onChange={handleTimeChange}
            />
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClear}
              className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              {t("datePicker.clear")}
            </button>

            <button
              type="button"
              onClick={handleToday}
              className="text-sm text-[#8B0000] font-medium hover:opacity-80 cursor-pointer"
            >
              {t("datePicker.today")}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default DatePicker;
