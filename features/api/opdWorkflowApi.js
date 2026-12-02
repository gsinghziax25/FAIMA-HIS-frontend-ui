import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { opdMasterApi } from "./opdMasterApi";

export const opdWorkflowApi = createApi({
  reducerPath: "opdWorkflowApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Queue",
    "VitalAlerts",
    "PatientAllergies",
    "VisitSummary",
    "PatientHistory",
    "FollowUps",
    "Investigations",
    "providerDashboardList",
    "Triage",
    "ChiefComplaint",
    "PresentIllness",
    "MedicalHistory",
    "FamilyHistory",
    "ObstetricHistory",
    "ReviewOfSystems",
    "SystemExamination",
    "GeneralExamination",
    "ClinicalNotes",
    "Referrals",
    "ConsultationTemplates",
    "Immunizations",
    "PatientEducation",
    "ConsultationSign",
    "PatientReportedMedication",
  ],
  endpoints: (builder) => ({
    // ── VISIT ──────────────────────────────────────────────────
    getOPVisitById: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_OPVisit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["Queue"],
    }),

    // ── QUEUE ──────────────────────────────────────────────────
    getTodaysQueue: builder.query({
      query: ({ providerId, status } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        if (status) params.append("status", status);
        return {
          url: `/api/opd/queue/today?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Queue"],
    }),

    // ── CHECK-IN ────────────────────────────────────────────────
    checkInPatient: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/checkin",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue"],
    }),

    walkInCheckIn: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/walkin",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue"],
    }),

    // ── VITALS ─────────────────────────────────────────────────
    recordVitals: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/vitals/record",
        method: "POST",
        body: payload,
      }),
      // invalidatesTags: ["VitalAlerts", "VisitSummary"],
      invalidatesTags: (result, error, arg) => [
        { type: "VitalAlerts", id: arg.patientId },
        "VisitSummary",
      ],
    }),

    getVitalSessionByOPVisitId: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_VitalSession/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["VitalAlerts"],
    }),

    // ── TRIAGE ─────────────────────────────────────────────────
    recordTriage: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/triage/record",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Triage"],
    }),
    getTriageByVisitId: builder.query({
      query: ({ opVisitId }) => ({
        url: `/api/OPD_Triage/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["Triage"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    // ── VITAL ALERTS ───────────────────────────────────────────
    getVitalAlerts: builder.query({
      query: ({ visitId, unacknowledgedOnly = false }) => ({
        url: `/api/opd/visit/${visitId}/vital-alerts?unacknowledgedOnly=${unacknowledgedOnly}`,
        method: "GET",
      }),
      providesTags: ["VitalAlerts"],
    }),

    acknowledgeVitalAlert: builder.mutation({
      query: ({ alertId, acknowledgedBy }) => ({
        url: `/api/opd/vital-alert/${alertId}/acknowledge?acknowledgedBy=${acknowledgedBy}`,
        method: "POST",
      }),
      invalidatesTags: ["VitalAlerts"],
    }),

    // ── PATIENT CONTEXT ────────────────────────────────────────
    searchPatients: builder.query({
      query: ({ name, phone, mrn, email, dateOfBirth } = {}) => {
        const params = new URLSearchParams();
        if (name) params.append("name", name);
        if (phone) params.append("phone", phone);
        if (mrn) params.append("mrn", mrn);
        if (email) params.append("email", email);
        if (dateOfBirth) params.append("dateOfBirth", dateOfBirth);
        return {
          url: `/api/opd/patient/search?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    getPatientAllergies: builder.query({
      query: (patientId) => ({
        url: `/api/opd/patient/${patientId}/allergies`,
        method: "GET",
      }),
      providesTags: ["PatientAllergies"],
    }),

    addPatientAllergy: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/patient/allergy/add",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PatientAllergies"],
    }),

    // Any clinician can amend an allergy record, not just the one who first
    // documented it (Epic/Cerner both work this way — see AllergyCard.jsx).
    updatePatientAllergy: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/patient/allergy/update",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["PatientAllergies"],
    }),

    getConsultationsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Consultation/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["ConsultationSign"],
    }),

    createConsultationAmendment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/OPD_Consultation/${id}/amendment`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["ConsultationSign"],
    }),

    getChiefComplaintsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_ChiefComplaint/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["ChiefComplaint"],
    }),
    addChiefComplaint: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ChiefComplaint",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ChiefComplaint"],
    }),

    getPatientReportedMedicationsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_PatientReportedMedication/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["PatientReportedMedication"],
    }),

    addPatientReportedMedication: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PatientReportedMedication",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PatientReportedMedication"],
    }),

    getPatientEducationByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_PatientEducation/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["PatientEducation"],
    }),

    addPatientEducation: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PatientEducation",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PatientEducation"],
    }),

    getPatientHistory: builder.query({
      query: (patientId) => ({
        url: `/api/opd/patient/${patientId}/history`,
        method: "GET",
      }),
      providesTags: ["PatientHistory"],
    }),

    getPatientAlerts: builder.query({
      query: ({ patientId, visitId } = {}) => {
        const params = new URLSearchParams();
        if (visitId) params.append("visitId", visitId);
        return {
          url: `/api/opd/patient/${patientId}/alerts?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: (result, error, { patientId }) => [
        { type: "VitalAlerts", id: patientId },
      ],
    }),

    getPatientPastVisits: builder.query({
      query: ({ patientId, pageNumber = 1, pageSize = 5 }) => ({
        url: `/api/opd/patient/${patientId}/past-visits?pageNumber=${pageNumber}&pageSize=${pageSize}`,
        method: "GET",
      }),
    }),

    getActivePrescriptions: builder.query({
      query: (patientId) => ({
        url: `/api/opd/prescriptions/${patientId}/active`,
        method: "GET",
      }),
    }),

    // ── VISIT ──────────────────────────────────────────────────
    getVisitSummary: builder.query({
      query: (visitId) => ({
        url: `/api/opd/visit/${visitId}/summary`,
        method: "GET",
      }),
      providesTags: ["VisitSummary"],
    }),

    getProviderIdInQueue: builder.query({
      query: (appointmentId) => ({
        url: `/api/OPD_OPVisit/ById?appointmentId=${appointmentId}`,
        method: "GET",
      }),
      providesTags: ["providerId"],
    }),

    updateVisitStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/status/update",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "VisitSummary"],
    }),

    postDiagnosisByDoc: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Diagnosis",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "VisitSummary"],
    }),

    callPatient: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/queue/call-next",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Callpatient"],
    }),
    postSoap: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Consultation",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["postSoap"],
    }),

    // ── APPOINTMENTS ────────────────────────────────────────────
    markNoShow: builder.mutation({
      query: ({ appointmentId, reason, markedBy }) => ({
        url: `/api/opd/appointment/${appointmentId}/no-show?reason=${encodeURIComponent(
          reason ?? ""
        )}&markedBy=${markedBy}`,
        method: "POST",
      }),
      invalidatesTags: ["Queue"],
    }),

    rescheduleAppointment: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/appointment/reschedule",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue"],
    }),

    bookOPDAppointment: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/appointment/book",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue"],
    }),

    getAvailableSlots: builder.query({
      query: ({ providerId, date }) => ({
        url: `/api/opd/appointment/slots?providerId=${providerId}&date=${date}`,
        method: "GET",
      }),
    }),

    // ── INVESTIGATIONS ─────────────────────────────────────────
    getPendingInvestigations: builder.query({
      query: ({ providerId, patientId, status } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        if (patientId) params.append("patientId", patientId);
        if (status) params.append("status", status);
        return {
          url: `/api/opd/investigations/pending?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Investigations"],
    }),

    collectSample: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/investigation/collect-sample",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Investigations"],
    }),

    updateInvestigationStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/investigation/status/update",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Investigations"],
    }),

    // ── FOLLOW-UPS ─────────────────────────────────────────────
    getFollowUpReminders: builder.query({
      query: ({ providerId, status } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        if (status) params.append("status", status);
        return {
          url: `/api/opd/followups/reminders?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["FollowUps"],
    }),

    getOverdueFollowUps: builder.query({
      query: ({ providerId } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        return {
          url: `/api/opd/followups/overdue?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["FollowUps"],
    }),

    updateFollowUpStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/followup/status/update",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FollowUps"],
    }),

    addUserProviderMapping: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ProviderProfile",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ProviderProfile"],
    }),

    getUserProviderMapping: builder.query({
      query: () => ({
        url: "/api/OPD_ProviderProfile",
        method: "GET",
      }),
      providesTags: ["ProviderProfile"],
    }),

    dischargePost: builder.mutation({
      query: (formData) => ({
        url: "/api/opd/visit/discharge",
        method: "POST",
        body: formData,
        formData: true,
      }),
      invalidatesTags: ["FollowUps"],
    }),

    // ── PRESCRIPTION SAFETY ────────────────────────────────────
    checkPrescriptionSafety: builder.mutation({
      query: ({ patientId, opVisitId, medicineIds }) => ({
        url: "/api/opd/prescription/check-safety",
        method: "POST",
        body: { patientId, opVisitId, medicineIds },
      }),
    }),

    // ── CONSULTATION (orchestrated) ────────────────────────────
    completeConsultation: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/consultation/complete",
        method: "POST",
        body: payload,
      }),
      // ConsultationSign: completing signs the note, so the by-visit consultation list
      // (which drives the locked/signed state on the doctor station) must refetch.
      invalidatesTags: ["Queue", "VisitSummary", "ConsultationSign"],
    }),

    // ── HISTORY TAB ────────────────────────────────────────────
    getPresentIllnessByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_PresentIllnessHistory/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["PresentIllness"],
    }),
    addPresentIllness: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PresentIllnessHistory",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PresentIllness"],
    }),
    updatePresentIllness: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PresentIllnessHistory",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["PresentIllness"],
    }),
    getMedicalHistoryByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/OPD_MedicalHistory/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["MedicalHistory"],
    }),
    addMedicalHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_MedicalHistory",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["MedicalHistory"],
    }),
    updateMedicalHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_MedicalHistory",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["MedicalHistory"],
    }),
    getFamilyHistoryByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/OPD_FamilyHistory/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["FamilyHistory"],
    }),
    addFamilyHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FamilyHistory",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FamilyHistory"],
    }),
    updateFamilyHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FamilyHistory",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["FamilyHistory"],
    }),
    getObstetricHistoryByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/OPD_ObstetricHistory/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["ObstetricHistory"],
    }),
    addObstetricHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ObstetricHistory",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ObstetricHistory"],
    }),
    updateObstetricHistory: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ObstetricHistory",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["ObstetricHistory"],
    }),

    // ── EXAMINATION TAB ────────────────────────────────────────
    getReviewOfSystemsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_ReviewOfSystems/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["ReviewOfSystems"],
    }),
    addReviewOfSystems: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReviewOfSystems",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ReviewOfSystems"],
    }),
    updateReviewOfSystems: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReviewOfSystems",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["ReviewOfSystems"],
    }),
    // "Mark remaining systems negative" — standard ROS shortcut, saves one row per
    // not-yet-reviewed system in a single request instead of one drawer submit each.
    addReviewOfSystemsBulk: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReviewOfSystems/bulk",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ReviewOfSystems"],
    }),
    getSystemExaminationByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_SystemExamination/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["SystemExamination"],
    }),
    addSystemExamination: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SystemExamination",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["SystemExamination"],
    }),
    updateSystemExamination: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SystemExamination",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["SystemExamination"],
    }),
    getGeneralExaminationByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_GeneralExamination/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["GeneralExamination"],
    }),
    addGeneralExamination: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_GeneralExamination",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["GeneralExamination"],
    }),
    updateGeneralExamination: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_GeneralExamination",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["GeneralExamination"],
    }),

    // ── CONSULTATION TEMPLATES & PRESCRIPTION FAVORITES ────────
    getConsultationTemplates: builder.query({
      query: (providerId) => ({
        url: `/api/opd/consultation/templates?providerId=${providerId}`,
        method: "GET",
      }),
      providesTags: ["ConsultationTemplates"],
    }),
    saveConsultationTemplate: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/consultation/template/save",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ConsultationTemplates"],
    }),
    getPrescriptionFavorites: builder.query({
      query: (providerId) => ({
        url: `/api/opd/prescription/favorites?providerId=${providerId}`,
        method: "GET",
      }),
    }),

    // ── REFERRAL WORKFLOW ──────────────────────────────────────
    createReferral: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/referral/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Referrals"],
    }),
    updateReferralStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/referral/status/update",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Referrals"],
    }),
    getIncomingReferrals: builder.query({
      query: ({ providerId, status } = {}) => {
        const params = new URLSearchParams();
        if (status) params.append("status", status);
        return {
          url: `/api/opd/referrals/incoming?providerId=${providerId}&${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Referrals"],
    }),
    getReferralsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Referral/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["Referrals"],
    }),
    getOpenReferrals: builder.query({
      query: ({ search, status } = {}) => {
        const params = new URLSearchParams();
        if (search) params.append("search", search);
        if (status) params.append("status", status);
        return {
          url: `/api/opd/referrals/open?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Referrals"],
    }),
    bookReferralAppointment: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/referral/book-appointment",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Referrals", "Queue"],

      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;

          dispatch(opdMasterApi.util.invalidateTags(["OPD"]));
        } catch (error) {
          // Don't invalidate if booking failed
        }
      },
    }),

    // ── PATIENT 360: LATEST VITALS ─────────────────────────────
    getLatestVitalsForPatient: builder.query({
      query: (patientId) => ({
        url: `/api/opd/patient/${patientId}/vitals/latest`,
        method: "GET",
      }),
    }),

    // ── IMMUNIZATIONS ───────────────────────────────────────────
    getImmunizationsByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/OPD_Immunization/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["Immunizations"],
    }),
    addImmunization: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Immunization",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Immunizations"],
    }),
    updateImmunization: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Immunization",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Immunizations"],
    }),

    // ── TREATMENT PLAN TAB (clinical notes) ────────────────────
    getClinicalNotesByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_ClinicalNote/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["ClinicalNotes"],
    }),
    addClinicalNote: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ClinicalNote",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ClinicalNotes"],
    }),

    // ── MASTER DATA ────────────────────────────────────────────
    getTriageCategories: builder.query({
      query: () => ({ url: "/api/OPD_TriageCategoryMaster", method: "GET" }),
    }),

    getComplaintMaster: builder.query({
      query: () => ({ url: "/api/OPD_ComplaintMaster", method: "GET" }),
    }),
    getDoctorDashboardData: builder.query({
      query: (providerId) => ({
        url: `/api/opd/provider/${providerId}/dashboard`,
        method: "GET",
      }),
      providesTags: ["providerDashboardList"],
    }),

    getTodayQueueList: builder.query({
      query: (providerId) => ({
        url: providerId
          ? `/api/opd/queue/today?providerId=${providerId}`
          : `/api/opd/queue/today`,
        method: "GET",
      }),
      providesTags: ["providerDashboardList"],
    }),

    // ── PATIENT VISIT JOURNEY ──────────────────────────────────
    assignRoom: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/assign-room",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),
    holdVisit: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/hold",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),
    resumeVisit: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/resume",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),
    markLwbs: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/mark-lwbs",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),
    markLeftBeforeCompletion: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/mark-left-before-completion",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),
    cancelVisit: builder.mutation({
      query: (payload) => ({
        url: "/api/opd/visit/cancel",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Queue", "providerDashboardList"],
    }),

    // ── OPS INSIGHTS (Category 7 gap analysis) ───────────────────
    getSlaBreaches: builder.query({
      query: ({ entityId, date } = {}) => {
        const params = new URLSearchParams();
        if (entityId) params.append("entityId", entityId);
        if (date) params.append("date", date);
        return {
          url: `/api/opd/sla-breaches?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Queue"],
    }),
    getProviderDelayAlerts: builder.query({
      query: ({ entityId, date } = {}) => {
        const params = new URLSearchParams();
        if (entityId) params.append("entityId", entityId);
        if (date) params.append("date", date);
        return {
          url: `/api/opd/provider-delay-alerts?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Queue"],
    }),
    getDueImmunizations: builder.query({
      query: ({ entityId, withinDays = 30 } = {}) => ({
        url: `/api/opd/due-immunizations?entityId=${entityId}&withinDays=${withinDays}`,
        method: "GET",
      }),
      providesTags: ["Immunizations"],
    }),
    getManagementDashboard: builder.query({
      query: ({ entityId, date } = {}) => {
        const params = new URLSearchParams();
        if (entityId) params.append("entityId", entityId);
        if (date) params.append("date", date);
        return {
          url: `/api/opd/management-dashboard?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Queue"],
    }),
  }),
});

export const {
  // Queue
  useGetProviderIdInQueueQuery,
  useCallPatientMutation,
  usePostSoapMutation,
  useGetOPVisitByIdQuery,
  useGetTodaysQueueQuery,
  useGetDoctorDashboardDataQuery,
  useDischargePostMutation,
  useGetTodayQueueListQuery,
  // Check-in
  useCheckInPatientMutation,
  useWalkInCheckInMutation,
  // Vitals
  useRecordVitalsMutation,
  useGetVitalSessionByOPVisitIdQuery,
  useGetUserProviderMappingQuery,
  useAddUserProviderMappingMutation,
  // Triage
  useRecordTriageMutation,
  useGetTriageByVisitIdQuery,
  // Vital alerts
  useGetVitalAlertsQuery,
  useAcknowledgeVitalAlertMutation,
  // Patient context
  useSearchPatientsQuery,
  useLazySearchPatientsQuery,
  useGetPatientAllergiesQuery,
  useAddPatientAllergyMutation,
  useUpdatePatientAllergyMutation,
  useGetConsultationsByVisitQuery,
  useCreateConsultationAmendmentMutation,
  useGetChiefComplaintsByVisitQuery,
  useAddChiefComplaintMutation,
  useGetPatientReportedMedicationsByVisitQuery,
  useAddPatientReportedMedicationMutation,
  useGetPatientEducationByVisitQuery,
  useAddPatientEducationMutation,
  usePostDiagnosisByDocMutation,
  useGetPatientHistoryQuery,
  useGetPatientAlertsQuery,
  useGetPatientPastVisitsQuery,
  useLazyGetPatientPastVisitsQuery,
  useGetActivePrescriptionsQuery,
  // Visit
  useGetVisitSummaryQuery,
  useUpdateVisitStatusMutation,
  // Appointments
  useMarkNoShowMutation,
  useRescheduleAppointmentMutation,
  useBookOPDAppointmentMutation,
  useGetAvailableSlotsQuery,
  // Investigations
  useGetPendingInvestigationsQuery,
  useCollectSampleMutation,
  useUpdateInvestigationStatusMutation,
  // Follow-ups
  useGetFollowUpRemindersQuery,
  useGetOverdueFollowUpsQuery,
  useUpdateFollowUpStatusMutation,
  // Master data
  useGetTriageCategoriesQuery,
  useGetComplaintMasterQuery,
  // Prescription safety
  useCheckPrescriptionSafetyMutation,
  // Orchestrated consultation
  useCompleteConsultationMutation,
  // History tab
  useGetPresentIllnessByVisitQuery,
  useAddPresentIllnessMutation,
  useUpdatePresentIllnessMutation,
  useGetMedicalHistoryByPatientQuery,
  useAddMedicalHistoryMutation,
  useUpdateMedicalHistoryMutation,
  useGetFamilyHistoryByPatientQuery,
  useAddFamilyHistoryMutation,
  useUpdateFamilyHistoryMutation,
  useGetObstetricHistoryByPatientQuery,
  useAddObstetricHistoryMutation,
  useUpdateObstetricHistoryMutation,
  // Examination tab
  useGetReviewOfSystemsByVisitQuery,
  useAddReviewOfSystemsMutation,
  useUpdateReviewOfSystemsMutation,
  useAddReviewOfSystemsBulkMutation,
  useGetSystemExaminationByVisitQuery,
  useAddSystemExaminationMutation,
  useUpdateSystemExaminationMutation,
  useGetGeneralExaminationByVisitQuery,
  useAddGeneralExaminationMutation,
  useUpdateGeneralExaminationMutation,
  // Treatment plan tab
  useGetClinicalNotesByVisitQuery,
  useAddClinicalNoteMutation,
  // Referral workflow
  useCreateReferralMutation,
  useUpdateReferralStatusMutation,
  useGetIncomingReferralsQuery,
  useGetReferralsByVisitQuery,
  useGetOpenReferralsQuery,
  useBookReferralAppointmentMutation,
  useLazyGetAvailableSlotsQuery,
  // Templates & favorites
  useGetConsultationTemplatesQuery,
  useSaveConsultationTemplateMutation,
  useGetPrescriptionFavoritesQuery,
  // Patient 360
  useGetLatestVitalsForPatientQuery,
  useGetImmunizationsByPatientQuery,
  useAddImmunizationMutation,
  useUpdateImmunizationMutation,
  // Patient visit journey
  useAssignRoomMutation,
  useHoldVisitMutation,
  useResumeVisitMutation,
  useMarkLwbsMutation,
  useMarkLeftBeforeCompletionMutation,
  useCancelVisitMutation,
  // Ops insights
  useGetSlaBreachesQuery,
  useGetProviderDelayAlertsQuery,
  useGetDueImmunizationsQuery,
  useGetManagementDashboardQuery,
} = opdWorkflowApi;
