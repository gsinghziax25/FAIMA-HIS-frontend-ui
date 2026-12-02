// "use client";
// import FormMaster from "@/components/formbuilder/FormMaster";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import React, {
//   useEffect,
//   useMemo,
//   useReducer,
//   useRef,
//   useState,
// } from "react";
// import Link from "next/link";
// import Swal from "sweetalert2";
// import { GoArrowLeft } from "react-icons/go";
// import { FiCheckCircle, FiAlertCircle, FiCircle } from "react-icons/fi";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useT } from "@/lib/i18n/useT";
// import {
//   useGetAdmissionByIdQuery,
//   useCreateAdmissionMutation,
//   useUpdateAdmissionMutation,
//   useGetWardsQuery,
//   useGetRoomsByWardQuery,
//   useGetBedsByRoomQuery,
// } from "@/features/api/ipdApi";
// import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
// import TimeConvert from "@/components/helper/TimeConverter";
// import {
//   buildCreatePayload,
//   buildUpdatePayload,
// } from "@/utils/buildPayloadMeta";
// import { usePatientList } from "@/hooks/usePatientList";
// import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
// import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
// import { usePreviousAdmissionList } from "@/hooks/useAsyncOptions/usePreviousAdmissionList";
// import { useOPDVisitList } from "@/hooks/useAsyncOptions/useOPDVisitList";
// import {
//   getAdmissionForm,
//   getAdmissionSections,
//   getSectionRequiredFields,
//   buildAdmissionReviewGroups,
// } from "../constants";

// // datetime-local inputs need "YYYY-MM-DDTHH:mm" in the *local* timezone (no
// // trailing "Z") — Date#toISOString() is UTC and would silently shift the
// // prefilled time, so this builds the local string component-by-component.
// const nowLocalDatetimeInput = () => {
//   const d = new Date();
//   const pad = (n) => String(n).padStart(2, "0");
//   return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
//     d.getHours()
//   )}:${pad(d.getMinutes())}`;
// };

// // ---------------------------------------------------------------------------
// // Admission Navigator — persistent section list (Epic-style "navigator"):
// // clicking any section jumps the single underlying form to it; navigation is
// // free-form (never gated on completing earlier sections). Rendered as a
// // VERTICAL list, sticky within the viewport while the content column scrolls
// // — a short fixed list of 9 items should never need its own scrollbar, so
// // this deliberately has no `overflow`/max-height of its own; it just takes
// // its natural content height and stays pinned via `position: sticky`.
// // ---------------------------------------------------------------------------
// const SectionStatusIcon = ({ status }) => {
//   if (status === "complete")
//     return <FiCheckCircle className="w-4 h-4 text-green-600 shrink-0" />;
//   if (status === "incomplete")
//     return <FiAlertCircle className="w-4 h-4 text-red-500 shrink-0" />;
//   return <FiCircle className="w-3 h-3 text-gray-300 shrink-0" />;
// };

// const AdmissionNavigator = ({ sections, activeSection, sectionStatus, onSelect }) => {
//   const t = useT("ipd");
//   return (
//   <nav
//     aria-label={t("admCreate.navigatorLabel")}
//     className="shrink-0 md:w-64 border-b md:border-b-0 md:border-e border-gray-300 md:sticky md:top-20 md:self-start bg-white"
//   >
//     <ul className="flex flex-col gap-0.5 p-2">
//       {sections.map((section) => {
//         const isActive = section.id === activeSection;
//         return (
//           <li key={section.id}>
//             <button
//               type="button"
//               aria-current={isActive ? "step" : undefined}
//               onClick={() => onSelect(section.id)}
//               className={`w-full flex items-center gap-2.5 rounded-md border-s-4 ps-2.5 pe-3 py-2.5 text-sm font-medium text-start transition cursor-pointer ${
//                 isActive
//                   ? "border-(--primary-red) bg-red-50 text-(--primary-red)"
//                   : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-(--primary-red)"
//               }`}
//             >
//               <SectionStatusIcon status={sectionStatus[section.id]} />
//               <span className="truncate">{section.label}</span>
//             </button>
//           </li>
//         );
//       })}
//     </ul>
//   </nav>
//   );
// };

// const AdmissionCreatePage = () => {
//   const t = useT("ipd");
//   const router = useRouter();
//   const sections = useMemo(() => getAdmissionSections(t), [t]);
//   const formRef = useRef(null);
//   const navigatorTopRef = useRef(null);
//   const [formKey, setFormKey] = useState(0);
//   // Computed once (not inline in `initialValues` below) — calling
//   // nowLocalDatetimeInput() fresh on every render made `initialValues` a new
//   // value every time the clock's minute ticked over, defeating FormMaster's
//   // JSON.stringify equality guard and triggering a full form reset() on any
//   // field change that happened to straddle a minute boundary, silently
//   // wiping every async-select value not present in the literal defaults
//   // (physicians, hospital service, patient, etc). Stable per mount instead.
//   const [initialAdmissionDate, setInitialAdmissionDate] = useState(() =>
//     nowLocalDatetimeInput()
//   );
//   const searchParams = useSearchParams();
//   const id = searchParams.get("admissionId");
//   const isEditMode = Boolean(id);

//   const { data: admissionResp } = useGetAdmissionByIdQuery(
//     { id },
//     { skip: !id }
//   );
//   const admissionData = admissionResp?.data;

//   const [createAdmission] = useCreateAdmissionMutation();
//   const [updateAdmission] = useUpdateAdmissionMutation();

//   const loadPatients = usePatientList();
//   const loadAdmittingPhysicians = useProviderMasterList();
//   const loadAttendingPhysicians = useProviderMasterList();
//   const loadReferringPhysicians = useProviderMasterList();
//   const loadHospitalServices = useSpecialityList();

//   // Admission Navigator — which section is currently on screen. Purely a
//   // display concern: every section's fields stay mounted/registered with
//   // FormMaster's single react-hook-form instance regardless of which one is
//   // active (see FormMaster's `activeSection` prop), so switching sections
//   // never loses a value or its validation state.
//   const [activeSection, setActiveSection] = useState(sections[0].id);
//   // Only true after the user has attempted to submit at least once — before
//   // that, incomplete-but-untouched sections show a neutral dot rather than
//   // an alarming red one (free navigation, not forced gating).
//   const [submitAttempted, setSubmitAttempted] = useState(false);
//   // Bumped by FormMaster's onChange so the navigator's completion dots and
//   // the Review section's live summary re-render as the user types (best
//   // effort — see buildAdmissionReviewGroups/getValues below for the actual
//   // read of current values, this is only what triggers the re-read).
//   const [, bumpTick] = useReducer((c) => c + 1, 0);

//   const handleJumpToSection = (sectionId) => {
//     setActiveSection(sectionId);
//   };

//   // The section that comes after the one currently on screen, for the
//   // optional "Next" convenience button — undefined once on the last
//   // (review) section, since that button is replaced by the real Submit.
//   const currentSectionIndex = sections.findIndex(
//     (s) => s.id === activeSection
//   );
//   const nextSection = sections[currentSectionIndex + 1];

//   useEffect(() => {
//     navigatorTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
//   }, [activeSection]);

//   // Previous-admission picker (readmission linkage) is scoped to whichever
//   // patient is currently selected on create, or the admission's own patient
//   // on edit — see usePreviousAdmissionList for why this is a client-side
//   // filter rather than a server-side one.
//   const [selectedPatientId, setSelectedPatientId] = useState("");
//   const previousAdmissionPatientId = isEditMode
//     ? admissionData?.patientId
//     : selectedPatientId;
//   const loadPreviousAdmissions = usePreviousAdmissionList(
//     previousAdmissionPatientId
//   );
//   // Same patient-scoping as the previous-admission picker above — an OPD
//   // visit can only sensibly be linked for the patient this admission is for.
//   const loadOPDVisits = useOPDVisitList(previousAdmissionPatientId);

//   // Display-label mirrors for the async-picker fields — FormMaster's
//   // asyncSelect only stores the picked id on the form, so the Review
//   // section (which needs a human-readable summary, not raw ids) captures
//   // each picker's label via its onChange(value, raw) callback.
//   const [patientLabel, setPatientLabel] = useState("");
//   const [admittingPhysicianLabel, setAdmittingPhysicianLabel] = useState("");
//   const [attendingPhysicianLabel, setAttendingPhysicianLabel] = useState("");
//   const [referringPhysicianLabel, setReferringPhysicianLabel] = useState("");
//   const [hospitalServiceLabel, setHospitalServiceLabel] = useState("");
//   const [sourceOPDVisitLabel, setSourceOPDVisitLabel] = useState("");

//   const handlePatientChange = (patientId, raw) => {
//     setSelectedPatientId(patientId || "");
//     setPatientLabel(
//       raw
//         ? raw.mrnNumber
//           ? `${raw.patientName} (${raw.mrnNumber})`
//           : raw.patientName
//         : ""
//     );
//   };

//   const providerLabel = (raw) =>
//     raw
//       ? raw.specializationName
//         ? `${raw.providerName} (${raw.specializationName})`
//         : raw.providerName
//       : "";

//   const handleAdmittingPhysicianChange = (_value, raw) =>
//     setAdmittingPhysicianLabel(providerLabel(raw));
//   const handleAttendingPhysicianChange = (_value, raw) =>
//     setAttendingPhysicianLabel(providerLabel(raw));
//   const handleReferringPhysicianChange = (_value, raw) =>
//     setReferringPhysicianLabel(providerLabel(raw));
//   const handleHospitalServiceChange = (_value, raw) =>
//     setHospitalServiceLabel(raw?.specialityName || "");
//   const handleSourceOPDVisitChange = (_value, raw) =>
//     setSourceOPDVisitLabel(
//       raw
//         ? `${raw.visitNumber || t("admCreate.visitFallback")} — ${
//             raw.visitDate ? String(raw.visitDate).slice(0, 10) : "-"
//           }`
//         : ""
//     );

//   // Medico-legal-case flag lives outside FormMaster's own field/register flow
//   // (mirrors the plain-state + formRef.setValue pattern used elsewhere in
//   // this codebase, e.g. patientMaster's "same address" checkbox) because it
//   // gates a conditional field and FormMaster has no showWhen/conditional
//   // field support to lean on instead.
//   const [isMlcChecked, setIsMlcChecked] = useState(false);
//   // Uncontrolled-textarea mirrors, kept only so the Review section can show
//   // their current value (see MlcSection/ReAdmissionSection in constants.jsx
//   // for why the textareas themselves stay uncontrolled).
//   const [mlcRemarksValue, setMlcRemarksValue] = useState("");
//   const [reAdmissionReasonValue, setReAdmissionReasonValue] = useState("");

//   useEffect(() => {
//     if (isEditMode && admissionData) {
//       setIsMlcChecked(Boolean(admissionData.isMedicoLegalCase));
//       setMlcRemarksValue(admissionData.mlcRemarks || "");
//       setAdmitSourceValue(admissionData.admitSource || "");
//       setIsReAdmissionChecked(Boolean(admissionData.isReAdmission));
//       setPreviousAdmissionIdValue(admissionData.previousAdmissionId || "");
//       setPreviousAdmissionNumberValue(
//         admissionData.previousAdmissionNumber || ""
//       );
//       setReAdmissionReasonValue(admissionData.reAdmissionReason || "");
//       setAllergiesReviewedChecked(Boolean(admissionData.allergiesReviewed));
//       setIsVIPChecked(Boolean(admissionData.isVIP));
//       setCodeStatusValue(admissionData.codeStatus || "Full Code");
//       setIsolationPrecautionValue(admissionData.isolationPrecaution || "None");
//       setAdvanceDirectiveChecked(Boolean(admissionData.advanceDirectiveOnFile));
//       setConsentObtainedChecked(Boolean(admissionData.consentObtained));
//       setIsDischargeReadyChecked(Boolean(admissionData.isDischargeReady));
//       setPatientLabel(
//         admissionData.patientMRN
//           ? `${admissionData.patientName} (${admissionData.patientMRN})`
//           : admissionData.patientName || ""
//       );
//       setAdmittingPhysicianLabel(admissionData.admittingPhysicianName || "");
//       setAttendingPhysicianLabel(admissionData.attendingPhysicianName || "");
//       setReferringPhysicianLabel(admissionData.referringPhysicianName || "");
//       setHospitalServiceLabel(admissionData.hospitalServiceName || "");
//     }
//   }, [isEditMode, admissionData]);

//   const handleMlcCheckedChange = (checked) => {
//     setIsMlcChecked(checked);
//     formRef.current?.setValue("isMedicoLegalCase", checked);
//     if (!checked) {
//       formRef.current?.setValue("mlcRemarks", "");
//       setMlcRemarksValue("");
//     }
//   };

//   const handleMlcRemarksChange = (value) => {
//     setMlcRemarksValue(value);
//     formRef.current?.setValue("mlcRemarks", value);
//   };

//   // Admit Source is a normal registered field, but transferringFacilityName's
//   // visibility depends on its live value, so it's mirrored into plain state
//   // via the field's own onChange (fired on user interaction) and re-synced
//   // from admissionData on edit-mode load (see the effect below — onChange
//   // alone would miss the field's initial value on mount).
//   const [admitSourceValue, setAdmitSourceValue] = useState("");
//   const handleAdmitSourceChange = (value) => {
//     setAdmitSourceValue(value);
//     if (value !== "Transfer from Another Facility") {
//       formRef.current?.setValue("transferringFacilityName", "");
//     }
//   };

//   // Re-admission checkbox + its conditional fields (reason, previous
//   // admission link) — same plain-state-gated pattern as MLC above.
//   const [isReAdmissionChecked, setIsReAdmissionChecked] = useState(false);
//   const [previousAdmissionIdValue, setPreviousAdmissionIdValue] = useState("");
//   const [previousAdmissionNumberValue, setPreviousAdmissionNumberValue] =
//     useState("");

//   const handleReAdmissionCheckedChange = (checked) => {
//     setIsReAdmissionChecked(checked);
//     formRef.current?.setValue("isReAdmission", checked);
//     if (!checked) {
//       formRef.current?.setValue("reAdmissionReason", "");
//       formRef.current?.setValue("previousAdmissionId", "");
//       setPreviousAdmissionIdValue("");
//       setPreviousAdmissionNumberValue("");
//       setReAdmissionReasonValue("");
//     }
//   };

//   const handleReAdmissionReasonChange = (value) => {
//     setReAdmissionReasonValue(value);
//     formRef.current?.setValue("reAdmissionReason", value);
//   };

//   const handlePreviousAdmissionChange = (value, raw) => {
//     setPreviousAdmissionIdValue(value || "");
//     setPreviousAdmissionNumberValue(raw?.admissionNumber || "");
//     formRef.current?.setValue("previousAdmissionId", value || "");
//   };

//   // Clinical Safety Snapshot / Special Needs standalone checkboxes.
//   const [allergiesReviewedChecked, setAllergiesReviewedChecked] =
//     useState(false);
//   const handleAllergiesReviewedChange = (checked) => {
//     setAllergiesReviewedChecked(checked);
//     formRef.current?.setValue("allergiesReviewed", checked);
//   };

//   const [isVIPChecked, setIsVIPChecked] = useState(false);
//   const handleIsVIPChange = (checked) => {
//     setIsVIPChecked(checked);
//     formRef.current?.setValue("isVIP", checked);
//   };

//   // Clinical Governance box — code status / isolation precaution (selects)
//   // plus advance-directive / consent (checkboxes), all plain state pushed to
//   // the form on change (see GovernanceSection in constants.jsx).
//   const [codeStatusValue, setCodeStatusValue] = useState("Full Code");
//   const handleCodeStatusChange = (value) => {
//     setCodeStatusValue(value);
//     formRef.current?.setValue("codeStatus", value);
//   };

//   const [isolationPrecautionValue, setIsolationPrecautionValue] =
//     useState("None");
//   const handleIsolationPrecautionChange = (value) => {
//     setIsolationPrecautionValue(value);
//     formRef.current?.setValue("isolationPrecaution", value);
//   };

//   const [advanceDirectiveChecked, setAdvanceDirectiveChecked] =
//     useState(false);
//   const handleAdvanceDirectiveChange = (checked) => {
//     setAdvanceDirectiveChecked(checked);
//     formRef.current?.setValue("advanceDirectiveOnFile", checked);
//   };

//   const [consentObtainedChecked, setConsentObtainedChecked] = useState(false);
//   const handleConsentObtainedChange = (checked) => {
//     setConsentObtainedChecked(checked);
//     formRef.current?.setValue("consentObtained", checked);
//   };

//   // Discharge Planning (Stage 1 of the two-stage discharge flow) — freely
//   // editable readiness flag + expected date, same plain-state-mirrored
//   // checkbox-gates-conditional-field pattern as allergiesReviewed/isVIP and
//   // admitSource/transferringFacilityName above. The actual discharge (Stage
//   // 2) is a separate dedicated dialog on page.jsx, not touched here.
//   const [isDischargeReadyChecked, setIsDischargeReadyChecked] =
//     useState(false);
//   const handleIsDischargeReadyChange = (checked) => {
//     setIsDischargeReadyChecked(checked);
//     formRef.current?.setValue("isDischargeReady", checked);
//     if (!checked) {
//       formRef.current?.setValue("expectedDischargeDate", "");
//     }
//   };

//   // Ward -> Room -> Bed cascade (create-only; ward/room/bed are locked once
//   // an admission exists, so this state is unused/skipped in edit mode).
//   const [selectedWardId, setSelectedWardId] = useState("");
//   const [selectedRoomId, setSelectedRoomId] = useState("");

//   const { data: wardsData } = useGetWardsQuery(
//     { pageNumber: 1, pageSize: 200 },
//     { skip: isEditMode }
//   );
//   const wardOptions = useMemo(
//     () =>
//       (wardsData?.data ?? []).map((ward) => ({
//         label: `${ward.wardCode} - ${ward.wardName}`,
//         value: ward.id,
//       })),
//     [wardsData]
//   );

//   const { data: roomsByWard } = useGetRoomsByWardQuery(selectedWardId, {
//     skip: isEditMode || !selectedWardId,
//   });
//   const roomOptions = useMemo(
//     () =>
//       (roomsByWard?.data ?? []).map((room) => ({
//         label: `${room.roomCode} - ${room.roomName}`,
//         value: room.id,
//       })),
//     [roomsByWard]
//   );

//   const { data: bedsByRoom, isFetching: bedsByRoomLoading } =
//     useGetBedsByRoomQuery(selectedRoomId, {
//       skip: isEditMode || !selectedRoomId,
//       refetchOnMountOrArgChange: true,
//     });
//   const vacantBeds = useMemo(
//     () => (bedsByRoom?.data ?? []).filter((bed) => bed.status === "Vacant"),
//     [bedsByRoom]
//   );
//   const bedOptions = useMemo(
//     () =>
//       vacantBeds.map((bed) => ({
//         label: `${bed.bedCode} (${bed.bedType})`,
//         value: bed.id,
//       })),
//     [vacantBeds]
//   );
//   const roomSelected = Boolean(selectedRoomId) && !bedsByRoomLoading;
//   const hasVacantBeds = bedOptions.length > 0;

//   const handleWardChange = (wardId) => {
//     setSelectedWardId(wardId);
//     setSelectedRoomId("");
//     formRef.current?.setValue("roomId", "");
//     formRef.current?.setValue("bedId", "");
//   };

//   const handleRoomChange = (roomId) => {
//     setSelectedRoomId(roomId);
//     formRef.current?.setValue("bedId", "");
//   };

//   // Live snapshot of every registered/plain-state field, re-read (cheap —
//   // it's just react-hook-form's own watch()) whenever this component
//   // re-renders, which FormMaster's onChange (wired below) forces on every
//   // user edit. Drives both the navigator's per-section completion dots and
//   // the Review section's summary — no separate/parallel validation state.
//   const currentValues = formRef.current?.getValues() || {};

//   const sectionStatus = useMemo(() => {
//     const status = {};
//     sections.forEach((section) => {
//       if (section.id === "review") return; // filled in below
//       const required = getSectionRequiredFields(section.id, isEditMode);
//       if (required.length === 0) {
//         status[section.id] = "na";
//         return;
//       }
//       const complete = required.every((name) => {
//         const v = currentValues?.[name];
//         if (typeof v === "boolean") return v === true;
//         if (typeof v === "number") return !Number.isNaN(v);
//         return v !== undefined && v !== null && v !== "";
//       });
//       status[section.id] = complete ? "complete" : submitAttempted ? "incomplete" : "pending";
//     });
//     const allOthersOk = sections.filter((s) => s.id !== "review").every(
//       (s) => status[s.id] === "complete" || status[s.id] === "na"
//     );
//     status.review = allOthersOk ? "complete" : submitAttempted ? "incomplete" : "pending";
//     return status;
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentValues, isEditMode, submitAttempted, sections]);

//   const reviewGroups = buildAdmissionReviewGroups({
//     isEditMode,
//     values: currentValues,
//     admissionData,
//     patientLabel,
//     admittingPhysicianLabel,
//     attendingPhysicianLabel,
//     referringPhysicianLabel,
//     hospitalServiceLabel,
//     previousAdmissionNumber: previousAdmissionNumberValue,
//     wardOptions,
//     roomOptions,
//     bedOptions,
//     admitSourceValue,
//     isMlcChecked,
//     mlcRemarksValue,
//     isReAdmissionChecked,
//     reAdmissionReasonValue,
//     allergiesReviewedChecked,
//     isVIPChecked,
//     codeStatusValue,
//     isolationPrecautionValue,
//     advanceDirectiveChecked,
//     consentObtainedChecked,
//     isDischargeReadyChecked,
//     sourceOPDVisitLabel,
//     t,
//   });

//   const admissionForm = getAdmissionForm({
//     isEditMode,
//     loadPatients,
//     loadAdmittingPhysicians,
//     loadAttendingPhysicians,
//     loadReferringPhysicians,
//     loadHospitalServices,
//     wardOptions,
//     roomOptions,
//     bedOptions,
//     hasVacantBeds,
//     roomSelected,
//     onWardChange: handleWardChange,
//     onRoomChange: handleRoomChange,
//     admissionData,
//     isMlcChecked,
//     onMlcCheckedChange: handleMlcCheckedChange,
//     onMlcRemarksChange: handleMlcRemarksChange,
//     onPatientChange: handlePatientChange,
//     admitSourceValue,
//     onAdmitSourceChange: handleAdmitSourceChange,
//     isReAdmissionChecked,
//     onReAdmissionCheckedChange: handleReAdmissionCheckedChange,
//     onReAdmissionReasonChange: handleReAdmissionReasonChange,
//     previousAdmissionId: previousAdmissionIdValue,
//     onPreviousAdmissionChange: handlePreviousAdmissionChange,
//     previousAdmissionNumber: previousAdmissionNumberValue,
//     loadPreviousAdmissions,
//     loadOPDVisits,
//     patientId: previousAdmissionPatientId,
//     onSourceOPDVisitChange: handleSourceOPDVisitChange,
//     sourceOPDVisitLabel,
//     allergiesReviewedChecked,
//     onAllergiesReviewedChange: handleAllergiesReviewedChange,
//     isVIPChecked,
//     onIsVIPChange: handleIsVIPChange,
//     codeStatusValue,
//     onCodeStatusChange: handleCodeStatusChange,
//     isolationPrecautionValue,
//     onIsolationPrecautionChange: handleIsolationPrecautionChange,
//     advanceDirectiveChecked,
//     onAdvanceDirectiveChange: handleAdvanceDirectiveChange,
//     consentObtainedChecked,
//     onConsentObtainedChange: handleConsentObtainedChange,
//     isDischargeReadyChecked,
//     onIsDischargeReadyChange: handleIsDischargeReadyChange,
//     onAdmittingPhysicianChange: handleAdmittingPhysicianChange,
//     onAttendingPhysicianChange: handleAttendingPhysicianChange,
//     onReferringPhysicianChange: handleReferringPhysicianChange,
//     onHospitalServiceChange: handleHospitalServiceChange,
//     reviewGroups,
//     onJumpToSection: handleJumpToSection,
//     t,
//   });

//   const handleSubmit = async () => {
//     const valid = await formRef.current?.validate();
//     const rawValues = formRef.current.getValues();

//     // Required fields across ALL sections are checked here (not just the
//     // section currently on screen) — every section's fields stay
//     // registered with FormMaster's single react-hook-form instance
//     // regardless of activeSection, so trigger()/getValues() above already
//     // reflect the whole form. When blocked, jump back to (and highlight)
//     // the first incomplete section instead of failing silently.
//     if (!valid) {
//       setSubmitAttempted(true);
//       const incompleteSections = sections.filter(
//         (s) => s.id !== "review"
//       ).filter((s) =>
//         getSectionRequiredFields(s.id, isEditMode).some((name) => {
//           const v = rawValues?.[name];
//           if (typeof v === "boolean") return v !== true;
//           if (typeof v === "number") return Number.isNaN(v);
//           return v === undefined || v === null || v === "";
//         })
//       );
//       if (incompleteSections[0]) setActiveSection(incompleteSections[0].id);
//       handleApiError(
//         incompleteSections.length > 0
//           ? t("admCreate.errors.completeSections", {
//               sections: incompleteSections
//                 .map((s) => s.label)
//                 .join(t("admCreate.listSeparator")),
//             })
//           : t("admCreate.errors.reviewHighlighted")
//       );
//       return;
//     }

//     if (!isEditMode && !rawValues.bedId) {
//       setSubmitAttempted(true);
//       setActiveSection("wardRoomBed");
//       handleApiError(t("admCreate.errors.selectVacantBed"));
//       return;
//     }

//     // consentObtained is a required, patient-safety-relevant flag (general
//     // treatment consent) — enforced client-side since it's plain state, not
//     // a registered/RHF-validated field (see GovernanceSection).
//     if (!consentObtainedChecked) {
//       setSubmitAttempted(true);
//       setActiveSection("governance");
//       handleApiError(t("admCreate.errors.consentRequired"));
//       return;
//     }

//     // The "number" field type in FormMaster registers with valueAsNumber,
//     // so an untouched/blank optional field surfaces as NaN, not "" — treat
//     // both as "not provided".
//     const expectedLOS = Number.isFinite(rawValues.expectedLOS)
//       ? rawValues.expectedLOS
//       : null;

//     // The "float" field type (heightCm/weightKg) does NOT register with
//     // valueAsNumber, so an untouched/blank optional field surfaces as "".
//     const toOptionalFloat = (value) =>
//       value !== undefined && value !== null && value !== ""
//         ? Number(value)
//         : null;

//     const mlcExtras = {
//       isMedicoLegalCase: Boolean(rawValues.isMedicoLegalCase),
//       mlcRemarks: rawValues.isMedicoLegalCase
//         ? rawValues.mlcRemarks || null
//         : null,
//     };

//     // This round's fields — editable in both create and update, matching
//     // IPD_AdmissionManager.UpdateAsync, which only force-resets
//     // PatientId/AdmissionDate/Ward/Room/Bed/Status/AdmissionNumber; nothing
//     // else (including these) is silently protected on PUT.
//     const round2Extras = {
//       patientClass: rawValues.patientClass,
//       priority: rawValues.priority,
//       levelOfCare: rawValues.levelOfCare,
//       financialClass: rawValues.financialClass,
//       isReAdmission: Boolean(rawValues.isReAdmission),
//       reAdmissionReason: rawValues.isReAdmission
//         ? rawValues.reAdmissionReason || null
//         : null,
//       previousAdmissionId: rawValues.isReAdmission
//         ? rawValues.previousAdmissionId || null
//         : null,
//       transferringFacilityName:
//         rawValues.admitSource === "Transfer from Another Facility"
//           ? rawValues.transferringFacilityName || null
//           : null,
//       heightCm: toOptionalFloat(rawValues.heightCm),
//       weightKg: toOptionalFloat(rawValues.weightKg),
//       allergiesReviewed: Boolean(rawValues.allergiesReviewed),
//       secondaryDiagnoses: rawValues.secondaryDiagnoses || null,
//       chiefComplaints: rawValues.chiefComplaints || null,
//       relevantHistory: rawValues.relevantHistory || null,
//       historyOfPresentIllness: rawValues.historyOfPresentIllness || null,
//       pastSurgicalHistory: rawValues.pastSurgicalHistory || null,
//       familySocialHistory: rawValues.familySocialHistory || null,
//       homeMedicationHistory: rawValues.homeMedicationHistory || null,
//       initialExaminationFindings:
//         rawValues.initialExaminationFindings || null,
//       sourceOPDVisitId: rawValues.sourceOPDVisitId || null,
//       dietPreference: rawValues.dietPreference || null,
//       codeStatus: rawValues.codeStatus || "Full Code",
//       advanceDirectiveOnFile: Boolean(rawValues.advanceDirectiveOnFile),
//       isolationPrecaution: rawValues.isolationPrecaution || "None",
//       consentObtained: Boolean(rawValues.consentObtained),
//       isVIP: Boolean(rawValues.isVIP),
//       specialArrangements: rawValues.specialArrangements || null,
//       preferredLanguage: rawValues.preferredLanguage || null,
//       // Discharge Planning (Stage 1) — freely editable via the generic
//       // update path, same as every other round-2/3 field here. The actual
//       // discharge fields (dischargeDate, dischargeDisposition, etc.) are
//       // NOT part of this payload — they only go through the dedicated
//       // POST /{id}/discharge endpoint, wired in page.jsx.
//       isDischargeReady: Boolean(rawValues.isDischargeReady),
//       expectedDischargeDate: rawValues.isDischargeReady
//         ? rawValues.expectedDischargeDate || null
//         : null,
//     };

//     // Only these fields are actually editable server-side on PUT; the rest
//     // of the DTO (wardId/roomId/bedId/status/admissionNumber/patientId) is
//     // sent back unchanged and silently protected by the backend.
//     const commonPayload = isEditMode
//       ? {
//           admissionType: rawValues.admissionType,
//           admitSource: rawValues.admitSource,
//           arrivalMode: rawValues.arrivalMode,
//           admittingDiagnosis: rawValues.admittingDiagnosis,
//           admittingPhysicianId: rawValues.admittingPhysicianId,
//           attendingPhysicianId: rawValues.attendingPhysicianId,
//           referringPhysicianId: rawValues.referringPhysicianId || null,
//           hospitalServiceId: rawValues.hospitalServiceId,
//           expectedLOS,
//           remarks: rawValues.remarks || null,
//           ...mlcExtras,
//           ...round2Extras,
//         }
//       : {
//           patientId: rawValues.patientId,
//           admissionType: rawValues.admissionType,
//           admitSource: rawValues.admitSource,
//           arrivalMode: rawValues.arrivalMode,
//           // datetime-local yields "YYYY-MM-DDTHH:mm" in the browser's local
//           // timezone with no offset — new Date(...) parses that as local
//           // time, and toISOString() converts it to a full UTC ISO datetime
//           // (not a date-only string) for the backend's DateTime field.
//           admissionDate: rawValues.admissionDate
//             ? new Date(rawValues.admissionDate).toISOString()
//             : null,
//           admittingDiagnosis: rawValues.admittingDiagnosis,
//           admittingPhysicianId: rawValues.admittingPhysicianId,
//           attendingPhysicianId: rawValues.attendingPhysicianId,
//           referringPhysicianId: rawValues.referringPhysicianId || null,
//           hospitalServiceId: rawValues.hospitalServiceId,
//           expectedLOS,
//           wardId: rawValues.wardId,
//           roomId: rawValues.roomId,
//           bedId: rawValues.bedId,
//           remarks: rawValues.remarks || null,
//           ...mlcExtras,
//           ...round2Extras,
//         };

//     const payload = isEditMode
//       ? buildUpdatePayload({ ...admissionData, ...commonPayload, id })
//       : buildCreatePayload(commonPayload);

//     try {
//       const result = isEditMode
//         ? await updateAdmission(payload)
//         : await createAdmission(payload);

//       if (result?.error) {
//         handleApiError(result?.error?.data?.message);
//         return;
//       }

//       if (result) {
//         if (isEditMode) {
//           handleApiSuccess(t("admCreate.toast.updated"));
//           router.push("/dashboard/ipdAdmission");
//         } else {
//           const admissionNumber =
//             result?.data?.data?.admissionNumber ||
//             result?.data?.admissionNumber;

//           // A generated admission number is a one-time-visible value the user
//           // may need to note down — use a blocking dialog instead of an
//           // auto-dismissing toast so it isn't missed.
//           await Swal.fire({
//             icon: "success",
//             title: t("admCreate.swal.createdTitle"),
//             html: admissionNumber
//               ? t("admCreate.swal.createdWithNumber", {
//                   number: admissionNumber,
//                 })
//               : t("admCreate.swal.createdBody"),
//             confirmButtonText: t("admCreate.swal.ok"),
//             confirmButtonColor: "#ea1e21",
//           });
//           router.push("/dashboard/ipdAdmission");
//         }
//       }
//     } catch (error) {
//       console.log("error", error);
//       handleApiError(error);
//     }
//   };

//   const initialValues = isEditMode
//     ? admissionData
//       ? {
//           admissionNumber: admissionData.admissionNumber || "-",
//           patientDisplay: admissionData.patientMRN
//             ? `${admissionData.patientName} (${admissionData.patientMRN})`
//             : admissionData.patientName || "-",
//           admissionType: admissionData.admissionType || "",
//           admitSource: admissionData.admitSource || "",
//           sourceOPDVisitId: admissionData.sourceOPDVisitId || "",
//           arrivalMode: admissionData.arrivalMode || "",
//           // Now captures time-of-day, not just the date (see admissionDate
//           // fix below) — shown with showTime so the preserved time is
//           // actually visible here too.
//           admissionDateDisplay: admissionData.admissionDate
//             ? TimeConvert({
//                 utcDateTime: admissionData.admissionDate,
//                 showTime: true,
//               })
//             : "-",
//           expectedLOS:
//             admissionData.expectedLOS != null
//               ? String(admissionData.expectedLOS)
//               : "",
//           admittingPhysicianId: admissionData.admittingPhysicianId,
//           attendingPhysicianId: admissionData.attendingPhysicianId,
//           referringPhysicianId: admissionData.referringPhysicianId || "",
//           hospitalServiceId: admissionData.hospitalServiceId,
//           admittingDiagnosis: admissionData.admittingDiagnosis || "",
//           isMedicoLegalCase: Boolean(admissionData.isMedicoLegalCase),
//           mlcRemarks: admissionData.mlcRemarks || "",
//           remarks: admissionData.remarks || "",

//           // Round 2 fields — plain-state-driven ones (patientClass etc. are
//           // normal registered selects/text so they just need a value here;
//           // the checkbox/manual-Select ones also need their mirrored local
//           // state kept in sync, handled by the effect above).
//           patientClass: admissionData.patientClass || "",
//           priority: admissionData.priority || "",
//           levelOfCare: admissionData.levelOfCare || "General Ward",
//           financialClass: admissionData.financialClass || "",
//           transferringFacilityName:
//             admissionData.transferringFacilityName || "",
//           isReAdmission: Boolean(admissionData.isReAdmission),
//           reAdmissionReason: admissionData.reAdmissionReason || "",
//           previousAdmissionId: admissionData.previousAdmissionId || "",
//           heightCm:
//             admissionData.heightCm != null
//               ? String(admissionData.heightCm)
//               : "",
//           weightKg:
//             admissionData.weightKg != null
//               ? String(admissionData.weightKg)
//               : "",
//           allergiesReviewed: Boolean(admissionData.allergiesReviewed),
//           secondaryDiagnoses: admissionData.secondaryDiagnoses || "",
//           chiefComplaints: admissionData.chiefComplaints || "",
//           relevantHistory: admissionData.relevantHistory || "",
//           historyOfPresentIllness: admissionData.historyOfPresentIllness || "",
//           pastSurgicalHistory: admissionData.pastSurgicalHistory || "",
//           familySocialHistory: admissionData.familySocialHistory || "",
//           homeMedicationHistory: admissionData.homeMedicationHistory || "",
//           initialExaminationFindings:
//             admissionData.initialExaminationFindings || "",
//           dietPreference: admissionData.dietPreference || "",
//           codeStatus: admissionData.codeStatus || "Full Code",
//           advanceDirectiveOnFile: Boolean(
//             admissionData.advanceDirectiveOnFile
//           ),
//           isolationPrecaution: admissionData.isolationPrecaution || "None",
//           consentObtained: Boolean(admissionData.consentObtained),
//           isVIP: Boolean(admissionData.isVIP),
//           specialArrangements: admissionData.specialArrangements || "",
//           preferredLanguage: admissionData.preferredLanguage || "",
//           isDischargeReady: Boolean(admissionData.isDischargeReady),
//           // The "date" field type expects a plain YYYY-MM-DD string; the API
//           // returns a full ISO datetime, so trim it down (mirrors how
//           // admissionDateDisplay/etc. above adapt API datetimes for inputs).
//           expectedDischargeDate: admissionData.expectedDischargeDate
//             ? String(admissionData.expectedDischargeDate).slice(0, 10)
//             : "",
//         }
//       : {}
//     : {
//         admissionDate: initialAdmissionDate,
//         isMedicoLegalCase: false,
//         mlcRemarks: "",
//         levelOfCare: "General Ward",
//         codeStatus: "Full Code",
//         isolationPrecaution: "None",
//         isReAdmission: false,
//         allergiesReviewed: false,
//         advanceDirectiveOnFile: false,
//         consentObtained: false,
//         isVIP: false,
//         isDischargeReady: false,
//       };

//   return (
//     <>
//       <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
//         <div className="flex gap-3 justify-between items-center">
//           <Link
//             href="/dashboard/ipdAdmission"
//             className="my-5 group flex items-center gap-2
//                              duration-300
//                             hover:text-(--primary-red)"
//           >
//             <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
//             {t("common.back")}
//           </Link>
//         </div>

//         <div className="border-0 shadow-lg pt-0 ">
//           <Card className="border-2 border-primary shadow-lg pt-0">
//             <CardHeader
//               ref={navigatorTopRef}
//               className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300"
//             >
//               <CardTitle className="text-2xl">
//                 {isEditMode ? t("admCreate.title.update") : t("admCreate.title.new")}
//               </CardTitle>

//               <CardDescription>
//                 {isEditMode
//                   ? t("admCreate.description.update")
//                   : t("admCreate.description.new")}
//               </CardDescription>
//             </CardHeader>

//             <div className="md:flex md:items-start">
//               <AdmissionNavigator
//                 sections={sections}
//                 activeSection={activeSection}
//                 sectionStatus={sectionStatus}
//                 onSelect={setActiveSection}
//               />

//               <div className="flex-1 min-w-0">
//                 <CardContent className="px-4 md:px-6 pt-4">
//                   <FormMaster
//                     key={
//                       isEditMode
//                         ? admissionData
//                           ? `${id}-loaded`
//                           : `${id}-loading`
//                         : formKey
//                     }
//                     ref={formRef}
//                     fields={admissionForm}
//                     initialValues={initialValues}
//                     activeSection={activeSection}
//                     onChange={() => bumpTick()}
//                     onSubmit={handleSubmit}
//                     // react-hook-form only calls `onSubmit` (-> internalSubmit)
//                     // when its own field-level `required` validation passes.
//                     // On failure it calls `onInvalid` instead — without this,
//                     // a blank required field in a section you've navigated
//                     // away from (e.g. Admitting Physician while sitting on
//                     // Review) blocked the save with zero feedback, since
//                     // handleSubmit's own incomplete-section detection above
//                     // never ran. handleSubmit ignores the (errors, event)
//                     // args RHF passes here and just re-derives validity from
//                     // formRef itself, so reusing it for both paths is safe.
//                     onInvalid={handleSubmit}
//                     title=""
//                     actions={
//                   <>
//                     {!isEditMode && (
//                       <Button
//                         type="button"
//                         variant="dangerOutline"
//                         onClick={() => {
//                           formRef.current?.reset();
//                           setSelectedWardId("");
//                           setSelectedRoomId("");
//                           setIsMlcChecked(false);
//                           setMlcRemarksValue("");
//                           setSelectedPatientId("");
//                           setPatientLabel("");
//                           setAdmittingPhysicianLabel("");
//                           setAttendingPhysicianLabel("");
//                           setReferringPhysicianLabel("");
//                           setHospitalServiceLabel("");
//                           setAdmitSourceValue("");
//                           setIsReAdmissionChecked(false);
//                           setPreviousAdmissionIdValue("");
//                           setPreviousAdmissionNumberValue("");
//                           setReAdmissionReasonValue("");
//                           setAllergiesReviewedChecked(false);
//                           setIsVIPChecked(false);
//                           setCodeStatusValue("Full Code");
//                           setIsolationPrecautionValue("None");
//                           setAdvanceDirectiveChecked(false);
//                           setConsentObtainedChecked(false);
//                           setIsDischargeReadyChecked(false);
//                           setSubmitAttempted(false);
//                           setActiveSection(sections[0].id);
//                           setInitialAdmissionDate(nowLocalDatetimeInput());
//                           setFormKey((p) => p + 1);
//                         }}
//                       >
//                         {t("common.reset")}
//                       </Button>
//                     )}

//                     <Button
//                       type="button"
//                       variant="outline"
//                       onClick={() => router.push("/dashboard/ipdAdmission")}
//                     >
//                       {t("common.cancel")}
//                     </Button>

//                     {activeSection === "review" ? (
//                       <Button type="submit" variant="danger">
//                         {isEditMode
//                           ? t("admCreate.actions.update")
//                           : t("admCreate.actions.save")}
//                       </Button>
//                     ) : (
//                       nextSection && (
//                         // A convenience for users following the sections top-to-bottom —
//                         // NOT a submit action, so it's styled as a secondary "outline"
//                         // button, not the red primary button reserved for the real
//                         // submit on the Review section. The navigator remains the
//                         // primary way to jump to any section out of order.
//                         <Button
//                           type="button"
//                           variant="outline"
//                           onClick={() => setActiveSection(nextSection.id)}
//                         >
//                           {t("admCreate.actions.next", { label: nextSection.label })}{" "}
//                           <span className="inline-block rtl:rotate-180">&rarr;</span>
//                         </Button>
//                       )
//                     )}
//                   </>
//                 }
//                   />
//                 </CardContent>
//               </div>
//             </div>
//           </Card>
//         </div>
//       </div>
//     </>
//   );
// };

// export default AdmissionCreatePage;

"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Swal from "sweetalert2";
import { GoArrowLeft } from "react-icons/go";
import { FiRotateCcw, FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import {
  useGetAdmissionByIdQuery,
  useCreateAdmissionMutation,
  useUpdateAdmissionMutation,
  useGetWardsQuery,
  useGetRoomsByWardQuery,
  useGetBedsByRoomQuery,
} from "@/features/api/ipdApi";
import { usePatientByIdQuery } from "@/features/api/patientApi"; // adjust path
import { handleApiSuccess, handleApiError } from "@/utils/alertServices";
import { usePatientList } from "@/hooks/usePatientList";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { usePreviousAdmissionList } from "@/hooks/useAsyncOptions/usePreviousAdmissionList";
import { useOPDVisitList } from "@/hooks/useAsyncOptions/useOPDVisitList";
import { admissionSchema } from "./lib/admissionSchema";
import {
  ADMISSION_STEPS,
  getCreateDefaults,
  mapAdmissionToForm,
  labelsFromAdmission,
  patientOptionLabel,
  buildAdmissionPayload,
} from "./lib/admissionConfig";
import PatientProfileCard from "./components/PatientProfileCard";
import AdmissionStepper from "./components/AdmissionStepper";
import { STEP_COMPONENTS } from "./components/AdmissionSteps";
import { SelectedOptionCacheProvider } from "./components/FormFields";

const LAST_STEP = ADMISSION_STEPS.length - 1;

export default function AdmissionCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("admissionId");
  const isEditMode = Boolean(id);
  const topRef = useRef(null);

  // ---------------- Data ----------------
  const {
    data: admissionResp,
    isLoading: admissionLoading,
    isError: admissionError,
  } = useGetAdmissionByIdQuery({ id }, { skip: !id });
  const admissionData = admissionResp?.data;

  const [createAdmission, { isLoading: creating }] =
    useCreateAdmissionMutation();
  const [updateAdmission, { isLoading: updating }] =
    useUpdateAdmissionMutation();

  // ---------------- Form ----------------
  const methods = useForm({
    resolver: yupResolver(admissionSchema),
    context: { isEditMode }, // consumed by `.when("$isEditMode")`
    defaultValues: getCreateDefaults(),
    mode: "onChange",
  });
  const { control, trigger, reset, setValue, handleSubmit, formState } =
    methods;

  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(() => new Set());
  const [labels, setLabels] = useState({});
  const setLabel = useCallback(
    (name, label) => setLabels((p) => ({ ...p, [name]: label || "" })),
    []
  );

  useEffect(() => {
    if (!admissionData) return;
    reset(mapAdmissionToForm(admissionData));
    setLabels(labelsFromAdmission(admissionData));
    setCompletedSteps(new Set(ADMISSION_STEPS.map((_, i) => i)));
  }, [admissionData, reset]);

  const [patientId, wardId, roomId] = useWatch({
    control,
    name: ["patientId", "wardId", "roomId"],
  });
  const profilePatientId = isEditMode ? admissionData?.patientId : patientId;

  const {
    data: patientRes,
    isLoading: patientLoading,
    isError: patientError,
  } = usePatientByIdQuery(profilePatientId, { skip: !profilePatientId });

  // ---------------- Async option loaders ----------------
  const patientsLoader = usePatientList();
  const admittingLoader = useProviderMasterList();
  const attendingLoader = useProviderMasterList();
  const referringLoader = useProviderMasterList();
  const servicesLoader = useSpecialityList();
  const previousAdmissionsLoader = usePreviousAdmissionList(profilePatientId);
  const opdVisitsLoader = useOPDVisitList(profilePatientId);

  const loaders = useMemo(
    () => ({
      patients: patientsLoader,
      admittingPhysicians: admittingLoader,
      attendingPhysicians: attendingLoader,
      referringPhysicians: referringLoader,
      hospitalServices: servicesLoader,
      previousAdmissions: previousAdmissionsLoader,
      opdVisits: opdVisitsLoader,
    }),
    [
      patientsLoader,
      admittingLoader,
      attendingLoader,
      referringLoader,
      servicesLoader,
      previousAdmissionsLoader,
      opdVisitsLoader,
    ]
  );

  // ---------------- Ward → Room → Bed cascade (create only) ----------------
  const { data: wardsData } = useGetWardsQuery(
    { pageNumber: 1, pageSize: 200 },
    { skip: isEditMode }
  );
  const { data: roomsData } = useGetRoomsByWardQuery(wardId, {
    skip: isEditMode || !wardId,
  });
  const { data: bedsData, isFetching: bedsLoading } = useGetBedsByRoomQuery(
    roomId,
    {
      skip: isEditMode || !roomId,
      refetchOnMountOrArgChange: true,
    }
  );

  const wardOptions = useMemo(
    () =>
      (wardsData?.data ?? []).map((w) => ({
        label: `${w.wardCode} - ${w.wardName}`,
        value: w.id,
      })),
    [wardsData]
  );
  const roomOptions = useMemo(
    () =>
      (roomsData?.data ?? []).map((r) => ({
        label: `${r.roomCode} - ${r.roomName}`,
        value: r.id,
      })),
    [roomsData]
  );
  const bedOptions = useMemo(
    () =>
      (bedsData?.data ?? [])
        .filter((b) => b.status === "Vacant")
        .map((b) => ({ label: `${b.bedCode} (${b.bedType})`, value: b.id })),
    [bedsData]
  );

  // ---------------- Handlers ----------------
  const handlePatientChange = useCallback(
    (_value, raw) => {
      setLabel("patientId", raw ? patientOptionLabel(raw) : "");
      setValue("sourceOPDVisitId", null);
      setValue("previousAdmissionId", null);
      setLabel("sourceOPDVisitId", "");
      setLabel("previousAdmissionId", "");
    },
    [setLabel, setValue]
  );

  const handleChangePatient = () => {
    setValue("patientId", null);
    handlePatientChange(null, null);
    setActiveStep(0);
  };

  const handleWardChange = () => {
    setValue("roomId", null);
    setValue("bedId", null);
  };
  const handleRoomChange = () => setValue("bedId", null);

  // ---------------- Step navigation ----------------
  const validateStep = useCallback(
    (index) => trigger(ADMISSION_STEPS[index].fields, { shouldFocus: true }),
    [trigger]
  );

  // Backward: always allowed. Forward: every step in between must pass.
  const goToStep = useCallback(
    async (target) => {
      if (target === activeStep) return;
      if (target < activeStep) {
        setActiveStep(target);
        return;
      }
      for (let i = activeStep; i < target; i += 1) {
        const ok = await validateStep(i);
        if (!ok) {
          setActiveStep(i);
          return;
        }
        setCompletedSteps((prev) =>
          prev.has(i) ? prev : new Set(prev).add(i)
        );
      }
      setActiveStep(target);
    },
    [activeStep, validateStep]
  );

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeStep]);

  const errorSteps = new Set(
    ADMISSION_STEPS.flatMap((s, i) =>
      s.fields.some((f) => formState.errors[f]) ? [i] : []
    )
  );

  const handleReset = () => {
    reset(getCreateDefaults());
    setLabels({});
    setCompletedSteps(new Set());
    setActiveStep(0);
  };

  // ---------------- Submit ----------------
  const onSubmit = async (values) => {
    const payload = buildAdmissionPayload(values, {
      isEditMode,
      admissionData,
      id,
    });
    try {
      const res = isEditMode
        ? await updateAdmission(payload).unwrap()
        : await createAdmission(payload).unwrap();

      if (isEditMode) {
        handleApiSuccess("Admission updated successfully");
      } else {
        const admissionNumber =
          res?.data?.admissionNumber || res?.admissionNumber;
        // One-time value the user may need to note — blocking dialog, not a toast.
        await Swal.fire({
          icon: "success",
          title: "Admission created",
          html: admissionNumber
            ? `Admission number: <b>${admissionNumber}</b>`
            : "The patient has been admitted.",
          confirmButtonText: "OK",
          confirmButtonColor: "#ea1e21",
        });
      }
      router.push("/dashboard/ipdAdmission");
    } catch (err) {
      handleApiError(err?.data?.message || err?.message);
    }
  };

  const onInvalid = (errors) => {
    const invalid = ADMISSION_STEPS.filter((s) =>
      s.fields.some((f) => errors[f])
    );
    if (invalid[0]) setActiveStep(ADMISSION_STEPS.indexOf(invalid[0]));
    handleApiError(
      `Please complete: ${invalid.map((s) => s.title).join(", ")}`
    );
  };

  // ---------------- Render ----------------
  if (isEditMode && admissionLoading) {
    return (
      <div className="mt-18 p-6 text-sm text-gray-500">Loading admission…</div>
    );
  }
  if (isEditMode && (admissionError || !admissionData)) {
    return (
      <div className="mt-18 p-6 text-sm text-red-600">Admission not found.</div>
    );
  }

  const step = ADMISSION_STEPS[activeStep];
  const nextStep = ADMISSION_STEPS[activeStep + 1];
  const isLastStep = activeStep === LAST_STEP;
  const isBusy = formState.isSubmitting || creating || updating;
  const StepComponent = STEP_COMPONENTS[step.id];
  const StepIcon = step.icon;

  const stepProps = {
    isEditMode,
    admissionData,
    patientId: profilePatientId,
    loaders,
    labels,
    setLabel,
    onPatientChange: handlePatientChange,
    wardOptions,
    roomOptions,
    bedOptions,
    bedsLoading,
    roomSelected: Boolean(roomId) && !bedsLoading,
    hasVacantBeds: bedOptions.length > 0,
    onWardChange: handleWardChange,
    onRoomChange: handleRoomChange,
    goToStep,
  };

  return (
    <div className="mt-18 min-h-[calc(100vh-73px)] w-full bg-(--main-bg) p-4 md:p-6">
      <Link
        href="/dashboard/ipdAdmission"
        className="group mb-4 inline-flex items-center gap-2 text-sm font-medium duration-300 hover:text-(--primary-red)"
      >
        <GoArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1 rtl:rotate-180" />
        Back to Admissions
      </Link>

      <header className="mb-5">
        <h1 className="text-2xl font-bold text-primary md:text-3xl">
          {isEditMode ? "Update Admission" : "New Admission"}
        </h1>
        <p className="text-gray-500">
          {isEditMode
            ? "Update the details of this admission"
            : "Admit a patient into a vacant bed"}
        </p>
      </header>

      {profilePatientId ? (
        <PatientProfileCard
          patient={patientRes?.data}
          isLoading={patientLoading}
          isError={patientError}
          onChangePatient={isEditMode ? undefined : handleChangePatient}
        />
      ) : (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5 mb-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-primary">Selected Patient</p>
              <p className="mt-1 text-sm text-slate-500">
                Select a patient in Step 1 to display their profile here.
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
              Patient not selected
            </span>
          </div>
        </section>
      )}

      <FormProvider {...methods}>
        <SelectedOptionCacheProvider>
          <form
            noValidate
            onSubmit={
              isLastStep
                ? handleSubmit(onSubmit, onInvalid)
                : (e) => {
                    e.preventDefault(); // Enter key = Next, never an early submit
                    goToStep(activeStep + 1);
                  }
            }
          >
            <div
              ref={topRef}
              className="scroll-mt-24 rounded-xl border border-gray-200 bg-white shadow-sm md:flex"
            >
              <AdmissionStepper
                steps={ADMISSION_STEPS}
                activeIndex={activeStep}
                completed={completedSteps}
                errorSteps={errorSteps}
                onSelect={goToStep}
              />

              <div className="flex min-w-0 flex-1 flex-col p-5 md:p-6">
                <div className="flex items-start gap-4 border-b border-gray-200 pb-5">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <StepIcon className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {activeStep + 1}. {step.title}
                    </h2>
                    <p className="text-sm text-gray-500">{step.description}</p>
                  </div>
                </div>

                <div className="flex-1 py-6">
                  <StepComponent {...stepProps} />
                </div>

                <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-5">
                  {!isEditMode && (
                    <Button
                      type="button"
                      variant="dangerOutline"
                      onClick={handleReset}
                      disabled={isBusy}
                    >
                      <FiRotateCcw className="me-1.5" /> Reset
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/dashboard/ipdAdmission")}
                    disabled={isBusy}
                  >
                    Cancel
                  </Button>
                  {activeStep > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setActiveStep((s) => s - 1)}
                      disabled={isBusy}
                    >
                      <FiArrowLeft className="me-1.5 rtl:rotate-180" /> Back
                    </Button>
                  )}
                  {isLastStep ? (
                    <Button
                      key="submit"
                      type="submit"
                      variant="danger"
                      disabled={isBusy}
                    >
                      {isBusy
                        ? "Saving…"
                        : isEditMode
                        ? "Update Admission"
                        : "Save Admission"}
                    </Button>
                  ) : (
                    <Button
                      key="next"
                      type="button"
                      variant="danger"
                      onClick={() => goToStep(activeStep + 1)}
                    >
                      Next: {nextStep.title}{" "}
                      <FiArrowRight className="ms-1.5 rtl:rotate-180" />
                    </Button>
                  )}
                </footer>
              </div>
            </div>
          </form>
        </SelectedOptionCacheProvider>
      </FormProvider>
    </div>
  );
}
