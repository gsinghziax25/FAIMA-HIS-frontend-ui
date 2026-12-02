import { opdMasterApi } from "@/features/api/opdMasterApi";
import { opdWorkflowApi } from "@/features/api/opdWorkflowApi";
import type { store } from "@/store";

export type ConsultationDispatch = typeof store.dispatch;

const rows = (response: any) => {
  if (response?.success === false || Number(response?.status) >= 400) {
    throw new Error("Unable to load saved consultation sections");
  }
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const saved = (row: any) =>
  Boolean(row?.id) && row.isActive !== false &&
  row.isDelete !== true && row.isDeleted !== true;

const documented = (value: unknown) => String(value ?? "").trim() !== "";

export async function getMissingConsultationSections(
  dispatch: ConsultationDispatch,
  opVisitId: string,
  patientId: string,
  requireSignedSoap = false
) {
  const options = { forceRefetch: true, subscribe: false };
  const workflow = opdWorkflowApi.endpoints;
  const master = opdMasterApi.endpoints;
  const [general, systemic, diagnoses, goals, prescriptions, education, notes] = await Promise.all([
    dispatch(workflow.getGeneralExaminationByVisit.initiate(opVisitId, options)).unwrap(),
    dispatch(workflow.getSystemExaminationByVisit.initiate(opVisitId, options)).unwrap(),
    dispatch(master.getOPDListDiagnosis.initiate({ opVisitId }, options)).unwrap(),
    dispatch(master.getCarePlanGoalsByPatient.initiate(patientId, options)).unwrap(),
    dispatch(master.getOPDListPrescription.initiate({ opVisitId }, options)).unwrap(),
    dispatch(workflow.getPatientEducationByVisit.initiate(opVisitId, options)).unwrap(),
    requireSignedSoap
      ? dispatch(workflow.getConsultationsByVisit.initiate(opVisitId, options)).unwrap()
      : [],
  ]);

  const prescriptionHeaders = rows(prescriptions);
  const prescriptionItems = Array.isArray(prescriptions?.prescriptionItems)
    ? prescriptions.prescriptionItems
    : prescriptionHeaders.filter(saved).flatMap((header) => header.prescriptionItems ?? []);

  const missing: string[] = [];
  if (requireSignedSoap && !rows(notes).some((note) =>
    saved(note) && note.isSigned && !note.isAddendum &&
    [note.subjective, note.objective, note.assessment, note.opdPlan].some(documented)
  )) {
    missing.push("consultAdd.soap.title");
  }
  if (!rows(general).some(saved) && !rows(systemic).some(saved)) {
    missing.push("consultAdd.tabs.examination");
  }
  if (!rows(diagnoses).some(saved)) missing.push("consultAdd.tabs.diagnosis");
  if (!rows(goals).some((goal) => saved(goal) && (goal.opVisitId ?? goal.visitId) === opVisitId && documented(goal.goalText))) {
    missing.push("consultAdd.tabs.treatmentPlan");
  }
  if (!prescriptionItems.some((item: any) => saved(item) ||
    (item?.medicineId && item.isActive !== false && item.isDelete !== true && item.isDeleted !== true))) {
    missing.push("consultAdd.tabs.prescription");
  }
  if (!rows(education).some(saved)) missing.push("consultAdd.tabs.patientEducation");
  return missing;
}
