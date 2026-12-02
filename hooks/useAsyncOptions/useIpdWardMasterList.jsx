"use client";

import { useLazyGetWardsQuery } from "@/features/api/ipdApi";
import { useCallback } from "react";

export const useIpdWardMasterList = () => {
  const [triggerGetWards] = useLazyGetWardsQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetWards(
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
    [triggerGetWards]
  );
};
