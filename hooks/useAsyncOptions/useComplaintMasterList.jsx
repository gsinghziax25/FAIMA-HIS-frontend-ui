"use client";

import { useLazyGetComplaintMasterListQuery } from "@/features/api/opdMasterApi";
import { useCallback } from "react";

export const useComplaintMasterList = () => {
  const [triggerGetComplaintMasterList] =useLazyGetComplaintMasterListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetComplaintMasterList({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetComplaintMasterList]
  );
};