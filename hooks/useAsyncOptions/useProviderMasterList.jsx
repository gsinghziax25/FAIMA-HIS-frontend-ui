"use client";

import { useLazyGetProviderMasterListQuery } from "@/features/api/doctorApi";
import { useCallback } from "react";

export const useProviderMasterList = (providerType) => {
  const [triggerGetProviderMasterList] = useLazyGetProviderMasterListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetProviderMasterList({
        search,
        pageNumber: page,
        pageSize: 20,
        providerType
      }, true ).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetProviderMasterList, providerType]
  );
};