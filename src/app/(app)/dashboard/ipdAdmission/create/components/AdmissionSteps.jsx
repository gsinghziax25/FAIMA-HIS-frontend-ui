"use client";
import { useFormContext, useWatch } from "react-hook-form";
import { FiCalendar, FiInfo } from "react-icons/fi";
import TimeConvert from "@/components/helper/TimeConverter";
import { RHFInput, RHFTextarea, RHFSelect, RHFCheckbox, ReadonlyField, FieldShell } from "./FormFields";
import AdmissionReview from "./AdmissionReview";
import {
  TRANSFER_SOURCE,
  patientOptionLabel,
  providerOptionLabel,
  opdVisitLabel,
} from "../lib/admissionConfig";
import {
  ADMISSION_TYPE_OPTIONS,
  ADMIT_SOURCE_OPTIONS,
  ARRIVAL_MODE_OPTIONS,
  PATIENT_CLASS_OPTIONS,
  PRIORITY_OPTIONS,
  LEVEL_OF_CARE_OPTIONS,
  FINANCIAL_CLASS_OPTIONS,
  DIET_PREFERENCE_OPTIONS,
  CODE_STATUS_OPTIONS,
  ISOLATION_PRECAUTION_OPTIONS,
  admissionStatusStyles,
} from "../../constants";

const GRID = "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3";
const FULL = "md:col-span-2 xl:col-span-3";

const Callout = ({ tone = "gray", title, description, children, className = "" }) => {
  const tones = {
    gray: "border-gray-200 bg-gray-50",
    amber: "border-amber-300 bg-amber-50",
    sky: "border-sky-300 bg-sky-50",
  };
  return (
    <div className={`rounded-lg border-2 p-4 ${tones[tone]} ${className}`}>
      {title && <h3 className="font-semibold text-gray-900">{title}</h3>}
      {description && <p className="mb-3 text-xs text-gray-600">{description}</p>}
      {children}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const { label, styles } = admissionStatusStyles(status);
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}>{label}</span>;
};

const providerDefault = (id, name) => (id ? [{ id, providerName: name }] : []);

// ---------------- 1. Patient & Core Info ----------------
export function CoreStep({ isEditMode, admissionData, patientId, loaders, labels, setLabel, onPatientChange }) {
  const { setValue } = useFormContext();

  return (
    <div className={GRID}>
      {isEditMode ? (
        <>
          <ReadonlyField label="Admission Number" value={admissionData?.admissionNumber} />
          <ReadonlyField label="Patient" value={labels.patientId} />
          <ReadonlyField
            label="Status"
            value={<StatusBadge status={admissionData?.status} />}
            helperText="Managed by the admission workflow."
          />
        </>
      ) : (
        <RHFSelect
          name="patientId"
          label="Patient"
          required
          loadOptions={loaders.patients}
          getOptionValue={(p) => p.id}
          getOptionLabel={patientOptionLabel}
          placeholder="Search patient by name or MRN"
          searchPlaceholder="Search patients..."
          onValueChange={onPatientChange}
        />
      )}

      <RHFSelect name="admissionType" label="Admission Type" required options={ADMISSION_TYPE_OPTIONS} placeholder="Select admission type" />

      <RHFSelect
        name="admitSource"
        label="Admit Source"
        required
        options={ADMIT_SOURCE_OPTIONS}
        placeholder="Select source"
        onValueChange={(v) => v !== TRANSFER_SOURCE && setValue("transferringFacilityName", "")}
      />

      <RHFSelect
        key={`opd-${patientId || "none"}`}
        name="sourceOPDVisitId"
        label="Source OPD Visit (optional)"
        loadOptions={loaders.opdVisits}
        getOptionValue={(v) => v.visitId}
        getOptionLabel={opdVisitLabel}
        disabled={!patientId}
        placeholder={patientId ? "Search this patient's OPD visits" : "Select a patient first"}
        defaultOptions={
          admissionData?.sourceOPDVisitId
            ? [{ visitId: admissionData.sourceOPDVisitId, visitNumber: labels.sourceOPDVisitId }]
            : []
        }
        onValueChange={(_, raw) => setLabel("sourceOPDVisitId", raw ? opdVisitLabel(raw) : "")}
        helperText="Link the OPD visit this admission was converted from."
      />

      {isEditMode ? (
        <ReadonlyField
          label="Admission Date & Time"
          value={admissionData?.admissionDate && TimeConvert({ utcDateTime: admissionData.admissionDate, showTime: true })}
        />
      ) : (
        <RHFInput name="admissionDate" type="datetime-local" label="Admission Date & Time" required icon={FiCalendar} />
      )}

      <RHFSelect name="arrivalMode" label="Arrival Mode" required options={ARRIVAL_MODE_OPTIONS} placeholder="Select arrival mode" />

      <RHFInput name="expectedLOS" type="number" min={0} step={1} inputMode="numeric" label="Expected Length of Stay (days)" placeholder="Enter days" icon={FiCalendar} />

      <div className={`${FULL} flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800`}>
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0" />
        Admission date & time will be used for bed allocation and billing. Please verify the details before proceeding.
      </div>
    </div>
  );
}

// ---------------- 2. Physicians & Diagnosis ----------------
export function PhysiciansStep({ admissionData: a, loaders, setLabel }) {
  const providerProps = {
    getOptionValue: (p) => p.id,
    getOptionLabel: providerOptionLabel,
    searchPlaceholder: "Search physicians...",
  };

  return (
    <div className={GRID}>
      <RHFSelect
        {...providerProps}
        name="admittingPhysicianId"
        label="Admitting Physician"
        required
        placeholder="Select admitting physician"
        loadOptions={loaders.admittingPhysicians}
        defaultOptions={providerDefault(a?.admittingPhysicianId, a?.admittingPhysicianName)}
        onValueChange={(_, raw) => setLabel("admittingPhysicianId", providerOptionLabel(raw))}
      />
      <RHFSelect
        {...providerProps}
        name="attendingPhysicianId"
        label="Attending Physician"
        required
        placeholder="Select attending physician"
        loadOptions={loaders.attendingPhysicians}
        defaultOptions={providerDefault(a?.attendingPhysicianId, a?.attendingPhysicianName)}
        onValueChange={(_, raw) => setLabel("attendingPhysicianId", providerOptionLabel(raw))}
      />
      <RHFSelect
        {...providerProps}
        name="referringPhysicianId"
        label="Referring Physician"
        placeholder="Select referring physician"
        loadOptions={loaders.referringPhysicians}
        defaultOptions={providerDefault(a?.referringPhysicianId, a?.referringPhysicianName)}
        onValueChange={(_, raw) => setLabel("referringPhysicianId", providerOptionLabel(raw))}
      />
      <RHFSelect
        name="hospitalServiceId"
        label="Hospital / Medical Service"
        required
        placeholder="Select service"
        loadOptions={loaders.hospitalServices}
        getOptionValue={(s) => s.id}
        getOptionLabel={(s) => s?.specialityName || "-"}
        defaultOptions={a?.hospitalServiceId ? [{ id: a.hospitalServiceId, specialityName: a.hospitalServiceName }] : []}
        onValueChange={(_, raw) => setLabel("hospitalServiceId", raw?.specialityName)}
      />

      <RHFTextarea name="admittingDiagnosis" label="Admitting Diagnosis" required className={FULL} />

      <div className={`${FULL} grid grid-cols-1 gap-5 md:grid-cols-2`}>
        <RHFTextarea name="secondaryDiagnoses" label="Secondary / Comorbid Diagnoses" />
        <RHFTextarea name="chiefComplaints" label="Chief Complaints" />
        <RHFTextarea name="historyOfPresentIllness" label="History of Present Illness" />
        <RHFTextarea name="relevantHistory" label="Relevant History" />
        <RHFTextarea name="pastSurgicalHistory" label="Past Surgical History" />
        <RHFTextarea name="familySocialHistory" label="Family & Social History" />
        <RHFTextarea name="homeMedicationHistory" label="Home Medications (prior to admission)" />
        <RHFTextarea name="initialExaminationFindings" label="Initial Examination Findings" />
      </div>
    </div>
  );
}

// ---------------- 3. Encounter Classification ----------------
export function EncounterStep({ patientId, loaders, labels, setLabel }) {
  const { setValue } = useFormContext();
  const [isReAdmission, admitSource] = useWatch({ name: ["isReAdmission", "admitSource"] });

  const handleReAdmissionToggle = (checked) => {
    if (checked) return;
    setValue("previousAdmissionId", null);
    setValue("reAdmissionReason", "");
    setLabel("previousAdmissionId", "");
  };

  return (
    <div className={GRID}>
      <RHFSelect name="patientClass" label="Patient Class" required options={PATIENT_CLASS_OPTIONS} placeholder="Select patient class" />
      <RHFSelect name="priority" label="Priority" required options={PRIORITY_OPTIONS} placeholder="Select priority" />
      <RHFSelect name="levelOfCare" label="Level of Care" required options={LEVEL_OF_CARE_OPTIONS} placeholder="Select level of care" />
      <RHFSelect name="financialClass" label="Financial Class" required options={FINANCIAL_CLASS_OPTIONS} placeholder="Select financial class" />

      {admitSource === TRANSFER_SOURCE && (
        <RHFInput name="transferringFacilityName" label="Transferring Facility Name" className="xl:col-span-2" />
      )}

      <Callout className={FULL}>
        <RHFCheckbox
          name="isReAdmission"
          label="This is a Re-Admission"
          description="Mark if the patient is being re-admitted for a related episode of care, and link the prior admission."
          onValueChange={handleReAdmissionToggle}
        />
        {isReAdmission && (
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            <RHFSelect
              key={`prev-${patientId || "none"}`}
              name="previousAdmissionId"
              label="Previous Admission"
              disabled={!patientId}
              placeholder={patientId ? "Search by admission number" : "Select a patient first"}
              loadOptions={loaders.previousAdmissions}
              getOptionValue={(a) => a.id}
              getOptionLabel={(a) => (a?.patientName ? `${a.admissionNumber} — ${a.patientName}` : a?.admissionNumber)}
              defaultOptions={labels.previousAdmissionId ? [{ id: undefined, admissionNumber: labels.previousAdmissionId }].filter((o) => o.id) : []}
              onValueChange={(_, raw) => setLabel("previousAdmissionId", raw?.admissionNumber)}
            />
            <RHFTextarea name="reAdmissionReason" label="Re-Admission Reason" placeholder="Reason for re-admission..." />
          </div>
        )}
      </Callout>
    </div>
  );
}

// ---------------- 4. Ward / Room / Bed ----------------
export function WardRoomBedStep({
  isEditMode, admissionData, wardOptions, roomOptions, bedOptions,
  bedsLoading, roomSelected, hasVacantBeds, onWardChange, onRoomChange,
}) {
  const { formState } = useFormContext();

  if (isEditMode) {
    return (
      <div className={GRID}>
        <ReadonlyField
          className={FULL}
          label="Ward / Room / Bed"
          value={[admissionData?.wardName, admissionData?.roomName, admissionData?.bedCode].filter(Boolean).join(" / ")}
          helperText="Bed assignment is locked at admission. Use Transfer to move the patient."
        />
      </div>
    );
  }

  return (
    <div className={GRID}>
      <RHFSelect name="wardId" label="Ward" required options={wardOptions} placeholder="Select ward" onValueChange={onWardChange} />
      <RHFSelect
        name="roomId"
        label="Room"
        required
        options={roomOptions}
        disabled={roomOptions.length === 0}
        placeholder="Select room"
        onValueChange={onRoomChange}
      />
      {roomSelected && !hasVacantBeds ? (
        <FieldShell label="Bed" required error={formState.errors.bedId}>
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            No vacant beds in this room. Choose another room.
          </div>
        </FieldShell>
      ) : (
        <RHFSelect
          name="bedId"
          label="Bed"
          required
          options={bedOptions}
          loading={bedsLoading}
          disabled={bedOptions.length === 0}
          placeholder="Select vacant bed"
        />
      )}
    </div>
  );
}

// ---------------- 5. Clinical Safety ----------------
export function ClinicalSafetyStep() {
  return (
    <div className={GRID}>
      <RHFInput name="heightCm" type="number" min={0} step="0.1" inputMode="decimal" label="Height (cm)" />
      <RHFInput name="weightKg" type="number" min={0} step="0.1" inputMode="decimal" label="Weight (kg)" />
      <RHFSelect name="dietPreference" label="Diet Preference" options={DIET_PREFERENCE_OPTIONS} placeholder="Select diet" />
      <div className={FULL}>
        <RHFCheckbox name="allergiesReviewed" label="Allergies reviewed and confirmed at admission" />
      </div>
    </div>
  );
}

// ---------------- 6. Clinical Governance ----------------
export function GovernanceStep() {
  return (
    <Callout tone="sky" title="Clinical Governance" description="Code status, isolation precautions and consent — reviewed at admission.">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <RHFSelect name="codeStatus" label="Code Status" required options={CODE_STATUS_OPTIONS} placeholder="Select code status" />
        <RHFSelect name="isolationPrecaution" label="Isolation Precaution" required options={ISOLATION_PRECAUTION_OPTIONS} placeholder="Select isolation precaution" />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        <RHFCheckbox name="advanceDirectiveOnFile" label="Advance Directive on File" />
        <RHFCheckbox name="consentObtained" label="General treatment consent obtained" required />
      </div>
    </Callout>
  );
}

// ---------------- 7. Special Needs & MLC ----------------
export function SpecialNeedsStep() {
  const { setValue } = useFormContext();
  const isMlc = useWatch({ name: "isMedicoLegalCase" });

  return (
    <div className={GRID}>
      <div className={FULL}>
        <RHFCheckbox name="isVIP" label="VIP Patient" />
      </div>
      <RHFInput name="specialArrangements" label="Special Arrangements" placeholder="e.g. Interpreter, Wheelchair, Attendant" className="xl:col-span-2" />
      <RHFInput name="preferredLanguage" label="Preferred Language" />

      <Callout tone="amber" className={FULL}>
        <RHFCheckbox
          name="isMedicoLegalCase"
          label="Medico-Legal Case (MLC)"
          description="Mark if this admission involves a medico-legal case (e.g. assault, accident, poisoning) requiring police/legal reporting."
          onValueChange={(checked) => !checked && setValue("mlcRemarks", "")}
        />
        {isMlc && (
          <RHFTextarea name="mlcRemarks" label="MLC Remarks" className="mt-4" placeholder="FIR number, reporting police station..." />
        )}
      </Callout>
    </div>
  );
}

// ---------------- 8. Remarks & Review ----------------
export function ReviewStep(props) {
  const { setValue } = useFormContext();
  const isDischargeReady = useWatch({ name: "isDischargeReady" });

  return (
    <div className="space-y-6">
      <RHFTextarea name="remarks" label="Remarks" />

      <Callout title="Discharge Planning">
        <RHFCheckbox
          name="isDischargeReady"
          label="Patient is ready for discharge"
          description="Flags this admission on the discharge-planning worklist. It does not discharge the patient."
          onValueChange={(checked) => !checked && setValue("expectedDischargeDate", "")}
        />
        {isDischargeReady && (
          <RHFInput name="expectedDischargeDate" type="date" label="Expected Discharge Date" className="mt-4 max-w-xs" />
        )}
      </Callout>

      <AdmissionReview {...props} />
    </div>
  );
}

export const STEP_COMPONENTS = {
  core: CoreStep,
  physicians: PhysiciansStep,
  encounter: EncounterStep,
  wardRoomBed: WardRoomBedStep,
  clinicalSafety: ClinicalSafetyStep,
  governance: GovernanceStep,
  specialNeeds: SpecialNeedsStep,
  review: ReviewStep,
};