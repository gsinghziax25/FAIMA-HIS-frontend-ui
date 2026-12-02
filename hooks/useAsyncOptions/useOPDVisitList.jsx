"use client";
import { useLazyGetPatientPastVisitsQuery } from "@/features/api/opdWorkflowApi";
import { useCallback } from "react";

// Server-side patient-scoped, same shape as usePatientList/useProviderMasterList
// (async-select loadOptions contract: (search, page) => { options, hasMore }).
// The backend has no text-search param for past visits (date range + pagination
// only), so `search` is unused here — same limitation already accepted for
// usePreviousAdmissionList's date-scoped equivalent.
export const useOPDVisitList = (patientId) => {
  const [triggerGetVisits] = useLazyGetPatientPastVisitsQuery();

  return useCallback(
    async (_search, page) => {
      if (!patientId) return { options: [], hasMore: false };
      const result = await triggerGetVisits({
        patientId,
        pageNumber: page,
        pageSize: 10,
      }).unwrap();

      // Response is wrapped ({ success, data: {...} }) — same envelope every
      // other endpoint in this app uses (see opdNurse/[id]/page.jsx's toArray
      // helper for the precedent this mirrors).
      const body = result?.data ?? result;
      return {
        options: body?.visits ?? [],
        hasMore: (body?.pageNumber ?? 1) < (body?.totalPages ?? 1),
      };
    },
    [triggerGetVisits, patientId]
  );
};
