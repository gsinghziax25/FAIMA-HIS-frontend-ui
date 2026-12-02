"use client";

import { useLazyGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { useCallback } from "react";

export const useDiagnosisList = () => {
  const [triggerGetDiagnosisList] = useLazyGetDiagnosisMasterQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetDiagnosisList({
        SearchTerm: search,
        PageNumber: page,
        PageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetDiagnosisList]
  );
};