import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";
import { buildQueryParams } from "./baseApi";

// IPD master data: Ward / Room / Bed. First IPD slice — CRUD masters only, no
// admission workflow or bed-status transitions yet. Bundled in one api slice
// (rather than split per entity) because Room is filtered by Ward and Bed is
// filtered by Room, so cross-entity tag invalidation needs to stay in-file.
export const ipdApi = createApi({
  reducerPath: "ipdApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Ward", "Room", "Bed", "Admission", "DischargeMedication", "VitalSession", "Transfer", "AdmissionRequest", "BedOccupancy", "Census", "BedRequest"],
  endpoints: (builder) => ({
    // ── WARD ───────────────────────────────────────────────────
    getWards: builder.query({
      query: (params) => ({
        url: `/api/IPD_Ward?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Ward"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getWardById: builder.query({
      query: ({ id }) => ({
        url: `/api/IPD_Ward/${id}`,
        method: "GET",
      }),
      providesTags: ["Ward"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createWard: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Ward",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Ward"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updateWard: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Ward",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Ward"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    deleteWard: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Ward/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Ward"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── ROOM ───────────────────────────────────────────────────
    getRooms: builder.query({
      query: (params) => ({
        url: `/api/IPD_Room?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getRoomById: builder.query({
      query: ({ id }) => ({
        url: `/api/IPD_Room/${id}`,
        method: "GET",
      }),
      providesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getRoomsByWard: builder.query({
      query: (wardId) => ({
        url: `/api/IPD_Room/by-ward/${wardId}`,
        method: "GET",
      }),
      providesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createRoom: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Room",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updateRoom: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Room",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    deleteRoom: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Room/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Room"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── BED ────────────────────────────────────────────────────
    getBeds: builder.query({
      query: (params) => ({
        url: `/api/IPD_Bed?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getBedById: builder.query({
      query: ({ id }) => ({
        url: `/api/IPD_Bed/${id}`,
        method: "GET",
      }),
      providesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getBedsByRoom: builder.query({
      query: (roomId) => ({
        url: `/api/IPD_Bed/by-room/${roomId}`,
        method: "GET",
      }),
      providesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createBed: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Bed",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updateBed: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Bed",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // Recovers a bed stuck in "Cleaning" (post-discharge housekeeping) back
    // to "Vacant" — the other half of the discharge bed-flip in
    // dischargeAdmission below. Not a full housekeeping workflow, just this
    // one status transition (see ipdBedMaster/page.jsx's "Mark Ready" action).
    markBedReady: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Bed/${id}/mark-ready`,
        method: "POST",
      }),
      invalidatesTags: ["Bed", "BedOccupancy"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    deleteBed: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Bed/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Bed"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── ADMISSION ──────────────────────────────────────────────
    // List/get responses come back with the display fields already joined
    // server-side (patientName, wardName, roomName, bedCode, etc.) — no
    // client-side lookups needed here, unlike Ward/Room/Bed above.
    getAdmissions: builder.query({
      query: (params) => ({
        url: `/api/IPD_Admission?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Admission"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getAdmissionById: builder.query({
      query: ({ id }) => ({
        url: `/api/IPD_Admission/${id}`,
        method: "GET",
      }),
      providesTags: ["Admission"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createAdmission: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Admission",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Admission", "Bed", "BedOccupancy", "Census"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updateAdmission: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Admission",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Admission"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getAdmissionHistory: builder.query({
      query: (id) => ({
        url: `/api/IPD_Admission/${id}/history`,
        method: "GET",
      }),
      providesTags: ["Admission"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // Stage 2 of the two-stage discharge flow (page.jsx's DischargeAdmissionModal)
    // — the dedicated, irreversible encounter-closing action. Distinct from
    // updateAdmission: only the discharge-only fields (IPD_DischargeRequestDTO)
    // go in the body, id goes in the route. Closes the encounter AND frees the
    // bed server-side (bed flips to "Cleaning", see markBedReady above), so
    // both tags are invalidated.
    dischargeAdmission: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/IPD_Admission/${id}/discharge`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Admission", "Bed", "BedOccupancy", "Census"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── DISCHARGE MEDICATION ───────────────────────────────────
    // Discharge medication reconciliation rows (page.jsx's DischargeAdmissionModal
    // "Discharge Medications" section). Deliberately NOT part of the discharge payload
    // above — each row is created in its own request, in a best-effort loop run only
    // after the discharge itself has already succeeded (see that modal's handleSubmit).
    getDischargeMedicationsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_DischargeMedication/by-admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["DischargeMedication"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createDischargeMedication: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_DischargeMedication",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["DischargeMedication"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updateDischargeMedication: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_DischargeMedication",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["DischargeMedication"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    deleteDischargeMedication: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_DischargeMedication/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["DischargeMedication"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── TRANSFER ───────────────────────────────────────────────
    // Intra-facility ward/room/bed transfer (HL7 ADT^A02). Two-step: Requested
    // (page.jsx's TransferRequestModal, launched from the admissions worklist)
    // then Completed/Cancelled (ipdPatientTransfers/page.jsx worklist).
    getTransfers: builder.query({
      query: (status) => ({
        url: `/api/IPD_Transfer${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["Transfer"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createTransfer: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Transfer",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Transfer"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // Touches the admission's ward/room/bed and both beds' statuses server-side
    // — invalidate Admission and Bed too, not just Transfer.
    completeTransfer: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Transfer/${id}/complete`,
        method: "POST",
      }),
      invalidatesTags: ["Transfer", "Admission", "Bed", "BedOccupancy", "Census"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    cancelTransfer: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/IPD_Transfer/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["Transfer"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── ADMISSION REQUEST (OPD doctor -> IPD bed management) ─────
    getAdmissionRequests: builder.query({
      query: ({ entityId, status } = {}) => {
        const params = new URLSearchParams();
        if (status) params.append("status", status);
        return { url: `/api/IPD_AdmissionRequest/entity/${entityId}?${params.toString()}`, method: "GET" };
      },
      providesTags: ["AdmissionRequest"],
    }),
    getAdmissionRequestsByVisit: builder.query({
      query: (opVisitId) => ({
        url: `/api/IPD_AdmissionRequest/visit/${opVisitId}`,
        method: "GET",
      }),
      providesTags: ["AdmissionRequest"],
    }),
    getAdmissionRequestsByOTCase: builder.query({
      query: (otCaseId) => ({
        url: `/api/IPD_AdmissionRequest/otcase/${otCaseId}`,
        method: "GET",
      }),
      providesTags: ["AdmissionRequest"],
    }),
    getAdmissionRequestsByEDVisit: builder.query({
      query: (edVisitId) => ({
        url: `/api/IPD_AdmissionRequest/edvisit/${edVisitId}`,
        method: "GET",
      }),
      providesTags: ["AdmissionRequest"],
    }),
    createAdmissionRequest: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_AdmissionRequest",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["AdmissionRequest"],
    }),
    // Approving creates a real IPD_Admission and occupies a bed server-side.
    approveAdmissionRequest: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/IPD_AdmissionRequest/${id}/approve`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["AdmissionRequest", "Admission", "Bed", "BedOccupancy", "Census", "BedRequest"],
    }),
    // Which vacant beds of a room fit this admission (same rules the approval enforces), with the
    // specific reason when one does not. Re-run when service / level of care / patient class change.
    getAdmissionRequestBedFit: builder.query({
      query: ({ id, roomId, hospitalServiceId, levelOfCare, patientClass }) => {
        const params = new URLSearchParams({ roomId });
        if (hospitalServiceId) params.set("hospitalServiceId", hospitalServiceId);
        if (levelOfCare) params.set("levelOfCare", levelOfCare);
        if (patientClass) params.set("patientClass", patientClass);
        return { url: `/api/IPD_AdmissionRequest/${id}/bed-fit?${params.toString()}`, method: "GET" };
      },
      providesTags: ["Bed"],
    }),
    declineAdmissionRequest: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/IPD_AdmissionRequest/${id}/decline`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["AdmissionRequest"],
    }),
    cancelAdmissionRequest: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/IPD_AdmissionRequest/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["AdmissionRequest"],
    }),

    // ── CENSUS (active admissions + live bed occupancy) ──────────
    getBedOccupancy: builder.query({
      query: (entityId) => ({
        url: `/api/IPD_Bed/occupancy/${entityId}`,
        method: "GET",
      }),
      providesTags: ["BedOccupancy"],
    }),
    getActiveCensus: builder.query({
      query: ({ entityId, wardId } = {}) => {
        const params = new URLSearchParams();
        if (wardId) params.append("wardId", wardId);
        return { url: `/api/IPD_Admission/census/${entityId}?${params.toString()}`, method: "GET" };
      },
      providesTags: ["Census"],
    }),
    getVacantBeds: builder.query({
      query: ({ entityId, wardId } = {}) => {
        const params = new URLSearchParams();
        if (wardId) params.append("wardId", wardId);
        return { url: `/api/IPD_Bed/vacant/${entityId}?${params.toString()}`, method: "GET" };
      },
      providesTags: ["Bed"],
    }),

    // ── BED REQUEST (Boarding Queue: Waiting -> Reserved -> Assigned) ────
    getBoardingQueue: builder.query({
      query: (entityId) => ({ url: `/api/IPD_BedRequest/boarding-queue/${entityId}`, method: "GET" }),
      providesTags: ["BedRequest"],
    }),
    reserveBed: builder.mutation({
      query: ({ id, bedId, reservedBy }) => ({
        url: `/api/IPD_BedRequest/${id}/reserve`,
        method: "POST",
        body: { bedId, reservedBy },
      }),
      invalidatesTags: ["BedRequest", "Bed", "BedOccupancy"],
    }),
    assignBedRequest: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/IPD_BedRequest/${id}/assign`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["BedRequest", "Bed", "BedOccupancy", "Admission", "Census", "AdmissionRequest"],
    }),
    cancelBedRequest: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/IPD_BedRequest/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["BedRequest", "Bed", "BedOccupancy"],
    }),

    // ── VITALS ─────────────────────────────────────────────────
    // Orchestrated recording endpoint (ipdVitals/page.jsx) — creates the vital
    // session, each submitted value, and returns the computed NEWS2 score plus
    // any generated alerts in one round trip. Absolute route on the backend
    // (IPD_VitalSessionController.RecordVitals: HttpPost("~/api/ipd/vitals/record"))
    // rather than under the controller's own api/IPD_VitalSession prefix, so the
    // url below is NOT `/api/IPD_VitalSession` like the rest of this file.
    recordVitals: builder.mutation({
      query: (payload) => ({
        url: "/api/ipd/vitals/record",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["VitalSession"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // Newest-first vital session history for an admission, each session
    // carrying its enriched values and any alerts — feeds ipdVitals/page.jsx's
    // trend table.
    getVitalSessionsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_VitalSession/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["VitalSession"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetWardsQuery,
  useLazyGetWardsQuery,
  useGetWardByIdQuery,
  useCreateWardMutation,
  useUpdateWardMutation,
  useDeleteWardMutation,

  useGetRoomsQuery,
  useGetRoomByIdQuery,
  useGetRoomsByWardQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,

  useGetBedsQuery,
  useGetBedByIdQuery,
  useGetBedsByRoomQuery,
  useCreateBedMutation,
  useUpdateBedMutation,
  useMarkBedReadyMutation,
  useDeleteBedMutation,

  useGetAdmissionsQuery,
  useLazyGetAdmissionsQuery,
  useGetAdmissionByIdQuery,
  useCreateAdmissionMutation,
  useUpdateAdmissionMutation,
  useGetAdmissionHistoryQuery,
  useLazyGetAdmissionHistoryQuery,
  useDischargeAdmissionMutation,

  useGetDischargeMedicationsByAdmissionQuery,
  useLazyGetDischargeMedicationsByAdmissionQuery,
  useCreateDischargeMedicationMutation,
  useUpdateDischargeMedicationMutation,
  useDeleteDischargeMedicationMutation,

  useRecordVitalsMutation,
  useGetVitalSessionsByAdmissionQuery,

  useGetTransfersQuery,
  useCreateTransferMutation,
  useCompleteTransferMutation,
  useCancelTransferMutation,

  useGetAdmissionRequestsQuery,
  useGetAdmissionRequestsByVisitQuery,
  useGetAdmissionRequestsByOTCaseQuery,
  useGetAdmissionRequestsByEDVisitQuery,
  useCreateAdmissionRequestMutation,
  useApproveAdmissionRequestMutation,
  useGetAdmissionRequestBedFitQuery,
  useDeclineAdmissionRequestMutation,
  useCancelAdmissionRequestMutation,

  useGetBedOccupancyQuery,
  useGetActiveCensusQuery,
  useGetVacantBedsQuery,

  useGetBoardingQueueQuery,
  useReserveBedMutation,
  useAssignBedRequestMutation,
  useCancelBedRequestMutation,
} = ipdApi;
