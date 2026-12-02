"use client";

/**
 * Patient / specimen label, 50 x 25 mm (CAP / ISO 15189 practice: two identifiers + machine-readable Code 128).
 * Prints `copies` identical labels, one per page (label-printer roll).
 *
 * Props
 *  - patient  patient DTO of GET api/Patient/{id}
 *  - language 'en' | 'ar' | 'both'
 *  - copies   number of labels, default 1
 *  - entityName accepted for a uniform prop contract; not printed (no room on a 50 x 25 mm label)
 */
import React from "react";
import Barcode128 from "./Barcode128";
import { usePrintText } from "./usePrintText";
import { displayNames, formatDate, genderShort, mrnOf } from "./printUtils";

export default function PatientLabel({ patient, language = "both", copies = 1 }) {
  const p = usePrintText(language);
  const names = displayNames(patient, language);
  const mrn = mrnOf(patient);
  const n = Math.max(1, Math.min(Number(copies) || 1, 50));
  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <div className="pp-root" dir={dir}>
      {Array.from({ length: n }).map((_, i) => (
        <div className="pp-label" key={i}>
          {names.showEn && <div className="pp-l-en">{names.en}</div>}
          {names.showAr && <div className="pp-l-ar pp-ar pp-ellipsis" dir="rtl" lang="ar">{names.ar}</div>}
          <div className="pp-l-ids">
            <span><b>{p.text("dobShort")}</b> <bdi>{formatDate(patient?.dob)}</bdi></span>
            <span><bdi>{genderShort(patient?.gender)}</bdi></span>
          </div>
          <div className="pp-l-code">
            <Barcode128 value={mrn} heightMm={7.5} />
            <div className="pp-l-mrn"><bdi>{mrn}</bdi></div>
          </div>
        </div>
      ))}
    </div>
  );
}
