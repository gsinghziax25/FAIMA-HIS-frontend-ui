"use client";

import { useLazyGetClinicTypeListQuery } from "@/features/api/clinicTypeApi";
import { useCallback } from "react";

export const useClinicTypeList = () => {
  const [triggerGetClinicTypes] = useLazyGetClinicTypeListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetClinicTypes({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data,
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetClinicTypes]
  );
};