"use client";

import { useLazyGetVitalTypeMasterListQuery } from "@/features/api/vitalApi";
import { useCallback } from "react";

export const useVitalTypeList = () => {
  const [triggerGetVitalTypeList] = useLazyGetVitalTypeMasterListQuery();

  return useCallback(
    async (search, page, isRequired = null) => {
      const result = await triggerGetVitalTypeList({
        search,
        pageNumber: page,
        pageSize: 20,
        isRequired,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetVitalTypeList]
  );
};