"use client";

import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  DURATION_TYPES,
  DURATION_UNITS,
  MAX_FIXED_DAYS,
  MAX_REFILLS,
  type DurationFields,
  type QuickPick,
} from "./rxDuration";

const controlClass =
  "h-7 rounded border bg-slate-50 px-1.5 text-xs text-slate-900 outline-none focus:border-slate-300 focus:bg-white";

type DurationInputProps = {
  value: DurationFields;
  quickPicks: QuickPick[];
  onChange: (patch: Partial<DurationFields>) => void;
  /** Message key under rxDuration.errors (e.g. "required"); the field is highlighted red. */
  error?: string | null;
  /** Soft (amber) highlight, e.g. a favourite whose saved duration could not be mapped. */
  highlight?: boolean;
};

/**
 * Structured prescription duration: type (Fixed / Until finished / Ongoing / PRN); for Fixed a
 * number + unit (Days / Weeks / Months) with the OPD_DurationMaster entries offered as quick picks.
 * Nothing is pre-selected - the doctor has to choose.
 */
export default function DurationInput({
  value,
  quickPicks,
  onChange,
  error,
  highlight,
}: DurationInputProps) {
  const t = useT("opd");
  const isFixed = (value.durationType || "Fixed") === "Fixed";
  const borderClass = error
    ? "border-red-400"
    : highlight
      ? "border-amber-400"
      : "border-slate-200";

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1">
        <select
          value={value.durationType || "Fixed"}
          aria-label={t("rxDuration.typeAria")}
          onChange={(event) =>
            onChange({
              durationType: event.target.value,
              // Non-fixed types carry no number/unit/quick-pick
              ...(event.target.value === "Fixed"
                ? {}
                : { durationValue: "", durationUnit: "Days", duration: "" }),
            })
          }
          className={`${controlClass} ${isFixed ? "w-17" : "w-full"} ${borderClass}`}
        >
          {DURATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`rxDuration.types.${keySlug(type)}`)}
            </option>
          ))}
        </select>
        {isFixed && (
          <>
            <input
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={value.durationValue}
              aria-label={t("rxDuration.valueAria")}
              placeholder={t("rxDuration.valuePlaceholder")}
              onChange={(event) =>
                onChange({
                  durationValue: event.target.value,
                  duration: "", // manual edit detaches the master quick-pick
                })
              }
              className={`${controlClass} w-12 text-center ${borderClass}`}
            />
            <select
              value={value.durationUnit || "Days"}
              aria-label={t("rxDuration.unitAria")}
              onChange={(event) =>
                onChange({ durationUnit: event.target.value, duration: "" })
              }
              className={`${controlClass} flex-1 ${borderClass}`}
            >
              {DURATION_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {t(`rxDuration.units.${keySlug(unit)}`)}
                </option>
              ))}
            </select>
          </>
        )}
      </div>

      {isFixed && quickPicks.length > 0 && (
        <select
          value={value.duration || ""}
          aria-label={t("rxDuration.quickPickAria")}
          onChange={(event) => {
            const pick = quickPicks.find((p) => p.id === event.target.value);
            if (!pick) return;
            onChange({
              duration: pick.id,
              durationType: "Fixed",
              durationValue: String(pick.value),
              durationUnit: pick.unit,
            });
          }}
          className={`${controlClass} w-full border-slate-200 text-slate-600`}
        >
          <option value="">{t("rxDuration.quickPick")}</option>
          {quickPicks.map((pick) => (
            <option key={pick.id} value={pick.id}>
              {pick.label}
            </option>
          ))}
        </select>
      )}

      {error ? (
        <p className="text-[10px] leading-tight text-red-600" role="alert">
          {t(`rxDuration.errors.${error}`, { max: MAX_FIXED_DAYS })}
        </p>
      ) : highlight ? (
        <p className="text-[10px] leading-tight text-amber-700">
          {t("rxDuration.chooseHint")}
        </p>
      ) : null}
    </div>
  );
}

type DispenseInputProps = {
  quantity: string;
  refills: string;
  /** True while the quantity is the auto-suggested one (not typed by the doctor). */
  isAuto: boolean;
  /** Tooltip explaining the auto-suggestion, when there is one. */
  autoTitle?: string;
  onQuantityChange: (value: string) => void;
  onRefillsChange: (value: string) => void;
};

/** "Dispense quantity" (auto-suggested, editable) + "Refills" (0-11, optional). */
export function DispenseInput({
  quantity,
  refills,
  isAuto,
  autoTitle,
  onQuantityChange,
  onRefillsChange,
}: DispenseInputProps) {
  const t = useT("opd");
  return (
    <div className="flex items-start gap-1.5">
      <label className="flex flex-col gap-0.5">
        <span className="text-[10px] font-semibold leading-none text-slate-500">
          {t("rxDuration.quantity")}
        </span>
        <input
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          value={quantity}
          title={isAuto ? autoTitle : undefined}
          aria-label={t("rxDuration.quantity")}
          placeholder={t("rxDuration.quantityPlaceholder")}
          onChange={(event) => onQuantityChange(event.target.value)}
          className={`${controlClass} w-14 text-center ${isAuto ? "border-sky-300" : "border-slate-200"}`}
        />
      </label>
      <label className="flex flex-col gap-0.5">
        <span className="text-[10px] font-semibold leading-none text-slate-500">
          {t("rxDuration.refills")}
        </span>
        <input
          type="number"
          min={0}
          max={MAX_REFILLS}
          step={1}
          inputMode="numeric"
          value={refills}
          title={t("rxDuration.refillsTitle", { max: MAX_REFILLS })}
          aria-label={t("rxDuration.refills")}
          onChange={(event) => onRefillsChange(event.target.value)}
          className={`${controlClass} w-12 text-center border-slate-200`}
        />
      </label>
    </div>
  );
}
