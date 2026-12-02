"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import { GoArrowLeft } from "react-icons/go";

import { Card, CardDescription } from "@/components/ui/card";
import {
  useAddSocialHistoryMutation,
  useSocialHistoryByIdQuery,
} from "@/features/api/socialHistoryApi";
import { useAddPhysicalExaminationMutation } from "@/features/api/physicalExamination";
import {
  useRecordTriageMutation,
  useGetTodaysQueueQuery,
  useAddPatientAllergyMutation,
  useCheckInPatientMutation,
  useUpdateVisitStatusMutation,
} from "@/features/api/opdWorkflowApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import VitalSignsSection from "./components/VitalSignsSection";
import TriageAssessmentSection from "./components/TriageAssessmentSection";
import SocialHistorySection from "./components/SocialHistorySection";
import PhysicalExaminationSection from "./components/PhysicalExaminationSection";
import GeneralExaminationSection from "./components/GeneralExaminationSection";
import AllergySection from "./components/AllergySection";
import ImmunizationSection from "./components/ImmunizationSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import PatientProfileCard from "../../opdDoctor/add/components/PatientProfileCard";
import SocialHistoryCard from "../../opdDoctor/add/components/SocialHistoryCard";
import AllergyCard from "../../opdDoctor/add/components/AllergyCard";
import SafetyAlertDialog, {
  useSafetyAlerts,
} from "@/components/patient/SafetyAlertDialog";
import { AlertButton } from "@/components/patient/components/AlertButton";
import PageWrapper from "@/components/layout/PageWrapper";

// ── safe array extractor ──
const toArray = (r) => {
  const d = r?.data ?? r;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.items)) return d.items;
  if (Array.isArray(d?.results)) return d.results;
  if (Array.isArray(d?.patients)) return d.patients;
  return [];
};

// Wraps LTR data (IDs, English master-data names) so it keeps its order inside Arabic text.
// Built from char codes so no invisible characters live in the source.
const FSI = String.fromCharCode(0x2068);
const PDI = String.fromCharCode(0x2069);
const isolate = (v) => `${FSI}${v ?? ""}${PDI}`;

// ── main component ───
const Page = () => {
  const t = useT("opd");
  const { direction } = useDirection();
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get("patientId");
  const appointmentId = searchParams.get("appointmentId");
  const providerIdParam = searchParams.get("providerId");
  const reasonParam = searchParams.get("reason") ?? "";
  const opVisitId = searchParams.get("opVisitId");

  const userId = user?.userData?.user?.id ?? user?.id;
  const tenantId = user?.userData?.user?.tenantId ?? user?.tenantId;
  const entityId =
    user?.userData?.user?.selectedEntityId ??
    user?.selectedEntityId ??
    user?.entityId;

  const [open, setOpen] = useState(false);
  const { alertCount } = useSafetyAlerts({
    patientId: patientId,
    visitId: opVisitId,
  });
  const hasCriticalAlerts = alertCount > 0;

  // ── refs for FormMaster ──
  const socialHistoryRef = useRef(null);
  const physicalExamRef = useRef(null);
  const allergyRef = useRef(null);

  // ── triage state ──
  const [selectedSeverityId, setSelectedSeverityId] = useState(null);
  const [selectedSeverityName, setSelectedSeverityName] = useState(null);
  const [selectedComplaints, setSelectedComplaints] = useState([]);
  // Per-complaint detail, keyed by complaintMasterId — duration/severity/
  // onsetType are captured per complaint (a headache and a fracture don't
  // share one severity), synced to whichever ids are currently selected.
  const [complaintDetails, setComplaintDetails] = useState({});
  const [triageNotes, setTriageNotes] = useState("");
  const [informantType, setInformantType] = useState("");
  const [informantError, setInformantError] = useState("");

  const [complaintsError, setComplaintsError] = useState("");

  const handleComplaintsChange = (ids, rawOptions) => {
    setSelectedComplaints(ids);
    if (ids?.length) setComplaintsError("");
    setComplaintDetails((prev) => {
      const next = {};
      ids.forEach((id) => {
        const raw = rawOptions?.find((r) => r.value === id);
        next[id] = prev[id] ?? {
          label: raw?.label ?? "",
          duration: "",
          severity: "",
          onsetType: "",
        };
      });
      return next;
    });
  };

  const updateComplaintDetail = (id, field, value) => {
    setComplaintDetails((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  // ── allergy state ──
  const [allergyForm, setAllergyForm] = useState({});
  const [allergenName, setAllergenName] = useState("");
  const [onsetDate, setOnsetDate] = useState("");
  const [isActiveAllergy, setIsActiveAllergy] = useState("yes");
  const setAllergyField = (key) => (val) =>
    setAllergyForm((p) => ({ ...p, [key]: val }));

  const { data: queueResponse } = useGetTodaysQueueQuery(
    {},
    { skip: !patientId }
  );

  const { data: socialHistoryData } = useSocialHistoryByIdQuery(
    { id: patientId },
    { skip: !patientId }
  );

  // ── mutations ──
  const [recordTriage, { isLoading: savingTriage }] = useRecordTriageMutation();
  const [socialHistoryPost, { isLoading: savingSocial }] =
    useAddSocialHistoryMutation();
  const [physicalExamPost, { isLoading: savingPhysical }] =
    useAddPhysicalExaminationMutation();
  const [addPatientAllergy, { isLoading: savingAllergy }] =
    useAddPatientAllergyMutation();
  const [checkInPatient, { isLoading: checkingIn }] =
    useCheckInPatientMutation();
  const [updateStatus] = useUpdateVisitStatusMutation();

  // ── visitId state: set from queue or from auto-checkin ──
  const [visitIdState, setVisitIdState] = useState(null);
  const [autoCheckedIn, setAutoCheckedIn] = useState(false);

  // resolve visitId: prefer queue lookup, fallback to state (after auto check-in)
  const queueEntries = toArray(queueResponse);
  const activeQueueEntry = queueEntries.find((q) => q.patientId === patientId);

  // auto check-in: if queue loaded, patient NOT in queue at all, AND we have appointmentId
  useEffect(() => {
    if (
      !autoCheckedIn &&
      !opVisitId &&
      !activeQueueEntry && // patient not in queue at all (not just missing visitId)
      queueResponse !== undefined && // queue has loaded
      appointmentId &&
      patientId &&
      userId
    ) {
      setAutoCheckedIn(true); // prevent double-call
      checkInPatient({
        appointmentId,
        patientId,
        providerId: providerIdParam,
        reasonForVisit: reasonParam,
        checkInTime: new Date().toISOString(),
        checkedInBy: userId,
        tenantId,
        entityId,
      })
        .unwrap()
        .then((res) => {
          const vid = res?.data?.visitId ?? res?.visitId;
          if (vid) setVisitIdState(vid);
        })
        .catch(() => {
          // silently fail — the validation in submit handlers will catch missing visitId
        });
    }
  }, [
    queueResponse,
    opVisitId,
    autoCheckedIn,
    appointmentId,
    patientId,
    userId,
    tenantId,
    entityId,
    providerIdParam,
    reasonParam,
    checkInPatient,
  ]);

  const initialSocialHistoryValues = {
    smoking: socialHistoryData?.[0]?.smoking ? "yes" : "no",
    smokingStatus: socialHistoryData?.[0]?.smokingStatus || "",
    packYears: socialHistoryData?.[0]?.packYears?.toString() || "",

    alcohol: socialHistoryData?.[0]?.alcohol ? "yes" : "no",
    alcoholFrequency: socialHistoryData?.[0]?.alcoholFrequency || "",

    exercise: socialHistoryData?.[0]?.exercise || "",
    diet: socialHistoryData?.[0]?.diet || "",
    occupation: socialHistoryData?.[0]?.occupation || "",
    maritalStatus: socialHistoryData?.[0]?.maritalStatus || "",
    livingSituation: socialHistoryData?.[0]?.livingSituation || "",
  };

  // ── helpers ──
  const showAlert = (icon, text) =>
    Swal.fire({ icon, text, confirmButtonColor: "#446986" });

  // ── TRIAGE HANDLER ──
  const handleTriageSubmit = async () => {
    if (!selectedSeverityId) {
      showAlert("warning", t("triage.toast.selectSeverity"));
      return;
    }

    if (!selectedComplaints.length) {
      const msg = t("triage.toast.complaintsRequired");
      setComplaintsError(msg);
      showAlert("warning", msg);
      return;
    }

    if (!informantType) {
      setInformantError(t("triage.assessment.reportedByRequired"));
      return;
    }

    try {
      await recordTriage({
        opVisitId: opVisitId,
        severity: selectedSeverityId,
        notes: triageNotes,
        chiefComplaints: selectedComplaints.map((c) => ({
          complaintMasterId: c,
          informantType,
          duration: complaintDetails[c]?.duration || null,
          severity: complaintDetails[c]?.severity
            ? Number(complaintDetails[c].severity)
            : null,
          onsetType: complaintDetails[c]?.onsetType || null,
        })),
        triageBy: userId,
        triageTime: new Date().toISOString(),
        tenantId,
        entityId,
      }).unwrap();
      await updateStatus({
        visitId: opVisitId,
        newStatus: "Triaged",
        updatedBy: userId,
        notes: "test",
      }).unwrap();
      Swal.fire({
        icon: "success",
        title: t("triage.toast.triaged", {
          priority: isolate(selectedSeverityName),
        }),
        confirmButtonColor: "#446986",
      });
      setSelectedSeverityId(null);
      setSelectedSeverityName(null);
      setSelectedComplaints([]);
      setComplaintDetails({});
      setTriageNotes("");
      setInformantType("");
      setInformantError("");
      setComplaintsError("");
    } catch (error) {
      showAlert("error", t("triage.toast.triageFailed"));
    }
  };

  // ── SOCIAL HISTORY HANDLER ──
  const handleSocialHistorySubmit = async () => {
    try {
      if (!socialHistoryRef.current) {
        showAlert("error", t("triage.toast.formNotInitialized"));
        return;
      }
      if (typeof socialHistoryRef.current.validate !== "function") {
        showAlert("error", t("triage.toast.validationUnavailable"));
        return;
      }
      const valid = await socialHistoryRef.current.validate();
      if (!valid) return;
      const raw = socialHistoryRef.current.getValues();

      // Helper to parse boolean values
      const parseBoolean = (val) => {
        if (typeof val === "boolean") return val;
        if (typeof val === "string")
          return val.toLowerCase() === "yes" || val === "true";
        return !!val;
      };
      const alcohol = parseBoolean(raw?.alcohol);

      const response = await socialHistoryPost({
        ...raw,
        smoking: parseBoolean(raw?.smoking),
        alcohol: parseBoolean(raw?.alcohol),
        packYears: alcohol ? raw?.packYears || null : null,
        createdBy: userId,
        createdOn: new Date().toISOString(),
        patientId,
        isActive: true,
        isDelete: false,
        tenantId,
        entityId,
      }).unwrap();
      showAlert("success", response?.message || t("triage.toast.socialSaved"));
      socialHistoryRef.current?.reset?.();
    } catch (error) {
      console.log("error:", error);
      showAlert(
        "error",
        error?.data?.message || t("triage.toast.socialFailed")
      );
    }
  };

  // ── PHYSICAL EXAMINATION HANDLER ──
  const handlePhysicalExamSubmit = async () => {
    if (!opVisitId) {
      showAlert(
        "error",
        t("triage.toast.physicalNotInQueue", { patientId: isolate(patientId) })
      );
      return;
    }
    try {
      if (!physicalExamRef.current) {
        showAlert("error", t("triage.toast.formNotInitialized"));
        return;
      }
      if (typeof physicalExamRef.current.validate !== "function") {
        showAlert("error", t("triage.toast.validationUnavailable"));
        return;
      }
      const valid = await physicalExamRef.current.validate();
      if (!valid) return;
      const raw = physicalExamRef.current.getValues();

      const response = await physicalExamPost({
        ...raw,
        isNormal: raw?.isNormal === "true" || raw?.isNormal === true,
        examinationTime: new Date().toISOString(),
        opVisitId: opVisitId,
        examinedBy: userId,
        createdBy: userId,
        createdOn: new Date().toISOString(),
        isActive: true,
        isDelete: false,
        tenantId,
        entityId,
      }).unwrap();
      showAlert(
        "success",
        response?.message || t("triage.toast.physicalSaved")
      );
      physicalExamRef.current?.reset?.();
    } catch (error) {
      showAlert("error", t("triage.toast.physicalFailed"));
    }
  };

  const handleAllergySubmit = async () => {
    try {
      if (!allergyRef.current) {
        showAlert("error", t("triage.toast.formNotInitialized"));
        return;
      }

      const valid = await allergyRef.current.validate();
      if (!valid) return;

      const raw = allergyRef.current.getValues();

      await addPatientAllergy({
        patientId,
        visitId: opVisitId,
        allergen: raw?.allergenName?.trim(),
        allergyType: raw?.allergenType,
        reaction: raw?.reaction,
        severity: raw?.severity,
        onsetDate: raw?.onsetDate || null,
      }).unwrap();

      showAlert("success", t("triage.toast.allergySaved"));

      allergyRef.current?.reset?.();
    } catch (error) {
      showAlert("error", t("triage.toast.allergyFailed"));
    }
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between -mt-6">
        <h2 className="text-2xl text-gray-700 font-bold">
          {t("triage.page.title")}
        </h2>

        <div className="flex gap-3 items-center">
          <div className="">
            <AlertButton
              alertCount={alertCount}
              hasCriticalAlerts={hasCriticalAlerts}
              onClick={() => setOpen(true)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => router.push(`/dashboard/opdNurse`)}
            className="my-5 group flex items-center gap-2 "
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />{" "}
            {t("common.back")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 items-start h-[calc(100vh-160px)]">
        {/* LEFT SIDEBAR */}
        <div className="col-span-3 self-start pb-5 h-full overflow-y-auto">
          <PatientProfileCard patientId={patientId} />

          <div className="mt-2">
            <SocialHistoryCard patientId={patientId} />
          </div>

          <div className="mt-2">
            <AllergyCard patientId={patientId} />
          </div>
        </div>
        <div className="rounded-lg bg-white overflow-hidden col-span-9 h-full overflow-y-auto">
          <Card className={`border-none p-0 rounded-none`}>
            <CardDescription className="p-0">
              <Tabs
                defaultValue="vitalSession"
                className="w-full p-2 mt-2"
                dir={direction}
              >
                <TabsList className={`border-b-2 border-gray-200`}>
                  <TabsTrigger value="vitalSession">
                    {t("triage.page.tabs.vitalSession")}
                  </TabsTrigger>
                  <TabsTrigger value="triageAssessment">
                    {t("triage.page.tabs.triageAssessment")}
                  </TabsTrigger>
                  <TabsTrigger value="socialHistory">
                    {t("triage.page.tabs.socialHistory")}
                  </TabsTrigger>
                  {/* <TabsTrigger value="physicalExamination">
                      {t("triage.page.tabs.physicalExamination")}
                    </TabsTrigger>
                    <TabsTrigger value="generalExamination">
                      {t("triage.page.tabs.generalExamination")}
                    </TabsTrigger> */}
                  <TabsTrigger value="allergy">
                    {t("triage.page.tabs.allergy")}
                  </TabsTrigger>
                  <TabsTrigger value="immunization">
                    {t("triage.page.tabs.immunization")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="vitalSession">
                  {/* ══ VITAL SIGNS ═══*/}
                  <VitalSignsSection
                    opVisitId={opVisitId}
                    patientId={patientId}
                    userId={userId}
                    tenantId={tenantId}
                    entityId={entityId}
                  />
                </TabsContent>
                <TabsContent value="triageAssessment">
                  {/* ══ TRIAGE ASSESSMENT ══ */}
                  <TriageAssessmentSection
                    selectedSeverityId={selectedSeverityId}
                    setSelectedSeverityId={setSelectedSeverityId}
                    setSelectedSeverityName={setSelectedSeverityName}
                    selectedComplaints={selectedComplaints}
                    setSelectedComplaints={handleComplaintsChange}
                    complaintDetails={complaintDetails}
                    updateComplaintDetail={updateComplaintDetail}
                    triageNotes={triageNotes}
                    setTriageNotes={setTriageNotes}
                    informantType={informantType}
                    setInformantType={(value) => {
                      setInformantType(value);
                      setInformantError("");
                    }}
                    informantError={informantError}
                    handleTriageSubmit={handleTriageSubmit}
                    savingTriage={savingTriage}
                    //new params
                    opVisitId={opVisitId}
                    userId={userId}
                    tenantId={tenantId}
                    entityId={entityId}
                    complaintsError={complaintsError}
                  />
                </TabsContent>
                <TabsContent value="socialHistory">
                  {/* ══ SOCIAL HISTORY ══ */}
                  <SocialHistorySection
                    socialHistoryRef={socialHistoryRef}
                    handleSocialHistorySubmit={handleSocialHistorySubmit}
                    savingSocial={savingSocial}
                    initialValue={initialSocialHistoryValues}
                  />
                </TabsContent>
                <TabsContent value="physicalExamination">
                  {/* ══ PHYSICAL EXAMINATION ══ */}
                  <PhysicalExaminationSection
                    opVisitId={opVisitId}
                    physicalExamRef={physicalExamRef}
                    handlePhysicalExamSubmit={handlePhysicalExamSubmit}
                    savingPhysical={savingPhysical}
                  />
                </TabsContent>
                <TabsContent value="generalExamination">
                  {/* ══ GENERAL EXAMINATION (PICCLE) ══ */}
                  <GeneralExaminationSection opVisitId={opVisitId} />
                </TabsContent>
                <TabsContent value="allergy">
                  {/* ══ ALLERGY ══ */}
                  <AllergySection
                    allergyRef={allergyRef}
                    allergyForm={allergyForm}
                    setAllergyField={setAllergyField}
                    allergenName={allergenName}
                    setAllergenName={setAllergenName}
                    onsetDate={onsetDate}
                    setOnsetDate={setOnsetDate}
                    isActiveAllergy={isActiveAllergy}
                    setIsActiveAllergy={setIsActiveAllergy}
                    handleAllergySubmit={handleAllergySubmit}
                    savingAllergy={savingAllergy}
                    patientId={patientId}
                  />
                </TabsContent>
                <TabsContent value="immunization">
                  {/* ══ IMMUNIZATION ══ */}
                  <ImmunizationSection patientId={patientId} />
                </TabsContent>
              </Tabs>
            </CardDescription>
          </Card>
        </div>
      </div>

      <SafetyAlertDialog
        patientId={patientId}
        visitId={opVisitId}
        open={open}
        onOpenChange={setOpen}
      />
    </PageWrapper>
  );
};

export default Page;
