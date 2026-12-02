"use client";
import { useLazyServiceMasterQuery } from "@/features/api/serviceMaster";
import { useCallback } from "react";

export const useServiceMasterList = () => {
  const [triggerGetServices] = useLazyServiceMasterQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetServices({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetServices]
  );
};
