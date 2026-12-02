"use client";

/**
 * Patient ID card, CR80 / ISO 7810 ID-1 (85.6 x 54 mm). Page 1 = front, page 2 = back.
 * Front: photo, full name EN + AR, MRN as Code 128 + QR (HL7 FHIR Patient.identifier), DOB, sex, facility.
 * Back: emergency contact and instructions.
 *
 * Props
 *  - patient    patient DTO of GET api/Patient/{id} (patientName, patientMiddleName, grandfatherName, patientLastName,
 *               patientNameArabic, dob, gender, mrnNumber, patientImageUrl, emergencyContact*, ...)
 *  - entityName facility name printed on the card
 *  - language   'en' | 'ar' | 'both'
 */
import React from "react";
import { QRCode } from "react-qr-code";
import Barcode128 from "./Barcode128";
import { usePrintText } from "./usePrintText";
import { displayNames, formatDate, genderKey, mrnOf, phoneText } from "./printUtils";

export default function PatientCard({ patient, entityName = "", language = "both" }) {
  const p = usePrintText(language);
  const names = displayNames(patient, language);
  const mrn = mrnOf(patient);
  const initials = (names.en || names.ar || "?").trim().charAt(0).toUpperCase();
  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <div className="pp-root" dir={dir}>
      {/* ---------------- FRONT ---------------- */}
      <div className="pp-card-side">
        <div className="pp-card-head">
          <span className="pp-entity pp-ellipsis">{entityName}</span>
          <span className="pp-kind">{p.text("card.title")}</span>
        </div>
        <div className="pp-card-main">
          <div className="pp-photo pp-card-photo">
            {patient?.patientImageUrl ? <img src={patient.patientImageUrl} alt="" /> : initials}
          </div>
          <div className="pp-card-id">
            {names.showEn && <div className="pp-card-name">{names.en}</div>}
            {names.showAr && <div className="pp-card-name-ar pp-ar" dir="rtl" lang="ar">{names.ar}</div>}
            <div className="pp-card-meta">
              <div>
                <b>{p.text("dobShort")}:</b> <bdi>{formatDate(patient?.dob)}</bdi>
              </div>
              <div>
                <b>{p.text("sex")}:</b> {p.text(`gender.${genderKey(patient?.gender)}`)}
                {patient?.bloodGroup ? <> &nbsp;<b>{p.text("bloodShort")}:</b> <bdi>{patient.bloodGroup}</bdi></> : null}
              </div>
            </div>
          </div>
        </div>
        <div className="pp-card-foot">
          <div className="pp-card-code">
            <Barcode128 value={mrn} heightMm={8} />
            <div className="pp-card-mrn"><bdi>{mrn}</bdi></div>
          </div>
          <div className="pp-card-qr">{mrn ? <QRCode value={mrn} size={128} level="M" /> : null}</div>
        </div>
      </div>

      {/* ---------------- BACK ---------------- */}
      <div className="pp-card-side">
        <div className="pp-card-head">
          <span className="pp-entity pp-ellipsis">{entityName}</span>
          <span className="pp-kind">{p.text("card.backTitle")}</span>
        </div>
        <div className="pp-card-back-body">
          <div>
            <h4>{p.text("card.emergencyContact")}</h4>
            {patient?.emergencyContactPerson || patient?.emergencyContactNumber ? (
              <>
                <div className="pp-row">
                  <b>{patient?.emergencyContactPerson}</b>
                  {patient?.emergencyContactRelationship ? <span>{patient.emergencyContactRelationship}</span> : null}
                </div>
                <div><bdi>{phoneText("", patient?.emergencyContactNumber)}</bdi></div>
              </>
            ) : (
              <div className="pp-muted">{p.text("card.noEmergencyContact")}</div>
            )}
          </div>
          <div className="pp-instr">
            <div>{p.text("card.instructions")}</div>
            <div style={{ marginTop: "1mm" }}>{p.text("card.ifFound", { entity: entityName })}</div>
          </div>
        </div>
        <div className="pp-card-strip">
          <bdi>{mrn}</bdi>
        </div>
      </div>
    </div>
  );
}
