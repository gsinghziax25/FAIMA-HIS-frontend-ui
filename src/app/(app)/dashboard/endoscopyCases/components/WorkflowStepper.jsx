"use client";

import React from "react";
import { FiCheck } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import { enumLabel } from "../constants";

const STEPS = ["Scheduled", "InProgress", "Recovery", "Completed"];

// Lifecycle strip: Scheduled -> In progress -> Recovery -> Completed (a cancelled case shows none active).
const WorkflowStepper = ({ status }) => {
  const t = useT("opd");
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex flex-wrap items-center gap-2 mb-6" aria-label={t("endoscopy.detail.stepperLabel")}>
      {STEPS.map((step, idx) => {
        const done = current > idx || status === "Completed";
        const active = current === idx && status !== "Completed";
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                done
                  ? "bg-green-50 text-green-700 border-green-200"
                  : active
                  ? "bg-red-50 text-(--primary-red) border-red-200"
                  : "bg-gray-50 text-gray-400 border-gray-200"
              }`}
            >
              {done && <FiCheck className="w-3.5 h-3.5" />}
              {enumLabel(t, "status", step)}
            </span>
            {idx < STEPS.length - 1 && <span className="w-5 h-px bg-gray-300" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
};

export default WorkflowStepper;
