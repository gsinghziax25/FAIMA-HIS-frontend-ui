"use client";
import { useLazyGetPatientsQuery } from "@/features/api/patientApi";
import { useCallback } from "react";

export const usePatientList = (pageSize = 20) => {
  const [triggerGetPatients] = useLazyGetPatientsQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetPatients({
        search,
        pageNumber: page,
        pageSize,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetPatients, pageSize]
  );
};
