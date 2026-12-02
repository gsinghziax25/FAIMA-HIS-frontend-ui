"use client";

// Date of birth with a Gregorian / Hijri (Umm al-Qura) entry toggle.
// Props: { value: "yyyy-mm-dd" Gregorian ISO | "", onChange(iso), error?: {message}, required? }
// The stored value is always the Gregorian ISO date, so age, the API and every other screen are unaffected.

import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import {
  HIJRI_MONTHS,
  gregorianToHijri,
  hijriMonthLength,
  hijriSupported,
  hijriToGregorian,
  isoToUtcDate,
  utcDateToIso,
} from "./hijri";

const selectClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-primary text-sm";

export const MIN_DOB = "1906-01-01";

export default function DobField({
  value,
  onChange,
  calendarMode = "gregorian",
  onCalendarModeChange,
  error,
  required = true,
  labelAdornment,
}) {
  const t = useT("patient");
  const { direction } = useDirection();
  const lang = direction === "rtl" ? "ar" : "en";
  const canHijri = useMemo(() => hijriSupported(), []);
  const [mode, setMode] = useState("gregorian");
  useEffect(() => {
    setMode(canHijri && calendarMode === "hijri" ? "hijri" : "gregorian");
  }, [calendarMode, canHijri]);
  const [hijri, setHijri] = useState({ year: "", month: "", day: "" });

  const today = new Date();
  const todayIso = utcDateToIso(
    new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()))
  );
  const currentHijriYear = useMemo(
    () => gregorianToHijri(todayIso)?.year ?? 1447,
    [todayIso]
  );

  // Keep the Hijri selects in step with a value that was set from outside (edit mode, Gregorian entry).
  useEffect(() => {
    if (!value) {
      setHijri({ year: "", month: "", day: "" });
      return;
    }
    const h = canHijri ? gregorianToHijri(value) : null;
    if (h) setHijri(h);
  }, [value, canHijri]);

  const equivalent = (() => {
    if (!value || !canHijri) return null;
    if (mode === "hijri") {
      const d = isoToUtcDate(value);
      return d
        ? d.toLocaleDateString(
            lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB",
            { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }
          )
        : null;
    }
    const h = gregorianToHijri(value);
    return h ? `${h.day} ${HIJRI_MONTHS[lang][h.month - 1]} ${h.year}` : null;
  })();

  const applyHijri = (next) => {
    setHijri(next);
    if (!next.year || !next.month || !next.day) return;
    const maxDay = hijriMonthLength(next.year, next.month);
    const day = Math.min(next.day, maxDay);
    const g = hijriToGregorian(next.year, next.month, day);
    const iso = utcDateToIso(g);
    onChange(iso);
  };

  const firstHijriYear = canHijri ? gregorianToHijri(MIN_DOB).year : currentHijriYear;
  const years = Array.from(
    { length: currentHijriYear - firstHijriYear + 1 },
    (_, i) => currentHijriYear - i
  );
  const maxDay =
    hijri.year && hijri.month ? hijriMonthLength(hijri.year, hijri.month) : 30;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="block font-medium md:text-sm lg:text-base">
          {t("form.fields.dob")}
          {required && <span className="text-red-500">*</span>}
          {labelAdornment}
        </label>
        {canHijri && (
          <div className="inline-flex rounded-md border border-gray-300 overflow-hidden text-xs">
            {["gregorian", "hijri"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  onCalendarModeChange?.(m);
                }}
                className={`px-2 py-1 ${
                  mode === m
                    ? "bg-primary text-white"
                    : "bg-white text-gray-600"
                }`}
              >
                {t(`registration.dob.${m}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "gregorian" ? (
        <input
          type="date"
          value={value || ""}
          min={MIN_DOB}
          max={todayIso}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-primary"
        />
      ) : (
        <div className="grid grid-cols-3 gap-2" dir="ltr">
          <select
            className={selectClass}
            value={hijri.day || ""}
            onChange={(e) =>
              applyHijri({ ...hijri, day: Number(e.target.value) })
            }
          >
            <option value="">{t("registration.dob.day")}</option>
            {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={hijri.month || ""}
            onChange={(e) =>
              applyHijri({ ...hijri, month: Number(e.target.value) })
            }
          >
            <option value="">{t("registration.dob.month")}</option>
            {HIJRI_MONTHS[lang].map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            className={selectClass}
            value={hijri.year || ""}
            onChange={(e) =>
              applyHijri({ ...hijri, year: Number(e.target.value) })
            }
          >
            <option value="">{t("registration.dob.year")}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      )}

      {equivalent && (
        <p className="mt-1 text-xs text-gray-500">
          {t(
            mode === "hijri"
              ? "registration.dob.gregorianEquivalent"
              : "registration.dob.hijriEquivalent"
          )}
          : <bdi>{equivalent}</bdi>
        </p>
      )}
      {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  );
}
