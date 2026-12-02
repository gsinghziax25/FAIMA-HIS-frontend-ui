"use client";

import { useLazyGetLocationListQuery } from "@/features/api/locationApi";
import { useCallback } from "react";

export const useLocationList = () => {
  const [triggerGetLocations] = useLazyGetLocationListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetLocations({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetLocations]
  );
};