"use client";
import { useLazyGetSurgicalProceduresQuery } from "@/features/api/otApi";
import { useCallback } from "react";

export const useSurgicalProcedureList = () => {
  const [triggerGetProcedures] = useLazyGetSurgicalProceduresQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetProcedures({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetProcedures]
  );
};
