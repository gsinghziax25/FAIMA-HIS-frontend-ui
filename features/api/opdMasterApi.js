import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const opdMasterApi = createApi({
  reducerPath: "opdMasterApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["OPD", "OPD_LIST"],
  endpoints: (builder) => ({
    createOPDAppointment: builder.mutation({
      query: (body) => ({
        url: "/api/OPD_Appointment",
        method: "POST",
        body,
      }),
      invalidatesTags: ["OPD"],
    }),

    // READ (GET ALL)
    // getOPDAppointments: builder.query({
    //   query: () => "/api/OPD_Appointment",
    //   providesTags: ["OPD"],
    // }),
    getOPDListAppointments: builder.query({
      query: () => "/api/OPD_Appointment/list?Statuses=3&Statuses=4",
      providesTags: ["OPD"],
    }),

    // READ (GET BY ID)
    getOPDAppointmentById: builder.query({
      query: (id) => `/api/OPD_Appointment/${id}`,
    }),

    // UPDATE
    updateOPDAppointment: builder.mutation({
      query: (body) => ({
        url: `/api/OPD_Appointment/${body.id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["OPD"],
    }),

    // DELETE
    deleteOPDAppointment: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_Appointment/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OPD", "OPD_LIST"],
    }),
    getOPDAppointmentList: builder.query({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;

          if (Array.isArray(value)) {
            value.forEach((item) => queryParams.append(key, item));
          } else {
            queryParams.append(key, value);
          }
        });

        return `/api/OPD_Appointment/list?${queryParams.toString()}`;
      },
      providesTags: ["OPD"],
    }),
    completedAppointment: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_Appointment/Completed/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["OPD"]
    }),
    // AllergenTypeMaster Api
    getAllergenTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_AllergenTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getOPDListDiagnosis: builder.query({
      query: ({ opVisitId }) => ({
        url: `/api/OPD_Diagnosis/ById?opVisitId=${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateDiagnosisStatus: builder.mutation({
      query: ({ id, verificationStatus, clinicalStatus, severity }) => ({
        url: `/api/OPD_Diagnosis/${id}/status`,
        method: "PUT",
        body: { verificationStatus, clinicalStatus, severity },
      }),
      invalidatesTags: ["OPD"],
    }),

    // ── OPD Procedures (in-clinic procedures performed during a visit) ──
    getProcedureMasterList: builder.query({
      query: (params) => ({ url: `/api/OPD_ProcedureMaster?${buildQueryParams(params)}`, method: "GET" }),
      providesTags: ["OPD"],
    }),
    getProceduresByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Procedure/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addOPDProcedure: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Procedure",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    completeOPDProcedure: builder.mutation({
      query: ({
        id,
        performedBy,
        complications,
        notes,
        anesthesiaType,
        anesthesiaDetails,
        timeOutCompleted,
        specimenSent,
        specimenDetails,
        allergiesChecked,
        anticoagulantUse,
        anticoagulantDetails,
        pregnancyStatus,
        fitnessConfirmed,
        vitalsReviewed,
        woundCareAdvice,
        activityRestrictions,
        medicationAdvice,
        followUpDate,
        postProcVitalsStable,
        postProcPainScore,
        postProcRecoveryStatus,
        postProcPatientCondition,
      }) => ({
        url: `/api/OPD_Procedure/${id}/complete`,
        method: "POST",
        body: {
          performedBy,
          complications,
          notes,
          anesthesiaType,
          anesthesiaDetails,
          timeOutCompleted: !!timeOutCompleted,
          specimenSent: !!specimenSent,
          specimenDetails,
          allergiesChecked: !!allergiesChecked,
          anticoagulantUse: !!anticoagulantUse,
          anticoagulantDetails,
          pregnancyStatus,
          fitnessConfirmed: !!fitnessConfirmed,
          vitalsReviewed: !!vitalsReviewed,
          woundCareAdvice,
          activityRestrictions,
          medicationAdvice,
          followUpDate,
          postProcVitalsStable: !!postProcVitalsStable,
          postProcPainScore,
          postProcRecoveryStatus,
          postProcPatientCondition,
        },
      }),
      invalidatesTags: ["OPD"],
    }),

    // ── OPD Visit Providers (multiple specialists on one visit) ──
    getVisitProvidersByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_VisitProvider/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    getVisitTimelineByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_VisitTimeline/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addVisitProvider: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_VisitProvider",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),

    // ── OPD Doctor Handoff (SBAR) ──
    getHandoffsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Handoff/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    createHandoff: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Handoff",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    getPendingHandoffs: builder.query({
      query: (providerId) => ({
        url: `/api/OPD_Handoff/pending?providerId=${providerId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    acknowledgeHandoff: builder.mutation({
      query: ({ id, acknowledgedBy }) => ({
        url: `/api/OPD_Handoff/${id}/acknowledge`,
        method: "POST",
        body: { acknowledgedBy },
      }),
      invalidatesTags: ["OPD"],
    }),

    // ── OPD Documents (external records / attachments) ──
    getDocumentsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Document/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    uploadOPDDocument: builder.mutation({
      query: (formData) => ({
        url: "/api/OPD_Document/upload",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["OPD"],
    }),

    bookFollowUpAppointment: builder.mutation({
      query: ({ id, appointmentTime }) => ({
        url: `/api/OPD_FollowUp/${id}/book-appointment`,
        method: "POST",
        body: { appointmentTime },
      }),
      invalidatesTags: ["OPD"],
    }),

    // ── OPD Consents ──
    getConsentsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/OPD_Consent/ById/?opVisitId=${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addOPDConsent: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Consent",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    getOPDListPrescription: builder.query({
      query: ({ opVisitId }) => ({
        url: `/api/OPD_Prescription/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getOPDListInvestigation: builder.query({
      query: ({ opVisitId }) => ({
        url: `/api/OPD_Order/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getOPDListFollowup: builder.query({
      query: ({ opVisitId }) => ({
        url: `/api/OPD_FollowUp/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getByIDAllergenTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_AllergenTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addAllergenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergenTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateAllergenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergenTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteAllergenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergenTypeMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    // Allergy Severity Master Api
    getAllergySeverityMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_AllergySeverityMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDAllergySeverityMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_AllergySeverityMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addAllergySeverityMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergySeverityMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateAllergySeverityMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergySeverityMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteAllergySeverityMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AllergySeverityMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Appointment Type Master
    getAppointmentTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_AppointmentTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDAppointmentTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_AppointmentTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addAppointmentTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AppointmentTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateAppointmentTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AppointmentTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteAppointmentTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AppointmentTypeMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Assessment Master
    getAssessmentMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_AssessmentMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getAssessmentMasterList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/OPD_AssessmentMaster?${params.toString()}`;
      },
    }),
    getByIDAssessmentMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_AssessmentMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addAssessmentMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AssessmentMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateAssessmentMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_AssessmentMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Complaint Master
    getComplaintMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_ComplaintMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getComplaintMasterList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/OPD_ComplaintMaster?${params.toString()}`;
      },
    }),
    getByIDComplaintMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_ComplaintMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getOpdAppointments: builder.query({
      query: () => ({
        url: "/api/OPD_Appointment",
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addComplaintMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ComplaintMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateComplaintMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ComplaintMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteComplaintMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ComplaintMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Dosage Master api
    getDosageMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_DosageFormMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDDosageMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_DosageFormMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addDosageMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DosageFormMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getDosageFormList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/OPD_DosageFormMaster?${params.toString()}`;
      },
    }),

    addPrescriptionPostFirst: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Prescription",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addPrescriptionPostSecond: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PrescriptionItem",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    addPrescriptionPostBulk: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PrescriptionItem/bulk",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    postInvestigationByDoc: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Order",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    collectOrderSample: builder.mutation({
      query: ({ id, sampleId, collectedBy }) => ({
        url: `/api/OPD_Order/${id}/collect-sample`,
        method: "POST",
        body: { sampleId, collectedBy },
      }),
      invalidatesTags: ["OPD"],
    }),
    completeOrder: builder.mutation({
      query: ({ id, resultsText, resultsFilePath }) => ({
        url: `/api/OPD_Order/${id}/complete`,
        method: "POST",
        body: { resultsText, resultsFilePath },
      }),
      invalidatesTags: ["OPD"],
    }),

    postFollowUpByDoc: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FollowUp",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    // ── Care Plan (Treatment Plan tab) — Problem -> Goal -> Intervention ──
    getCarePlanGoalsByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/OPD_CarePlanGoal/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addCarePlanGoal: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_CarePlanGoal",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    updateCarePlanGoal: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_CarePlanGoal",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    deleteCarePlanGoal: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_CarePlanGoal/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OPD"],
    }),
    getCarePlanInterventionsByGoal: builder.query({
      query: (goalId) => ({
        url: `/api/OPD_CarePlanIntervention/goal/${goalId}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
    }),
    addCarePlanIntervention: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_CarePlanIntervention",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    updateCarePlanIntervention: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_CarePlanIntervention",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
    }),
    deleteCarePlanIntervention: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_CarePlanIntervention/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OPD"],
    }),

    updateDosageMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DosageFormMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteDosageMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DosageFormMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    // Duration Master api
    getDurationMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_DurationMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDDurationMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_DurationMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addDurationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DurationMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateDurationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DurationMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteDurationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DurationMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Frequency Master
    getFrequencyMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_FrequencyMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDFrequencyMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_FrequencyMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addFrequencyMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FrequencyMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateFrequencyMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FrequencyMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteFrequencyMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_FrequencyMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //InvestigationCategoryMaster
    getInvestigationCategoryMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_InvestigationCategoryMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDInvestigationCategoryMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_InvestigationCategoryMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addInvestigationCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_InvestigationCategoryMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateInvestigationCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_InvestigationCategoryMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteInvestigationCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_InvestigationCategoryMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    //Reaction Type Master
    getReactionTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_ReactionTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDReactionTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_ReactionTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addReactionTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReactionTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateReactionTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReactionTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteReactionTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReactionTypeMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Referral Type Master
    getReferralTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_ReferralTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDReferralTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_ReferralTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addReferralTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReferralTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateReferralTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReferralTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteReferralTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_ReferralTypeMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Route Of Administration Master
    getRouteOfAdministrationMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_RouteOfAdministrationMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDRouteOfAdministrationMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_RouteOfAdministrationMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addRouteOfAdministrationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_RouteOfAdministrationMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateRouteOfAdministrationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_RouteOfAdministrationMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteRouteOfAdministrationMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_RouteOfAdministrationMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Specimen Type Master
    getSpecimenTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_SpecimenTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDSpecimenTypeMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_SpecimenTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addSpecimenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SpecimenTypeMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateSpecimenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SpecimenTypeMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteSpecimenTypeMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_SpecimenTypeMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    //Triage Category Master
    getTriageCategoryMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_TriageCategoryMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDTriageCategoryMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_TriageCategoryMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addTriageCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_TriageCategoryMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateTriageCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_TriageCategoryMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteTriageCategoryMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_TriageCategoryMaster",
        method: "DELETE",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    //Vital Type Master
    getVitalTypeMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_VitalTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    //Room Master
    getRoomMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_RoomMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getByIDRoomMaster: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_RoomMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addRoomMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_RoomMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateRoomMaster: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_RoomMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    deleteRoomMaster: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_RoomMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OPD"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getDischargeInstructions: builder.query({
      query: () => ({
        url: "/api/OPD_DischargeInstruction",
        method: "GET",
      }),
      providesTags: ["Discharge"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    getAllFollowUpList: builder.query({
      query: () => ({
        url: "/api/OPD_FollowUp",
        method: "GET",
      }),
      providesTags: ["Discharge"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
  }),
});

export const {
  useGetOpdAppointmentsQuery,
  useCreateOPDAppointmentMutation,
  useGetOPDListDiagnosisQuery,
  useUpdateDiagnosisStatusMutation,
  useGetProcedureMasterListQuery,
  useLazyGetProcedureMasterListQuery,
  useGetProceduresByVisitQuery,
  useAddOPDProcedureMutation,
  useCompleteOPDProcedureMutation,
  useGetConsentsByVisitQuery,
  useAddOPDConsentMutation,
  useBookFollowUpAppointmentMutation,
  useGetDocumentsByVisitQuery,
  useUploadOPDDocumentMutation,
  useGetVisitProvidersByVisitQuery,
  useAddVisitProviderMutation,
  useGetVisitTimelineByVisitQuery,
  useGetHandoffsByVisitQuery,
  useCreateHandoffMutation,
  useGetPendingHandoffsQuery,
  useAcknowledgeHandoffMutation,
  useGetDischargeInstructionsQuery,
  useGetOPDListPrescriptionQuery,
  useGetOPDListInvestigationQuery,
  useGetOPDListFollowupQuery,
  useGetAllFollowUpListQuery,
  useGetOPDListAppointmentsQuery,
  useGetOPDAppointmentByIdQuery,
  useUpdateOPDAppointmentMutation,
  useDeleteOPDAppointmentMutation,
  useGetOPDAppointmentListQuery,
  usePostInvestigationByDocMutation,
  useCollectOrderSampleMutation,
  useCompleteOrderMutation,
  useAddPrescriptionPostFirstMutation,
  useAddPrescriptionPostSecondMutation,
  useAddPrescriptionPostBulkMutation,
  usePostFollowUpByDocMutation,
  useCompletedAppointmentMutation,
  useGetCarePlanGoalsByPatientQuery,
  useAddCarePlanGoalMutation,
  useUpdateCarePlanGoalMutation,
  useDeleteCarePlanGoalMutation,
  useGetCarePlanInterventionsByGoalQuery,
  useAddCarePlanInterventionMutation,
  useUpdateCarePlanInterventionMutation,
  useDeleteCarePlanInterventionMutation,

  useGetAllergenTypeMasterQuery,
  useGetByIDAllergenTypeMasterQuery,
  useAddAllergenTypeMasterMutation,
  useUpdateAllergenTypeMasterMutation,
  useDeleteAllergenTypeMasterMutation,

  useGetAllergySeverityMasterQuery,
  useGetByIDAllergySeverityMasterQuery,
  useAddAllergySeverityMasterMutation,
  useUpdateAllergySeverityMasterMutation,
  useDeleteAllergySeverityMasterMutation,

  useGetAppointmentTypeMasterQuery,
  useGetByIDAppointmentTypeMasterQuery,
  useAddAppointmentTypeMasterMutation,
  useUpdateAppointmentTypeMasterMutation,
  useDeleteAppointmentTypeMasterMutation,

  useGetAssessmentMasterQuery,
  useLazyGetAssessmentMasterListQuery,
  useGetByIDAssessmentMasterQuery,
  useAddAssessmentMasterMutation,
  useUpdateAssessmentMasterMutation,

  useGetComplaintMasterQuery,
  useLazyGetComplaintMasterListQuery,
  useGetByIDComplaintMasterQuery,
  useAddComplaintMasterMutation,
  useUpdateComplaintMasterMutation,
  useDeleteComplaintMasterMutation,

  useGetFrequencyMasterQuery,
  useGetByIDFrequencyMasterQuery,
  useAddFrequencyMasterMutation,
  useUpdateFrequencyMasterMutation,
  useDeleteFrequencyMasterMutation,

  useGetReactionTypeMasterQuery,
  useGetByIDReactionTypeMasterQuery,
  useAddReactionTypeMasterMutation,
  useUpdateReactionTypeMasterMutation,
  useDeleteReactionTypeMasterMutation,

  useGetReferralTypeMasterQuery,
  useGetByIDReferralTypeMasterQuery,
  useAddReferralTypeMasterMutation,
  useUpdateReferralTypeMasterMutation,
  useDeleteReferralTypeMasterMutation,

  useGetSpecimenTypeMasterQuery,
  useGetByIDSpecimenTypeMasterQuery,
  useAddSpecimenTypeMasterMutation,
  useUpdateSpecimenTypeMasterMutation,
  useDeleteSpecimenTypeMasterMutation,

  useGetTriageCategoryMasterQuery,
  useGetByIDTriageCategoryMasterQuery,
  useAddTriageCategoryMasterMutation,
  useUpdateTriageCategoryMasterMutation,
  useDeleteTriageCategoryMasterMutation,

  useGetDosageMasterQuery,
  useGetByIDDosageMasterQuery,
  useAddDosageMasterMutation,
  useUpdateDosageMasterMutation,
  useDeleteDosageMasterMutation,
  useLazyGetDosageFormListQuery,

  useGetDurationMasterQuery,
  useGetByIDDurationMasterQuery,
  useAddDurationMasterMutation,
  useUpdateDurationMasterMutation,
  useDeleteDurationMasterMutation,

  useGetInvestigationCategoryMasterQuery,
  useGetByIDInvestigationCategoryMasterQuery,
  useAddInvestigationCategoryMasterMutation,
  useUpdateInvestigationCategoryMasterMutation,
  useDeleteInvestigationCategoryMasterMutation,
  useGetRouteOfAdministrationMasterQuery,
  useGetByIDRouteOfAdministrationMasterQuery,
  useAddRouteOfAdministrationMasterMutation,
  useUpdateRouteOfAdministrationMasterMutation,
  useDeleteRouteOfAdministrationMasterMutation,

  useGetVitalTypeMasterQuery,

  useGetRoomMasterQuery,
  useGetByIDRoomMasterQuery,
  useAddRoomMasterMutation,
  useUpdateRoomMasterMutation,
  useDeleteRoomMasterMutation,
} = opdMasterApi;
