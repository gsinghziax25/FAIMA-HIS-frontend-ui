"use client";

/**
 * Printable patient registration summary (A4), bilingual, with signature lines.
 *
 * Props
 *  - patient    patient DTO of GET api/Patient/{id}
 *  - entityName facility name (header)
 *  - language   'en' | 'ar' | 'both'
 *  - addresses  optional PatientAddressDTO[] (address1..5, areaName, cityName, stateName, countryName, postCode, addressType 0|1)
 *  - coverages  optional PatientCoverage[] (priority, payerName, planName, policyNumber, memberId, validFrom, validTo)
 *  - consents   optional PatientConsent[] (consentType, granted, capturedOn, withdrawnOn, method)
 */
import React from "react";
import { usePrintText } from "./usePrintText";
import { DocHeader, KV, PrintedFooter, Section } from "./PrintDocParts";
import { addressLine, ageText, fullNameAr, fullNameEn, formatDate, genderKey, mrnOf, phoneText } from "./printUtils";

const MARITAL = { 0: "single", 1: "married", 2: "divorced", 3: "widowed" };

export default function RegistrationFormPrint({ patient, entityName = "", language = "both", addresses = [], coverages = [], consents = [] }) {
  const p = usePrintText(language);
  const mrn = mrnOf(patient);
  const dir = language === "ar" ? "rtl" : "ltr";
  const L = (k) => p.bi(`form.${k}`);
  const age = ageText(patient);
  const hasGuardian = !!(patient?.guardianName || patient?.guardianRelationship || patient?.guardianIdNumber || patient?.guardianContactNumber);
  const addrList = (addresses || []).filter((a) => a && !a.isDelete);
  const covList = (coverages || []).filter((c) => c && !c.isDelete);
  const consentList = (consents || []).filter((c) => c && !c.isDelete);
  const idTypeText = patient?.idType ? p.text(`idType.${patient.idType}`) : "";

  return (
    <div className="pp-root pp-a4" dir={dir}>
      <div className="pp-page">
        <DocHeader entityName={entityName} title={p.text("form.title")} mrn={mrn} />

        <Section title={L("sections.identity")}>
          <div className="pp-grid">
            <KV span2 label={L("fullNameEn")} value={fullNameEn(patient)} />
            <KV span2 label={L("fullNameAr")} value={<span className="pp-ar" dir="rtl" lang="ar">{fullNameAr(patient)}</span>} />
            <KV label={L("mrn")} value={<bdi>{mrn}</bdi>} />
            <KV label={L("idType")} value={idTypeText} />
            <KV label={L("idNumber")} value={<bdi>{patient?.nationalIdOrPassport}</bdi>} />
            <KV label={L("idExpiry")} value={<bdi>{formatDate(patient?.idExpiryDate)}</bdi>} />
            <KV label={L("nationality")} value={patient?.nationalityName} />
            <KV label={L("residency")} value={patient?.residencyName} />
          </div>
        </Section>

        <Section title={L("sections.demographics")}>
          <div className="pp-grid pp-cols3">
            <KV label={L("dob")} value={<bdi>{formatDate(patient?.dob)}</bdi>} />
            <KV label={L("age")} value={<bdi>{age}</bdi>} />
            <KV label={L("sex")} value={p.text(`gender.${genderKey(patient?.gender)}`)} />
            <KV label={L("maritalStatus")} value={MARITAL[patient?.maritalStatus] ? p.text(`marital.${MARITAL[patient.maritalStatus]}`) : ""} />
            <KV label={L("religion")} value={patient?.religion} />
            <KV label={L("bloodGroup")} value={<bdi>{patient?.bloodGroup}</bdi>} />
            <KV label={L("category")} value={patient?.patientCategory ? p.text(`category.${patient.patientCategory}`) : ""} />
          </div>
        </Section>

        <Section title={L("sections.contact")}>
          <div className="pp-grid">
            <KV label={L("mobile")} value={<bdi>{phoneText(patient?.contactCountryCode, patient?.contactNumber)}</bdi>} />
            <KV label={L("contactOwnership")} value={patient?.contactOwnership ? p.text(`ownership.${patient.contactOwnership}`) : ""} />
            <KV label={L("email")} value={<bdi>{patient?.emailId}</bdi>} />
            <KV label={L("city")} value={patient?.cityLocal} />
          </div>
        </Section>

        <Section title={L("sections.address")}>
          {addrList.length > 0 ? (
            <table className="pp-table">
              <thead>
                <tr>
                  <th style={{ width: "26%" }}>{L("addressType")}</th>
                  <th>{L("address")}</th>
                </tr>
              </thead>
              <tbody>
                {addrList.map((a, i) => (
                  <tr key={a.id || i}>
                    <td>{p.text(`addressType.${Number(a.addressType) === 1 ? "permanent" : "correspondence"}`)}</td>
                    <td>{addressLine(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="pp-grid"><KV span2 label={L("address")} value="" /></div>
          )}
        </Section>

        <Section title={L("sections.coverage")}>
          {covList.length > 0 ? (
            <table className="pp-table">
              <thead>
                <tr>
                  <th>{L("coveragePriority")}</th>
                  <th>{L("payer")}</th>
                  <th>{L("plan")}</th>
                  <th>{L("policyNo")}</th>
                  <th>{L("memberId")}</th>
                  <th>{L("validTo")}</th>
                </tr>
              </thead>
              <tbody>
                {covList.map((c, i) => (
                  <tr key={c.id || i}>
                    <td><bdi>{c.priority}</bdi></td>
                    <td>{c.payerName}</td>
                    <td>{c.planName}</td>
                    <td><bdi>{c.policyNumber}</bdi></td>
                    <td><bdi>{c.memberId}</bdi></td>
                    <td><bdi>{formatDate(c.validTo)}</bdi></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="pp-muted" style={{ marginTop: "2mm" }}>{p.text("form.noCoverage")}</div>
          )}
        </Section>

        {hasGuardian && (
          <Section title={L("sections.guardian")}>
            <div className="pp-grid">
              <KV label={L("guardianName")} value={patient?.guardianName} />
              <KV label={L("guardianRelationship")} value={patient?.guardianRelationship} />
              <KV label={L("guardianId")} value={<bdi>{patient?.guardianIdNumber}</bdi>} />
              <KV label={L("guardianContact")} value={<bdi>{patient?.guardianContactNumber}</bdi>} />
            </div>
          </Section>
        )}

        <Section title={L("sections.emergency")}>
          <div className="pp-grid pp-cols3">
            <KV label={L("emergencyName")} value={patient?.emergencyContactPerson} />
            <KV label={L("emergencyRelationship")} value={patient?.emergencyContactRelationship} />
            <KV label={L("emergencyPhone")} value={<bdi>{patient?.emergencyContactNumber}</bdi>} />
          </div>
        </Section>

        {consentList.length > 0 && (
          <Section title={L("sections.consents")}>
            <table className="pp-table">
              <thead>
                <tr>
                  <th>{L("consentType")}</th>
                  <th>{L("consentDecision")}</th>
                  <th>{L("consentDate")}</th>
                </tr>
              </thead>
              <tbody>
                {consentList.map((c, i) => {
                  const withdrawn = !!c.withdrawnOn;
                  return (
                    <tr key={c.id || i}>
                      <td>{p.text(`consentType.${c.consentType}`)}</td>
                      <td>{withdrawn ? p.text("form.withdrawn") : c.granted ? p.text("form.granted") : p.text("form.declined")}</td>
                      <td><bdi>{formatDate(withdrawn ? c.withdrawnOn : c.capturedOn)}</bdi></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Section>
        )}

        <div className="pp-sign-row">
          <div className="pp-sign">
            <div>{L("signPatient")}</div>
            <div className="pp-date">{L("date")}: ____ / ____ / ________</div>
          </div>
          <div className="pp-sign">
            <div>{L("signStaff")}</div>
            <div className="pp-date">{L("date")}: ____ / ____ / ________</div>
          </div>
        </div>

        <PrintedFooter left={`${entityName} - ${mrn}`} printedByLabel={p.text("form.printedOn")} />
      </div>
    </div>
  );
}
