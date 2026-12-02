"use client";

import { useLazyGetAdmissionsQuery } from "@/features/api/ipdApi";
import { useCallback } from "react";

// Async picker for the "Previous Admission" field (readmission linkage).
// The generic Admission list endpoint (GET /api/IPD_Admission) only does a
// server-side SearchTerm match against columns that live on the IPD_Admission
// entity itself (e.g. AdmissionNumber) — PatientName is a joined/display-only
// field populated after the query runs, so it can't be filtered server-side
// without a backend change. Instead, once a patient is selected (or already
// known, in edit mode), each fetched page is filtered client-side down to
// that patient's admissions, so the dropdown only ever offers admissions
// belonging to the currently-selected patient. Free-text search still goes
// to the server (matches by admission number) and works even before/without
// a patientId, giving a general searchable admission picker as a fallback.
export const usePreviousAdmissionList = (patientId) => {
  const [triggerGetAdmissions] = useLazyGetAdmissionsQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetAdmissions({
        searchTerm: search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      const rows = result?.data ?? [];
      const options = patientId
        ? rows.filter((admission) => admission.patientId === patientId)
        : rows;

      return {
        options,
        hasMore: Boolean(result?.hasNextPage),
      };
    },
    [triggerGetAdmissions, patientId]
  );
};
