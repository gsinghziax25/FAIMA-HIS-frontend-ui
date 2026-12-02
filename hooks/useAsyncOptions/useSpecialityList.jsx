"use client";

import { useLazyGetSpecialityListQuery } from "@/features/api/serviceMaster";
import { useCallback } from "react";

export const useSpecialityList = () => {
  const [triggerGetSpecialityList] = useLazyGetSpecialityListQuery();

  return useCallback(
    async (search, page) => {
      const result = await triggerGetSpecialityList({
        search,
        pageNumber: page,
        pageSize: 20,
      }).unwrap();

      return {
        options: result.data.filter((country) => country.isActive === true),
        hasMore: result.hasNextPage,
      };
    },
    [triggerGetSpecialityList]
  );
};
