"use client";
import { useWatch } from "react-hook-form";
import TimeConvert from "@/components/helper/TimeConverter";
import { TRANSFER_SOURCE } from "../lib/admissionConfig";

const show = (v) =>
  v === undefined || v === null || v === "" || (typeof v === "number" && Number.isNaN(v)) ? "—" : String(v);
const yn = (v) => (v ? "Yes" : "No");
const fmtLocal = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleString() : "—";
};
const findLabel = (opts, val) => opts.find((o) => String(o.value) === String(val))?.label;

export default function AdmissionReview({
  isEditMode, admissionData: a, labels, wardOptions, roomOptions, bedOptions, goToStep,
}) {
  const v = useWatch();

  const bed = isEditMode
    ? [a?.wardName, a?.roomName, a?.bedCode]
    : [findLabel(wardOptions, v.wardId), findLabel(roomOptions, v.roomId), findLabel(bedOptions, v.bedId)];

  const groups = [
    { step: 0, title: "Patient & Core Info", rows: [
      ["Patient", labels.patientId],
      ["Admission Type", v.admissionType],
      ["Admit Source", v.admitSource],
      ["Admission Date & Time", isEditMode ? a?.admissionDate && TimeConvert({ utcDateTime: a.admissionDate, showTime: true }) : fmtLocal(v.admissionDate)],
      ["Arrival Mode", v.arrivalMode],
      ["Expected LOS (days)", v.expectedLOS],
      ["Source OPD Visit", labels.sourceOPDVisitId],
    ]},
    { step: 1, title: "Physicians & Diagnosis", rows: [
      ["Admitting Physician", labels.admittingPhysicianId],
      ["Attending Physician", labels.attendingPhysicianId],
      ["Referring Physician", labels.referringPhysicianId],
      ["Hospital Service", labels.hospitalServiceId],
      ["Admitting Diagnosis", v.admittingDiagnosis],
      ["Secondary Diagnoses", v.secondaryDiagnoses],
      ["Chief Complaints", v.chiefComplaints],
      ["History of Present Illness", v.historyOfPresentIllness],
    ]},
    { step: 2, title: "Encounter Classification", rows: [
      ["Patient Class", v.patientClass],
      ["Priority", v.priority],
      ["Level of Care", v.levelOfCare],
      ["Financial Class", v.financialClass],
      ["Re-Admission", yn(v.isReAdmission)],
      v.isReAdmission && ["Previous Admission", labels.previousAdmissionId],
      v.isReAdmission && ["Re-Admission Reason", v.reAdmissionReason],
      v.admitSource === TRANSFER_SOURCE && ["Transferring Facility", v.transferringFacilityName],
    ]},
    { step: 3, title: "Ward / Room / Bed", rows: [["Assignment", bed.filter(Boolean).join(" / ")]] },
    { step: 4, title: "Clinical Safety", rows: [
      ["Height (cm)", v.heightCm],
      ["Weight (kg)", v.weightKg],
      ["Diet Preference", v.dietPreference],
      ["Allergies Reviewed", yn(v.allergiesReviewed)],
    ]},
    { step: 5, title: "Clinical Governance", rows: [
      ["Code Status", v.codeStatus],
      ["Isolation Precaution", v.isolationPrecaution],
      ["Advance Directive", yn(v.advanceDirectiveOnFile)],
      ["Consent Obtained", yn(v.consentObtained)],
    ]},
    { step: 6, title: "Special Needs & MLC", rows: [
      ["VIP", yn(v.isVIP)],
      ["Special Arrangements", v.specialArrangements],
      ["Preferred Language", v.preferredLanguage],
      ["Medico-Legal Case", yn(v.isMedicoLegalCase)],
      v.isMedicoLegalCase && ["MLC Remarks", v.mlcRemarks],
    ]},
    { step: 7, title: "Discharge Planning", rows: [
      ["Discharge Ready", yn(v.isDischargeReady)],
      v.isDischargeReady && ["Expected Discharge Date", v.expectedDischargeDate],
    ]},
  ];

  return (
    <section aria-label="Review summary" className="space-y-4">
      <div className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
        <h3 className="font-semibold text-gray-900">Review before you submit</h3>
        <p className="mt-1 text-xs text-gray-600">Use “Edit” on any group to jump back. Nothing is saved until you submit.</p>
      </div>

      {groups.map((g) => (
        <div key={g.title} className="rounded-lg border border-gray-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-800">{g.title}</h4>
            {g.step !== 7 && (
              <button type="button" onClick={() => goToStep(g.step)} className="cursor-pointer text-xs font-medium text-primary hover:underline">
                Edit
              </button>
            )}
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
            {g.rows.filter(Boolean).map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="break-words text-sm text-gray-900">{show(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}