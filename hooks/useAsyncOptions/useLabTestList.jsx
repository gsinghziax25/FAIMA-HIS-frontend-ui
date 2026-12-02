"use client";

import { useLazyGetLabTestMasterQuery } from "@/features/api/labMasterApi";
import { useCallback } from "react";

export const useLabTestList = () => {
  const [triggerGetLabTestList] = useLazyGetLabTestMasterQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetLabTestList({
        SearchTerm: search,
        PageNumber: page,
        PageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetLabTestList]
  );
};