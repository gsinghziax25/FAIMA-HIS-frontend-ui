"use client";


import { useLazyGetEDZonesQuery } from "@/features/api/edApi";
import { useCallback } from "react";

export const useEDZoneMasterList = () => {
  const [triggerGetEDZones] = useLazyGetEDZonesQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetEDZones(
        {
          SearchTerm: search?.trim() || "",
          PageNumber: page,
          PageSize: 20,
        },
        true
      ).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetEDZones]
  );
};