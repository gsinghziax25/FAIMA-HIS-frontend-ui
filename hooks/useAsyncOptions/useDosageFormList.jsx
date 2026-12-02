"use client";

import { useLazyGetDosageFormListQuery } from "@/features/api/opdMasterApi";
import { useCallback } from "react";

export const useDosageFormList = () => {
  const [triggerGetDosageForms] = useLazyGetDosageFormListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetDosageForms({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetDosageForms]
  );
};