import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi10";

export const labWorkflowApi = createApi({
  reducerPath: "labWorkflowApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["LabOrders", "LabDashboard", "LabSamples", "LabResults", "LabCriticalAlerts", "LabPatientHistory", "LabInterfaceLog", "LabBloodBank", "LabAnalytics"],
  endpoints: (builder) => ({
    // ── DASHBOARD ──────────────────────────────────────────────
    getLabDashboard: builder.query({
      query: ({ date, status, searchTerm } = {}) => {
        const params = new URLSearchParams();
        if (date) params.append("date", date);
        if (status) params.append("status", status);
        if (searchTerm) params.append("searchTerm", searchTerm);
        return {
          url: `/api/lab/dashboard?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["LabDashboard"],
    }),

    // ── ORDER ──────────────────────────────────────────────────
    createOrder: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/order/create",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabDashboard"],
    }),

    getOrdersByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/lab/order/by-visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["LabOrders"],
    }),

    // ED equivalent — same order/result shape, keyed by ED_Visit instead of
    // OPD_OPVisit (see Lab_Order.EDVisitId).
    getOrdersByEDVisit: builder.query({
      query: (edVisitId) => ({
        url: `/api/lab/order/by-ed-visit/${edVisitId}`,
        method: "GET",
      }),
      providesTags: ["LabOrders"],
    }),

    // Inpatient equivalent — keyed by IPD_Admission (see Lab_Order.IPDAdmissionId).
    getOrdersByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/lab/order/by-admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["LabOrders"],
    }),

    // ── BILLING ────────────────────────────────────────────────
    getUnbilledItemsByPatient: builder.query({
      query: (patientId) => ({
        url: `/api/lab/billing/patient/${patientId}/unbilled`,
        method: "GET",
      }),
      providesTags: ["LabOrders"],
    }),

    markOrderItemBilled: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/billing/mark-billed",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders"],
    }),

    linkTestSubService: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/billing/link-subservice",
        method: "POST",
        body: payload,
      }),
    }),

    getOrderTimeline: builder.query({
      query: (orderId) => ({
        url: `/api/lab/order/${orderId}/timeline`,
        method: "GET",
      }),
      providesTags: ["LabOrders"],
    }),

    getResultByOrderItem: builder.query({
      query: (orderItemId) => ({
        url: `/api/lab/result/by-order-item/${orderItemId}`,
        method: "GET",
      }),
      providesTags: ["LabResults"],
    }),

    // ── SAMPLE COLLECTION & PROCESSING ─────────────────────────
    collectSample: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/collect",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabSamples", "LabDashboard"],
    }),

    getSampleStatus: builder.query({
      query: (sampleId) => ({
        url: `/api/lab/sample/${sampleId}/status`,
        method: "GET",
      }),
      providesTags: ["LabSamples"],
    }),

    getQueuedSamples: builder.query({
      query: () => ({
        url: "/api/lab/samples/queued",
        method: "GET",
      }),
      providesTags: ["LabSamples"],
    }),

    processSample: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/process",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabSamples", "LabDashboard"],
    }),

    // ── FOUNDATION: ADD-ON TEST ─────────────────────────────────
    addOnTest: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/add-on",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabSamples", "LabDashboard"],
    }),

    // ── FOUNDATION: SPECIMEN REJECTION / RECOLLECTION ───────────
    rejectSample: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/reject",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabSamples", "LabDashboard"],
    }),

    requestRecollection: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/request-recollection",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabSamples", "LabDashboard"],
    }),

    // ── FOUNDATION: SPECIMEN BARCODE / SCAN LOOKUP ──────────────
    getSampleByCode: builder.query({
      query: (sampleCode) => ({
        url: `/api/lab/sample/by-code/${sampleCode}`,
        method: "GET",
      }),
      providesTags: ["LabSamples"],
    }),

    getSampleBarcodeSvg: builder.query({
      query: (sampleId) => ({
        url: `/api/lab/sample/${sampleId}/barcode`,
        method: "GET",
        responseHandler: (response) => response.text(),
      }),
    }),

    // ── SPECIMEN LIFECYCLE / RETENTION ──────────────────────────
    getSamplesPendingDisposal: builder.query({
      query: () => ({
        url: "/api/lab/sample/pending-disposal",
        method: "GET",
      }),
      providesTags: ["LabSamples"],
    }),

    recordSampleLocation: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/record-location",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabSamples"],
    }),

    disposeSample: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/sample/dispose",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabSamples"],
    }),

    // ── RESULTS ────────────────────────────────────────────────
    enterResult: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/result/enter",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabResults", "LabDashboard"],
    }),

    verifyResult: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/result/verify",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabResults", "LabDashboard", "LabPatientHistory"],
    }),

    // ── CRITICAL VALUE ALERTS ──────────────────────────────────
    notifyCritical: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/result/notify-critical",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabCriticalAlerts"],
    }),

    acknowledgeCriticalAlert: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/critical-alert/acknowledge",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabCriticalAlerts"],
    }),

    // ── PATIENT LAB HISTORY ────────────────────────────────────
    getPatientLabHistory: builder.query({
      query: ({ patientId, fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        return {
          url: `/api/lab/patient/${patientId}/history?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["LabPatientHistory"],
    }),

    // ── INTERFACE ENGINE: HL7v2 ORU^R01 simulator ───────────────
    ingestOru: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/interface/oru",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabOrders", "LabResults", "LabDashboard", "LabInterfaceLog"],
    }),

    generateSampleOru: builder.query({
      query: (orderItemId) => ({
        url: `/api/lab/interface/generate-sample/${orderItemId}`,
        method: "GET",
      }),
    }),

    // ── BLOOD BANK ───────────────────────────────────────────────
    recordBloodBankTyping: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/type",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    getBloodBankPatientType: builder.query({
      query: (patientId) => ({
        url: `/api/lab/bloodbank/type/${patientId}`,
        method: "GET",
      }),
      providesTags: ["LabBloodBank"],
    }),

    recordBloodBankAntibodyScreen: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/antibody-screen",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    performBloodBankCrossmatch: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/crossmatch",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    createBloodBankTransfusionOrder: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/transfusion/order",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    issueBloodBankUnit: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/transfusion/issue",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    startBloodBankAdministration: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/transfusion/start",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    completeBloodBankAdministration: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/transfusion/complete",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank"],
    }),

    reportBloodBankReaction: builder.mutation({
      query: (payload) => ({
        url: "/api/lab/bloodbank/transfusion/reaction",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["LabBloodBank", "LabCriticalAlerts"],
    }),

    // ── ANALYTICS / REPORTING (capstone) ────────────────────────
    getLabAnalyticsDashboard: builder.query({
      query: ({ fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        return { url: `/api/lab/analytics/dashboard?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsTat: builder.query({
      query: ({ fromDate, toDate, testId, department, priority } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        if (testId) params.append("testId", testId);
        if (department) params.append("department", department);
        if (priority) params.append("priority", priority);
        return { url: `/api/lab/analytics/tat?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsTatSummary: builder.query({
      query: ({ fromDate, toDate, groupBy } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        params.append("groupBy", groupBy || "test");
        return { url: `/api/lab/analytics/tat/summary?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsVolumeSummary: builder.query({
      query: ({ fromDate, toDate, groupBy } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        params.append("groupBy", groupBy || "test");
        return { url: `/api/lab/analytics/volume/summary?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsQCCompliance: builder.query({
      query: ({ fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        return { url: `/api/lab/analytics/qc-compliance?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsPersonnelCompetency: builder.query({
      query: () => ({ url: "/api/lab/analytics/personnel-competency", method: "GET" }),
      providesTags: ["LabAnalytics"],
    }),
    getLabAnalyticsCriticalAlertTat: builder.query({
      query: ({ fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        return { url: `/api/lab/analytics/critical-alert-tat?${params.toString()}`, method: "GET" };
      },
      providesTags: ["LabAnalytics"],
    }),
    exportLabAuditTrail: builder.mutation({
      query: ({ fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.append("fromDate", fromDate);
        if (toDate) params.append("toDate", toDate);
        return {
          url: `/api/lab/analytics/audit-trail/export?${params.toString()}`,
          method: "GET",
          responseHandler: (response) => response.blob(),
        };
      },
    }),
  }),
});

export const {
  // Dashboard
  useGetLabDashboardQuery,
  // Order
  useCreateOrderMutation,
  useGetOrdersByVisitQuery,
  useGetOrdersByEDVisitQuery,
  useGetOrdersByAdmissionQuery,
  // Billing
  useGetUnbilledItemsByPatientQuery,
  useMarkOrderItemBilledMutation,
  useLinkTestSubServiceMutation,
  useGetOrderTimelineQuery,
  useGetResultByOrderItemQuery,
  useLazyGetResultByOrderItemQuery,
  // Sample
  useCollectSampleMutation,
  useGetSampleStatusQuery,
  useGetQueuedSamplesQuery,
  useProcessSampleMutation,
  // Foundation: add-on / reject / recollect / barcode
  useAddOnTestMutation,
  useRejectSampleMutation,
  useRequestRecollectionMutation,
  useGetSampleByCodeQuery,
  useLazyGetSampleByCodeQuery,
  useGetSampleBarcodeSvgQuery,
  useLazyGetSampleBarcodeSvgQuery,
  // Specimen lifecycle / retention
  useGetSamplesPendingDisposalQuery,
  useRecordSampleLocationMutation,
  useDisposeSampleMutation,
  // Results
  useEnterResultMutation,
  useVerifyResultMutation,
  // Critical alerts
  useNotifyCriticalMutation,
  useAcknowledgeCriticalAlertMutation,
  // Patient history
  useGetPatientLabHistoryQuery,
  // Interface engine
  useIngestOruMutation,
  useGenerateSampleOruQuery,
  useLazyGenerateSampleOruQuery,
  // Blood bank
  useRecordBloodBankTypingMutation,
  useGetBloodBankPatientTypeQuery,
  useLazyGetBloodBankPatientTypeQuery,
  useRecordBloodBankAntibodyScreenMutation,
  usePerformBloodBankCrossmatchMutation,
  useCreateBloodBankTransfusionOrderMutation,
  useIssueBloodBankUnitMutation,
  useStartBloodBankAdministrationMutation,
  useCompleteBloodBankAdministrationMutation,
  useReportBloodBankReactionMutation,
  // Analytics / reporting
  useGetLabAnalyticsDashboardQuery,
  useGetLabAnalyticsTatQuery,
  useGetLabAnalyticsTatSummaryQuery,
  useGetLabAnalyticsVolumeSummaryQuery,
  useGetLabAnalyticsQCComplianceQuery,
  useGetLabAnalyticsPersonnelCompetencyQuery,
  useGetLabAnalyticsCriticalAlertTatQuery,
  useExportLabAuditTrailMutation,
} = labWorkflowApi;
