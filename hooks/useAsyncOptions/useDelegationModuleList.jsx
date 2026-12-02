"use client";

import { useLazyDelegationModuleQuery } from "@/features/api/delegationApi";
import { useCallback } from "react";

const useDelegationModuleList = () => {
  const [triggerGetDelegationModule] = useLazyDelegationModuleQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetDelegationModule({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetDelegationModule]
  );
};

export default useDelegationModuleList;
