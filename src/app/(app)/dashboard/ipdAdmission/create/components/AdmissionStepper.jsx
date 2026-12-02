"use client";
import { FiCheck, FiAlertCircle } from "react-icons/fi";

export default function AdmissionStepper({ steps, activeIndex, completed, errorSteps, onSelect }) {
  return (
    <nav
      aria-label="Admission steps"
      className="shrink-0 border-b border-gray-200 p-4 md:sticky md:top-20 md:w-72 md:self-start md:border-b-0 md:border-e md:p-6"
    >
      <ol className="flex gap-4 overflow-x-auto md:block">
        {steps.map((step, i) => {
          const isActive = i === activeIndex;
          const hasError = errorSteps.has(i) && !isActive;
          const isDone = completed.has(i) && !hasError && !isActive;
          const isLast = i === steps.length - 1;

          const circle = isActive
            ? "bg-(--primary-red) text-white"
            : hasError
            ? "bg-red-100 text-red-600"
            : isDone
            ? "bg-green-600 text-white"
            : "bg-gray-100 text-gray-500 border border-gray-200";

          return (
            <li key={step.id} className="relative shrink-0 md:pb-7 md:last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute start-[15px] top-9 bottom-0 hidden w-0.5 md:block ${
                    isDone ? "bg-green-500" : "bg-gray-200"
                  }`}
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={isActive ? "step" : undefined}
                className="flex w-full cursor-pointer items-start gap-3 text-start"
              >
                <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ring-4 ring-white ${circle}`}>
                  {hasError ? <FiAlertCircle /> : isDone ? <FiCheck /> : i + 1}
                </span>
                <span className="min-w-0 pt-0.5">
                  <span
                    className={`block whitespace-nowrap text-sm font-semibold md:whitespace-normal ${
                      isActive ? "text-(--primary-red)" : hasError ? "text-red-600" : "text-gray-800"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="hidden text-xs text-gray-500 md:block">{step.subtitle}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}