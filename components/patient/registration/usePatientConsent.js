"use client";

// usePatientConsent(patientId) -> { loading, has(type), status, summary, refetch }
//   loading : first load in flight
//   has(type): true when the type is effectively granted (not withdrawn, not an emergency exception)
//   status  : "Complete" | "Pending" | "Withdrawn" (undefined until loaded / without a patientId)
//   summary : full server summary { patientId, status, types: [...] }
//   refetch : () => promise
// Note: RTK tags do not cross api slices - call refetch() after saving consent through a different slice.

import { useCallback } from "react";
import { usePatientConsentQuery } from "@/features/api/patientConsentApi";

export default function usePatientConsent(patientId) {
  const { data, isLoading, isFetching, refetch } = usePatientConsentQuery(
    { patientId, includeHistory: false },
    { skip: !patientId }
  );

  const has = useCallback(
    (type) => !!data?.types?.some((x) => x.consentType === type && x.status === "Granted"),
    [data]
  );

  return {
    loading: !!patientId && (isLoading || (isFetching && !data)),
    has,
    status: data?.status,
    summary: data,
    refetch,
  };
}
