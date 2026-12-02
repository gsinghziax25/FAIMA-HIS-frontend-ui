"use client";

/**
 * Patient identification wristband, 250 x 25 mm (long narrow band, adhesive/blank tail at the end).
 * Joint Commission NPSG.01.01.01: full name + a second identifier (MRN and DOB) on the band, MRN as Code 128.
 * The allergy box is a write-in field (the patient DTO carries no structured allergy flag yet).
 *
 * Props
 *  - patient    patient DTO of GET api/Patient/{id}
 *  - entityName facility name (not printed on the band face; kept for symmetry with the other artefacts)
 *  - language   'en' | 'ar' | 'both'
 */
import React from "react";
import Barcode128 from "./Barcode128";
import { usePrintText } from "./usePrintText";
import { ageText, displayNames, formatDate, genderKey, mrnOf } from "./printUtils";

export default function Wristband({ patient, language = "both" }) {
  const p = usePrintText(language);
  const names = displayNames(patient, language);
  const mrn = mrnOf(patient);
  const age = ageText(patient);
  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <div className="pp-root" dir={dir}>
      <div className="pp-band">
        <div className="pp-band-main">
          <div className="pp-band-name">
            {names.showEn && <div className="pp-n-en pp-ellipsis">{names.en}</div>}
            {names.showAr && <div className="pp-n-ar pp-ar pp-ellipsis" dir="rtl" lang="ar">{names.ar}</div>}
            <div className="pp-ids">
              <span><b>{p.text("mrn")}:</b> <bdi>{mrn}</bdi></span>
              <span><b>{p.text("dobShort")}:</b> <bdi>{formatDate(patient?.dob)}</bdi></span>
              <span>
                <b>{p.text("sex")}:</b> {p.text(`gender.${genderKey(patient?.gender)}`)}
                {age ? <> <bdi>({age})</bdi></> : null}
              </span>
            </div>
          </div>
          <div className="pp-band-clin">
            <div className="pp-blood">
              {p.text("bloodGroup")}: <bdi>{patient?.bloodGroup || "____"}</bdi>
            </div>
            <div>{p.text("band.allergies")}</div>
            <div className="pp-line" />
          </div>
          <div className="pp-band-code">
            <Barcode128 value={mrn} heightMm={13} />
            <div className="pp-mrn"><bdi>{mrn}</bdi></div>
          </div>
        </div>
        <div className="pp-band-tail">{p.text("band.tail")}</div>
      </div>
    </div>
  );
}
