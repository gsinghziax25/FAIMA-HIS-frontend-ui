"use client";

import { useLazyGetAssessmentMasterListQuery } from "@/features/api/opdMasterApi";
import { useCallback } from "react";

export const useAssessmentMasterList = () => {
  const [triggerGetAssessmentMasterList] = useLazyGetAssessmentMasterListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetAssessmentMasterList({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetAssessmentMasterList]
  );
};