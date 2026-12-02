"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import { DayPicker } from "@daypicker/react";
import "@daypicker/react/style.css";
import "./DateTimeRangePicker.css";
import {
  format,
  startOfToday,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
} from "date-fns";
import { enGB, arSA } from "date-fns/locale";
import { Calendar, Clock, X, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

/* ─────────────────────────── helpers ─────────────────────────── */
const formatDisplay = (from, to, fromTime, toTime, showTime, locale) => {
  if (!from) return "";
  const df = (d) => format(d, "dd MMM yyyy", { locale });
  const fromStr = showTime ? `${df(from)} ${fromTime}` : df(from);
  if (!to) return fromStr;
  const toStr = showTime ? `${df(to)} ${toTime}` : df(to);
  return `${fromStr} → ${toStr}`;
};

const getPresetRange = (preset) => {
  const today = startOfToday();
  switch (preset) {
    case "today":
      return { from: today, to: today };
    case "yesterday": {
      const y = subDays(today, 1);
      return { from: y, to: y };
    }
    case "last7":
      return { from: subDays(today, 6), to: today };
    case "last30":
      return { from: subDays(today, 29), to: today };
    case "thisMonth":
      return { from: startOfMonth(today), to: endOfMonth(today) };
    case "prevMonth": {
      const p = subMonths(today, 1);
      return { from: startOfMonth(p), to: endOfMonth(p) };
    }
    default:
      return null;
  }
};

// `value` is the preset id; the label is looked up as dateRange.presets.<value>.
const PRESETS = [
  "today",
  "yesterday",
  "last7",
  "last30",
  "thisMonth",
  "prevMonth",
];

/* ─────────────────────── DateTimeRangePicker ──────────────────── */

const DateTimeRangePicker = forwardRef(
  (
    {
      value,
      onChange,
      // legacy individual props
      from: fromProp,
      to: toProp,
      onFromChange,
      onToChange,
      fromTime: fromTimeProp = "00:00",
      toTime: toTimeProp = "23:59",
      onFromTimeChange,
      onToTimeChange,
      // feature flags
      showTime = false,
      showPresets = true,
      // constraints
      blockedDates,
      disabledDates,
      minDate,
      maxDate,
      disableWeekends = false,
      // ui
      placeholder,
      label,
      required,
      disabled,
      error,
      helperText,
      className = "",
    },
    ref
  ) => {
    const t = useT("shell");
    const lang = useTranslation().i18n.language;
    const isRtl = lang === "ar";
    // Gregorian calendar + Western digits in both languages (see lib/i18n/format.js).
    const dfLocale = isRtl ? arSA : enGB;
    placeholder = placeholder ?? t("dateRange.placeholder");
    /* ── resolve value source (new value/onChange API preferred) ── */
    const from = value?.from ?? fromProp ?? null;
    const to = value?.to ?? toProp ?? null;
    const fromTime = value?.fromTime ?? fromTimeProp;
    const toTime = value?.toTime ?? toTimeProp;

    const emit = useCallback(
      (patch) => {
        const next = { from, to, fromTime, toTime, ...patch };
        onChange?.(next);
        if (patch.from !== undefined) onFromChange?.(patch.from);
        if (patch.to !== undefined) onToChange?.(patch.to);
        if (patch.fromTime !== undefined) onFromTimeChange?.(patch.fromTime);
        if (patch.toTime !== undefined) onToTimeChange?.(patch.toTime);
      },
      [
        from,
        to,
        fromTime,
        toTime,
        onChange,
        onFromChange,
        onToChange,
        onFromTimeChange,
        onToTimeChange,
      ]
    );

    /* ── local dialog state ── */
    const [open, setOpen] = useState(false);
    // const [timeEnabled, setTimeEnabled] = useState(showTime);

    /* ── draft state (only committed on OK) ── */
    const [draft, setDraft] = useState({ from, to, fromTime, toTime });

    // Sync draft when dialog opens
    const openDialog = () => {
      setDraft({ from, to, fromTime, toTime });
      // setTimeEnabled(showTime);
      setOpen(true);
    };

    const closeDialog = () => setOpen(false);

    const handleOk = () => {
      const result = {
        from: draft.from,
        to: draft.to,
        fromTime: showTime ? draft.fromTime : null,
        toTime: showTime ? draft.toTime : null,
        fromDateTime: draft.from
          ? `${format(draft.from, "yyyy-MM-dd")}T${
              showTime ? draft.fromTime : "00:00"
            }:00`
          : null,
        toDateTime: draft.to
          ? `${format(draft.to, "yyyy-MM-dd")}T${
              showTime ? draft.toTime : "23:59"
            }:00`
          : null,
      };
      console.log("📅 DateTimeRangePicker selected range:", result);
      emit({
        from: draft.from,
        to: draft.to,
        fromTime: draft.fromTime,
        toTime: draft.toTime,
      });
      setOpen(false);
    };

    /* ── disabled matchers for DayPicker ── */
    const disabledMatchers = useMemo(() => {
      const m = [];
      if (blockedDates || disabledDates) m.push(blockedDates ?? disabledDates);
      if (disableWeekends) m.push({ dayOfWeek: [0, 6] });
      if (minDate) m.push({ before: minDate });
      if (maxDate) m.push({ after: maxDate });
      return m;
    }, [blockedDates, disabledDates, disableWeekends, minDate, maxDate]);

    /* ── display value ── */
    const displayValue = useMemo(
      () => formatDisplay(from, to, fromTime, toTime, showTime, dfLocale),
      [from, to, fromTime, toTime, showTime, dfLocale]
    );

    /* ── validation ── */
    const validationError = useMemo(() => {
      if (error) return error;
      if (from && to && showTime) {
        const fd = format(from, "yyyy-MM-dd");
        const td = format(to, "yyyy-MM-dd");
        if (fd === td && toTime < fromTime)
          return t("dateRange.endBeforeStart");
      }
      return "";
    }, [from, to, fromTime, toTime, showTime, error, t]);

    /* ── imperative handle ── */
    useImperativeHandle(ref, () => ({
      getDateRange: () => ({ from, to }),
      getDateTimeRange: () => ({ from, to, fromTime, toTime }),
      getApiPayload: () => {
        if (!from || !to) return null;
        const fromDate = format(from, "yyyy-MM-dd");
        const toDate = format(to, "yyyy-MM-dd");
        if (!showTime) return { fromDate, toDate };
        return {
          fromDateTime: `${fromDate}T${fromTime}:00`,
          toDateTime: `${toDate}T${toTime}:00`,
        };
      },
    }));

    /* ── close on outside click ── */
    const dialogRef = useRef(null);
    useEffect(() => {
      if (!open) return;
      const handler = (e) => {
        if (dialogRef.current && !dialogRef.current.contains(e.target)) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, [open]);

    /* ── lock body scroll when open ── */
    useEffect(() => {
      document.body.style.overflow = open ? "hidden" : "";
      return () => {
        document.body.style.overflow = "";
      };
    }, [open]);

    return (
      <div className={className}>
        {/* label */}
        {label && (
          <label className="dtr-label">
            {label}
            {required && <span className="dtr-required">*</span>}
          </label>
        )}

        {/* trigger button */}
        <button
          type="button"
          disabled={disabled}
          aria-label={t("dateRange.select")}
          onClick={openDialog}
          className="dtr-trigger py-5 px-4"
        >
          <span className="dtr-trigger-text">
            {displayValue || (
              <span className="dtr-placeholder me-2">{placeholder}</span>
            )}
          </span>
          <Calendar size={16} className="dtr-trigger-icon" />
        </button>

        {/* validation / helper */}
        {validationError ? (
          <p className="dtr-error-text">{validationError}</p>
        ) : helperText ? (
          <p className="dtr-helper-text">{helperText}</p>
        ) : null}

        {/* ── modal overlay ── */}
        {open && (
          <div className="dtr-overlay" role="dialog" aria-modal="true">
            <div className="dtr-dialog" ref={dialogRef}>
              {/* header */}
              <div className="flex items-center justify-between px-5 py-4 bg-primary text-white shrink-0">
                <div className="dtr-dialog-title">
                  <Calendar size={18} />
                  <span>{t("dateRange.select")}</span>
                </div>
                <button
                  type="button"
                  onClick={closeDialog}
                  className="dtr-close-btn"
                  aria-label={t("common.close")}
                >
                  <X size={18} />
                </button>
              </div>

              {/* selected summary bar */}
              <div className="flex justify-end items-center gap-3 px-5 py-3 bg-gray-50 border-b border-gray-200 shrink-0">
                <div className="flex gap-2 items-center">
                  <span className="dtr-summary-label">
                    {t("dateRange.from")}
                  </span>
                  <span className="dtr-summary-value">
                    {draft.from ? (
                      <>
                        {format(draft.from, "dd MMM yyyy", {
                          locale: dfLocale,
                        })}
                        {showTime && (
                          <span className="dtr-summary-time">
                            {draft.fromTime}
                          </span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </span>
                </div>
                <ChevronRight
                  size={16}
                  className="dtr-summary-arrow rtl:rotate-180"
                />
                <div className="flex gap-2 items-center">
                  <span className="dtr-summary-label">{t("dateRange.to")}</span>
                  <span className="dtr-summary-value">
                    {draft.to ? (
                      <>
                        {format(draft.to, "dd MMM yyyy", { locale: dfLocale })}
                        {showTime && (
                          <span className="dtr-summary-time">
                            {draft.toTime}
                          </span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </span>
                </div>
              </div>

              {/* body */}
              <div className="dtr-dialog-body">
                {/* presets sidebar */}
                {showPresets && (
                  <div className="dtr-presets">
                    <p className="dtr-presets-title">
                      {t("dateRange.quickSelect")}
                    </p>
                    {PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        className="dtr-preset-btn"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            ...getPresetRange(p),
                          }))
                        }
                      >
                        {t(`dateRange.presets.${p}`)}
                      </button>
                    ))}
                  </div>
                )}

                {/* calendar */}
                <div className="dtr-calendar-wrap">
                  <DayPicker
                    mode="range"
                    selected={{ from: draft.from, to: draft.to }}
                    onSelect={(range) =>
                      setDraft((d) => ({
                        ...d,
                        from: range?.from ?? null,
                        to: range?.to ?? null,
                      }))
                    }
                    disabled={disabledMatchers}
                    numberOfMonths={2}
                    pagedNavigation
                    showOutsideDays
                    className="dtr-daypicker"
                    locale={dfLocale}
                    dir={isRtl ? "rtl" : "ltr"}
                  />
                </div>
              </div>

              {/* time row (optional) */}
              {showTime && (
                <div className="dtr-time-section">
                  <div className="dtr-time-inputs">
                    <div className="dtr-time-field">
                      <label className="dtr-time-label">
                        {t("dateRange.startTime")}
                      </label>
                      <input
                        type="time"
                        value={draft.fromTime}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, fromTime: e.target.value }))
                        }
                        className="dtr-time-input"
                      />
                    </div>
                    <div className="dtr-time-field">
                      <label className="dtr-time-label">
                        {t("dateRange.endTime")}
                      </label>
                      <input
                        type="time"
                        value={draft.toTime}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, toTime: e.target.value }))
                        }
                        className="dtr-time-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* footer */}
              <div className="dtr-dialog-footer">
                <button
                  type="button"
                  className="dtr-btn-clear"
                  onClick={() =>
                    setDraft({
                      from: null,
                      to: null,
                      fromTime: "00:00",
                      toTime: "23:59",
                    })
                  }
                >
                  {t("dateRange.clear")}
                </button>
                <div className="dtr-footer-right">
                  <button
                    type="button"
                    className="dtr-btn-cancel"
                    onClick={closeDialog}
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="button"
                    className="h-9 px-5 border-0 rounded-md bg-red-600 text-[0.8125rem] font-semibold text-white cursor-pointer transition-all duration-150 active:scale-95 hover:opacity-90"
                    onClick={handleOk}
                  >
                    {t("dateRange.apply")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

DateTimeRangePicker.displayName = "DateTimeRangePicker";
export default React.memo(DateTimeRangePicker);

// use case
{
  /* <DateTimeRangePicker
  value={range}
  onChange={(selectedRange) => {
    console.log("Selected range:", selectedRange);
  }}
  showTime={false}
  showPresets={true}
  placeholder="Select date & time range"
/>; */
}
