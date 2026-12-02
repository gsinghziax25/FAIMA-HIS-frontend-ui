"use client";

// Step indicator + completeness bar for the registration wizard.
// Props: { steps: string[], current: string, completed: string[], onSelect(step), invalid?: string[] }
// A step is reachable when every step before it is completed (so required data is never skipped);
// completed steps can always be revisited.

import { Check } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

export default function RegistrationStepper({ steps, current, completed = [], invalid = [], onSelect }) {
  const t = useT("patient");
  const currentIndex = steps.indexOf(current);
  const reachable = (index) => steps.slice(0, index).every((s) => completed.includes(s));
  const percent = Math.round((completed.filter((s) => steps.includes(s)).length / steps.length) * 100);

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
        <span>
          {t("registration.stepper.stepOf", { current: currentIndex + 1, total: steps.length })}
        </span>
        <span>{t("registration.stepper.complete", { percent })}</span>
      </div>
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-gray-200" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>

      <ol className="flex flex-wrap gap-2">
        {steps.map((step, index) => {
          const done = completed.includes(step);
          const active = step === current;
          const bad = invalid.includes(step);
          const canGo = done || active || reachable(index);
          return (
            <li key={step}>
              <button
                type="button"
                disabled={!canGo}
                onClick={() => onSelect(step)}
                aria-current={active ? "step" : undefined}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  active
                    ? "border-primary bg-primary text-white"
                    : bad
                    ? "border-red-300 bg-red-50 text-red-700"
                    : done
                    ? "border-green-300 bg-green-50 text-green-800"
                    : "border-gray-200 bg-white text-gray-500"
                } ${canGo ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold ${
                    active ? "bg-white/25" : done ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {done && !active ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                {t(`registration.steps.${step}`)}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
