"use client";

import { useLazyGetProcedureMasterListQuery } from "@/features/api/opdMasterApi";
import { useCallback } from "react";

export const useProcedureList = () => {
  const [triggerGetProcedureList] =
    useLazyGetProcedureMasterListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetProcedureList({
        SearchTerm: search,
        PageNumber: page,
        PageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetProcedureList]
  );
};