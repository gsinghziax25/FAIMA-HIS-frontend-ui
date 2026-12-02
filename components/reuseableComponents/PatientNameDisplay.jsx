"use client";

import React from "react";

// Shared inline Arabic-name sub-line, used wherever a patient's name is
// displayed across the app (list rows, cards, headers, modal titles) so the
// Arabic name renders consistently without every screen reinventing the
// same markup/RTL handling.
//
// `dark` switches to a lighter/white-tinted sub-line for use on colored
// headers (e.g. the blue modal headers used across ED/IPD panels).
const PatientNameDisplay = ({ name, nameArabic, dark = false, nameClassName = "", className = "" }) => (
  <div className={className}>
    <div className={nameClassName}>{name}</div>
    {nameArabic && (
      <div dir="rtl" className={`text-sm text-start ${dark ? "text-white/70" : "text-gray-500"}`}>
        {nameArabic}
      </div>
    )}
  </div>
);

// Joins first/middle/last Arabic name parts the same way everywhere,
// skipping any that are empty.
export const composeArabicName = (first, middle, last) =>
  [first, middle, last].filter(Boolean).join(" ") || null;

export default PatientNameDisplay;
