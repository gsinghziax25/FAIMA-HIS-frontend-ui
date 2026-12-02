"use client";

import { useLazyGetSubServiceMasterListQuery } from "@/features/api/serviceMaster";
import { useCallback } from "react";

export const useSubServiceMasterList = () => {
  const [triggerGetSubServiceMasterList] = useLazyGetSubServiceMasterListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetSubServiceMasterList({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetSubServiceMasterList]
  );
};