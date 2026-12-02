"use client";

import React from "react";
import {
  FiClipboard,
  FiCheckCircle,
  FiShield,
  FiUser,
  FiClock,
  FiAlertCircle,
} from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

export const CHART_SECTIONS = [
  {
    id: "problems",
    label: "Problem List",
    icon: <FiClipboard className="w-4 h-4" />,
  },
  {
    id: "medications",
    label: "Current Medications",
    icon: <FiCheckCircle className="w-4 h-4" />,
  },
  {
    id: "immunizations",
    label: "Immunizations",
    icon: <FiShield className="w-4 h-4" />,
  },
  {
    id: "medicalHistory",
    label: "Medical & Surgical History",
    icon: <FiClipboard className="w-4 h-4" />,
  },
  {
    id: "allergies",
    label: "Allergies",
    icon: <FiAlertCircle className="w-4 h-4" />,
  },
  {
    id: "familyHistory",
    label: "Family History",
    icon: <FiUser className="w-4 h-4" />,
  },
  {
    id: "socialHistory",
    label: "Social History",
    icon: <FiUser className="w-4 h-4" />,
  },
  {
    id: "encounters",
    label: "Encounter History",
    icon: <FiClock className="w-4 h-4" />,
  },
];

const ChartNavigator = ({ activeSection, onSelect }) => {
  const t = useT("chart");

  return (
    <nav
      aria-label={t("chartNav.ariaLabel")}
      className="shrink-0 md:w-64 border-b md:border-b-0 md:border-e border-gray-300 md:sticky md:top-20 md:self-start bg-white"
    >
      <ul className="flex flex-col gap-0.5 p-2">
        {CHART_SECTIONS.map((section) => {
          const isActive = section.id === activeSection;

          return (
            <li key={section.id}>
              <button
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelect(section.id)}
                className={`w-full flex items-center gap-2.5 rounded-md border-s-4 ps-2.5 pe-3 py-2.5 text-sm font-medium text-start transition cursor-pointer ${
                  isActive
                    ? "border-(--primary-red) bg-red-50 text-(--primary-red)"
                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-(--primary-red)"
                }`}
              >
                {section.icon}

                <span className="truncate">{t(`chartNav.sections.${section.id}`, {
                    defaultValue: section.label,
                  })}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default ChartNavigator;
