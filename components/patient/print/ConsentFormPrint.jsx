"use client";

/**
 * Printable consent form (A4), bilingual, with signature + date lines. The legal wording is NOT generated here:
 * it is passed in, so the facility's approved text (and its version) is what the patient signs.
 *
 * Props
 *  - patient     patient DTO of GET api/Patient/{id}
 *  - entityName  facility name (header)
 *  - language    'en' | 'ar' | 'both'
 *  - forms       optional array of { title, text, version } to print several consent forms in one job
 *                (title / text are a string or { en, ar }; each form starts on a new page)
 *  - noticeTitle / noticeText / version   single-form shorthand for the same thing
 * With no text at all the form shows a warning instead of inventing legal wording.
 */
import React from "react";
import { usePrintText } from "./usePrintText";
import { DocHeader, KV, PrintedFooter, Section } from "./PrintDocParts";
import { fullNameAr, fullNameEn, formatDate, mrnOf } from "./printUtils";

const pick = (value, lng) => {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  return value[lng] || value.en || value.ar || "";
};

export default function ConsentFormPrint({ patient, entityName = "", language = "both", forms, noticeTitle, noticeText, version }) {
  const p = usePrintText(language);
  const mrn = mrnOf(patient);
  const dir = language === "ar" ? "rtl" : "ltr";
  const L = (k) => p.bi(`consentForm.${k}`);

  const list = Array.isArray(forms) && forms.length > 0 ? forms : [{ title: noticeTitle, text: noticeText, version }];
  const showEn = language === "en" || language === "both";
  const showAr = language === "ar" || language === "both";

  return (
    <div className="pp-root pp-a4" dir={dir}>
      {list.map((f, idx) => {
        const textEn = pick(f.text, "en");
        const textAr = pick(f.text, "ar");
        const hasText = !!(textEn || textAr);
        const titleEn = pick(f.title, "en") || p.en("consentForm.defaultTitle");
        const titleAr = pick(f.title, "ar") || p.ar("consentForm.defaultTitle");
        const title = language === "en" ? titleEn : language === "ar" ? titleAr : `${titleEn} / ${titleAr}`;

        return (
          <div className="pp-page" key={idx}>
            <DocHeader entityName={entityName} title={title} mrn={mrn} />

            <Section title={L("patientSection")}>
              <div className="pp-grid">
                <KV span2 label={L("name")} value={fullNameEn(patient)} />
                {fullNameAr(patient) ? (
                  <KV span2 label={L("nameAr")} value={<span className="pp-ar" dir="rtl" lang="ar">{fullNameAr(patient)}</span>} />
                ) : null}
                <KV label={L("mrn")} value={<bdi>{mrn}</bdi>} />
                <KV label={L("dob")} value={<bdi>{formatDate(patient?.dob)}</bdi>} />
              </div>
            </Section>

            <Section title={L("noticeSection")}>
              {hasText ? (
                <>
                  {showEn && (textEn || !textAr) && <div className="pp-notice" dir="ltr" lang="en">{textEn || textAr}</div>}
                  {showAr && (textAr || !textEn) && <div className="pp-notice pp-ar" dir="rtl" lang="ar">{textAr || textEn}</div>}
                </>
              ) : (
                <div className="pp-notice-empty">{p.text("consentForm.noNotice")}</div>
              )}
              {f.version ? (
                <div className="pp-muted" style={{ marginTop: "1.6mm", fontSize: "7.4pt" }}>
                  {p.text("consentForm.version")}: <bdi>{f.version}</bdi>
                </div>
              ) : null}
            </Section>

            <div className="pp-choice">
              <span><span className="pp-box" />{p.text("consentForm.iConsent")}</span>
              <span><span className="pp-box" />{p.text("consentForm.iDecline")}</span>
            </div>

            <div className="pp-sign-row pp-cols3">
              <div className="pp-sign">
                <div>{L("signPatient")}</div>
                <div className="pp-date">{L("date")}: ____ / ____ / ________</div>
              </div>
              <div className="pp-sign">
                <div>{L("signGuardian")}</div>
                <div className="pp-date">{L("guardianName")}: ______________________</div>
              </div>
              <div className="pp-sign">
                <div>{L("signWitness")}</div>
                <div className="pp-date">{L("date")}: ____ / ____ / ________</div>
              </div>
            </div>

            <PrintedFooter left={`${entityName} - ${mrn}`} printedByLabel={p.text("form.printedOn")} />
          </div>
        );
      })}
    </div>
  );
}
