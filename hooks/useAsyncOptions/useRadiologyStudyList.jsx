"use client";

import { useLazyGetRadiologyStudyMasterQuery } from "@/features/api/radiologyApi";
import { useCallback } from "react";

export const useRadiologyStudyList = () => {
  const [triggerGetRadiologyStudyList] = useLazyGetRadiologyStudyMasterQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetRadiologyStudyList({
        SearchTerm: search,
        PageNumber: page,
        PageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetRadiologyStudyList]
  );
};